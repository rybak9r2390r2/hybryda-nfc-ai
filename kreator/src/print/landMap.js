// Mapa krainy do wydruku i dla dzieci. Rysowana od zera, więc działa bez internetu i bez kafelków.
import { faceSvg } from '../ui/face.js';
import { iconPath } from '../ui/icons.jsx';
import { center } from '../model/geo.js';
import { find } from '../model/edit.js';
import { label } from '../model/schema.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const W = 1000;
/** Łamie nazwę na najwyżej dwa wiersze. */
function lines(s) { const words = s.split(' '); if (s.length < 16 || words.length < 2) return [s]; let a = ''; while (words.length > 1 && (a + words[0]).length < s.length / 2 + 2) a += `${words.shift()} `; return a ? [a.trim(), words.join(' ')] : [words.shift(), words.join(' ')]; }
function text(x, y, s, size, color = '#3b2a18') {
  return lines(s).map((l, i) => `<text x="${x}" y="${y + i * size * 1.05}" text-anchor="middle" font-family="Baloo,Nunito,sans-serif" font-weight="700" font-size="${size}" fill="${color}" stroke="#fbf0d3" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${esc(l)}</text>`).join('');
}
export function landMap(p, m, { hidden = false } = {}) {
  const places = p.places.filter((o) => o.map === m.id && (hidden || !o.hidden));
  const areas = p.areas.filter((o) => o.map === m.id), routes = p.routes.filter((o) => o.map === m.id);
  let at, H;
  if (m.kind === 'plan') { const k = W / m.width; H = Math.round(m.height * k); at = ([y, x]) => [x * k, H - y * k]; }
  else {
    const pts = [...places.map((o) => o.pos), ...[...areas, ...routes].flatMap((o) => o.points)];
    if (!pts.length) return '';
    const cos = Math.cos(pts[0][0] * Math.PI / 180), ys = pts.map((q) => q[0]), xs = pts.map((q) => q[1] * cos);
    const [y0, y1, x0, x1] = [Math.min(...ys), Math.max(...ys), Math.min(...xs), Math.max(...xs)], span = Math.max(x1 - x0, y1 - y0, 0.0004);
    const ratio = Math.min(1.35, Math.max(0.62, (y1 - y0) / Math.max(x1 - x0, 1e-9) || 0.7)); H = Math.round(W * ratio);
    const k = Math.min((W - 260) / Math.max(x1 - x0, span * 0.2), (H - 260) / Math.max(y1 - y0, span * 0.2));
    at = ([y, x]) => [W / 2 + (x * cos - (x0 + x1) / 2) * k, H / 2 + 20 - (y - (y0 + y1) / 2) * k];
  }
  const path = (pts) => pts.map((q) => at(q).map((v) => v.toFixed(1)).join(' ')).join('L');
  const img = m.kind === 'plan' && p.assets[m.image]?.data, out = [];
  out.push(`<rect width="${W}" height="${H}" fill="#f7e8c1"/>`);
  if (img) out.push(`<image href="${esc(img)}" width="${W}" height="${H}" preserveAspectRatio="none" opacity=".94" style="filter:sepia(.1)"/>`);
  for (const a of areas) out.push(`<path d="M${path(a.points)}Z" fill="${a.nogo ? 'url(#stop)' : esc(a.color)}" fill-opacity="${img ? (a.nogo ? 0.45 : 0.16) : a.nogo ? 1 : 0.42}" stroke="${a.nogo ? '#c2261b' : '#6b4b2a'}" stroke-width="5" stroke-linejoin="round" ${a.nogo ? '' : 'stroke-dasharray="14 7"'}/>`);
  for (const r of routes) out.push(`<path d="M${path(r.points)}" fill="none" stroke="#fbf0d3" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M${path(r.points)}" fill="none" stroke="#7a3b1d" stroke-width="6" stroke-dasharray="2 15" stroke-linecap="round" stroke-linejoin="round"/>`);
  for (const a of areas) { const c = at(center(a.points)), ys = a.points.map((q) => at(q)[1]);
    // Podpis u góry albo na dole obszaru, tam gdzie jest dalej do pinezek.
    const room = (y) => Math.min(...places.map((o) => { const [px, py] = at(o.pos); return Math.max(Math.abs(px - c[0]) - 110, Math.min(Math.abs(py - 50 - y), Math.abs(py + 30 - y))); }), 999);
    const y = [Math.min(...ys) + 30, Math.max(...ys) - 18].sort((q, r) => room(r) - room(q))[0]; out.push(text(Math.min(W - 150, Math.max(150, c[0])).toFixed(0), Math.min(H - 40, Math.max(40, y)), a.nogo ? `Tu nie wchodzimy: ${label(a)}` : label(a), 24, a.nogo ? '#a01a10' : '#5a3d1e')); }
  for (const o of places) {
    const [x, y] = at(o.pos), friend = o.who.map((id) => find(p, 'chars', id)).find(Boolean), foe = o.who.some((id) => find(p, 'enemies', id));
    // Przeciwnika dzieci mają odkryć same, więc na mapie jest tylko znak zapytania.
    const face = friend ? `<g transform="translate(-27 -90)">${friend.image && p.assets[friend.image] ? `<image href="${esc(p.assets[friend.image].data)}" width="54" height="54"/>` : faceSvg(friend.look, 54)}</g>` : foe ? '<text y="-49" text-anchor="middle" font-family="Baloo" font-weight="700" font-size="48" fill="#a01a10">?</text>' : `<g transform="translate(-20 -84) scale(1.65)"><path d="${iconPath('star')}" fill="none" stroke="#7a3b1d" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    const guest = (o.guests || []).map((id) => find(p, 'chars', id)).filter(Boolean).map((c, i) => `<g transform="translate(${44 + i * 40} -100)"><circle r="36" fill="#fff" stroke="#c2261b" stroke-width="5"/><g transform="translate(-25 -26)">${c.image && p.assets[c.image] ? `<image href="${esc(p.assets[c.image].data)}" width="50" height="50"/>` : faceSvg(c.look, 50)}</g></g>`).join('');
    out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0Q-39-38-39-66A39 39 0 1 1 39-66Q39-38 0 0" fill="#fffaf0" stroke="#6b4b2a" stroke-width="5"/>${face}${guest}</g>`, text(x.toFixed(0), y + 28, label(o), 25));
  }
  out.push(`<g transform="translate(${W - 70} 74)"><circle r="42" fill="#fbf0d3" stroke="#6b4b2a" stroke-width="4"/><path d="M0-36L9 0L0 36L-9 0Z" fill="#6b4b2a"/><path d="M0-36L9 0H-9Z" fill="#c2261b"/></g>`, `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="16" fill="none" stroke="#6b4b2a" stroke-width="7"/><rect x="19" y="19" width="${W - 38}" height="${H - 38}" rx="9" fill="none" stroke="#6b4b2a" stroke-width="2"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa krainy: ${esc(label(m))}"><defs><pattern id="stop" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="#ffd9d0"/><rect width="7" height="18" fill="#ef9d8f"/></pattern></defs>${out.join('')}</svg>`;
}
