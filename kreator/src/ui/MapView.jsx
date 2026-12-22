import { useEffect, useRef, useState } from 'preact/hooks';
import { effect } from '@preact/signals';
import { project, change } from '../state/store.js';
import { sel, mapId, tool, land, create, focusOn, say, show, dialog } from '../state/ui.js';
import { MapController } from '../map/controller.js';
import { searchPlace } from '../map/layers.js';
import { find, locate } from '../model/edit.js';
import { COLL, MAP_COLLS, label } from '../model/schema.js';
import { EDITORS, MapEditor } from './editors.jsx';
import { Icon } from './icons.jsx';

const TOOLS = { move: ['hand', 'Wybieraj', 'V'], place: ['pin', 'Miejsce', 'M'], area: ['area', 'Obszar', 'O'], route: ['route', 'Trasa', 'T'] };
const HELP = { place: 'Kliknij na mapie, gdzie ma być miejsce.', area: 'Klikaj kolejne rogi obszaru.', route: 'Klikaj kolejne punkty trasy.' };
const objects = (p, id) => MAP_COLLS.flatMap((c) => p[c].filter((o) => o.map === id));

export function MapView() {
  const el = useRef(), ctl = useRef(), [draft, setDraft] = useState(0), [offline, setOffline] = useState(false), [list, setList] = useState(false);
  const p = project.value, m = find(p, 'maps', mapId.value) || p.maps[0], image = p.assets[m.image]?.data;

  useEffect(() => {
    const c = ctl.current = new MapController(el.current, {
      select: (id) => { sel.value = id; }, draft: setDraft, tiles: (ok) => setOffline(!ok),
      noLocation: () => say('Przeglądarka nie podała położenia. Wyszukaj miejsce po nazwie.'),
      create: (coll, init) => { create(coll, { ...init, map: mapId.value, ...(coll === 'places' && find(project.value, 'maps', mapId.value).kind === 'plan' ? { trigger: 'manual' } : {}) }); },
      move: (coll, id, v) => change((d) => { const o = find(d, coll, id); if (o) o[coll === 'places' ? 'pos' : 'points'] = v; }),
    });
    const ro = new ResizeObserver(() => c.size()); ro.observe(el.current);
    return () => { ro.disconnect(); c.destroy(); };
  }, []);
  useEffect(() => { setOffline(false); ctl.current.setMap(m, image, objects(p, m.id)); ctl.current.setTool(tool.peek()); ctl.current.render(project.peek(), sel.peek(), land.peek()); }, [m.id, m.kind, m.layer, m.width, m.height, image]);
  // Zwykłe efekty sygnałów działają od razu, więc szybkie kliknięcie po wyborze narzędzia trafia we właściwe miejsce.
  useEffect(() => {
    const off = [
      effect(() => { ctl.current.setTool(tool.value); }),
      effect(() => { const [pr, id, l] = [project.value, sel.value, land.value, tool.value]; if (pr) ctl.current.render(pr, id, l); }),
      effect(() => { const f = focusOn.value; if (f) setTimeout(() => ctl.current?.map && ctl.current.reveal(locate(project.peek(), f.id)?.obj), 60); }),
    ];
    return () => off.forEach((f) => f());
  }, []);

  const hit = sel.value && locate(p, sel.value), Editor = hit && COLL[hit.coll].onMap && EDITORS[hit.coll];
  const finish = tool.value === 'area' ? 3 : 2;
  return <div class={`mapview${Editor ? ' has-sel' : ''}${list ? ' has-list' : ''}`}>
    <Outline onClose={() => setList(false)} m={m} />
    <div class="stage"><div class="map" ref={el} />
      <div class="toolbar" role="toolbar" aria-label="Narzędzia mapy">{Object.entries(TOOLS).map(([k, [i, n, key]]) => <button key={k} type="button" aria-label={n} title={`${n} (${key})`} aria-pressed={tool.value === k} onClick={() => { tool.value = k; if (k !== 'move') sel.value = null; }}><Icon k={i} /><span>{n}</span></button>)}
        <button type="button" aria-label="Oczami dzieci" title="Pokazuje krainę bez sekretów" aria-pressed={land.value} onClick={() => { land.value = !land.value; }}><Icon k="eye" /><span>Oczami dzieci</span></button></div>
      {m.kind === 'geo' && <Search go={(r) => ctl.current.goto(r)} />}
      <div class="mapbtns"><button type="button" aria-label="Przybliż" onClick={() => ctl.current.zoom(1)}><Icon k="plus" /></button><button type="button" aria-label="Oddal" onClick={() => ctl.current.zoom(-1)}><Icon k="minus" /></button><button type="button" aria-label="Pokaż wszystko" onClick={() => ctl.current.fit(objects(p, m.id))}><Icon k="fit" /></button>{m.kind === 'geo' && <button type="button" aria-label="Moje położenie" onClick={() => ctl.current.locate()}><Icon k="locate" /></button>}<button type="button" class="onlysmall" aria-label="Lista" onClick={() => setList(true)}><Icon k="scroll" /></button></div>
      {tool.value !== 'move' && <div class="guide" role="status"><span>{HELP[tool.value]}</span>{draft > 0 && <button type="button" onClick={() => ctl.current.setDraft(ctl.current.draft.slice(0, -1))}>Cofnij punkt</button>}{draft >= finish && <button type="button" class="primary" onClick={() => ctl.current.finish()}>Gotowe</button>}<button type="button" onClick={() => { tool.value = 'move'; }}>Anuluj</button></div>}
      {offline && <div class="offline" role="status">Nie udało się pobrać mapy. Sprawdź internet albo zmień podkład. Twoje miejsca są bezpieczne.</div>}
    </div>
    {Editor && <aside class="inspector stack" key={sel.value}><button type="button" class="close" aria-label="Zamknij" onClick={() => { sel.value = null; }}><Icon k="x" /></button><Editor o={hit.obj} /></aside>}
  </div>;
}
function Search({ go }) {
  const [q, setQ] = useState(''), [res, setRes] = useState(null), [busy, setBusy] = useState(false);
  const run = async (e) => { e.preventDefault(); if (!q.trim() || busy) return; setBusy(true); try { setRes(await searchPlace(q.trim())); } catch { setRes(null); say('Wyszukiwarka mapy nie odpowiada. Spróbuj za chwilę.'); } setBusy(false); };
  return <form class="search" onSubmit={run}><div class="row nowrap"><input type="search" aria-label="Znajdź miejsce na mapie" placeholder="Znajdź park lub ulicę" value={q} onInput={(e) => { setQ(e.target.value); setRes(null); }} /><button type="submit" aria-label="Szukaj" disabled={busy}><Icon k="search" /></button></div>
    {res && <div class="results">{res.map((r) => <button key={r.name} type="button" onClick={() => { go(r); setRes(null); }}>{r.name}</button>)}{!res.length && <p>Nic nie znaleziono. Spróbuj dodać miasto.</p>}</div>}</form>;
}
function Outline({ m, onClose }) {
  const p = project.value, [q, setQ] = useState(''), t = q.trim().toLowerCase();
  return <aside class="outline"><button type="button" class="close onlysmall" aria-label="Zamknij listę" onClick={onClose}><Icon k="x" /></button>
    <div class="maptabs">{p.maps.map((x) => <button key={x.id} type="button" aria-pressed={x.id === m.id} onClick={() => { mapId.value = x.id; sel.value = null; tool.value = 'move'; }}><Icon k={x.kind === 'geo' ? 'map' : 'home'} size={18} />{label(x)}</button>)}</div>
    <div class="row"><button type="button" class="small" onClick={() => { dialog.value = { kind: 'map', id: m.id }; }}>Ustawienia mapy</button><button type="button" class="small" onClick={() => { dialog.value = { kind: 'newmap' }; }}><Icon k="plus" size={16} />Dodaj mapę</button></div>
    <input type="search" aria-label="Szukaj na tej mapie" placeholder="Szukaj na tej mapie" value={q} onInput={(e) => setQ(e.target.value)} />
    {MAP_COLLS.map((c) => { const all = p[c].filter((o) => o.map === m.id && `${o.name} ${o.real || ''}`.toLowerCase().includes(t)); return <section key={c}><h3>{COLL[c].many} <small>{all.length}</small></h3>{all.map((o) => <button key={o.id} type="button" class="line" aria-current={sel.value === o.id} onClick={() => { show(c, o.id); onClose(); }}><i style={{ background: o.nogo ? '#c2261b' : o.color || '#2b2458' }} /><span>{label(o)}{o.real && <small>{o.real}</small>}</span>{o.hidden && <em>ukryte</em>}{o.nogo && <em>zakaz</em>}</button>)}{!all.length && !t && <p class="hint">{c === 'places' ? 'Wybierz „Miejsce” i kliknij na mapie.' : c === 'areas' ? 'Zaznacz krainy i miejsca zakazane.' : 'Narysuj drogę między miejscami.'}</p>}</section>; })}</aside>;
}
export const MapSettings = ({ id }) => { const m = find(project.value, 'maps', id); if (!m) { queueMicrotask(() => { dialog.value = null; }); return null; } return <div class="stack"><MapEditor m={m} /></div>; };
