// Zmiany w projekcie. Funkcje modyfikują szkic (immer), dlatego nic nie zwracają poza identyfikatorem.
import { COLL, MAP_COLLS, make, uid, label } from './schema.js';

export const find = (p, coll, id) => p[coll]?.find((o) => o.id === id);
export function locate(p, id) {
  for (const coll of Object.keys(COLL)) { const obj = find(p, coll, id); if (obj) return { coll, obj }; }
  return null;
}
export const beings = (p) => [...p.chars, ...p.enemies];

export function add(p, coll, init) {
  const o = make[coll](init);
  p[coll].push(o);
  return o.id;
}

export function duplicate(p, coll, id) {
  const src = find(p, coll, id);
  if (!src) return null;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = uid();
  copy.name = nextName(p[coll].map((o) => o.name), label(src));
  copy.intents?.forEach((i) => { i.id = uid(); });
  const off = find(p, 'maps', src.map)?.kind === 'plan' ? 25 : 0.0002;
  if (copy.pos) copy.pos = [copy.pos[0] - off, copy.pos[1] + off];
  if (copy.points) copy.points = copy.points.map(([a, b]) => [a - off, b + off]);
  p[coll].splice(p[coll].indexOf(src) + 1, 0, copy);
  return copy.id;
}
export function nextName(names, name) {
  const root = name.replace(/ \d+$/, '');
  let n = 2;
  while (names.includes(`${root} ${n}`)) n++;
  return `${root} ${n}`;
}

/** Usuwa obiekt i wszystkie odwołania do niego. */
export function remove(p, coll, id) {
  if (coll === 'maps') {
    if (p.maps.length < 2) return false;
    for (const c of MAP_COLLS) p[c] = p[c].filter((o) => o.map !== id);
  }
  p[coll] = p[coll].filter((o) => o.id !== id);
  if (coll === 'maps' && p.mainMap === id) p.mainMap = p.maps[0].id;
  if (coll === 'chars' || coll === 'enemies') p.places.forEach((o) => { o.who = o.who.filter((x) => x !== id); });
  if (coll === 'items') {
    p.places.forEach((o) => { o.items = o.items.filter((x) => x !== id); });
    p.enemies.forEach((o) => { o.weakTo = o.weakTo.filter((x) => x !== id); });
  }
  return true;
}

/** Gdzie obiekt jest używany. Pokazywane przed usunięciem i w formularzach. */
export function usedIn(p, id) {
  const out = [];
  for (const o of p.places) if (o.who.includes(id) || o.items.includes(id)) out.push({ coll: 'places', obj: o });
  for (const o of p.enemies) if (o.weakTo.includes(id)) out.push({ coll: 'enemies', obj: o });
  return out;
}

/** Przenosi postać do jednego miejsca (albo zabiera ją z mapy, gdy place jest puste). */
export function station(p, id, place) {
  p.places.forEach((o) => { o.who = o.who.filter((x) => x !== id); });
  const o = find(p, 'places', place);
  if (o) o.who.push(id);
}

export function addAsset(p, name, data) {
  const id = uid();
  p.assets[id] = { name, data };
  return id;
}
export function pruneAssets(p) {
  const used = new Set();
  for (const coll of Object.keys(COLL)) for (const o of p[coll]) if (o.image) used.add(o.image);
  for (const id of Object.keys(p.assets)) if (!used.has(id)) delete p.assets[id];
}

/** Zmienia rozmiar planu. Obiekty zostają w tym samym miejscu rysunku. */
export function resizePlan(p, map, { width, height }) {
  const sx = width / map.width, sy = height / map.height, to = ([y, x]) => [y * sy, x * sx];
  for (const o of p.places) if (o.map === map.id) o.pos = to(o.pos);
  for (const o of [...p.areas, ...p.routes]) if (o.map === map.id) o.points = o.points.map(to);
  map.width = width; map.height = height;
}
