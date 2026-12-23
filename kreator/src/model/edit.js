// Zmiany w projekcie. Funkcje modyfikują szkic (immer), dlatego nic nie zwracają poza identyfikatorem.
import { COLL, MAP_COLLS, SOLID, make, uid, label } from './schema.js';
import { refs, renew } from './refs.js';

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
  renew(copy);
  if (coll === 'quests') copy.main = false;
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
  // Usunięcie mapy zabiera też miejsca, dlatego sprawdzamy, czy cel nadal istnieje, zamiast porównywać identyfikator.
  for (const r of refs(p)) if (!exists(p, r)) r.clear();
  return true;
}

/** Gdzie obiekt jest używany. Pokazywane przed usunięciem i w formularzach. */
export function usedIn(p, id) {
  const out = new Map();
  for (const r of refs(p)) if (r.id === id && r.obj.id !== id) out.set(r.obj.id, { coll: r.owner, obj: r.obj });
  return [...out.values()];
}
export const exists = (p, { id, to }) => to.some((coll) => find(p, coll, id));

/** Usuwa krok, wypowiedź rozmowy itp. i naprawia połączenia, które na nie wskazywały. */
export function removeLinked(list, id) {
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return;
  const after = list[i].next || '';
  list.splice(i, 1);
  for (const x of list) { if (x.next === id) x.next = after === x.id ? '' : after; x.options.forEach((o) => { if (o.next === id) o.next = after; }); }
}
export function moveIn(list, i, by) { const j = i + by; if (j >= 0 && j < list.length) list.splice(j, 0, ...list.splice(i, 1)); }

export const free = (b, x, y) => x >= 0 && y >= 0 && x < b.cols && y < b.rows && !SOLID.includes(b.cells[`${x},${y}`]);
export function resizeBoard(b, cols, rows) {
  b.cols = cols; b.rows = rows;
  const clip = ([x, y]) => [Math.min(x, cols - 1), Math.min(y, rows - 1)];
  b.team = clip(b.team); b.foe = clip(b.foe); b.props.forEach((o) => { o.pos = clip(o.pos); });
  for (const k of Object.keys(b.cells)) { const [x, y] = k.split(',').map(Number); if (x >= cols || y >= rows) delete b.cells[k]; }
}

/** Przenosi postać do jednego miejsca (albo zabiera ją z mapy, gdy place jest puste). */
export function station(p, id, place) {
  p.places.forEach((o) => { o.who = o.who.filter((x) => x !== id); });
  const o = find(p, 'places', place);
  if (o) o.who.push(id);
}

/** Przycina plan o podane procenty z każdej strony. To, co wypadło poza rysunek, staje przy krawędzi. */
export function cropPlan(p, m, c) {
  const dx = (m.width * c.left) / 100, dy = (m.height * c.bottom) / 100, w = Math.max(1, Math.round((m.width * (100 - c.left - c.right)) / 100)), h = Math.max(1, Math.round((m.height * (100 - c.top - c.bottom)) / 100));
  const at = ([y, x]) => [Math.min(h, Math.max(0, y - dy)), Math.min(w, Math.max(0, x - dx))];
  for (const k of MAP_COLLS) for (const o of p[k]) if (o.map === m.id) { if (o.pos) o.pos = at(o.pos); if (o.points) o.points = o.points.map(at); }
  m.width = w; m.height = h;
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
