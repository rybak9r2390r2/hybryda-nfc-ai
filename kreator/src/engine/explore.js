// Przechodzi przygodę wszystkimi drogami naraz i mówi, dokąd da się dojść.
import { newPlay, act, stepNow } from './play.js';
import { allowed } from './rules.js';
import { refs } from '../model/refs.js';
import { find } from '../model/edit.js';

export function explore(p, limit = 2500) {
  const asked = new Set(refs(p).filter((r) => r.rule && 'not' in r.rule).map((r) => r.id));
  const loose = p.places.flatMap((o) => o.items.filter((i) => asked.has(i)).map((item) => ({ item, place: o })));
  const talkers = p.chars.filter((c) => c.talk.some((n) => n.options.some((o) => o.effects.length)));
  // Do porównania stanów liczy się tylko to, o co pyta któryś warunek. Bez tego liczba stanów rośnie bez potrzeby.
  const only = (o) => Object.keys(o).filter((k) => asked.has(k)).sort().map((k) => [k, o[k]]);
  const spots = new Set(loose.map((l) => l.place.id));
  const key = (s) => JSON.stringify([s.quests, only(s.vars), only(s.items).map((x) => x[0]), only(s.trust), only(s.met), Object.keys(s.revealed).filter((k) => spots.has(k)).sort(), s.weather, s.talk?.char, s.talk?.node]);
  const seen = new Set(), steps = new Set(), endings = new Set(), finished = new Set(), queue = [newPlay(p)];
  let stuck = null;
  seen.add(key(queue[0]));
  while (queue.length) {
    const s = queue.pop();
    const todo = [];
    if (s.talk) {
      const n = find(p, 'chars', s.talk.char).talk.find((x) => x.id === s.talk.node);
      n?.options.filter((o) => allowed(p, s, o.needs)).forEach((o) => todo.push({ type: 'reply', option: o.id }));
      todo.push({ type: 'bye' });
    } else {
      for (const [quest, q] of Object.entries(s.quests)) {
        if (q.state === 'done') { finished.add(quest); if (q.ending) endings.add(q.ending); continue; }
        const st = stepNow(p, s, quest); if (!st) continue;
        steps.add(st.id);
        let ways;
        if (st.kind === 'riddle' || st.kind === 'choice') ways = st.options.filter((o) => (st.kind === 'choice' || o.good || o.next || o.effects.length) && allowed(p, s, o.needs)).map((o) => ({ type: 'answer', quest, option: o.id }));
        else if (st.kind === 'meet') { const b = find(p, 'boards', st.ref), e = b && find(p, 'enemies', b.enemy); ways = e ? ['heart', 'trick', 'brave', 'kind'].filter((k) => k === 'kind' || e.paths[k].idea).map((path) => ({ type: 'settle', board: b.id, quest, path })) : []; }
        else ways = [{ type: 'done', quest }];
        if (!ways.length && !stuck) stuck = { quest, step: st.id };
        todo.push(...ways);
      }
      for (const c of talkers) todo.push({ type: 'talk', char: c.id });
      for (const l of loose) if (!l.place.hidden || s.revealed[l.place.id]) todo.push({ type: 'take', item: l.item });
    }
    for (const a of todo) {
      const n = { ...act(p, s, a), log: [], rumors: [], scene: null }, k = key(n);
      if (seen.has(k)) continue;
      if (seen.size >= limit) return { full: false, steps, endings, finished, stuck };
      seen.add(k); queue.push(n);
    }
  }
  return { full: true, steps, endings, finished, stuck };
}
