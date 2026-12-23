// Znacznik miejsca na kodzie QR lub naklejce NFC. Krótki kod pod spodem można wpisać ręcznie.
const MARK = 'KREATOR:';
export const placeMark = (o) => MARK + o.id;
export const shortCode = (p, o) => { for (let n = 4; n < 12; n++) { const c = o.id.slice(0, n); if (!p.places.some((x) => x !== o && x.id.startsWith(c))) return c.toUpperCase(); } return o.id.toUpperCase(); };
export function readMark(p, text) {
  const t = String(text).trim().toUpperCase(), id = (t.startsWith(MARK) ? t.slice(MARK.length) : t).toLowerCase();
  if (id.length < 4) return null;
  const hit = p.places.filter((o) => o.id.toLowerCase().startsWith(id));
  return hit.length === 1 ? hit[0] : null;
}
