// Pełna ścieżka w przeglądarce. Kafelki mapy i wyszukiwarka są podstawione, bo test nie korzysta z internetu.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const out = path.join(__dirname, 'out'), PORT = 8899, URL_ = `http://localhost:${PORT}/`;
fs.mkdirSync(out, { recursive: true });
const TILE = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e6efd9"/><path d="M0 90H256M150 0V256" stroke="#fff" stroke-width="16"/><path d="M20 130h90v90H20z" fill="#b8d99b"/><path d="M180 20h50v40h-50z" fill="#d8cdbd"/></svg>`;

async function setup(browser, size, mobile) {
  const ctx = await browser.newContext({ viewport: size, hasTouch: !!mobile, locale: 'pl-PL', acceptDownloads: true });
  await ctx.route(/openstreetmap|opentopomap|geoportal/, (r) => {
    const u = r.request().url();
    if (u.includes('nominatim')) return r.fulfill({ json: [{ display_name: 'Park Testowy, Warszawa', lat: '52.2400', lon: '21.0300', boundingbox: ['52.238', '52.242', '21.026', '21.034'] }], headers: { 'access-control-allow-origin': '*' } });
    return r.fulfill({ body: TILE, contentType: 'image/svg+xml' });
  });
  ctx.setDefaultTimeout(7000);
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.stack)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL_);
  return { ctx, page, errors, shot: (n) => page.screenshot({ path: path.join(out, `${n}.png`) }) };
}
const noOverflow = async (page, what) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `strona szersza niż ekran: ${what}`);
const names = (page) => page.locator('.outline .line').allInnerTexts();
const btn = (page, name) => page.getByRole('button', { name, exact: true });

const tests = {
  async 'komputer: budowa przygody od zera'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 820 });
    await shot('start');
    await btn(page, 'Nowa przygoda').click();
    await page.getByLabel('Znajdź miejsce na mapie').fill('park testowy'); await btn(page, 'Szukaj').click();
    await page.getByText('Park Testowy, Warszawa').click();
    await page.waitForTimeout(400);
    const box = await page.locator('.map').boundingBox(), at = (x, y) => [box.x + x, box.y + y];
    const place = async (x, y, name) => { await btn(page, 'Miejsce').click(); await page.mouse.click(...at(x, y)); await page.getByLabel('Nazwa w krainie').fill(name); };
    await place(300, 300, 'Brama Szeptów'); await place(520, 420, 'Wieża');
    // obszar zakazany nad Wieżą, zamknięty kliknięciem w pierwszy punkt
    await page.keyboard.press('Escape'); await page.locator('.map').focus(); await page.keyboard.press('o');
    for (const p of [[440, 340], [600, 340], [600, 500], [440, 500]]) await page.mouse.click(...at(...p));
    await page.mouse.click(...at(440, 340));
    await page.getByLabel('Nazwa w krainie').fill('Bagno');
    await page.getByLabel('Tu nie wchodzimy').check();
    await btn(page, 'Trasa').click();
    await page.mouse.click(...at(300, 300)); await page.mouse.click(...at(380, 260)); await btn(page, 'Gotowe').click();
    await page.getByLabel('Nazwa', { exact: true }).fill('Ścieżka');
    assert.match(await page.locator('.fact').innerText(), /m\n?.*min/);
    await shot('mapa-teren');
    assert.equal((await names(page)).length, 4);
    await page.getByRole('button', { name: 'Sprawdź' }).first().click();
    assert.match(await page.locator('.checks.stop').innerText(), /„Wieża” leży w zakazanym obszarze „Bagno”/);
    await shot('sprawdz');
    await page.getByText('„Wieża” leży').click();
    // przesunięcie miejsca poza bagno
    await page.waitForTimeout(400);
    const pin = await page.locator('.pin.on').boundingBox();
    await page.mouse.move(pin.x + 28, pin.y + 30); await page.mouse.down(); await page.mouse.move(pin.x + 60, pin.y - 60, { steps: 6 }); await page.mouse.move(pin.x + 28, pin.y - 220, { steps: 8 }); await page.mouse.up();
    assert.equal(await page.locator('.badge').count(), 0);
    await page.keyboard.press('Control+z'); assert.equal(await page.locator('.badge').innerText(), '1');
    await page.keyboard.press('Control+y'); assert.equal(await page.locator('.badge').count(), 0);
    // przeciwnik z biblioteki, ustawiony na mapie
    await btn(page, 'Wrogowie').click(); await btn(page, 'Biblioteka').click(); await page.locator('.libcard', { hasText: 'Król Kleks' }).getByRole('button').first().click();
    await page.locator('[name=station]').selectOption({ label: 'Wieża' }); await shot('wrog');
    await btn(page, 'Postacie').click(); await btn(page, 'Nowa postać').click(); await page.getByLabel('Imię').fill('Żółć <b>x</b>');
    await btn(page, 'Rzeczy').click(); await btn(page, 'Nowy przedmiot').click(); await page.getByLabel('Nazwa', { exact: true }).fill('Gwizdek'); await shot('rzecz');
    await page.waitForFunction(() => document.querySelector('.saved').textContent === 'Zapisane');
    await page.reload();
    await page.locator('.map .pin').first().waitFor(); assert.equal(await page.locator('.map .pin').count(), 2);
    // plik i ponowne wczytanie
    const [dl] = await Promise.all([page.waitForEvent('download'), btn(page, 'Zapisz do pliku').click()]);
    const file = path.join(out, 'eksport.json'); await dl.saveAs(file);
    assert.equal(JSON.parse(fs.readFileSync(file)).enemies[0].name, 'Król Kleks');
    await btn(page, 'Wszystkie przygody').click();
    await page.locator('input[type=file]').setInputFiles(file); await page.locator('.map .pin').first().waitFor();
    await btn(page, 'Postacie').click(); await page.locator('.line', { hasText: 'Żółć <b>x</b>' }).click();
    await btn(page, 'Usuń').click(); assert.equal(await page.locator('.outline .line').count(), 0);
    await page.locator('.toast button').click(); assert.equal(await page.locator('.outline .line').count(), 1);
    await btn(page, 'Wszystkie przygody').click(); await page.locator('.cards article').nth(1).waitFor();
    fs.writeFileSync(file, '{"zepsuty'); await page.locator('input[type=file]').setInputFiles(file); await page.getByText('Plik jest uszkodzony').waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'komputer: przykład, plan, wersje i druga karta'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 820 });
    await btn(page, 'Otwórz przykład').click(); await page.locator('.pin').first().waitFor(); assert.equal(await page.locator('.pin').count(), 5);
    await page.waitForTimeout(300); await shot('przyklad');
    await page.getByRole('button', { name: /Jaskinia Skarpetnika/ }).first().click(); await page.waitForTimeout(400); await shot('miejsce');
    await page.locator('.line', { hasText: 'Szeptany Gaj' }).click(); await page.waitForTimeout(300); assert.equal(await page.locator('.handle').count(), 9); await shot('obszar');
    await btn(page, 'Oczami dzieci').click(); assert.equal(await page.locator('.pin').count(), 4, 'ukryte miejsce nie jest widoczne'); assert.equal(await page.getByText('Rzeka Bez Dna').count(), 1, 'zakaz widać tylko na liście'); await shot('kraina'); await btn(page, 'Oczami dzieci').click();
    await page.keyboard.press('Control+s'); await page.getByLabel('Nazwa wersji').fill('Dobra'); await btn(page, 'Zapisz wersję').click(); await page.getByText('Dobra', { exact: true }).waitFor(); await btn(page, 'Zamknij').last().click();
    await page.keyboard.press('Escape'); await page.locator('.line', { hasText: 'Poczta Neli' }).click(); await btn(page, 'Usuń').click(); assert.equal(await page.locator('.pin').count(), 4);
    await page.keyboard.press('Control+s'); await page.locator('.versions > div', { hasText: 'Dobra' }).getByRole('button', { name: 'Przywróć' }).click(); await page.waitForFunction(() => document.querySelectorAll('.pin').length === 5);
    await page.keyboard.press('Control+z'); await page.waitForFunction(() => document.querySelectorAll('.pin').length === 4);
    await page.keyboard.press('Control+k'); await page.getByLabel('Szukaj wszędzie').fill('kamyk'); await page.keyboard.press('Enter'); assert.equal(await page.getByLabel('Imię').inputValue(), 'Kamyk');
    // własny rysunek jako mapa
    await btn(page, 'Mapa').click(); await btn(page, 'Dodaj mapę').click(); await shot('nowa-mapa');
    await page.locator('dialog input[type=file]').setInputFiles(path.join(out, 'przyklad.png')); await btn(page, 'Mój plan').waitFor(); await page.waitForTimeout(300); assert.equal(await page.locator('.map img.plan').count(), 1);
    await btn(page, 'Miejsce').click(); const m = await page.locator('.map').boundingBox(); await page.mouse.click(m.x + 200, m.y + 300); assert.equal(await page.locator('[name=trigger]').inputValue(), 'manual');
    await page.waitForFunction(() => document.querySelector('.saved').textContent === 'Zapisane');
    // ta sama przygoda w drugiej karcie
    const two = await ctx.newPage(); await two.goto(URL_); await two.locator('.pin').first().waitFor(); await two.locator('.title').click(); await two.getByLabel('Tytuł').fill('Zmiana z drugiej karty');
    await page.getByText('jest zmieniana w innej karcie').waitFor(); await btn(page, 'Wczytaj najnowszą').click(); await page.getByText('Zmiana z drugiej karty').waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'telefon: przegląd wszystkich ekranów'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 390, height: 800 }, true);
    await shot('t-start'); await btn(page, 'Otwórz przykład').click(); await page.locator('.pin').first().waitFor(); await page.waitForTimeout(300); await shot('t-mapa'); await noOverflow(page, 'mapa');
    await btn(page, 'Lista').click(); await page.locator('.line', { hasText: 'Dziupla' }).click(); await page.waitForTimeout(400); await shot('t-miejsce'); await noOverflow(page, 'miejsce');
    for (const [n, who] of [['Postacie', 'Nela'], ['Wrogowie', 'Skarpetnik'], ['Rzeczy', 'Jagoda']]) { await btn(page, n).click(); await noOverflow(page, n); await page.locator('.line', { hasText: who }).click(); await noOverflow(page, who); if (n === 'Wrogowie') await shot('t-wrog'); }
    await page.getByRole('button', { name: 'Sprawdź' }).first().click(); await noOverflow(page, 'sprawdź'); assert.deepEqual(errors, []); await ctx.close();
  },
};
(async () => {
  const server = spawn('python3', [path.join(__dirname, '..', 'start.py'), '--port', String(PORT), '--no-browser'], { stdio: 'inherit' });
  let failed = 0; const only = process.argv[2];
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(URL_); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const browser = await chromium.launch();
    // Każdy test ma własny kontekst przeglądarki, więc mogą iść równolegle.
    await Promise.all(Object.entries(tests).filter(([n]) => !only || n.includes(only)).map(async ([n, t]) => { try { await t(browser); console.log('OK  ', n); } catch (e) { failed++; for (const [i, c] of browser.contexts().entries()) await c.pages()[0]?.screenshot({ path: path.join(out, `blad-${i}.png`) }).catch(() => {}); console.log('BŁĄD', n, '\n', e.stack.slice(0, 1200)); } }));
    await browser.close();
  } finally { server.kill(); }
  process.exit(failed ? 1 : 0);
})();
