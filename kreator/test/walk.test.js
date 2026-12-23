import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleProject } from '../src/data/sample.js';
import { newPlay, act } from '../src/engine/play.js';
import { walker, placesNow } from '../src/engine/walk.js';
import { parseProject } from '../src/model/normalize.js';
import { remove } from '../src/model/edit.js';
import { check } from '../src/model/check.js';
import { inside } from '../src/model/geo.js';
import { prepList } from '../src/model/prep.js';
import { chronicle } from '../src/engine/chronicle.js';

const place = (p, s) => walker(p, s, p.chars[0].id).place.name;
test('wędrowiec: zaczyna od pierwszego przystanku, obchodzi wszystkie i wraca', () => {
  const p = sampleProject(), id = p.chars[0].id, r = p.routes[0]; let s = newPlay(p); const seen = [place(p, s)];
  for (let i = 0; i < r.stops.length; i++) { s = act(p, s, { type: 'walk', char: id }); seen.push(place(p, s)); }
  assert.equal(new Set(seen).size, r.stops.length); assert.equal(seen[0], 'Poczta Neli'); assert.equal(seen.at(-1), seen[0]);
  assert.match(chronicle(p, s).text, /Nela idzie dalej/);
});
test('wędrowiec: jest tylko w jednym miejscu, a stały mieszkaniec zostaje u siebie', () => {
  const p = sampleProject(), [nela, owl] = p.chars; let s = act(p, newPlay(p), { type: 'walk', char: nela.id });
  const at = placesNow(p, s); assert.deepEqual(at.filter((o) => [...o.who, ...o.guests].includes(nela.id)).map((o) => o.name), ['Dziupla Mądrusia']);
  assert.ok(at.find((o) => o.name === 'Dziupla Mądrusia').who.includes(owl.id));
});
test('wędrowiec: omija ukryte miejsce do chwili odkrycia, a stary zapis gry nadal działa', () => {
  const p = sampleProject(), id = p.chars[0].id, r = p.routes[0], den = p.places.find((o) => o.name === 'Lisia Nora'); den.hidden = true;
  let s = JSON.parse(JSON.stringify(newPlay(p))); delete s.walk; const go = () => { s = act(p, s, { type: 'walk', char: id }); return place(p, s); };
  assert.equal(go(), 'Dziupla Mądrusia'); assert.equal(go(), 'Jaskinia Skarpetnika');
  s = { ...s, revealed: { [den.id]: true } }; for (let i = 1; i < r.stops.length; i++) go(); assert.equal(place(p, s), 'Lisia Nora');
  assert.equal(act(p, s, { type: 'walk', char: 'nikt' }).walk, s.walk);
});
test('wędrowiec: usunięte miejsce znika z trasy, usunięta postać zostawia samą drogę', () => {
  const p = sampleProject(), r = p.routes[0], n = r.stops.length; remove(p, 'places', r.stops[1].place); assert.equal(r.stops.length, n - 1);
  assert.deepEqual(parseProject(JSON.stringify(p)).fixes, []);
  remove(p, 'chars', p.chars[0].id); assert.equal(r.who, ''); assert.ok(placesNow(p, newPlay(p)).every((o) => !o.guests.length));
  const old = sampleProject(); delete old.routes[0].who; delete old.routes[0].stops; assert.deepEqual(parseProject(JSON.stringify(old)).project.routes[0].stops, []);
  const bad = sampleProject(); bad.routes[0].stops.push({ id: 'x', place: 'nie-ma' }, 7); assert.equal(parseProject(JSON.stringify(bad)).project.routes[0].stops.length, n);
});
test('wędrowiec: kreator ostrzega przed trasą bez przystanków, a lista przygotowań podaje obchód', () => {
  const p = sampleProject(); assert.match(JSON.stringify(prepList(p)), /Nela wędruje.*Poczta Neli → Dziupla/);
  p.routes[0].stops.length = 1; assert.ok(check(p).some((x) => /brakuje przystanków/.test(x.text)));
});
test('przykład: lisek i wilczek dają tropy, a każdy podejrzany zna na nie odpowiedź', () => {
  const p = sampleProject(), clues = p.items.filter((i) => i.kind === 'clue'), end = p.quests.flatMap((q) => q.steps).find((s) => s.kind === 'finale'), who = (n) => p.chars.find((c) => c.name === n).id;
  assert.equal(clues.length, 8); for (const x of end.suspects) assert.deepEqual(clues.filter((c) => !x.answers.some((a) => a.clue === c.id)).map((c) => c.name), []);
  assert.ok(!end.suspects.some((x) => [who('Lisek Drzemek'), who('Lunek')].includes(x.who)));
  for (const o of p.places) { const m = p.maps[0]; assert.ok(o.pos[0] > 0 && o.pos[0] < m.height && o.pos[1] > 0 && o.pos[1] < m.width); assert.ok(!p.areas.some((a) => a.nogo && inside(o.pos, a.points))); }
});
