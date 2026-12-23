import { useEffect, useRef, useState } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { dialog, say, show, mapId, sel, reset, view } from '../state/ui.js';
import { listVersions, saveVersion, addProject, flush } from '../state/projects.js';
import { add, addAsset, find, pruneAssets } from '../model/edit.js';
import { normalize } from '../model/normalize.js';
import { COLL, label, uid } from '../model/schema.js';
import { produce } from 'immer';
import { Library } from './Library.jsx';
import { Chronicle } from '../print/Chronicle.jsx';
import { Vars } from './Rules.jsx';
import { MapSettings } from './MapView.jsx';
import { Text, Stepper, shrink } from './fields.jsx';
import { when } from './Start.jsx';
import { Icon } from './icons.jsx';

export function Dialogs() {
  const ref = useRef(), d = dialog.value;
  useEffect(() => { if (d && !ref.current.open) ref.current.showModal(); if (!d && ref.current.open) ref.current.close(); }, [d]);
  const Body = d && { library: Library, map: MapSettings, newmap: NewMap, versions: Versions, project: ProjectForm, find: Find, vars: Vars, chronicle: Chronicle }[d.kind];
  return <dialog ref={ref} class={d?.kind} onClose={() => { dialog.value = null; }} onClick={(e) => { if (e.target === ref.current) dialog.value = null; }}>{Body && <div class="dlg"><button type="button" class="close" aria-label="Zamknij" onClick={() => { dialog.value = null; }}><Icon k="x" /></button><Body {...d} /></div>}</dialog>;
}
function NewMap() {
  const file = useRef(), [busy, setBusy] = useState(false);
  const make = (init, img) => { const id = change((d) => { const m = add(d, 'maps', init); if (img) find(d, 'maps', m).image = addAsset(d, img.name, img.data); return m; }); mapId.value = id; sel.value = null; dialog.value = null; };
  const load = async (f) => { if (!f) return; setBusy(true); try { const r = await shrink(f, 2000); make({ name: 'Mój plan', kind: 'plan', width: r.width, height: r.height }, { name: f.name, data: r.data }); } catch { say('Nie udało się odczytać obrazka. Spróbuj pliku JPG lub PNG.'); } setBusy(false); };
  return <div class="stack"><h2>Nowa mapa</h2><div class="choices"><button type="button" onClick={() => make({ name: 'Nowa okolica' })}><Icon k="map" size={40} /><b>Prawdziwa mapa</b><span>Park, las, spacer. Działa z GPS.</span></button><button type="button" disabled={busy} onClick={() => file.current.click()}><Icon k="image" size={40} /><b>Mój rysunek lub plan</b><span>Zdjęcie szkicu domu albo ogrodu.</span></button><button type="button" onClick={() => make({ name: 'Czysta kartka', kind: 'plan' })}><Icon k="home" size={40} /><b>Czysta kartka</b><span>Rysujesz obszary od zera.</span></button></div><input ref={file} type="file" accept="image/*" hidden onChange={(e) => load(e.target.files[0])} /><p class="hint">Rysunek i położenie miejsc zostają na tym komputerze oraz w pliku, który sam zapiszesz.</p></div>;
}
function ProjectForm() {
  const o = project.value, t = { coll: null, o };
  return <div class="stack"><h2>O przygodzie</h2><Text {...t} k="name" label="Tytuł" /><Text {...t} k="summary" label="Wprowadzenie do przeczytania dzieciom" area rows={4} /><div class="grid2"><Stepper {...t} k="players" label="Ile dzieci" min={1} max={12} /><Stepper {...t} k="minutes" label="Czas zabawy" min={15} max={240} step={15} format={(v) => `${v} min`} /></div></div>;
}
function Versions() {
  const [list, setList] = useState(null), [name, setName] = useState(''), id = project.value.id;
  const load = () => listVersions(id).then(setList); useEffect(() => { load(); }, []);
  const save = async (e) => { e.preventDefault(); await saveVersion(name.trim() || 'Zapisana ręcznie'); setName(''); load(); };
  const back = (v) => { const old = normalize(v.data).project; change(() => {}); restore(old); dialog.value = null; say(`Wrócono do wersji: ${when(v.time)}.`); };
  return <div class="stack"><h2>Historia wersji</h2><form class="row nowrap" onSubmit={save}><input type="text" aria-label="Nazwa wersji" placeholder="np. Przed dodaniem smoka" value={name} onInput={(e) => setName(e.target.value)} /><button type="submit" class="primary">Zapisz wersję</button></form><p class="hint">Co około 10 minut pracy wersja zapisuje się też sama.</p>
    {list && !list.length && <p>Nie ma jeszcze wersji.</p>}<div class="versions">{list?.map((v) => <div key={v.key}><span><b>{v.name || 'Automatyczna'}</b><small>{when(v.time)}, miejsca: {v.data.places.length}</small></span><button type="button" onClick={() => back(v)}>Przywróć</button><button type="button" onClick={async () => { await flush(); await addProject({ ...normalize(v.data).project, id: uid(), name: `${v.data.name} (kopia)`, updated: Date.now() }); reset(); }}>Otwórz jako kopię</button></div>)}</div></div>;
}
/** Przywrócenie jest zwykłą zmianą, więc można je cofnąć. */
function restore(old) { change((d) => { for (const k of Object.keys(d)) if (k !== 'id') delete d[k]; Object.assign(d, old, { id: d.id }); }); }

function Find() {
  const [q, setQ] = useState(''), [i, setI] = useState(0), p = project.value, t = q.trim().toLowerCase();
  const all = Object.keys(COLL).flatMap((c) => p[c].map((o) => ({ c, o }))).filter(({ o }) => `${label(o)} ${o.real || ''} ${o.want || ''} ${o.secret || ''}`.toLowerCase().includes(t))
    .sort((a, b) => label(b.o).toLowerCase().includes(t) - label(a.o).toLowerCase().includes(t)).slice(0, 30);
  const go = (x) => { if (x) { dialog.value = null; show(x.c, x.o.id); } };
  const key = (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(i + 1, all.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)); } if (e.key === 'Enter') { e.preventDefault(); go(all[i]); } };
  return <div class="stack"><h2>Znajdź w przygodzie</h2><input type="search" autofocus aria-label="Szukaj wszędzie" placeholder="Nazwa, miejsce, sekret…" value={q} onInput={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={key} /><div class="found">{all.map((x, n) => <button key={x.o.id} type="button" class="line" aria-current={n === i} onClick={() => go(x)}><Icon k={COLL[x.c].icon} /><span>{label(x.o)}<small>{COLL[x.c].one}</small></span></button>)}{!all.length && <p class="hint">Nic nie pasuje.</p>}</div></div>;
}
export function exportProject() {
  const p = produce(project.value, pruneAssets), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }));
  a.download = `${p.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'przygoda'}.przygoda.json`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  say('Zapisano plik. Zawiera też sekrety i położenie miejsc, więc udostępniaj go tylko zaufanym osobom.');
}
