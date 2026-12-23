import { FORMAT, VERSION, COLL, STEPS, CONDS, EFFECTS, TILES, PATHS, VENUES, FOE_EFFECTS, END, make, newProject, uid, path, intent, stop, step, option, node, reply, suspect, answer, cond, effect, variable, prop, phase } from './schema.js';
import { refs } from './refs.js';

/** Migracje: klucz to wersja, z której przechodzimy na następną. */
export const MIGRATIONS = {};

export class ProjectError extends Error {}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const point = (p) => Array.isArray(p) && p.length === 2 && num(p[0]) && num(p[1]);

/** Dopasowuje wartość do kształtu wzorca. Nieznane pola zostają, bo mogą pochodzić z nowszej wersji. */
export function fit(value, base) {
  if (Array.isArray(base)) return Array.isArray(value) ? value : base;
  if (isObj(base)) {
    if (!isObj(value)) return base;
    const out = { ...value };
    for (const k of Object.keys(base)) out[k] = k in value ? fit(value[k], base[k]) : base[k];
    return out;
  }
  if (typeof base === 'number') return num(value) ? value : base;
  return typeof value === typeof base ? value : base;
}

const strings = (list) => list.filter((x) => typeof x === 'string');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SAFE_IMAGE = /^data:image\/(png|jpeg|webp|gif|svg\+xml)[;,]/;

/** Zwraca bezpieczny, kompletny projekt oraz listę rzeczy, które trzeba było naprawić. */
export function normalize(raw) {
  if (!isObj(raw) || raw.format !== FORMAT) throw new ProjectError('To nie jest plik z kreatora przygód.');
  if (!Number.isInteger(raw.version) || raw.version < 1) throw new ProjectError('Plik nie ma poprawnego numeru wersji.');
  if (raw.version > VERSION) throw new ProjectError('Plik pochodzi z nowszej wersji kreatora. Zaktualizuj aplikację.');
  let data = raw;
  for (let v = raw.version; v < VERSION; v++) data = MIGRATIONS[v](data);

  const fixes = [];
  const p = fit(data, newProject({ maps: [], mainMap: '' }));
  p.version = VERSION;

  const seen = new Set();
  for (const coll of Object.keys(COLL)) {
    p[coll] = p[coll].filter(isObj).map((o) => {
      const out = fit(o, make[coll]());
      if (!o.id || typeof o.id !== 'string' || seen.has(out.id)) {
        out.id = uid();
        fixes.push(`${COLL[coll].one} „${out.name}” ma nowy identyfikator.`);
      }
      seen.add(out.id);
      return out;
    });
  }
  if (!p.maps.length) p.maps = [make.maps()];
  if (!p.maps.some((m) => m.id === p.mainMap)) p.mainMap = p.maps[0].id;

  const assets = {};
  for (const [id, a] of Object.entries(p.assets)) {
    if (isObj(a) && SAFE_IMAGE.test(a.data)) assets[id] = { name: String(a.name || 'obrazek'), data: a.data };
    else fixes.push('Pominięto plik, który nie jest obrazkiem.');
  }
  p.assets = assets;

  const maps = new Set(p.maps.map((m) => m.id));
  const beings = new Set([...p.chars, ...p.enemies].map((o) => o.id));
  const items = new Set(p.items.map((o) => o.id));
  const home = (o) => { if (!maps.has(o.map)) o.map = p.mainMap; };

  p.places = p.places.filter((o) => point(o.pos) || (fixes.push(`Pominięto miejsce „${o.name}” bez położenia.`), false));
  p.places.forEach((o) => {
    home(o);
    o.who = strings(o.who).filter((id) => beings.has(id));
    o.items = strings(o.items).filter((id) => items.has(id));
    o.radius = clamp(o.radius, 5, 200);
  });
  for (const [coll, min] of [['areas', 3], ['routes', 2]]) {
    p[coll].forEach((o) => { home(o); o.points = o.points.filter(point); });
    p[coll] = p[coll].filter((o) => o.points.length >= min || (fixes.push(`Pominięto niepełny rysunek „${o.name}”.`), false));
  }
  p.routes.forEach((r) => { r.stops = parts(r.stops, stop).filter((s) => s.place); });
  p.chars.forEach((c) => { c.jokes = strings(c.jokes); });
  p.enemies.forEach((e) => {
    e.mood = clamp(Math.round(e.mood), 1, 12);
    e.weakTo = strings(e.weakTo).filter((id) => items.has(id));
    e.intents = parts(e.intents, intent);
    e.intents.forEach((i) => { if (!(i.effect in FOE_EFFECTS)) i.effect = 'none'; });
    for (const k of Object.keys(e.paths)) e.paths[k] = fit(e.paths[k], path());
  });
  p.items.forEach((i) => { i.power = clamp(Math.round(i.power), 1, 3); i.uses = clamp(Math.round(i.uses), 0, 9); });
  p.missions = strings(p.missions);
  if (!(p.venue in VENUES)) p.venue = 'out';
  story(p, fixes);
  for (const o of [...p.maps, ...p.places, ...p.chars, ...p.enemies, ...p.items]) if (o.image && !p.assets[o.image]) o.image = '';
  return { project: p, fixes };
}

const parts = (list, make) => (Array.isArray(list) ? list : []).filter(isObj).map((o) => { const x = fit(o, make()); if (!x.id) x.id = uid(); return x; });
// Wartość warunku bywa liczbą (licznik) albo słowem (droga, pogoda), więc nie pasuje do jednego wzorca.
const rules = (list, make, kinds) => (Array.isArray(list) ? list : []).filter((o) => isObj(o) && Object.hasOwn(kinds, o.kind))
  .map((o) => ({ ...parts([o], make)[0], value: ['string', 'number'].includes(typeof o.value) ? o.value : 1 }));

/** Misje, rozmowy i plansze. */
function story(p, fixes) {
  p.vars = parts(p.vars, variable).map((v) => ({ ...v, kind: v.kind === 'number' ? 'number' : 'flag' }));
  const choice = (o) => { o.needs = rules(o.needs, cond, CONDS); o.effects = rules(o.effects, effect, EFFECTS); };
  const links = (list) => {
    const ids = new Set([...list.map((x) => x.id), END, '']);
    for (const x of list) { if ('next' in x && !ids.has(x.next)) x.next = ''; x.options.forEach((o) => { if (!ids.has(o.next)) o.next = ''; }); }
  };
  for (const q of p.quests) {
    q.needs = rules(q.needs, cond, CONDS);
    q.steps = parts(q.steps, step).filter((s) => s.kind in STEPS || (fixes.push(`Pominięto nieznany krok w misji „${q.name}”.`), false));
    for (const s of q.steps) { choice(s); s.hints = strings(s.hints); s.options = parts(s.options, option); s.options.forEach(choice); s.suspects = parts(s.suspects, suspect); s.suspects.forEach((x) => { x.answers = parts(x.answers, answer); }); }
    links(q.steps);
  }
  for (const r of p.recipes) { r.parts = [...new Set(strings(r.parts))]; r.effects = rules(r.effects, effect, EFFECTS); }
  for (const c of p.chars) {
    c.talk = parts(c.talk, node);
    for (const n of c.talk) { n.needs = rules(n.needs, cond, CONDS); n.options = parts(n.options, reply); n.options.forEach(choice); }
    links(c.talk);
  }
  for (const b of p.boards) {
    b.cols = clamp(Math.round(b.cols), 3, 10); b.rows = clamp(Math.round(b.rows), 3, 8); b.mood = clamp(Math.round(b.mood), 0, 12);
    const cell = (v, d) => (point(v) ? [clamp(Math.round(v[0]), 0, b.cols - 1), clamp(Math.round(v[1]), 0, b.rows - 1)] : d);
    b.team = cell(b.team, [0, 0]); b.foe = cell(b.foe, [b.cols - 1, 0]);
    b.cells = Object.fromEntries(Object.entries(b.cells).filter(([k, v]) => /^\d,\d$/.test(k) && Object.hasOwn(TILES, v)));
    b.props = parts(b.props, prop).map((o) => ({ ...o, pos: cell(o.pos, [0, 0]), path: o.path in PATHS ? o.path : 'trick', power: clamp(Math.round(o.power), 1, 3), uses: clamp(Math.round(o.uses), 0, 9) }));
    b.phases = parts(b.phases, phase).map((f) => ({ ...f, at: clamp(Math.round(f.at), 1, 11), likes: f.likes in PATHS ? f.likes : '' }));
  }
  const ids = new Map(['vars', ...Object.keys(COLL)].map((c) => [c, new Set(p[c].map((o) => o.id))]));
  let lost = 0;
  for (const r of refs(p)) if (!r.to.some((c) => ids.get(c).has(r.id))) { r.clear(); lost++; }
  if (lost) fixes.push(`Usunięto ${lost} odwołań do nieistniejących rzeczy.`);
}

export function parseProject(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { throw new ProjectError('Plik jest uszkodzony, nie da się go odczytać.'); }
  return normalize(raw);
}
