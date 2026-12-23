// Jedno miejsce, które wie, gdzie w projekcie jedne rzeczy wskazują na drugie.
import { STEPS, CONDS, EFFECTS, uid } from './schema.js';

/** Zwraca wszystkie odwołania: { id, to: [listy], owner, obj, clear() }. Puste pola są pomijane. */
export function refs(p) {
  const out = [];
  const field = (owner, obj, holder, key, ...to) => { if (holder[key]) out.push({ id: holder[key], to, owner, obj, clear: () => { holder[key] = ''; } }); };
  const list = (owner, obj, holder, key, ...to) => holder[key].forEach((id) => out.push({ id, to, owner, obj, clear: () => { holder[key] = holder[key].filter((x) => x !== id); } }));
  const rules = (owner, obj, holder, key, kinds) => holder[key].forEach((r) => {
    const to = kinds[r.kind]?.coll;
    if (to && r.ref) out.push({ id: r.ref, to: [to], owner, obj, rule: r, clear: () => { holder[key] = holder[key].filter((x) => x.id !== r.id); } });
  });
  const both = (owner, obj, holder) => { rules(owner, obj, holder, 'needs', CONDS); rules(owner, obj, holder, 'effects', EFFECTS); };

  for (const o of p.places) { list('places', o, o, 'who', 'chars', 'enemies'); list('places', o, o, 'items', 'items'); }
  for (const o of p.routes) { field('routes', o, o, 'who', 'chars'); o.stops.forEach((s) => s.place && out.push({ id: s.place, to: ['places'], owner: 'routes', obj: o, clear: () => { o.stops = o.stops.filter((x) => x.id !== s.id); } })); }
  for (const o of p.enemies) list('enemies', o, o, 'weakTo', 'items');
  for (const c of p.chars) for (const n of c.talk) { rules('chars', c, n, 'needs', CONDS); n.options.forEach((r) => both('chars', c, r)); }
  for (const b of p.boards) { field('boards', b, b, 'enemy', 'enemies'); field('boards', b, b, 'place', 'places'); }
  for (const r of p.recipes) { list('recipes', r, r, 'parts', 'items'); field('recipes', r, r, 'result', 'items'); rules('recipes', r, r, 'effects', EFFECTS); }
  for (const q of p.quests) {
    field('quests', q, q, 'giver', 'chars'); rules('quests', q, q, 'needs', CONDS);
    for (const s of q.steps) {
      field('quests', q, s, 'place', 'places');
      if (STEPS[s.kind].ref) field('quests', q, s, 'ref', STEPS[s.kind].ref);
      both('quests', q, s); s.options.forEach((o) => both('quests', q, o));
      for (const x of s.suspects) { field('quests', q, x, 'who', 'chars', 'enemies'); x.answers.forEach((a) => field('quests', q, a, 'clue', 'items')); }
    }
  }
  return out;
}

/** Nadaje nowe identyfikatory wszystkim częściom skopiowanego obiektu i przepina połączenia między nimi. */
export function renew(copy) {
  const map = new Map();
  const visit = (v, top) => {
    if (Array.isArray(v)) v.forEach((x) => visit(x));
    else if (v && typeof v === 'object') { if (v.id && !top) { map.set(v.id, uid()); v.id = map.get(v.id); } Object.values(v).forEach((x) => visit(x)); }
  };
  visit(copy, true);
  const link = (x) => { if (map.has(x.next)) x.next = map.get(x.next); x.options?.forEach(link); };
  [...(copy.steps || []), ...(copy.talk || [])].forEach(link);
}
