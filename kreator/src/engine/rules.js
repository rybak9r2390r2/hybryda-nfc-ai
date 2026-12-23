// Warunki i skutki. Silnik nie zna interfejsu: dostaje projekt i stan rozgrywki.
import { find } from '../model/edit.js';
import { CLUE, label } from '../model/schema.js';

export const MAX_SPARKS = 6;
export const has = (play, item) => Object.hasOwn(play.items, item);

export function holds(p, play, c) {
  const yes = {
    flag: () => !!play.vars[c.ref], count: () => (play.vars[c.ref] || 0) >= c.value,
    item: () => has(play, c.ref), quest: () => play.quests[c.ref]?.state === 'done',
    path: () => (c.value in PATH_KEYS ? play.met[c.ref] === c.value : !!play.met[c.ref]), trust: () => (play.trust[c.ref] || 0) >= c.value,
    weather: () => play.weather === c.value,
  }[c.kind]?.() ?? true;
  return c.not ? !yes : yes;
}
const PATH_KEYS = { heart: 1, trick: 1, brave: 1, kind: 1 };
export const allowed = (p, play, list) => list.every((c) => holds(p, play, c));

export function note(play, kind, text, more = {}) { if (text) play.log.push({ n: play.log.length + 1, kind, text, ...more }); }

export function give(p, play, id) {
  const item = find(p, 'items', id);
  if (!item || has(play, id)) return;
  play.items[id] = item.uses || -1; // -1 oznacza brak limitu
  play.found[id] = true;
  const clue = item.kind === CLUE;
  note(play, 'item', `${clue ? 'Nowy trop' : 'Zdobyta rzecz'}: ${label(item)}.`, { got: label(item), clue });
}
export function apply(p, play, list, start) {
  for (const e of list) {
    if (e.kind === 'flag') play.vars[e.ref] = 1;
    else if (e.kind === 'unflag') play.vars[e.ref] = 0;
    else if (e.kind === 'count') play.vars[e.ref] = (play.vars[e.ref] || 0) + e.value;
    else if (e.kind === 'give') give(p, play, e.ref);
    else if (e.kind === 'take') delete play.items[e.ref];
    else if (e.kind === 'trust') play.trust[e.ref] = Math.max(-3, Math.min(5, (play.trust[e.ref] || 0) + e.value));
    else if (e.kind === 'reveal') reveal(p, play, e.ref);
    else if (e.kind === 'spark') sparks(play, e.value);
    else if (e.kind === 'weather') play.weather = String(e.value || '');
    else if (e.kind === 'quest') start(e.ref);
  }
}
export function sparks(play, n) { play.sparks = Math.max(0, Math.min(MAX_SPARKS, play.sparks + n)); }
export function reveal(p, play, id) {
  const o = find(p, 'places', id);
  if (o?.hidden && !play.revealed[id]) { play.revealed[id] = true; note(play, 'place', `Na mapie pojawia się: ${label(o)}.`); }
}
/** Miejsca widoczne w tej rozgrywce. */
export const visible = (p, play) => p.places.filter((o) => !o.hidden || play.revealed[o.id]);
