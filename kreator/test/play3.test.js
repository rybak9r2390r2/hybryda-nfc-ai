import test from 'node:test';
import assert from 'node:assert/strict';
import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { newProject, make, step } from '../src/model/schema.js';
import { sampleProject } from '../src/data/sample.js';
import { newPlay, act, hero, stepNow } from '../src/engine/play.js';
import { chronicle, names } from '../src/engine/chronicle.js';
import { prepList, placesInOrder } from '../src/model/prep.js';
import { placeMark, shortCode, readMark } from '../src/model/code.js';
import { side } from '../src/model/geo.js';
import { dealMissions, MISSIONS } from '../src/data/missions.js';
import { parseProject } from '../src/model/normalize.js';

test('kod QR miejsca da się odczytać i prowadzi do tego samego miejsca', () => {
  const p = sampleProject(), o = p.places[0], q = qrcode(0, 'M'); q.addData(placeMark(o)); q.make();
  const n = q.getModuleCount(), k = 6, size = (n + 8) * k, px = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const r = Math.floor(y / k) - 4, c = Math.floor(x / k) - 4; if (r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c)) px.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3); }
  assert.equal(readMark(p, jsQR(px, size, size).data), o);
});
test('krótki kod: małe litery i spacje działają, obcy i niejednoznaczny nie', () => {
  const p = newProject({ places: [make.places({ id: 'abcd11' }), make.places({ id: 'abcd22' })] });
  assert.equal(shortCode(p, p.places[0]), 'ABCD1'); assert.equal(readMark(p, ' abcd1 '), p.places[0]);
  for (const t of ['abcd', 'abc', '', 'https://example.com', 'zzzzzz']) assert.equal(readMark(p, t), null, t);
});
test('kierunki świata', () => {
  const a = [52, 21];
  assert.equal(side(a, [53, 21]), 'północ'); assert.equal(side(a, [52, 22]), 'wschód'); assert.equal(side(a, [51, 21]), 'południe'); assert.equal(side(a, [52, 20]), 'zachód'); assert.equal(side(a, [52.0615, 21.1]), 'północny wschód');
});
test('tajne misje: każde dziecko dostaje inną, własne mają pierwszeństwo', () => {
  assert.equal(new Set(dealMissions([], 8)).size, 8); assert.ok(dealMissions([], 1).every((m) => MISSIONS.includes(m)));
  assert.deepEqual(dealMissions(['Moja', ' '], 2), ['Moja', '']);
});
test('lista rzeczy z przykładu: każda rzecz raz, po każdym schowaniu jest sprzątanie', () => {
  const g = Object.fromEntries(prepList(sampleProject()).map((x) => [x.id, x.list]));
  assert.equal(new Set(g.pack.map((x) => x.text)).size, g.pack.length); assert.equal(g.hide.filter((x) => x.id[0] !== 'r').length, g.clean.length); assert.ok(g.play.some((x) => x.text.startsWith('Skarpetnik')));
  for (const l of Object.values(g)) assert.equal(new Set(l.map((x) => x.id)).size, l.length);
  assert.ok(prepList(newProject()).length); assert.equal(placesInOrder(sampleProject())[0].name.length > 0, true);
});
test('kronika opowiada, co się wydarzyło, i nie zdradza niczego z „tylko dla Ciebie”', () => {
  const p = sampleProject(); let s = newPlay(p, { heroes: [hero({ name: 'Ola' }), hero({ name: 'Staś' })] });
  for (let i = 0; i < 60 && !s.over; i++) { const q = p.quests.find((x) => x.main), st = stepNow(p, s, q.id); s = s.scene ? act(p, s, { type: 'scene' }) : !st ? act(p, s, { type: 'done', quest: p.quests[0].id }) : act(p, s, st.kind === 'finale' ? { type: 'accuse', quest: q.id, suspect: st.suspects.find((x) => x.guilty).id } : st.options.length ? { type: 'answer', quest: q.id, option: (st.options.find((o) => o.good) || st.options[0]).id } : st.kind === 'meet' ? { type: 'skip', quest: q.id } : { type: 'done', quest: q.id }); }
  assert.ok(s.over); const c = chronicle(p, s);
  assert.match(c.text, /Ola i Staś/); assert.match(c.text, /Na mapie czekało miejsce/); assert.doesNotMatch(c.text, /undefined|null|\s{3,}|\.\./);
  for (const x of [...p.places, ...p.chars, ...p.quests.flatMap((q) => q.steps)]) if (x.secret) assert.ok(!c.text.includes(x.secret));
  assert.ok(chronicle(p, newPlay(p)).text); assert.equal(names(['A', 'B', 'C']), 'A, B i C');
});
test('stary plik bez tajnych misji wczytuje się bez strat', () => {
  const p = JSON.parse(JSON.stringify(sampleProject())); delete p.missions;
  assert.deepEqual(parseProject(JSON.stringify(p)).project.missions, []);
});
