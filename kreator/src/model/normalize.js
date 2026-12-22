import { FORMAT, VERSION, COLL, make, newProject, uid, path, intent } from './schema.js';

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
  p.chars.forEach((c) => { c.jokes = strings(c.jokes); });
  p.enemies.forEach((e) => {
    e.mood = clamp(Math.round(e.mood), 1, 12);
    e.weakTo = strings(e.weakTo).filter((id) => items.has(id));
    e.intents = e.intents.filter(isObj).map((i) => fit(i, intent()));
    for (const k of Object.keys(e.paths)) e.paths[k] = fit(e.paths[k], path());
  });
  p.items.forEach((i) => { i.power = clamp(Math.round(i.power), 1, 3); i.uses = clamp(Math.round(i.uses), 0, 9); });
  for (const o of [...p.maps, ...p.places, ...p.chars, ...p.enemies, ...p.items]) if (o.image && !p.assets[o.image]) o.image = '';
  return { project: p, fixes };
}

export function parseProject(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { throw new ProjectError('Plik jest uszkodzony, nie da się go odczytać.'); }
  return normalize(raw);
}
