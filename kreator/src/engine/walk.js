// Postać w drodze: chodzi od miejsca do miejsca, zawsze po jednym przystanku, gdy prowadzący dotknie „Idzie dalej”.
import { find } from '../model/edit.js';
import { label } from '../model/schema.js';
import { visible, note } from './rules.js';

const routeOf = (p, id) => p.routes.find((r) => r.who === id && r.stops.length > 1);
/** Gdzie postać jest teraz i dokąd pójdzie. Ukryte miejsca omija. Zwraca null, gdy postać nie wędruje. */
export function walker(p, play, id) {
  const r = routeOf(p, id); if (!r) return null;
  const open = new Set(visible(p, play).map((o) => o.id)), stops = r.stops.filter((s) => open.has(s.place));
  if (!stops.length) return null;
  const i = Math.max(0, stops.findIndex((s) => s.id === play.walk?.[r.id])), next = stops[(i + 1) % stops.length];
  return { route: r, char: find(p, 'chars', id), stop: stops[i], place: find(p, 'places', stops[i].place), next: stops.length > 1 ? next : null, to: stops.length > 1 ? find(p, 'places', next.place) : null };
}
export const walkers = (p, play) => [...new Set(p.routes.map((r) => r.who).filter(Boolean))].map((id) => walker(p, play, id)).filter((w) => w?.char);
/** Miejsca tak, jak wyglądają w tej chwili gry: bez ukrytych, a wędrowcy tam, dokąd doszli. */
export function placesNow(p, play) {
  const on = walkers(p, play), away = new Set(on.map((w) => w.char.id));
  return visible(p, play).map((o) => ({ ...o, hidden: false, who: o.who.filter((id) => !away.has(id)), guests: on.filter((w) => w.place.id === o.id).map((w) => w.char.id) }));
}
export function walkOn(p, d, id) {
  const w = walker(p, d, id); if (!w?.next) return;
  (d.walk ??= {})[w.route.id] = w.next.id;
  note(d, 'walk', `${label(w.char)} idzie do: ${label(w.to)}.`, { walks: label(w.char), to: label(w.to), said: w.next.says });
}
