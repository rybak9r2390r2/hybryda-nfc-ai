// Przycinanie rysunku mapy. Miejsca, obszary i trasy zostają na tym samym fragmencie obrazka.
import { useState } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { say } from '../state/ui.js';
import { addAsset, cropPlan, find } from '../model/edit.js';
import { Icon } from './icons.jsx';

const SIDES = [['left', 'Z lewej'], ['right', 'Z prawej'], ['top', 'Z góry'], ['bottom', 'Z dołu']];
const NONE = { left: 0, right: 0, top: 0, bottom: 0 };

async function cut(data, c) {
  const img = new Image(); img.src = data; await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight, el = document.createElement('canvas');
  el.width = Math.max(1, Math.round((w * (100 - c.left - c.right)) / 100)); el.height = Math.max(1, Math.round((h * (100 - c.top - c.bottom)) / 100));
  el.getContext('2d').drawImage(img, -Math.round((w * c.left) / 100), -Math.round((h * c.top) / 100));
  return el.toDataURL('image/webp', 0.9);
}
export function Crop({ m }) {
  const [c, setC] = useState(null), [busy, setBusy] = useState(false), src = project.value.assets[m.image];
  if (!src) return null;
  if (!c) return <button type="button" onClick={() => setC(NONE)}>Przytnij rysunek</button>;
  const save = async () => {
    setBusy(true);
    try { const data = await cut(src.data, c); change((d) => { const x = find(d, 'maps', m.id); if (!x) return; x.image = addAsset(d, src.name, data); cropPlan(d, x, c); }); setC(null); say('Przycięto. Ctrl+Z przywraca cały rysunek.'); } catch { say('Nie udało się przyciąć rysunku.'); }
    setBusy(false);
  };
  return <div class="field cropper"><span class="lab">Przytnij rysunek</span>
    <div class="cropview"><img src={src.data} alt="Podgląd mapy" /><i style={{ left: `${c.left}%`, right: `${c.right}%`, top: `${c.top}%`, bottom: `${c.bottom}%` }} /></div>
    {SIDES.map(([k, n]) => <label key={k} class="row nowrap"><span>{n}</span><input type="range" min="0" max="45" step="0.25" value={c[k]} onInput={(e) => setC({ ...c, [k]: +e.target.value })} /></label>)}
    <div class="row"><button type="button" class="primary" disabled={busy || SIDES.every(([k]) => !c[k])} onClick={save}><Icon k="check" />Przytnij</button><button type="button" onClick={() => setC(null)}>Anuluj</button></div></div>;
}
