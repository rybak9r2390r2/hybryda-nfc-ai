import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, make, step, option, node, reply, cond, effect, variable, suspect, answer, spot } from '../src/model/schema.js';
import { sampleProject } from '../src/data/sample.js';
import { newPlay, act, stepNow } from '../src/engine/play.js';
import { explore } from '../src/engine/explore.js';
import { check } from '../src/model/check.js';
import { whenStarts, suspects } from '../src/model/tell.js';
import { prepList } from '../src/model/prep.js';

const run = (p, s, ...list) => list.reduce((x, a) => act(p, x, a), s);
const warns = (p) => check(p).filter((x) => x.level !== 'tip').map((x) => x.text).join('\n');

test('reakcja pada od razu, a powrót do tych samych pytań nie powtarza wypowiedzi', () => {
  const p = newProject(), n = node({ id: 'n', entry: true, says: 'Pytajcie.' });
  n.options.push(reply({ id: 'a', text: 'A?', reaction: 'Aaa.', next: 'n' }), reply({ id: 'b', text: 'B?', reaction: 'Pa, B.' }), reply({ id: 'c', text: 'C?' }));
  p.chars.push(make.chars({ id: 'x', talk: [n] }));
  let s = run(p, newPlay(p), { type: 'talk', char: 'x' }, { type: 'reply', option: 'a' });
  assert.equal(s.talk.said, 'Aaa.'); assert.equal(s.talk.same, true); assert.equal(s.talk.node, 'n'); assert.deepEqual(s.talk.used, ['a']); assert.ok(s.asked.x);
  s = act(p, s, { type: 'reply', option: 'b' }); assert.equal(s.talk.over, true); assert.equal(s.talk.said, 'Pa, B.');
  assert.match(warns(p), /brakuje reakcji na „C\?”/);
});
test('sprawdzanie zauważa, że różne odpowiedzi brzmią tak samo', () => {
  const p = newProject(); p.chars.push(make.chars({ id: 'x', talk: [node({ entry: true, options: [reply({ text: 'A', next: 'z' }), reply({ text: 'B', next: 'z', reaction: 'Tak!' })] }), node({ id: 'z' })] }));
  assert.match(warns(p), /do tych samych słów. Dodaj reakcję na „A”/);
});
const forge = () => {
  const p = newProject(); p.items.push(...['kij', 'sznur', 'magnes', 'kamień', 'wędka'].map((id) => make.items({ id, name: id })));
  p.recipes.push(make.recipes({ id: 'r', parts: ['kij', 'sznur', 'magnes'], result: 'wędka', miss: 'Pyrk.' }));
  p.quests.push(make.quests({ id: 'q', main: true, steps: [step({ id: 'a', kind: 'make', ref: 'r' }), step({ id: 'b' })] }));
  return p;
};
const have = (p, ...ids) => ids.reduce((s, item) => act(p, s, { type: 'take', item }), newPlay(p));
test('przepis: zły zestaw niczego nie zabiera, dobry daje nową rzecz i prowadzi misję dalej', () => {
  const p = forge(); let s = have(p, 'kij', 'sznur', 'magnes', 'kamień');
  for (const items of [['kij'], ['kij', 'kij'], ['kij', 'brak']]) assert.equal(act(p, s, { type: 'combine', items }), s);
  s = act(p, s, { type: 'combine', items: ['kij', 'kamień'] }); assert.equal(s.scene.text, 'Pyrk.'); assert.equal(Object.keys(s.items).length, 4);
  s = act(p, s, { type: 'combine', items: ['magnes', 'kij', 'sznur'] }); assert.deepEqual(Object.keys(s.items).sort(), ['kamień', 'wędka']); assert.equal(stepNow(p, s, 'q').id, 'b');
  assert.equal(stepNow(p, run(p, newPlay(p), { type: 'done', quest: 'q' }), 'q').id, 'b', 'zrobione naprawdę też wystarcza');
});
test('rzecz zrobiona wcześniej nie wraca jako kłopot', () => {
  const p = forge(); p.quests[0].auto = false;
  assert.equal(stepNow(p, run(p, have(p, 'kij', 'sznur', 'magnes'), { type: 'combine', items: ['kij', 'sznur', 'magnes'] }, { type: 'start', quest: 'q' }), 'q').id, 'b');
});
test('finał: trop zdradza tajemnicę, pomyłka daje podpowiedź, winny kończy zagadkę', () => {
  const p = newProject(); p.items.push(make.items({ id: 't', kind: 'clue' })); p.chars.push(make.chars({ id: 'x', name: 'Ixa' }), make.chars({ id: 'y', name: 'Igrek' }));
  const x = suspect({ id: 'sx', who: 'x', excuse: 'Nie wiem.', accused: 'Spałam!', answers: [answer({ clue: 't', text: 'Dobrze, powiem.', right: true })] }), y = suspect({ id: 'sy', who: 'y', guilty: true, accused: 'Tak, to ja.' });
  p.quests.push(make.quests({ id: 'q', main: true, steps: [step({ id: 'f', kind: 'finale', suspects: [x, y], hints: ['Druga litera.'] }), step({ id: 'e', kind: 'end' })] }));
  let s = newPlay(p); const show = (id) => ({ type: 'show', quest: 'q', suspect: id, clue: 't' }), blame = (id) => ({ type: 'accuse', quest: 'q', suspect: id });
  assert.equal(act(p, s, show('sx')), s, 'bez tropu nie ma czego pokazać');
  s = run(p, s, { type: 'take', item: 't' }, show('sy')); assert.equal(s.scene.text, 'To? Pierwsze widzę!'); assert.deepEqual(s.solved, {});
  s = act(p, s, show('sx')); assert.equal(s.scene.text, 'Dobrze, powiem.'); assert.ok(s.solved.sx);
  const sparks = s.sparks; s = act(p, s, blame('sx')); assert.equal(stepNow(p, s, 'q').id, 'f'); assert.equal(s.hints.f, 1); assert.equal(s.sparks, sparks + 1); assert.match(s.scene.tip, /Druga litera/);
  s = act(p, s, { type: 'done', quest: 'q' }); assert.equal(stepNow(p, s, 'q').id, 'f', 'finału nie da się odhaczyć');
  s = act(p, s, blame('sy')); assert.equal(stepNow(p, s, 'q').id, 'e'); assert.equal(s.scene.text, 'Tak, to ja.');
  p.quests[0].steps[0].suspects[1].guilty = false; assert.match(warns(p), /nikt nie jest winny/);
});
test('gra zapisana przed śledztwem działa dalej', () => {
  const p = sampleProject(), s = JSON.parse(JSON.stringify(newPlay(p))); for (const k of ['asked', 'made', 'solved', 'news', 'venue']) delete s[k];
  let t = run(p, s, { type: 'done', quest: p.quests[0].id }, { type: 'done', quest: p.quests[0].id }, { type: 'talk', char: p.chars[0].id }); assert.ok(t.asked[p.chars[0].id]);
  t = run(p, t, { type: 'bye' }, { type: 'done', quest: p.quests[0].id }); assert.equal(t.news.length, 1);
});
test('przykład: rozmowa z Nelą zaczyna misję, hasło działa u Kamyka, każdy ma odpowiedź na każdy trop', () => {
  const p = sampleProject(), [nela, , stone] = p.chars, say = (c, text) => ({ type: 'reply', option: c.talk.flatMap((n) => n.options).find((o) => o.text === text).id });
  let s = run(p, newPlay(p), { type: 'talk', char: nela.id }, say(nela, 'Miau!')); assert.match(s.talk.said, /po kociemu/); assert.equal(s.news.length, 0);
  s = act(p, s, say(nela, 'Pomożemy!')); assert.deepEqual(s.news, [p.quests[1].id]);
  assert.equal(run(p, newPlay(p), { type: 'done', quest: p.quests[0].id }, { type: 'done', quest: p.quests[0].id }, { type: 'talk', char: nela.id }, say(nela, 'Pomożemy!'), { type: 'bye' }).quests[p.quests[0].id].state, 'done', 'skończona rozmowa zalicza krok');
  assert.equal(act(p, act(p, newPlay(p), { type: 'talk', char: stone.id }), say(stone, 'Miau, miau, pudełko!')).talk.said, '', 'bez Neli nikt nie zna hasła');
  s = run(p, s, { type: 'bye' }, { type: 'talk', char: stone.id }, say(stone, 'Miau, miau, pudełko!')); assert.ok(p.items.find((i) => i.name === 'Kijek').id in s.items);
  const f = p.quests[1].steps.find((x) => x.kind === 'finale'), all = p.items.filter((i) => i.kind === 'clue');
  for (const x of f.suspects) { for (const i of all) assert.ok(x.answers.find((a) => a.clue === i.id)?.text, `${x.who} ${i.name}`); assert.ok(x.answers.some((a) => a.right)); }
  assert.equal(f.suspects.filter((x) => x.guilty).length, 1); assert.equal(suspects(p).length, 4);
  assert.match(whenStarts(p, p.quests[2]), /Zacznie ją: rozmowa z postacią „Nela”/);
});
test('dom i ogród: inne miejsca na liście, te same składniki', () => {
  const p = sampleProject(), text = () => JSON.stringify(prepList(p)); assert.match(text(), /Ławka przy tarasie/); assert.match(text(), /magnes, większy niż dziecięca pięść/); assert.match(text(), /metra sznurka/);
  p.venue = 'home'; assert.match(text(), /Przedpokój/); assert.doesNotMatch(text(), /Ławka przy tarasie/); assert.equal(spot({ real: 'a', prep: 'b', rainPlan: '', homePrep: '' }, 'home').real, 'a');
});

// Skrócone przechodzenie musi widzieć dokładnie to samo co zwykłe, bez żadnych skrótów.
function slow(p) {
  const steps = new Set(), endings = new Set(), finished = new Set(), clean = (s) => ({ ...s, log: [], rumors: [], news: [], scene: null, hints: {} }), key = (s) => JSON.stringify([s.quests, s.vars, s.items, s.made]), seen = new Set(), go = [clean(newPlay(p))]; seen.add(key(go[0]));
  while (go.length) {
    const s = go.pop(), todo = [];
    for (const [quest, q] of Object.entries(s.quests)) {
      if (q.state === 'done') { finished.add(quest); if (q.ending) endings.add(q.ending); continue; }
      const st = stepNow(p, s, quest); steps.add(st.id);
      if (st.kind === 'choice') st.options.forEach((o) => todo.push({ type: 'answer', quest, option: o.id })); else todo.push({ type: 'done', quest });
    }
    for (const r of p.recipes) todo.push({ type: 'combine', items: r.parts }); for (const o of p.places) for (const item of o.items) todo.push({ type: 'take', item });
    for (const a of todo) { const n = clean(act(p, s, a)), k = key(n); if (!seen.has(k)) { seen.add(k); go.push(n); } }
  }
  return { steps, endings, finished };
}
test('skróty w sprawdzaniu niczego nie gubią', () => {
  for (let seed = 1; seed <= 400; seed++) {
    let x = seed * 7919; const r = (n) => (x = (x * 16807) % 2147483647) % n, p = newProject();
    p.vars.push(variable({ id: 'v0' }), variable({ id: 'v1' })); p.items.push(...['i0', 'i1', 'i2'].map((id) => make.items({ id }))); p.recipes.push(make.recipes({ id: 'r0', parts: ['i0', 'i1'], result: 'i2', effects: r(2) ? [effect({ ref: 'v1' })] : [] }));
    p.places.push(make.places({ id: 'm', map: p.mainMap, pos: [1, 1], items: ['i0'] }));
    const eff = () => (r(3) ? [] : [[effect({ ref: `v${r(2)}` })], [effect({ kind: 'unflag', ref: `v${r(2)}` })], [effect({ kind: 'give', ref: `i${r(3)}` })], [effect({ kind: 'quest', ref: `q${r(3)}` })]][r(4)]);
    const need = () => (r(4) ? [] : [[cond({ ref: `v${r(2)}`, not: !!r(2) })], [cond({ kind: 'item', ref: `i${r(3)}`, not: !!r(2) })], [cond({ kind: 'quest', ref: `q${r(3)}` })]][r(3)]);
    for (let q = 0; q < 3; q++) p.quests.push(make.quests({ id: `q${q}`, auto: !q || !!r(2), needs: q ? need() : [], steps: Array.from({ length: 2 + r(3) }, (_, i) => { const kind = ['story', 'story', 'find', 'make', 'choice', 'end'][r(6)], next = () => (r(5) ? '' : `q${q}s${r(3)}`); return step({ id: `q${q}s${i}`, kind, ref: kind === 'find' ? `i${r(3)}` : kind === 'make' ? 'r0' : '', needs: need(), effects: eff(), next: next(), options: kind === 'choice' ? [option({ next: next(), effects: eff() }), option({ effects: eff() })] : [] }); }) }));
    const a = slow(p), b = explore(p, 1e5); assert.ok(b.full);
    for (const k of ['steps', 'endings', 'finished']) assert.deepEqual([...b[k]].sort(), [...a[k]].sort(), `ziarno ${seed}: ${k}`);
  }
});
test('przycięcie mapy przesuwa miejsca razem z obrazkiem', async () => {
  const { cropPlan } = await import('../src/model/edit.js'), p = newProject(), m = make.maps({ id: 'm', kind: 'plan', width: 1000, height: 500 }), other = make.maps({ id: 'n', kind: 'plan' }); p.maps.push(m, other);
  p.places.push(make.places({ id: 'a', map: 'm', pos: [250, 400] }), make.places({ id: 'b', map: 'm', pos: [250, 990] }), make.places({ id: 'c', map: 'n', pos: [250, 400] }));
  p.routes.push(make.routes({ id: 'r', map: 'm', points: [[250, 400], [250, 500]] }));
  cropPlan(p, m, { left: 10, right: 10, top: 0, bottom: 20 });
  assert.deepEqual([m.width, m.height], [800, 400]); const pos = (id) => p.places.find((o) => o.id === id).pos;
  assert.deepEqual(pos('a'), [150, 300]); assert.deepEqual(pos('b'), [150, 800]); assert.deepEqual(pos('c'), [250, 400]); assert.deepEqual(p.routes[0].points, [[150, 300], [150, 400]]);
});
