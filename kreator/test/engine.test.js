import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, make, step, option, cond, effect, variable, node, reply, prop, phase, intent, END } from '../src/model/schema.js';
import { parseProject } from '../src/model/normalize.js';
import { remove, duplicate, usedIn, removeLinked, resizeBoard } from '../src/model/edit.js';
import { check } from '../src/model/check.js';
import { newPlay, act, stepNow, hero } from '../src/engine/play.js';
import { explore } from '../src/engine/explore.js';
import { power } from '../src/engine/meet.js';
import { sampleProject } from '../src/data/sample.js';

const run = (p, play, ...as) => as.reduce((s, a) => act(p, s, a), play);
const quest = (steps, more = {}) => make.quests({ id: 'q', name: 'Q', main: true, steps, ...more });
const base = (steps, more) => newProject({ quests: [quest(steps, more)] });
const at = (p, s, q = 'q') => stepNow(p, s, q)?.id;
const stops = (p, o) => check(p, o).filter((x) => x.level === 'stop').map((x) => x.text).join('\n');
const warns = (p, o) => check(p, o).filter((x) => x.level === 'warn').map((x) => x.text).join('\n');

test('misja idzie po kolei, pomija kroki z warunkiem i kończy przygodę', () => {
  const v = variable({ id: 'v' });
  const p = base([step({ id: 'a' }), step({ id: 'b', needs: [cond({ ref: 'v' })] }), step({ id: 'c', kind: 'end' })]); p.vars.push(v);
  let s = newPlay(p); assert.equal(at(p, s), 'a');
  s = run(p, s, { type: 'done', quest: 'q' }); assert.equal(at(p, s), 'c');
  s = run(p, s, { type: 'done', quest: 'q' }); assert.deepEqual(s.over, { quest: 'q', ending: 'c' });
  p.quests[0].steps[0].effects = [effect({ ref: 'v' })];
  assert.equal(at(p, run(p, newPlay(p), { type: 'done', quest: 'q' })), 'b');
});
test('zła odpowiedź uruchamia scenkę, daje Iskrę i nie blokuje', () => {
  const p = base([step({ id: 'a', kind: 'riddle', options: [option({ id: 'z', text: 'kamień', scene: 'Kamień się budzi.' }), option({ id: 'd', text: 'cień', good: true, next: 'c' })] }), step({ id: 'b' }), step({ id: 'c' })]);
  let s = newPlay(p); const sparks = s.sparks;
  s = run(p, s, { type: 'done', quest: 'q' }); assert.equal(at(p, s), 'a', 'zagadki nie da się po prostu odhaczyć');
  s = run(p, s, { type: 'answer', quest: 'q', option: 'z' }); assert.equal(at(p, s), 'a'); assert.equal(s.scene.text, 'Kamień się budzi.'); assert.equal(s.sparks, sparks + 1);
  s = run(p, s, { type: 'answer', quest: 'q', option: 'd' }); assert.equal(at(p, s), 'c');
});
test('rozgałęzienia, koniec bez zakończenia i druga misja uruchamiana skutkiem', () => {
  const p = base([step({ id: 'a', kind: 'choice', options: [option({ id: '1', text: 'x', next: END }), option({ id: '2', text: 'y', next: 'c', effects: [effect({ kind: 'quest', ref: 'r' })] })] }), step({ id: 'b' }), step({ id: 'c' })]);
  p.quests.push(make.quests({ id: 'r', auto: false, steps: [step({ id: 'r1' })] }));
  assert.equal(run(p, newPlay(p), { type: 'answer', quest: 'q', option: '1' }).quests.q.state, 'done');
  const s = run(p, newPlay(p), { type: 'answer', quest: 'q', option: '2' }); assert.equal(at(p, s), 'c'); assert.equal(at(p, s, 'r'), 'r1');
});
test('krok odkrywa ukryte miejsce, przedmiot znika po ostatnim użyciu', () => {
  const p = base([step({ id: 'a', kind: 'find', ref: 'i', place: 'm' }), step({ id: 'b' })]);
  p.places.push(make.places({ id: 'm', map: p.mainMap, pos: [1, 1], hidden: true })); p.items.push(make.items({ id: 'i', effect: 'hint', uses: 2 }));
  let s = newPlay(p); assert.ok(s.revealed.m);
  s = run(p, s, { type: 'done', quest: 'q' }); assert.equal(s.items.i, 2);
  s = run(p, s, { type: 'use', item: 'i' }); assert.equal(s.items.i, 1); s = run(p, s, { type: 'use', item: 'i' }); assert.ok(!('i' in s.items));
});
test('plotka trafia tylko do pierwszej spotkanej postaci', () => {
  const p = base([step({ id: 'a', rumor: 'Zjedli minę!' }), step({ id: 'b' })]); p.chars.push(make.chars({ id: 'x' }), make.chars({ id: 'y' }));
  let s = run(p, newPlay(p), { type: 'done', quest: 'q' }, { type: 'talk', char: 'x' }); assert.equal(s.talk.rumor, 'Zjedli minę!');
  s = run(p, s, { type: 'bye' }, { type: 'talk', char: 'y' }); assert.equal(s.talk.rumor, '');
});
test('rozmowa wybiera pierwszą pasującą wypowiedź', () => {
  const p = base([step({ id: 'a' })]); p.vars.push(variable({ id: 'v' }));
  p.chars.push(make.chars({ id: 'x', talk: [node({ id: '1', entry: true, needs: [cond({ ref: 'v' })] }), node({ id: '2', entry: true, options: [reply({ id: 'o', next: '3', effects: [effect({ ref: 'v' })] })] }), node({ id: '3' })] }));
  let s = run(p, newPlay(p), { type: 'talk', char: 'x' }); assert.equal(s.talk.node, '2');
  s = run(p, s, { type: 'reply', option: 'o' }); assert.equal(s.talk.node, '3'); s = run(p, s, { type: 'bye' }, { type: 'talk', char: 'x' }); assert.equal(s.talk.node, '1');
});

const fight = () => {
  const p = base([step({ id: 'a', kind: 'meet', ref: 'b' }), step({ id: 'z' })]);
  const path = (t) => ({ idea: t, reaction: `${t}!`, ending: `koniec ${t}` });
  p.items.push(make.items({ id: 'jagoda', effect: 'calm', power: 1, uses: 1 }), make.items({ id: 'tarcza', effect: 'shield', uses: 0 }));
  p.enemies.push(make.enemies({ id: 'e', mood: 8, weakTo: ['jagoda'], repeatLine: 'Znowu?', intents: [intent({ says: 'A', does: 'a', effect: 'heart' }), intent({ says: 'B', does: 'b', effect: 'mood' })], paths: { heart: path('serce'), trick: path('spryt'), brave: path('odwaga') } }));
  p.boards.push(make.boards({ id: 'b', enemy: 'e', cells: { '1,2': 'wall' }, props: [prop({ id: 'p', pos: [2, 1], power: 2, path: 'trick' })], phases: [phase({ id: 'f', at: 3, says: 'Wzdycham.', likes: 'brave' })] }));
  const s = act(p, newPlay(p, { heroes: [hero({ id: 'h', gift: 'heart' })] }), { type: 'meet', board: 'b', quest: 'q' });
  return { p, s };
};
const idea = (path, result = 1, more = {}) => ({ type: 'idea', path, result, ...more });
test('spotkanie: dar, powtórka, Iskry i blokada', () => {
  const { p, s } = fight();
  assert.equal(power(p, s, idea('heart', 1, { hero: 'h' })), 2);
  let t = act(p, s, idea('heart', 2, { hero: 'h' })); assert.equal(t.meet.mood, 5); assert.equal(t.heroes[0].stars, 1);
  t = act(p, t, idea('heart', 2)); assert.equal(t.meet.mood, 4); assert.equal(t.meet.says, 'Znowu?');
  t = act(p, t, idea('trick', 0)); assert.equal(t.meet.mood, 4); assert.equal(t.sparks, 2);
  t = act(p, t, idea('trick', 0, { spark: true })); assert.equal(t.meet.mood, 3); assert.equal(t.sparks, 1); assert.equal(t.meet.says, 'Wzdycham.');
  assert.equal(power(p, t, idea('brave')), 2, 'faza wzmacnia odwagę');
  t = act(p, t, { type: 'foe' }); assert.equal(t.meet.lock, 'heart'); assert.equal(act(p, t, idea('heart')).meet.mood, 3);
  t = act(p, t, { type: 'foe' }); assert.equal(t.meet.mood, 4); assert.equal(t.meet.lock, '');
});
test('spotkanie: słabość, osłona, otoczenie i ściany', () => {
  let { p, s } = fight();
  s = run(p, s, { type: 'take', item: 'jagoda' }, { type: 'take', item: 'tarcza' }, { type: 'use', item: 'jagoda' }); assert.equal(s.meet.mood, 6); assert.ok(!('jagoda' in s.items));
  s = run(p, s, { type: 'use', item: 'tarcza' }, { type: 'foe' }); assert.equal(s.meet.lock, ''); assert.ok('tarcza' in s.items);
  assert.equal(act(p, s, { type: 'prop', prop: 'p' }).meet.mood, 6, 'za daleko');
  s = run(p, s, { type: 'move', who: 'team', x: 1, y: 2 }); assert.deepEqual(s.meet.team, [0, 2], 'mur');
  s = run(p, s, { type: 'move', who: 'team', x: 1, y: 1 }, { type: 'prop', prop: 'p' }, { type: 'prop', prop: 'p' }); assert.equal(s.meet.mood, 4);
});
test('spotkanie: zakończenie zależy od najczęstszej drogi i prowadzi misję dalej', () => {
  let { p, s } = fight();
  s = run(p, s, idea('brave', 2), idea('heart', 2), idea('brave', 2), idea('trick', 2)); assert.equal(s.meet.won, 'brave'); assert.equal(s.meet.says, 'koniec odwaga');
  s = act(p, s, { type: 'leave' }); assert.equal(at(p, s), 'z'); assert.equal(s.met.e, 'brave');
  const q = run(p, fight().s, { type: 'kind' }, { type: 'leave' }); assert.equal(q.met.e, 'kind'); assert.equal(at(p, q), 'z');
  assert.equal(at(p, run(p, fight().s, { type: 'leave' })), 'a', 'przerwane spotkanie zostaje w misji');
});
test('stan rozgrywki przechodzi przez JSON', () => { const { p, s } = fight(); assert.deepEqual(act(p, JSON.parse(JSON.stringify(s)), idea('brave')), act(p, s, idea('brave'))); });

test('sprawdzanie: ślepe zaułki, pętle, braki i nieosiągalne warunki', () => {
  assert.match(stops(base([])), /nie ma kroków/);
  assert.match(stops(base([step({ id: 'a', kind: 'go' })])), /nie wybrano miejsca/);
  assert.match(stops(base([step({ id: 'a', next: 'b' }), step({ id: 'b', next: 'a' })])), /krąży w kółko/);
  assert.match(warns(base([step({ id: 'a', next: 'c' }), step({ id: 'b' }), step({ id: 'c' })])), /krok 2: żadna droga/);
  assert.match(stops(base([step({ kind: 'riddle', options: [option({ text: 'x' })] })])), /dobrej odpowiedzi/);
  const p = base([step({ id: 'a' }), step({ id: 'b', needs: [cond({ ref: 'v' })] })]); p.vars.push(variable({ id: 'v' }));
  assert.match(warns(p), /nigdy się nie spełni/); assert.match(warns(p, { runs: true }), /krok 2: przeszedłem wszystkie drogi/);
  const c = base([step({ id: 'a', kind: 'choice', options: [1, 2].map(() => option({ text: 'x', needs: [cond({ ref: 'v' })] })) })]); c.vars.push(variable({ id: 'v' }));
  assert.match(stops(c, { runs: true }), /może utknąć/);
});
test('usuwanie i kopiowanie pilnuje połączeń', () => {
  const p = sampleProject(), clue = p.items[0].id, main = p.quests.find((q) => q.main);
  assert.ok(usedIn(p, clue).some((u) => u.coll === 'quests'));
  const id = duplicate(p, 'quests', main.id), copy = p.quests.find((q) => q.id === id), ids = new Set(copy.steps.map((s) => s.id));
  assert.ok(main.steps.every((s) => !ids.has(s.id))); assert.ok(copy.steps.every((s) => !s.suspects.some((x) => main.steps.some((y) => y.suspects.some((z) => z.id === x.id)))));
  for (const c of ['items', 'chars', 'enemies', 'boards', 'places', 'recipes']) for (const o of [...p[c]]) remove(p, c, o.id);
  const { project, fixes } = parseProject(JSON.stringify(p)); assert.deepEqual(fixes, []); assert.deepEqual(project, p);
  const l = [step({ id: 'a', next: 'b' }), step({ id: 'b', next: 'd' }), step({ id: 'c' }), step({ id: 'd' })]; removeLinked(l, 'b'); assert.equal(l[0].next, 'd');
  const b = make.boards({ foe: [5, 4], cells: { '5,4': 'wall', '1,1': 'bush' } }); resizeBoard(b, 3, 3); assert.deepEqual([b.foe, b.cells], [[2, 2], { '1,1': 'bush' }]);
});
test('uszkodzona misja z pliku nie psuje projektu', () => {
  const p = sampleProject(), raw = JSON.parse(JSON.stringify(p)); raw.quests.unshift(raw.quests.splice(1, 1)[0]);
  raw.recipes[0].parts = [1, 'nikt', raw.items[0].id, raw.items[0].id]; raw.recipes[0].effects = 'x'; raw.quests[0].steps.find((s) => s.kind === 'finale').suspects[0].answers = [null, { clue: 'nikt' }]; raw.venue = 'kosmos';
  raw.quests[0].steps[0].options = 5; raw.quests[0].steps[1].kind = 'magia'; raw.quests[0].steps[2].ref = 'nikt'; raw.quests[0].steps[3].effects = [{ kind: 'constructor' }, null]; raw.chars[0].talk = [{ options: [{ next: 'x' }] }]; raw.boards[0].cells = { 'a,b': 'wall', '1,1': 'toString' }; raw.boards[0].props = 'x'; raw.vars = [1];
  const { project: q, fixes } = parseProject(JSON.stringify(raw)); assert.ok(fixes.length); assert.deepEqual(q.boards[0].cells, {}); assert.equal(q.chars[0].talk[0].options[0].next, ''); assert.equal(q.venue, 'out'); assert.deepEqual(q.recipes[0].parts, [raw.items[0].id]); assert.deepEqual(q.quests[0].steps.find((s) => s.kind === 'finale').suspects[0].answers.map((a) => a.clue), ['']);
  check(q, { runs: true }); newPlay(q);
});
test('przykład: da się dojść do każdego zakończenia i nie ma błędów', () => {
  const p = sampleProject(), t = Date.now(), r = explore(p);
  assert.ok(r.full, 'przejrzano wszystko'); assert.equal(r.stuck, null); assert.equal(r.finished.size, 5);
  assert.equal(r.endings.size, p.quests.flatMap((q) => q.steps).filter((s) => s.kind === 'end').length);
  assert.deepEqual(check(p, { runs: true }).filter((x) => x.level !== 'tip').map((x) => x.text), []);
  assert.ok(Date.now() - t < 8000);
});
test('szkic misji zawsze daje się przejść', async () => {
  const { draftQuest } = await import('../src/model/draft.js');
  for (let seed = 1; seed < 30; seed++) {
    let x = seed; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    const p = sampleProject(); p.quests = []; p.boards = []; p.chars.forEach((c) => { c.talk = []; });
    assert.ok(draftQuest(p, rnd)); const r = explore(p); assert.equal(r.endings.size, 1); assert.equal(stops(p, { runs: true }), '');
    assert.deepEqual(parseProject(JSON.stringify(p)).fixes, []);
  }
  assert.equal(draftQuest(newProject()), null);
});
