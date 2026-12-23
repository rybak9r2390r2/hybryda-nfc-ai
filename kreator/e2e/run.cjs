// Pełna ścieżka w przeglądarce. Kafelki mapy i wyszukiwarka są podstawione, bo test nie korzysta z internetu.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const out = path.join(__dirname, 'out'), PORT = Number(process.env.E2E_PORT) || 8899, URL_ = `http://localhost:${PORT}/`;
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
    await btn(page, 'Otwórz przykład').click(); await page.locator('.pin').first().waitFor(); assert.equal(await page.locator('.pin').count(), 8);
    await page.waitForTimeout(300); await shot('przyklad');
    await page.getByRole('button', { name: /Jaskinia Skarpetnika/ }).first().click(); await page.waitForTimeout(400); await shot('miejsce');
    await page.locator('.line', { hasText: 'Rzeka Bez Dna' }).click(); await page.waitForTimeout(300); assert.equal(await page.locator('.handle').count(), 21); await shot('obszar');
    await page.locator('.line', { hasText: 'Obchód listonoszki' }).click(); await page.getByLabel('Kto chodzi tą trasą').waitFor(); assert.equal(await page.getByLabel(/^Gdy dojdzie:/).count(), 6); await page.getByLabel(/^Gdy dojdzie: Lisia/).scrollIntoViewIfNeeded(); await shot('trasa');
    await btn(page, 'Oczami dzieci').click(); assert.equal(await page.locator('.pin').count(), 6, 'ukryte miejsca nie są widoczne'); assert.equal(await page.getByText('Rzeka Bez Dna').count(), 1, 'zakaz widać tylko na liście'); await shot('kraina'); await btn(page, 'Oczami dzieci').click();
    await page.keyboard.press('Control+s'); await page.getByLabel('Nazwa wersji').fill('Dobra'); await btn(page, 'Zapisz wersję').click(); await page.getByText('Dobra', { exact: true }).waitFor(); await btn(page, 'Zamknij').last().click();
    await page.keyboard.press('Escape'); await page.locator('.line', { hasText: 'Poczta Neli' }).click(); await btn(page, 'Usuń').click(); assert.equal(await page.locator('.pin').count(), 7);
    await page.keyboard.press('Control+s'); await page.locator('.versions > div', { hasText: 'Dobra' }).getByRole('button', { name: 'Przywróć' }).click(); await page.waitForFunction(() => document.querySelectorAll('.pin').length === 8);
    await page.keyboard.press('Control+z'); await page.waitForFunction(() => document.querySelectorAll('.pin').length === 7);
    await page.keyboard.press('Control+k'); await page.getByLabel('Szukaj wszędzie').fill('kamyk'); await page.keyboard.press('Enter'); assert.equal(await page.getByLabel('Imię').inputValue(), 'Kamyk');
    // własny rysunek jako mapa
    await btn(page, 'Mapa').click(); await btn(page, 'Dodaj mapę').click(); await shot('nowa-mapa');
    await page.locator('dialog input[type=file]').setInputFiles(path.join(out, 'przyklad.png')); await btn(page, 'Mój plan').waitFor(); await page.waitForTimeout(300); assert.equal(await page.locator('.map img.plan').count(), 1);
    // przycinanie rysunku i cofnięcie
    const size = () => page.locator('.map img.plan').evaluate((i) => [i.naturalWidth, i.naturalHeight]), [w0, h0] = await size();
    await btn(page, 'Ustawienia mapy').click(); await btn(page, 'Przytnij rysunek').click(); await page.getByLabel('Z prawej').fill('10'); await page.locator('.cropview img').evaluate((i) => i.decode()); await shot('przycinanie'); await btn(page, 'Przytnij').click();
    await page.locator('.cropper').waitFor({ state: 'detached' }); await btn(page, 'Zamknij').last().click(); await page.waitForTimeout(300); const [w1, h1] = await size(); assert.ok(Math.abs(w1 - w0 * 0.9) <= 1 && h1 === h0, `${w0}x${h0} -> ${w1}x${h1}`);
    await btn(page, 'Miejsce').click(); const m = await page.locator('.map').boundingBox(); await page.mouse.click(m.x + 200, m.y + 300); assert.equal(await page.locator('[name=trigger]').inputValue(), 'manual');
    await page.waitForFunction(() => document.querySelector('.saved').textContent === 'Zapisane');
    // ta sama przygoda w drugiej karcie
    const two = await ctx.newPage(); await two.goto(URL_); await two.locator('.pin').first().waitFor(); await two.locator('.title').click(); await two.getByLabel('Tytuł').fill('Zmiana z drugiej karty');
    await page.getByText('jest zmieniana w innej karcie').waitFor(); await btn(page, 'Wczytaj najnowszą').click(); await page.getByText('Zmiana z drugiej karty').waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'misja: ułożenie od zera i próba'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 820 });
    await btn(page, 'Nowa przygoda').click(); await page.locator('.map').waitFor();
    await btn(page, 'Misje').click(); await btn(page, 'Ułóż szkic').click(); await page.getByText('co najmniej dwa miejsca').waitFor();
    await btn(page, 'Nowa misja').click(); await page.getByLabel('Nazwa misji').fill('Echo'); await page.getByLabel('Główna misja').check();
    const kind = (n) => page.locator('.palette:visible button', { hasText: n }).first().click();
    await kind('Zagadka'); await page.getByLabel('Treść zagadki').fill('Kto powtarza?');
    await page.getByLabel('Odpowiedź 1', { exact: true }).fill('Echo'); await page.getByLabel('Odpowiedź 2', { exact: true }).fill('Papuga');
    await page.getByLabel('Co się wtedy dzieje').nth(1).fill('Papuga się obraża.');
    // skutek z nowym zdarzeniem zapisanym prosto z listy
    await page.locator('.step .section > summary').last().click(); await btn(page, 'Skutek').last().click();
    await page.locator('.rule').last().locator('[name=ref]').selectOption('+'); await page.getByLabel('Nazwa nowego zdarzenia').fill('Znają echo'); await page.keyboard.press('Enter');
    assert.equal(await page.locator('.rule').last().locator('[name=ref] option:checked').innerText(), 'Znają echo');
    await shot('misja-krok');
    await page.locator('.adder summary').last().click(); await kind('Zakończenie'); await page.getByLabel('Zakończenie do przeczytania').fill('Echo mówi: brawo, brawo, awo.');
    assert.equal(await page.locator('.step').count(), 2);
    await btn(page, 'Wypróbuj misję').click();
    await btn(page, 'Papuga').click(); await page.locator('.scene').getByText('Papuga się obraża.').waitFor(); await btn(page, 'Dalej').click();
    await page.locator('.answer', { hasText: 'Echo' }).click(); await page.getByText('Echo mówi').waitFor(); assert.equal(await page.locator('.facts .yes').innerText(), 'Znają echo');
    await btn(page, 'Zakończ misję').click(); await page.locator('.ending').waitFor();
    await btn(page, 'Misje').click(); await page.locator('.line', { hasText: 'Echo' }).click(); await page.locator('.step .head').first().click(); await btn(page, 'Usuń krok').click(); assert.equal(await page.locator('.step').count(), 1);
    await page.keyboard.press('Control+z'); assert.equal(await page.locator('.step').count(), 2);
    await page.waitForFunction(() => document.querySelector('.saved').textContent === 'Zapisane'); await page.reload(); await btn(page, 'Misje').click(); await page.locator('.line', { hasText: 'Echo' }).click(); assert.equal(await page.locator('.step').count(), 2);
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'plansza i rozmowa: edycja'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 900 });
    await btn(page, 'Otwórz przykład').click(); await btn(page, 'Misje').click(); await page.locator('.line', { hasText: 'Kto zabrał' }).click(); await shot('misja'); await page.locator('.step.finale .head').click(); await page.waitForTimeout(200); await shot('final-edycja'); await page.locator('.step.finale summary', { hasText: 'Odpowiedzi na tropy' }).first().click(); await page.getByLabel('Trop: Pusty most').first().fill('Nowa odpowiedź'); assert.equal(await page.getByLabel('Trop: Pusty most').first().inputValue(), 'Nowa odpowiedź');
    await btn(page, 'Ułóż szkic').click(); assert.equal(await page.locator('.outline .line').count(), 8); await page.keyboard.press('Control+z');
    await btn(page, 'Przepisy').click(); await btn(page, 'Nowy przepis').click(); await page.getByLabel('Nazwa przepisu').fill('Latarnia'); await page.getByLabel('2. Z czego się to robi: dodaj').selectOption({ label: 'Kijek' }); await page.getByLabel('2. Z czego się to robi: dodaj').selectOption({ label: 'Magnes' }); await btn(page, 'Utwórz nową rzecz').click(); await btn(page, 'Otwórz: Nowy wynalazek').waitFor(); await shot('przepis-nowy'); await page.locator('.line', { hasText: 'Wędka na' }).click(); await shot('przepis');
    await btn(page, 'Plansze').click(); await page.locator('.line').first().click();
    const cell = (x, y) => page.locator(`[data-cell="${x},${y}"]`);
    await page.locator('.tools button', { hasText: 'Woda' }).click(); await cell(1, 3).click(); assert.match(await cell(1, 3).getAttribute('class'), /water/);
    await page.locator('.tools button', { hasText: 'Drużyna' }).click(); await cell(0, 0).click(); assert.equal(await cell(0, 0).locator('.team').count(), 1);
    await btn(page, 'Dodaj rzecz').click(); await cell(3, 3).click(); assert.equal(await cell(3, 3).locator('.thing').count(), 1); await shot('plansza');
    await btn(page, 'Szerokość: mniej').click(); assert.equal(await page.locator('.board .cell').count(), 16);
    await btn(page, 'Postacie').click(); await page.locator('.line', { hasText: 'Nela' }).click(); const n = await page.locator('.talknode').count(); assert.equal(n, 2);
    await btn(page, 'Dopisz ciąg dalszy').first().click(); assert.equal(await page.locator('.talknode').count(), 3); await page.locator('.talknode').first().scrollIntoViewIfNeeded(); await shot('rozmowa');
    await page.getByRole('button', { name: /^Sprawdź/ }).click(); await page.getByText('Osiągalne zakończenia: 5 z 5.').waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'próba: cała przykładowa przygoda'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 900 });
    await btn(page, 'Otwórz przykład').click(); await btn(page, 'Wypróbuj').click(); await shot('proba');
    const ph = page.locator('.phone'), step = (t) => ph.getByRole('heading', { name: t }).waitFor(), tap = (n) => ph.getByRole('button', { name: n, exact: true }).click(), say = (t) => ph.locator('.answer', { hasText: t }).click(), card = (t) => ph.locator('.card', { hasText: t }), ok = () => ph.locator('.scene').getByRole('button').click(), tab = (n) => ph.locator('nav').getByRole('button', { name: n }).click();
    await step('Pilny list'); await ph.locator('summary', { hasText: 'Czekające misje' }).click(); await ph.getByText('Zacznie ją: rozmowa z postacią „Nela”').first().waitFor(); await shot('proba-czekaja'); await tap('Dalej'); await tap('Doszli na miejsce');
    // każda odpowiedź ma reakcję, a zgoda ogłasza nową misję
    await ph.getByRole('button', { name: /Rozmawiaj: Nela/ }).click(); await say('Miau!'); await ph.getByText('Nareszcie ktoś mówi po kociemu').waitFor(); assert.equal(await ph.locator('.read').count(), 1, 'reakcja bez powtórki'); await shot('proba-rozmowa');
    await say('Czemu kręcisz'); await ph.locator('.newsbox').getByText('Zgubiony dzwonek').waitFor(); await say('A widziałaś go?'); await say('Pomożemy!'); await ph.locator('.newsbox').getByText('Kto zabrał lewe skarpetki?').waitFor(); await shot('proba-nowa-misja'); await ph.locator('.newsbox').getByRole('button').click(); await tap('Koniec rozmowy');
    const main = () => ph.locator('.card').first(), main_ = async (n) => main().getByRole('button', { name: n }).click();
    await step('Ślad pod kartonem'); await main_('Znaleźli');
    await main().getByRole('button', { name: /Rozmawiaj: Kamyk/ }).click(); await say('Miau, miau, pudełko!'); await ph.getByText('Kijek. Dla przyjaciół').waitFor(); await say('Co tak chlupocze?'); await say('Czy ktoś tędy szedł'); await tap('Koniec rozmowy'); await main_('Rozmowa skończona'); await main_('Zrobione');
    // brakujące składniki leżą w innych miejscach
    await tab('Mapa'); for (const [o, i] of [['Poczta', 'Sznurek'], ['Jaskinia', 'Magnes']]) { await ph.locator(`.pin[title*="${o}"], .pin:has-text("${o}")`).first().click(); await ph.getByRole('button', { name: `Znaleźli: ${i}` }).click(); await page.waitForTimeout(250); }
    // Nela idzie do następnego domu, a lisek i wilczek mają swoje misje
    const nela = card('Nela jest teraz tutaj'), pinOf = (n) => ph.locator(`.pin:has-text("${n}")`).first().click(); await shot('proba-mapa');
    await nela.getByText('Poczta Neli').first().waitFor(); await nela.getByRole('button', { name: 'Idzie dalej: Dziupla Mądrusia' }).click(); await nela.getByText('do góry nogami').waitFor(); await ph.locator('.pin:has-text("Dziupla") .pinguest').waitFor(); assert.equal(await ph.locator('.pinguest').count(), 1); await ph.locator('.minimap').scrollIntoViewIfNeeded(); await ph.locator('.screen').evaluate((x) => x.scrollTo(0, 0)); await page.waitForTimeout(300); await shot('proba-obchod');
    await nela.getByRole('button', { name: 'Dogonili, rozmawiają' }).click(); await say('Dla kogo są te listy?'); await ph.locator('.newsbox').getByText('Gdzie jest Lunek?').waitFor(); await ph.locator('.newsbox').getByRole('button').click(); await tap('Koniec rozmowy');
    await pinOf('Lisia Nora'); await ph.getByRole('button', { name: 'Rozmawiaj: Lisek Drzemek' }).click(); await shot('proba-lisek'); await say('Widziałeś coś w nocy?'); await ph.locator('.newsbox').getByRole('button').click(); await tap('Koniec rozmowy'); await tab('Teraz');
    const fox = card('Rudy śpioch'), wolf = card('Gdzie jest Lunek?'); await fox.getByRole('button', { name: 'Zrobione' }).click(); await fox.getByText('Wcale nie spał!').waitFor(); await fox.getByRole('button', { name: 'Zakończ misję' }).click();
    await wolf.getByRole('button', { name: 'Doszli na miejsce' }).click(); await wolf.getByRole('button', { name: 'Zrobione' }).click(); await wolf.getByRole('button', { name: /Rozmawiaj: Lunek/ }).click(); await say('Którędy uciekałeś?'); await shot('proba-wilczek'); await tap('Koniec rozmowy'); await wolf.getByRole('button', { name: 'Rozmowa skończona' }).click(); await wolf.getByRole('button', { name: 'Zakończ misję' }).click();
    const river = card('Coś pływa w rzece'), pick = (n) => river.locator('.mix').getByRole('button', { name: n, exact: true }).click();
    await pick('Kijek'); await pick('Magnes'); await pick('Połącz'); await ph.locator('.scene').getByText('dorodne powietrze').waitFor(); await ok();
    await pick('Kijek'); await pick('Magnes'); await pick('Sznurek'); await river.scrollIntoViewIfNeeded(); await shot('proba-przepis'); await pick('Połącz'); await ph.getByText('Udało się: Wędka!').waitFor(); await shot('proba-wedka'); await ok(); await card('Łowimy!').getByRole('button', { name: 'Znaleźli' }).click();
    await main().getByRole('button', { name: 'Zaczynamy: Skarpetnik' }).click(); await ph.getByText('Złość 3 z 3').waitFor(); await shot('spotkanie');
    await tap('Serce'); await tap('Ola'); await ph.getByRole('button', { name: /^Udało się/ }).click(); await ph.getByText('Złość 1 z 3').waitFor(); await ph.getByRole('button', { name: 'Cofnij ostatni ruch' }).click(); await ph.getByText('Złość 3 z 3').waitFor(); await ph.getByRole('button', { name: /Użyj: Chusteczka/ }).click(); await tap('Serce'); await ph.getByRole('button', { name: /^Udało się/ }).click(); await ph.getByRole('heading', { name: 'Zwycięża Serce' }).waitFor(); await tap('Dalej');
    await say('Zakopał się'); await ph.locator('.scene').getByText('kreta').waitFor(); await ok(); await say('Odleciał!'); await ok(); await main().getByRole('button', { name: /Rozmawiaj: Profesor/ }).click(); await say('Gdzie są Pana okulary?'); await tap('Koniec rozmowy'); await main_('Rozmowa skończona');
    await tab('Notes'); await ph.getByRole('heading', { name: 'Tropy: 6 z 8' }).waitFor(); await shot('proba-notes'); await tab('Teraz');
    await main_('Zrobione'); await step('Wielkie Zebranie'); await card('Gdzie są okulary?').getByRole('button', { name: 'Znaleźli' }).click(); await main().getByRole('button', { name: 'Kamyk', exact: true }).click(); await shot('proba-final'); await main().locator('.answer', { hasText: 'Nocne' }).click(); await ph.getByText('Poszedłem. Tańczyć!').waitFor(); await shot('proba-tajemnica'); await ok();
    await main_('Dzieci wskazują: Kamyk'); await ph.getByText('Nowa podpowiedź: Złodziej umie latać.').waitFor(); await ok(); await main().getByText('Zdradzone tajemnice: 1 z 4').waitFor();
    await main().getByRole('button', { name: 'Profesor Mądruś', exact: true }).click(); await main_('Dzieci wskazują: Profesor'); await ph.getByText('Edward').waitFor(); await ok(); await step('Hu… to nie pisklęta!'); await main_('Zakończ misję'); await ph.locator('.ending').waitFor(); await shot('final');
    await tab('Kronika'); await ph.getByText('Spotkanie: Skarpetnik.').waitFor(); await shot('kronika');
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'telefon: przegląd wszystkich ekranów'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 390, height: 800 }, true);
    await shot('t-start'); await btn(page, 'Otwórz przykład').click(); await page.locator('.pin').first().waitFor(); await page.waitForTimeout(300); await shot('t-mapa'); await noOverflow(page, 'mapa');
    await btn(page, 'Lista').click(); await page.locator('.line', { hasText: 'Dziupla' }).click(); await page.waitForTimeout(400); await shot('t-miejsce'); await noOverflow(page, 'miejsce');
    for (const [n, who] of [['Postacie', 'Nela'], ['Wrogowie', 'Skarpetnik'], ['Rzeczy', 'Magnes'], ['Przepisy', 'Wędka'], ['Misje', 'Kto zabrał'], ['Plansze', 'Jaskinia']]) { await btn(page, n).click(); await noOverflow(page, n); await page.locator('.line', { hasText: who }).click(); await noOverflow(page, who); if (n === 'Misje') { await page.locator('.step .head').nth(7).click(); await noOverflow(page, 'krok'); } await shot(`t-${n}`); }
    await btn(page, 'Wypróbuj').click(); await noOverflow(page, 'próba'); await shot('t-proba'); await btn(page, 'Przygotuj zabawę').click(); await noOverflow(page, 'wydruki'); await shot('t-wydruki'); await btn(page, 'Lista rzeczy').click(); await noOverflow(page, 'lista rzeczy'); await btn(page, 'Telefon').click(); await noOverflow(page, 'na telefon'); await shot('t-telefon'); 
    await page.getByRole('button', { name: 'Sprawdź' }).first().click(); await noOverflow(page, 'sprawdź'); assert.deepEqual(errors, []); await ctx.close();
  },
  async 'gra: telefon, zapis po odświeżeniu, kod i GPS'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 390, height: 800 }, true);
    await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: 52.24, longitude: 21.03, accuracy: 8 });
    await btn(page, 'Otwórz przykład').click(); await btn(page, 'Wszystkie przygody').click();
    await page.getByRole('button', { name: /^Graj:/ }).click(); await page.getByLabel('Imię 1').fill('Ola'); await page.getByLabel('Imię 2').fill('Staś'); await shot('g-druzyna'); await noOverflow(page, 'drużyna');
    await btn(page, 'Zaczynamy').click(); const ph = page.locator('.phone'), tap = (n) => ph.getByRole('button', { name: n, exact: true }).click(), h = (t) => ph.getByRole('heading', { name: t }).waitFor();
    await h('Pilny list'); await shot('g-krok'); await tap('Dalej');
    // odświeżenie strony w środku gry
    await page.waitForTimeout(200); await page.reload(); await h(/Dojście/); await noOverflow(page, 'gra');
    await tap('Doszli na miejsce'); await ph.getByRole('button', { name: /Rozmawiaj: Nela/ }).click(); await tap('Pokaż dzieciom');
    const kids = page.locator('.kids'); await kids.waitFor(); await shot('g-dzieci'); await noOverflow(page, 'dzieci');
    const hold = kids.getByRole('button'), hb = await hold.boundingBox(); await hold.click(); await page.waitForTimeout(200); assert.equal(await kids.count(), 1, 'samo dotknięcie nie zamyka');
    await page.mouse.move(hb.x + 20, hb.y + 10); await page.mouse.down(); await kids.waitFor({ state: 'detached' }); await page.mouse.up();
    await tap('Koniec rozmowy'); await tap('Rozmowa skończona');
    await ph.getByRole('button', { name: 'Mapa' }).click(); await tap('Pokaż mapę dzieciom'); await kids.getByRole('img').waitFor(); await shot('g-mapa-dzieci'); await hold.focus(); await page.keyboard.down('Enter'); await kids.waitFor({ state: 'detached' }); await page.keyboard.up('Enter');
    await tap('Zeskanuj miejsce'); await page.getByLabel('Krótki kod').fill('zzzz'); await btn(page, 'Sprawdź').click(); await page.getByText('Nie znam takiego kodu').waitFor(); await shot('g-skaner');
    const code = await page.evaluate(() => new Promise((ok) => { indexedDB.open('dolina-kreator').onsuccess = (e) => { e.target.result.transaction('projects').objectStore('projects').getAll().onsuccess = (r) => { e.target.result.close(); ok(r.target.result[0].places.find((o) => o.name.startsWith('Dziupla')).id.slice(0, 6)); }; }; }));
    await page.getByLabel('Krótki kod').fill(code); await btn(page, 'Sprawdź').click(); await page.getByText('Jesteście tu: Dziupla').waitFor(); assert.equal(await page.locator('.scan').count(), 0);
    await ph.getByRole('button', { name: 'Drużyna' }).click(); await ph.getByRole('heading', { name: 'Tajne misje' }).waitFor(); await ph.locator('summary', { hasText: 'Ola' }).click(); await shot('g-druzyna-w-grze');
    await ph.getByRole('button', { name: 'Kronika' }).click(); await tap('Opowieść na dobranoc'); assert.match(await page.getByLabel('Treść opowieści').inputValue(), /Ola i Staś/); await page.waitForTimeout(300); await shot('g-opowiesc'); await page.pdf({ path: path.join(out, 'opowiesc.pdf'), preferCSSPageSize: true, printBackground: true }); await page.keyboard.press('Escape');
    // wyjście i powrót do zapisu
    await tap('Wyjdź z gry'); await btn(page, 'Wszystkie przygody').click(); await page.getByRole('button', { name: /^Graj:/ }).click(); await page.getByRole('button', { name: /Ola i Staś/ }).click(); await ph.waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'role: aktor widzi tylko swoją postać'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 390, height: 800 }, true);
    await btn(page, 'Otwórz przykład').click(); await btn(page, 'Wszystkie przygody').click(); await page.getByRole('button', { name: /^Graj:/ }).click();
    await page.getByRole('button', { name: /^Gram postać/ }).click(); assert.equal(await page.getByLabel('Imię 1').count(), 0); assert.ok(await btn(page, 'Pokaż moją rolę').isDisabled());
    const pick = page.locator('.rolepick'); await pick.getByRole('button', { name: /Kamyk/ }).click(); await pick.getByRole('button', { name: /Skarpetnik/ }).click(); await noOverflow(page, 'wybór roli'); await shot('r-wybor'); await btn(page, 'Pokaż moją rolę').click();
    const ph = page.locator('.phone'), text = () => ph.locator('.screen').innerText(); await ph.getByRole('heading', { name: 'Twoje sceny' }).waitFor(); await noOverflow(page, 'rola'); await shot('r-rola');
    assert.match(await text(), /Poszedł tańczyć/); assert.doesNotMatch(await text(), /wziął je za pisklęta|kłębek wełny/); assert.equal(await ph.locator('.rolescene.next').count(), 1);
    await ph.locator('.rolescene input').first().click(); assert.ok(await ph.locator('.rolescene').nth(1).evaluate((e) => e.classList.contains('next')));
    await page.reload(); await ph.getByRole('heading', { name: 'Twoje sceny' }).waitFor(); assert.ok(await ph.locator('.rolescene input').first().isChecked());
    await ph.getByRole('button', { name: 'Rozmowa' }).click(); await ph.locator('.askline summary').first().click(); await noOverflow(page, 'rozmowa'); await shot('r-rozmowa');
    await ph.getByRole('button', { name: 'Finał' }).click(); await ph.locator('.askline summary').first().click(); await noOverflow(page, 'finał'); await shot('r-final');
    await ph.locator('.rolechips').getByRole('button', { name: /Skarpetnik/ }).click(); await ph.getByRole('button', { name: 'Spotkanie' }).click(); await noOverflow(page, 'spotkanie'); await shot('r-spotkanie');
    await btn(page, 'Zmień rolę').click(); await page.getByText('Kto dziś idzie?').waitFor(); await page.reload(); await page.waitForTimeout(400); assert.equal(await page.locator('.rolephone').count(), 0);
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'gra: GPS prowadzi do miejsca'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 390, height: 800 }, true);
    await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: 52.24, longitude: 21.03, accuracy: 8 });
    await btn(page, 'Otwórz przykład').click(); await page.waitForTimeout(500);
    await page.evaluate(() => new Promise((ok) => { indexedDB.open('dolina-kreator').onsuccess = (e) => { const d = e.target.result, o = d.transaction('projects', 'readwrite').objectStore('projects'); o.getAll().onsuccess = (r) => { const p = r.target.result[0], m = { ...p.maps[0], id: 'geo1', kind: 'geo', name: 'Park', center: [52.24, 21.03], zoom: 16 }, id = p.quests[0].steps.find((s) => s.kind === 'go').place; p.maps.push(m); Object.assign(p.places.find((x) => x.id === id), { map: 'geo1', pos: [52.2418, 21.03], trigger: 'gps', radius: 25 }); o.put(p).onsuccess = () => { d.close(); ok(); }; }; }; }));
    await page.reload(); await btn(page, 'Wszystkie przygody').click(); await page.getByRole('button', { name: /^Graj:/ }).click(); await btn(page, 'Zaczynamy').click(); await btn(page, 'Dalej').click();
    await btn(page, 'Włącz GPS').click(); await page.getByText('200 m').waitFor(); await page.getByText('kierunek: północ,').waitFor(); await shot('g-gps');
    await ctx.setGeolocation({ latitude: 52.2417, longitude: 21.03, accuracy: 8 }); await page.getByText('Jesteście na miejscu!').waitFor();
    assert.deepEqual(errors, []); await ctx.close();
  },
  async 'wydruki: podgląd, strony PDF i lista'(b) {
    const { page, errors, shot, ctx } = await setup(b, { width: 1366, height: 900 });
    await btn(page, 'Otwórz przykład').click(); await btn(page, 'Przygotuj zabawę').click(); await page.getByLabel(/Ściąga prowadzącego/).check(); await shot('wydruki');
    const n = await page.locator('.sheet').count(), pdf = await page.pdf({ path: path.join(out, 'wydruki.pdf'), preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length; assert.ok(pages >= n && pages <= n + 3, `stron PDF ${pages}, arkuszy ${n}`);
    await page.getByLabel(/Karty postaci/).uncheck(); await btn(page, 'Lista rzeczy').click(); await btn(page, 'W domu').click(); await page.getByText('Przedpokój').first().waitFor(); await page.locator('.tick input').first().check(); await shot('lista'); await page.emulateMedia({ colorScheme: 'dark' }); await shot('lista-ciemna'); await page.pdf({ path: path.join(out, 'lista.pdf'), preferCSSPageSize: true }); await page.emulateMedia({ colorScheme: 'light' }); await page.reload(); await btn(page, 'Przygotuj zabawę').click(); await btn(page, 'Lista rzeczy').click(); assert.ok(await page.locator('.tick input').first().isChecked());
    await btn(page, 'Telefon').click(); await btn(page, 'Wyślij na telefon').click(); await page.getByText('Tryb telefonu jest wyłączony').waitFor();
    assert.deepEqual(errors.filter((e) => !e.includes('409')), []); await ctx.close();
  },
  async 'wysyłanie: z komputera na telefon przez Wi-Fi'(b) {
    const s = spawn('python3', [path.join(__dirname, '..', 'start.py'), '--port', '8898', '--no-browser', '--phone'], { stdio: 'ignore' }), home = 'http://localhost:8898/';
    try {
      for (let i = 0; i < 50; i++) { try { await fetch(home); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
      const { page, shot, ctx } = await setup(b, { width: 1366, height: 900 }); await page.goto(home);
      await btn(page, 'Otwórz przykład').click(); await btn(page, 'Przygotuj zabawę').click(); await btn(page, 'Telefon').click(); await btn(page, 'Wyślij na telefon').click(); await shot('telefon-wyslij');
      const url = await page.locator('.url').innerText(); assert.doesNotMatch(url, /localhost|127\./);
      const base = url.split('#')[0]; assert.equal((await fetch(`${base}api/przygoda/zly-token-zly-token`)).status, 404); assert.equal((await fetch(`${base}api/przygoda`, { method: 'PUT', headers: { 'X-Kreator': '1' }, body: '{}' })).status, 403); assert.equal((await fetch(`${home}api/przygoda`, { method: 'PUT', body: '{}' })).status, 403);
      const phone = await setup(b, { width: 390, height: 800 }, true); await phone.page.goto(url); await phone.page.getByText('Kto dziś idzie?').waitFor();
      assert.equal(await phone.page.evaluate(() => window.isSecureContext), false); await btn(phone.page, 'Zaczynamy').click(); await phone.page.getByRole('heading', { name: 'Pilny list' }).waitFor(); await phone.page.getByRole('button', { name: 'Mapa' }).click(); await phone.page.locator('.pin').first().waitFor(); await phone.shot('g-przez-wifi');
      // drugi dorosły skanuje ten sam kod i gra postać
      const actor = await setup(b, { width: 390, height: 800 }, true); await actor.page.goto(url); await actor.page.getByRole('button', { name: /^Gram postać/ }).click(); await actor.page.locator('.rolepick').getByRole('button', { name: /Nela/ }).click(); await btn(actor.page, 'Pokaż moją rolę').click(); await actor.page.getByRole('heading', { name: 'Twoje sceny' }).waitFor(); assert.deepEqual(actor.errors, []); await actor.ctx.close();
      assert.deepEqual(phone.errors, []); await phone.ctx.close(); await ctx.close();
    } finally { s.kill(); }
  },
  async 'baza z poprzedniej wersji: przygody zostają'(b) {
    const ctx = await b.newContext({ locale: 'pl-PL' }), page = await ctx.newPage(); ctx.setDefaultTimeout(7000);
    await page.goto(URL_); await btn(page, 'Otwórz przykład').click(); await page.waitForTimeout(500);
    const old = await page.evaluate(() => new Promise((ok) => { indexedDB.open('dolina-kreator').onsuccess = (e) => { const d = e.target.result; d.transaction('projects').objectStore('projects').getAll().onsuccess = (r) => { d.close(); ok(r.target.result[0]); }; }; }));
    delete old.missions; old.name = 'Stara przygoda';
    await page.goto(URL_ + 'icon.svg');
    await page.evaluate((o) => new Promise((ok, no) => { indexedDB.deleteDatabase('dolina-kreator').onsuccess = () => { localStorage.clear(); const r = indexedDB.open('dolina-kreator', 1); r.onerror = no; r.onupgradeneeded = () => { r.result.createObjectStore('projects', { keyPath: 'id' }); r.result.createObjectStore('versions', { keyPath: 'key' }).createIndex('project', 'project'); r.result.createObjectStore('library', { keyPath: 'id' }); }; r.onsuccess = () => { r.result.transaction('projects', 'readwrite').objectStore('projects').put(o).onsuccess = () => { r.result.close(); ok(); }; }; }; }), old);
    await page.goto(URL_); await page.getByText('Stara przygoda').first().click(); await btn(page, 'Przygotuj zabawę').click(); await page.locator('.sheet').first().waitFor(); await ctx.close();
  },
};
(async () => {
  const server = spawn('python3', [path.join(__dirname, '..', 'start.py'), '--port', String(PORT), '--no-browser'], { stdio: 'inherit' });
  let failed = 0; const only = process.argv[2];
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(URL_); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const browser = await chromium.launch();
    // Każdy test ma własny kontekst przeglądarki, więc mogą iść równolegle.
    await Promise.all(Object.entries(tests).filter(([n]) => !only || n.includes(only)).map(async ([n, t]) => { try { await t(browser); console.log('OK  ', n); } catch (e) { failed++; for (const [i, c] of browser.contexts().entries()) await c.pages()[0]?.screenshot({ path: path.join(out, `blad-${i}.png`) }).catch(() => {}); console.log("BŁĄD", n, '\n', e.stack.slice(0, 1200)); } }));
    await browser.close();
  } finally { server.kill(); }
  process.exit(failed ? 1 : 0);
})();
