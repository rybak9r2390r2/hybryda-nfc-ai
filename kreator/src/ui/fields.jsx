import { useState, useRef } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { find, addAsset } from '../model/edit.js';
import { say } from '../state/ui.js';
import { COLORS } from '../model/schema.js';
import { faceSvg } from './face.js';
import { Icon } from './icons.jsx';

const read = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
function write(o, path, value) { const keys = path.split('.'), last = keys.pop(); keys.reduce((v, k) => v[k], o)[last] = value; }

/** Zapisuje pole obiektu. Kolejne znaki w tym samym polu cofają się razem. */
export function set(coll, id, path, value, merge = true) {
  change((d) => { write(coll ? find(d, coll, id) : d, path, value); }, merge ? `${id}:${path}` : null);
}
/** Zmiana struktury obiektu (dodanie, usunięcie, kolejność). Zawsze osobny krok cofania. */
export const edit = (coll, id, fn) => change((d) => fn(find(d, coll, id), d));
export const Label = ({ label, hint, children }) => <label class="field"><span class="lab">{label}</span>{children}{hint && <span class="hint">{hint}</span>}</label>;

export function Text({ coll, o, k, label, hint, area, placeholder, rows = 3 }) {
  const props = { name: k, value: read(o, k), placeholder, onInput: (e) => set(coll, o.id, k, e.target.value) };
  return <Label label={label} hint={hint}>{area ? <textarea rows={rows} {...props} /> : <input type="text" autocomplete="off" {...props} />}</Label>;
}
export function Select({ coll, o, k, label, hint, options, onChange }) {
  return <Label label={label} hint={hint}><select name={k} value={read(o, k)} onChange={(e) => (onChange || ((v) => set(coll, o.id, k, v, false)))(e.target.value)}>{Object.entries(options).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Label>;
}
export function Toggle({ coll, o, k, label, hint }) {
  return <label class="toggle"><input type="checkbox" name={k} checked={read(o, k)} onChange={(e) => set(coll, o.id, k, e.target.checked, false)} /><span><b>{label}</b>{hint && <span class="hint">{hint}</span>}</span></label>;
}
export function Stepper({ coll, o, k, label, hint, min, max, step = 1, format = String }) {
  const v = read(o, k), go = (n) => set(coll, o.id, k, Math.min(max, Math.max(min, n)));
  return <div class="field"><span class="lab">{label}</span><div class="stepper"><button type="button" aria-label={`${label}: mniej`} disabled={v <= min} onClick={() => go(v - step)}><Icon k="minus" /></button><output>{format(v)}</output><button type="button" aria-label={`${label}: więcej`} disabled={v >= max} onClick={() => go(v + step)}><Icon k="plus" /></button></div>{hint && <span class="hint">{hint}</span>}</div>;
}
export function Colors({ value, onPick, label = 'Kolor', list = COLORS }) {
  return <div class="field"><span class="lab">{label}</span><div class="swatches">{list.map((c) => <button key={c} type="button" class="sw" style={{ background: c }} aria-label={`Kolor ${c}`} aria-pressed={c === value} onClick={() => onPick(c)} />)}</div></div>;
}
/** Wybór wielu obiektów z listy, np. kto stoi w miejscu. */
export function Pick({ label, hint, ids, all, onChange, empty }) {
  const rest = all.filter((x) => !ids.includes(x.id));
  return <div class="field"><span class="lab">{label}</span>
    {ids.length > 0 && <div class="chips">{ids.map((id) => { const x = all.find((y) => y.id === id); return x && <span class="chip" key={id}><Avatar o={x} size={26} />{x.name}<button type="button" aria-label={`Zabierz: ${x.name}`} onClick={() => onChange(ids.filter((y) => y !== id))}><Icon k="x" size={14} /></button></span>; })}</div>}
    {rest.length > 0 ? <select aria-label={`${label}: dodaj`} value="" onChange={(e) => { const v = e.target.value; e.target.value = ''; if (v) onChange([...ids, v]); }}><option value="">Dodaj…</option>{rest.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select> : !ids.length && <span class="hint">{empty}</span>}
    {hint && <span class="hint">{hint}</span>}</div>;
}
export function Avatar({ o, size = 40 }) {
  const img = o.image && project.value.assets[o.image];
  if (img) return <img class="avatar" src={img.data} width={size} height={size} alt="" />;
  if (o.look) return <span class="avatar" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: faceSvg(o.look, size) }} />;
  return <span class="avatar ico" style={{ width: size, height: size }}><Icon k={o.icon || (o.steps ? 'flag' : o.parts ? 'hammer' : 'grid')} size={size * 0.62} /></span>;
}

/** Zmniejsza obrazek i zapisuje jako WebP. SVG też zamienia na piksele, więc nic aktywnego nie trafia do pliku. */
export async function shrink(file, max) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const w0 = img.naturalWidth || 1000, h0 = img.naturalHeight || 700, s = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * s)); c.height = Math.max(1, Math.round(h0 * s));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/webp', 0.86), width: c.width, height: c.height };
  } finally { URL.revokeObjectURL(url); }
}
export function ImageField({ coll, o, label = 'Własny obrazek', max = 800, after }) {
  const input = useRef(), [busy, setBusy] = useState(false);
  const load = async (f) => {
    if (!f) return;
    setBusy(true);
    try {
      const r = await shrink(f, max);
      change((d) => { const x = find(d, coll, o.id); x.image = addAsset(d, f.name, r.data); after?.(x, r, d); });
    } catch { say('Nie udało się odczytać obrazka. Spróbuj pliku JPG lub PNG.'); }
    setBusy(false); input.current.value = '';
  };
  const img = project.value.assets[o.image];
  return <div class="field"><span class="lab">{label}</span><div class="row">{img && <img class="thumb" src={img.data} alt="" />}<button type="button" disabled={busy} onClick={() => input.current.click()}><Icon k="image" />{img ? 'Zmień' : 'Wgraj'}</button>{img && <button type="button" onClick={() => set(coll, o.id, 'image', '', false)}>Usuń</button>}</div><input ref={input} type="file" accept="image/*" hidden onChange={(e) => load(e.target.files[0])} /></div>;
}
export function Section({ title, open = false, children, count }) {
  return <details class="section" open={open}><summary><h3>{title}</h3>{count ? <span class="count">{count}</span> : null}<Icon k="down" size={18} /></summary><div class="stack">{children}</div></details>;
}
