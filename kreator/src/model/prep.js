// Lista przed wyjściem powstaje z misji: co schować, gdzie nakleić kod i kogo zagrać.
import { find } from './edit.js';
import { label } from './schema.js';

/** Miejsca w kolejności, w jakiej pojawiają się w misjach. Bez misji bierze wszystkie. */
export function placesInOrder(p) {
  const ids = [...new Set([...p.quests].sort((a, b) => b.main - a.main).flatMap((q) => q.steps.map((s) => s.place)).filter(Boolean))];
  return ids.length ? ids.map((id) => find(p, 'places', id)).filter(Boolean) : p.places;
}
const where = (o) => (o.real ? `${o.real} („${label(o)}”)` : label(o));

export function prepList(p) {
  const pack = [], hide = [], play = [], clean = [];
  const used = new Set(p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'find' || s.kind === 'talk').map((s) => s.ref)));
  for (const o of placesInOrder(p)) {
    const items = o.items.map((id) => find(p, 'items', id)).filter(Boolean);
    const found = p.quests.flatMap((q) => q.steps.filter((s) => s.kind === 'find' && s.place === o.id && !o.items.includes(s.ref)).map((s) => find(p, 'items', s.ref))).filter(Boolean);
    for (const i of [...items, ...found]) { pack.push({ id: `i${i.id}`, text: i.prop || i.name }); hide.push({ id: `h${o.id}${i.id}`, text: `${where(o)}: schowaj „${i.name}”.` }); clean.push({ id: `c${o.id}${i.id}`, text: `${where(o)}: zabierz „${i.name}”.` }); }
    if (o.prep) { hide.push({ id: `p${o.id}`, text: `${where(o)}: ${o.prep}` }); clean.push({ id: `cp${o.id}`, text: `${where(o)}: posprzątaj przygotowane rzeczy.` }); }
    if (o.trigger === 'qr' || o.trigger === 'nfc') { const what = o.trigger === 'qr' ? 'kod QR' : 'naklejkę NFC'; hide.push({ id: `q${o.id}`, text: `${where(o)}: przyklej ${what}.` }); clean.push({ id: `cq${o.id}`, text: `${where(o)}: zdejmij ${what}.` }); }
  }
  for (const b of p.boards) if (b.setup) { hide.push({ id: `b${b.id}`, text: `${label(b)}: ${b.setup}` }); clean.push({ id: `cb${b.id}`, text: `${label(b)}: złóż planszę.` }); }
  const foes = new Set(p.boards.map((b) => b.enemy));
  for (const c of [...p.chars.filter((x) => used.has(x.id)), ...p.enemies.filter((x) => foes.has(x.id))]) { if (c.costume) pack.push({ id: `k${c.id}`, text: `${c.costume} (${label(c)})` }); play.push({ id: `a${c.id}`, text: `${label(c)}: ${c.acting || 'wymyśl głos'}` }); }
  const once = (l) => [...new Map(l.map((x) => [x.id, x])).values()];
  return [
    { id: 'pack', title: 'Spakuj', list: once([...pack, { id: 'phone', text: 'Telefon z wczytaną przygodą i naładowaną baterią' }, { id: 'water', text: 'Woda, coś do jedzenia, chusteczki, plastry' }]) },
    { id: 'hide', title: 'Ułóż przed zabawą', list: once(hide) },
    { id: 'play', title: 'Role do zagrania', list: once(play) },
    { id: 'clean', title: 'Posprzątaj po zabawie', list: once(clean) },
  ].filter((g) => g.list.length);
}
