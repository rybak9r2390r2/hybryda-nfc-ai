import { beings } from './edit.js';
import { inside, meters } from './geo.js';
import { label, PATHS } from './schema.js';
import { checkStory, checkRuns } from './checkStory.js';

const stands = (p, id) => p.places.some((o) => o.who.includes(id)) || p.routes.some((r) => r.who === id && r.stops.length > 1);

/** Sprawdza przygodę. level: 'stop' uniemożliwia grę, 'warn' warto poprawić, 'tip' to podpowiedź. */
export function check(p, { runs = false } = {}) {
  const out = [];
  const say = (level, text, coll, obj, step) => out.push({ level, text, coll, id: obj?.id, step });

  if (!p.places.length) say('stop', 'Na mapie nie ma jeszcze żadnego miejsca.');

  for (const o of p.places) {
    const bad = p.areas.find((a) => a.nogo && a.map === o.map && inside(o.pos, a.points));
    if (bad) say('stop', `„${label(o)}” leży w zakazanym obszarze „${label(bad)}”.`, 'places', o);
    const map = p.maps.find((m) => m.id === o.map);
    if (map?.kind === 'plan' && o.trigger === 'gps') say('stop', `„${label(o)}” jest na planie, a GPS tam nie działa. Wybierz kod QR albo zaliczanie przez prowadzącego.`, 'places', o);
    if (!o.real.trim()) say('tip', `„${label(o)}” nie ma opisu prawdziwego miejsca.`, 'places', o);
    if (map?.kind === 'geo' && !o.rainPlan.trim()) say('tip', `„${label(o)}” nie ma planu na deszcz.`, 'places', o);
    if (o.items.length && !o.prep.trim()) say('tip', `W „${label(o)}” jest schowany przedmiot. Zapisz, gdzie dokładnie go położyć.`, 'places', o);
  }
  const gps = p.places.filter((o) => o.trigger === 'gps' && p.maps.find((m) => m.id === o.map)?.kind === 'geo');
  gps.forEach((a, i) => gps.slice(i + 1).forEach((b) => {
    if (a.map === b.map && meters(a.pos, b.pos) < Math.max(a.radius, b.radius)) say('warn', `„${label(a)}” i „${label(b)}” są tak blisko, że GPS może je pomylić.`, 'places', b);
  }));
  for (const r of p.routes) {
    const bad = p.areas.find((a) => a.nogo && a.map === r.map && r.points.some((pt) => inside(pt, a.points)));
    if (bad) say('stop', `Trasa „${label(r)}” prowadzi przez zakazany obszar „${label(bad)}”.`, 'routes', r);
    if (r.who && r.stops.length < 2) say('warn', `Trasa „${label(r)}” ma wędrowca, ale brakuje przystanków. Wybierz co najmniej dwa.`, 'routes', r);
    if (r.who && p.routes.find((x) => x.who === r.who) !== r) say('warn', `Na trasie „${label(r)}” nikt nie pójdzie, bo ta postać chodzi już inną trasą.`, 'routes', r);
  }
  for (const c of p.chars) if (c.role !== 'companion' && !stands(p, c.id)) say('warn', `${label(c)} nie ma miejsca na mapie.`, 'chars', c);
  for (const e of p.enemies) {
    if (!stands(p, e.id)) say('warn', `${label(e)} nie ma miejsca na mapie.`, 'enemies', e);
    const empty = Object.keys(PATHS).filter((k) => !e.paths[k].idea.trim());
    if (empty.length === 3) say('stop', `${label(e)} nie ma żadnej drogi do zwycięstwa.`, 'enemies', e);
    else if (empty.length) say('warn', `${label(e)} nie ma drogi: ${empty.map((k) => PATHS[k].name).join(', ')}.`, 'enemies', e);
    if (!e.intents.length) say('warn', `${label(e)} niczego nie zapowiada.`, 'enemies', e);
    if (!e.want.trim()) say('tip', `${label(e)} nie ma powodu, dla którego przeszkadza.`, 'enemies', e);
  }
  const got = new Set(p.quests.flatMap((q) => q.steps.flatMap((s) => [s.kind === 'find' && s.ref, ...[s, ...s.options].flatMap((x) => x.effects.filter((e) => e.kind === 'give').map((e) => e.ref))])));
  for (const x of [...p.recipes, ...p.chars.flatMap((c) => c.talk.flatMap((n) => n.options))]) { if (x.result) got.add(x.result); x.effects.forEach((e) => e.kind === 'give' && got.add(e.ref)); }
  for (const i of p.items) if (!got.has(i.id) && !p.places.some((o) => o.items.includes(i.id))) say('tip', `„${label(i)}” nie jest nigdzie schowane.`, 'items', i);
  for (const c of beings(p)) if (!c.greeting.trim()) say('tip', `${label(c)} nie ma powitania.`, p.chars.includes(c) ? 'chars' : 'enemies', c);
  checkStory(p, say);
  if (runs) out.runs = checkRuns(p, say);
  const order = { stop: 0, warn: 1, tip: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
