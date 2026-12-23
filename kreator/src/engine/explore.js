// Przechodzi przygodę wszystkimi drogami naraz i mówi, dokąd da się dojść.
import { newPlay, act, stepNow } from './play.js';
import { allowed } from './rules.js';
import { refs } from '../model/refs.js';
import { find } from '../model/edit.js';
import { END } from '../model/schema.js';

/** Numer kroku, do którego misja przejdzie sama. */
const after = (q, s) => { const j = s.next ? q.steps.findIndex((x) => x.id === s.next) : -1; return s.kind === 'end' || s.next === END ? -1 : j >= 0 ? j : q.steps.indexOf(s) + 1; };
export function explore(p, limit = 2500) {
  const asked = new Set(refs(p).filter((r) => r.rule && 'not' in r.rule).map((r) => r.id));
  // Składniki liczą się wtedy, gdy przepis coś otwiera.
  const mixes = p.recipes.filter((r) => r.parts.length > 1 && (r.effects.length || asked.has(r.result)));
  mixes.forEach((r) => r.parts.forEach((id) => asked.add(id)));
  const loose = p.places.flatMap((o) => o.items.filter((i) => asked.has(i)).map((item) => ({ item, place: o })));
  const talkers = p.chars.filter((c) => c.talk.some((n) => n.options.some((o) => o.effects.length)));
  // Do porównania stanów liczy się tylko to, o co pyta któryś warunek. Bez tego liczba stanów rośnie bez potrzeby.
  const only = (o) => Object.keys(o).filter((k) => asked.has(k)).sort().map((k) => [k, o[k]]);
  const spots = new Set(loose.map((l) => l.place.id));
  const key = (s) => JSON.stringify([Object.keys(s.quests).filter((k) => !side.has(k)).sort().map((k) => [k, s.quests[k]]), only(s.vars), only(s.items).map((x) => x[0]), only(s.trust), only(s.met), Object.keys(s.revealed).filter((k) => spots.has(k)).sort(), s.weather, Object.keys(s.made).filter((k) => loud.has(k)).sort(), s.talk?.char, s.talk?.node]);
  // Krok, którego skutków nikt nigdy nie sprawdza, nie zależy od kolejności. Wystarczy przejść go od razu, zamiast mieszać ze wszystkimi innymi drogami.
  const makers = p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'make').map((s) => s.ref));
  const loud = new Set(p.recipes.filter((r) => makers.filter((id) => id === r.id).length > 1 || mixes.includes(r) || asked.has(r.result) || r.parts.some((id) => asked.has(id))).map((r) => r.id));
  const next = (s, a) => ({ ...act(p, s, a), log: [], rumors: [], news: [], scene: null });
  const quiet = (list) => list.every((e) => !['quest', 'weather'].includes(e.kind) && !asked.has(e.ref));
  const waits = (x) => !!x && (x.needs.length > 0 || (x.kind === 'make' && loud.has(x.ref)));
  const calm = (q, s) => !asked.has(q.id) && !asked.has(s.ref) && quiet(s.effects) && !(s.kind === 'make' && loud.has(s.ref)) && !(spots.has(s.place) && find(p, 'places', s.place).hidden) && !waits(q.steps[after(q, s)]);
  const inert = (q, s, ways) => ways.length === 1 && ways[0].type !== 'answer' && calm(q, s);
  // Misja poboczna z samych spokojnych kroków niczego nie zmienia w innych, więc wystarczy przejść ją raz, osobno.
  const side = new Set(p.quests.filter((q) => q.steps.length && !waits(q.steps[0]) && q.steps.every((x) => !['riddle', 'choice', 'meet', 'finale'].includes(x.kind) && calm(q, x))).map((q) => q.id));
  const walked = new Set();
  const walk = (s) => { for (const id of side) if (s.quests[id] && !walked.has(id)) { walked.add(id); let x = s, n = 0; for (let st; (st = x.quests[id].state === 'on' && stepNow(p, x, id)) && n++ < 200;) { steps.add(st.id); x = next(x, { type: 'done', quest: id }); } if (x.quests[id].state === 'done') { finished.add(id); if (x.quests[id].ending) endings.add(x.quests[id].ending); } } };
  const seen = new Set(), steps = new Set(), endings = new Set(), finished = new Set(), queue = [newPlay(p)];
  let stuck = null;
  seen.add(key(queue[0])); walk(queue[0]);
  while (queue.length) {
    const s = queue.pop();
    const todo = []; let alone = null;
    if (s.talk) {
      const n = find(p, 'chars', s.talk.char).talk.find((x) => x.id === s.talk.node);
      n?.options.filter((o) => allowed(p, s, o.needs)).forEach((o) => todo.push({ type: 'reply', option: o.id }));
      todo.push({ type: 'bye' });
    } else {
      for (const [quest, q] of Object.entries(s.quests)) {
        if (side.has(quest)) continue;
        if (q.state === 'done') { finished.add(quest); if (q.ending) endings.add(q.ending); continue; }
        const st = stepNow(p, s, quest); if (!st) continue;
        steps.add(st.id);
        let ways;
        if (st.kind === 'riddle' || st.kind === 'choice') ways = st.options.filter((o) => (st.kind === 'choice' || o.good || o.next || o.effects.length) && allowed(p, s, o.needs)).map((o) => ({ type: 'answer', quest, option: o.id }));
        else if (st.kind === 'meet') { const b = find(p, 'boards', st.ref), e = b && find(p, 'enemies', b.enemy); ways = e ? ['heart', 'trick', 'brave', 'kind'].filter((k) => k === 'kind' || e.paths[k].idea).slice(asked.has(b.enemy) ? 0 : -1).map((path) => ({ type: 'settle', board: b.id, quest, path })) : []; }
        else if (st.kind === 'finale') ways = st.suspects.filter((x) => x.guilty).map((x) => ({ type: 'accuse', quest, suspect: x.id }));
        else ways = [{ type: 'done', quest }];
        if (!ways.length && !stuck) stuck = { quest, step: st.id };
        if (inert(find(p, 'quests', quest), st, ways)) alone ??= ways[0];
        todo.push(...ways);
      }
      for (const c of talkers) todo.push({ type: 'talk', char: c.id });
      for (const r of mixes) if (!s.made[r.id] && r.parts.every((id) => id in s.items)) todo.push({ type: 'combine', items: r.parts });
      for (const l of loose) if (!l.place.hidden || s.revealed[l.place.id]) todo.push({ type: 'take', item: l.item });
    }
    // Gdyby spokojne kroki kręciły się w kółko, wracamy do sprawdzania wszystkiego.
    if (alone && !seen.has(key(next(s, alone)))) todo.splice(0, todo.length, alone);
    for (const a of todo) {
      const n = next(s, a), k = key(n); walk(n);
      if (seen.has(k)) continue;
      if (seen.size >= limit) return { full: false, steps, endings, finished, stuck };
      seen.add(k); queue.push(n);
    }
  }
  return { full: true, steps, endings, finished, stuck };
}
