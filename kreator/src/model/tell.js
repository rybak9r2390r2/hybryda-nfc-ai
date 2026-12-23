// Zamienia warunki na zwykłe zdania, np. „Zacznie się sama, gdy: …”.
import { find } from './edit.js';
import { refs } from './refs.js';
import { CLUE, PATHS, WEATHER, label } from './schema.js';

export function tellCond(p, c) {
  const o = find(p, { flag: 'vars', count: 'vars', item: 'items', quest: 'quests', path: 'enemies', trust: 'chars' }[c.kind], c.ref), name = o ? label(o) : '…';
  const text = {
    flag: `„${name}”`, count: `„${name}” to co najmniej ${c.value}`, item: `drużyna ma „${name}”`, quest: `skończona jest misja „${name}”`,
    path: `spotkanie z „${name}” kończy się drogą ${PATHS[c.value]?.name || (c.value === 'kind' ? 'Po dobremu' : 'dowolną')}`, trust: `${name} ufa drużynie na co najmniej ${c.value}`, weather: `pogoda to ${WEATHER[c.value]?.toLowerCase() || 'zwykła'}`,
  }[c.kind];
  return c.not ? `nie: ${text}` : text;
}
/** Skąd weźmie się misja, która jeszcze czeka. */
export function whenStarts(p, q) {
  if (q.auto) return q.needs.length ? `Zacznie się sama, gdy: ${q.needs.map((c) => tellCond(p, c)).join(', ')}.` : 'Zacznie się sama.';
  const from = refs(p).filter((r) => r.id === q.id && r.rule?.kind === 'quest' && !('not' in r.rule) && r.obj.id !== q.id);
  const names = [...new Set(from.map((r) => ({ chars: 'rozmowa z postacią ', quests: 'misja ', recipes: 'przepis ' }[r.owner] || '') + `„${label(r.obj)}”`))];
  return names.length ? `Zacznie ją: ${names.join(' albo ')}.` : 'Zaczniesz ją ręcznie.';
}
export const clues = (p) => p.items.filter((i) => i.kind === CLUE);
/** Podejrzani ze wszystkich finałów, każdy raz. */
export function suspects(p) {
  const ids = [...new Set(p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'finale').flatMap((s) => s.suspects.map((x) => x.who))))];
  return ids.map((id) => find(p, 'chars', id) || find(p, 'enemies', id)).filter(Boolean);
}
export const isCase = (p) => clues(p).length > 0 || suspects(p).length > 0;
