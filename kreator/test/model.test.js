import test from 'node:test';
import assert from 'node:assert/strict';
import { produce } from 'immer';
import { newProject, make, FORMAT } from '../src/model/schema.js';
import { normalize, parseProject, ProjectError } from '../src/model/normalize.js';
import { add, remove, duplicate, station, usedIn, addAsset, pruneAssets } from '../src/model/edit.js';
import { check } from '../src/model/check.js';
import { inside, meters } from '../src/model/geo.js';
import { project, open, change, undo, redo, canUndo, canRedo } from '../src/state/store.js';

const world = () => {
  const p = newProject();
  const c = add(p, 'chars', { name: 'Nela' }), e = add(p, 'enemies', { name: 'Skarpetnik' }), i = add(p, 'items', { name: 'Jagoda' });
  const a = add(p, 'places', { map: p.mainMap, pos: [52, 21], who: [c, e], items: [i] });
  p.enemies[0].weakTo = [i];
  return { p, c, e, i, a };
};

test('projekt przechodzi przez zapis i odczyt bez zmian', () => {
  const { p } = world();
  const r = parseProject(JSON.stringify(p));
  assert.deepEqual(r.project, p);
  assert.deepEqual(r.fixes, []);
});
test('obcy, uszkodzony i nowszy plik dają czytelny błąd', () => {
  for (const t of ['', '[]', 'null', '{"format":"x"}', JSON.stringify({ format: FORMAT }), JSON.stringify({ format: FORMAT, version: 99 })]) assert.throws(() => parseProject(t), ProjectError);
});
test('uszkodzone fragmenty są naprawiane, a nie psują całości', () => {
  const { p, c } = world();
  const raw = JSON.parse(JSON.stringify(p));
  raw.places.push({ name: 'bez pozycji' }, { id: 'x', name: 'zła mapa', map: 'nie ma', pos: [1, 2], who: ['duch', c, 7] });
  raw.areas = [{ points: [[1, 2]] }, 5, null];
  raw.enemies[0].mood = 900; raw.enemies[0].paths = 'źle';
  raw.assets = { a: { data: 'data:text/html,<script>' }, b: { name: 'ok', data: 'data:image/png;base64,AA' } };
  raw.chars[0].image = 'a'; raw.chars[0].nowePole = 'zostaje';
  const { project: q, fixes } = normalize(raw);
  assert.equal(q.places.length, 2);
  assert.equal(q.places[1].map, q.mainMap);
  assert.deepEqual(q.places[1].who, [c]);
  assert.equal(q.areas.length, 0);
  assert.equal(q.enemies[0].mood, 12);
  assert.equal(q.enemies[0].paths.heart.idea, '');
  assert.deepEqual(Object.keys(q.assets), ['b']);
  assert.equal(q.chars[0].image, '');
  assert.equal(q.chars[0].nowePole, 'zostaje');
  assert.ok(fixes.length >= 3);
});
test('powtórzone identyfikatory dostają nowe', () => {
  const { p } = world(); p.chars.push({ ...p.chars[0] });
  const q = normalize(p).project;
  assert.notEqual(q.chars[0].id, q.chars[1].id);
});
test('usunięcie czyści odwołania', () => {
  const { p, c, i } = world();
  assert.equal(usedIn(p, i).length, 2);
  remove(p, 'chars', c); remove(p, 'items', i);
  assert.equal(p.places[0].who.length, 1);
  assert.deepEqual([p.places[0].items, p.enemies[0].weakTo], [[], []]);
});
test('usunięcie mapy zabiera jej miejsca, ostatniej mapy nie da się usunąć', () => {
  const { p } = world();
  assert.equal(remove(p, 'maps', p.mainMap), false);
  const second = add(p, 'maps', { name: 'Dom', kind: 'plan' });
  assert.equal(remove(p, 'maps', p.mainMap), true);
  assert.equal(p.mainMap, second); assert.equal(p.places.length, 0);
});
test('kopia jest niezależna i ma kolejną nazwę', () => {
  const { p, e } = world();
  const id = duplicate(p, 'enemies', e); p.enemies[1].paths.heart.idea = 'inne';
  assert.equal(p.enemies[1].id, id); assert.equal(p.enemies[1].name, 'Skarpetnik 2'); assert.equal(p.enemies[0].paths.heart.idea, '');
});
test('postać stoi w jednym miejscu', () => {
  const { p, c, a } = world(); const b = add(p, 'places', { map: p.mainMap, pos: [52, 21.01] });
  station(p, c, b); assert.ok(!p.places.find((o) => o.id === a).who.includes(c)); assert.deepEqual(p.places[1].who, [c]);
  station(p, c, ''); assert.equal(usedIn(p, c).length, 0);
});
test('nieużywane obrazki są usuwane', () => {
  const { p } = world(); const a = addAsset(p, 'a', 'data:image/png;base64,AA'); addAsset(p, 'b', 'data:image/png;base64,AA');
  p.chars[0].image = a; pruneAssets(p); assert.deepEqual(Object.keys(p.assets), [a]);
});
test('sprawdzanie wykrywa zakazany obszar, GPS w domu i brak drogi', () => {
  const { p } = world();
  p.areas.push(make.areas({ map: p.mainMap, nogo: true, points: [[51, 20], [51, 22], [53, 22], [53, 20]] }));
  p.maps.push(make.maps({ id: 'dom', kind: 'plan' })); p.places.push(make.places({ map: 'dom', trigger: 'gps' }));
  const stops = check(p).filter((x) => x.level === 'stop').map((x) => x.text).join();
  assert.match(stops, /zakazanym/); assert.match(stops, /GPS tam nie działa/); assert.match(stops, /drogi do zwycięstwa/);
});
test('geometria', () => {
  assert.ok(Math.abs(meters([52, 21], [52.001, 21]) - 111.2) < 1);
  assert.ok(inside([1, 1], [[0, 0], [0, 2], [2, 2], [2, 0]])); assert.ok(!inside([3, 1], [[0, 0], [0, 2], [2, 2], [2, 0]]));
});
test('cofanie łączy pisanie w jednym polu i zachowuje stare stany', () => {
  open(newProject());
  change((d) => { d.name = 'A'; }, 'n'); change((d) => { d.name = 'AB'; }, 'n'); change((d) => { d.summary = 'x'; }, 's');
  undo(); assert.equal(project.value.name, 'AB'); undo(); assert.equal(project.value.name, 'Nowa przygoda'); assert.ok(!canUndo.value);
  redo(); redo(); assert.equal(project.value.summary, 'x'); assert.ok(!canRedo.value);
  undo(); change((d) => { d.players = 5; }); assert.ok(!canRedo.value);
  const before = project.value; change(() => {}); assert.equal(project.value, before);
});
test('zmiana nie mutuje zapisanego stanu', () => {
  const { p } = world(); const frozen = JSON.stringify(p); produce(p, (d) => { remove(d, 'places', d.places[0].id); }); assert.equal(JSON.stringify(p), frozen);
});
test('przykład i biblioteka są poprawne i dają się zagrać', async () => {
  const { sampleProject } = await import('../src/data/sample.js');
  const { LIBRARY } = await import('../src/data/library.js');
  const p = sampleProject(), { project: q, fixes } = parseProject(JSON.stringify(p));
  assert.deepEqual(q, p); assert.deepEqual(fixes, []);
  assert.deepEqual(check(p).filter((x) => x.level !== 'tip'), []);
  for (const [coll, list] of Object.entries(LIBRARY)) for (const o of list) for (const k of Object.keys(o)) assert.ok(k in make[coll](), `${coll}.${o.name}.${k}`);
});
test('każda postać daje poprawny rysunek', async () => {
  const { faceSvg, SHAPES, HATS } = await import('../src/ui/face.js');
  for (const shape of Object.keys(SHAPES)) for (const hat of Object.keys(HATS)) assert.doesNotMatch(faceSvg({ shape, hat, color: '#8f7bea' }), /NaN|undefined/);
  assert.doesNotMatch(faceSvg({ shape: '<x>', color: '"><script>' }), /script/);
});
