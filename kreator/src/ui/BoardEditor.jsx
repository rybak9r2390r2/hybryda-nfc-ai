import { useState } from 'preact/hooks';
import { project } from '../state/store.js';
import { show } from '../state/ui.js';
import { startMeet } from '../state/trial.js';
import { TILES, PATHS, prop, phase } from '../model/schema.js';
import { find, resizeBoard } from '../model/edit.js';
import { Text, Select, Stepper, Label, Section, edit, set } from './fields.jsx';
import { RefPick } from './Rules.jsx';
import { Board } from './Board.jsx';
import { Icon, ITEM_ICONS } from './icons.jsx';

const pathNames = Object.fromEntries(Object.entries(PATHS).map(([k, v]) => [k, v.name]));
export function BoardEditor({ o: b }) {
  const [tool, setTool] = useState('team'), t = { coll: 'boards', o: b }, e = find(project.value, 'enemies', b.enemy);
  const upd = (fn) => edit('boards', b.id, fn);
  const size = (c, r) => upd((d) => resizeBoard(d, Math.min(10, Math.max(3, c)), Math.min(8, Math.max(3, r))));
  const cell = (x, y, hit) => {
    if (hit && !tool.startsWith('p:') && !(tool in TILES) && tool !== 'erase') return setTool(`p:${hit.id}`);
    upd((d) => {
      const k = `${x},${y}`;
      if (tool === 'team' || tool === 'foe') { const other = d[tool === 'team' ? 'foe' : 'team']; if (other[0] !== x || other[1] !== y) d[tool] = [x, y]; }
      else if (tool === 'erase') delete d.cells[k];
      else if (tool.startsWith('p:')) { const q = d.props.find((z) => z.id === tool.slice(2)); if (q && !d.props.some((z) => z !== q && z.pos[0] === x && z.pos[1] === y)) q.pos = [x, y]; }
      else if (d.cells[k] === tool) delete d.cells[k]; else d.cells[k] = tool;
    });
  };
  const free = () => { for (let y = 0; y < b.rows; y++) for (let x = 1; x < b.cols; x++) if (![b.team, b.foe, ...b.props.map((q) => q.pos)].some((q) => q[0] === x && q[1] === y)) return [x, y]; return [0, 0]; };
  // Zwykła funkcja, a nie komponent, żeby przycisk nie tracił fokusu przy każdej zmianie.
  const button = (k, children, icon) => <button key={k} type="button" class={`small tile-${k}`} aria-pressed={tool === k} onClick={() => setTool(k)}>{icon ? <Icon k={icon} size={18} /> : <i class={`cell ${k}`} />}{children}</button>;
  return <><div class="grid2"><Text {...t} k="name" label="Nazwa spotkania" /><Label label="Miejsce na mapie"><RefPick coll="places" value={b.place} empty="Bez miejsca" onChange={(v) => set('boards', b.id, 'place', v, false)} /></Label>
    <Label label="Przeciwnik"><RefPick coll="enemies" value={b.enemy} onChange={(v) => set('boards', b.id, 'enemy', v, false)} /></Label><Stepper {...t} k="mood" label="Złość na start" min={0} max={12} format={(v) => (v ? String(v) : `${e?.mood ?? '?'} (jak postać)`)} /></div>
    <div class="row">{e && <button type="button" onClick={() => show('enemies', e.id)}>Otwórz przeciwnika</button>}<button type="button" class="primary" disabled={!e} onClick={() => startMeet(b.id)}><Icon k="play" />Wypróbuj spotkanie</button></div>
    <h3>Plansza</h3>
    <div class="row tools" role="toolbar" aria-label="Co stawiasz na planszy">{button('team', 'Drużyna', 'paw')}{button('foe', 'Przeciwnik', 'foe')}{Object.entries(TILES).map(([k, n]) => button(k, n))}{button('erase', 'Gumka', 'x')}</div>
    <div class="boardwrap"><Board b={b} onCell={cell} selected={tool.slice(2)} /></div>
    <div class="row"><Size n="Szerokość" v={b.cols} go={(v) => size(v, b.rows)} min={3} max={10} /><Size n="Wysokość" v={b.rows} go={(v) => size(b.cols, v)} min={3} max={8} /></div>
    <p class="hint">Mur i woda zatrzymują drużynę. Zarośla, mgła, światło i cel są dla wyobraźni.</p>
    <h3>Pomocne otoczenie</h3><p class="hint">Drużyna użyje tych rzeczy, gdy stanie obok nich. Kliknij „Ustaw”, a potem pole na planszy.</p>
    {b.props.map((q, i) => { const k = `props.${i}`; return <fieldset key={q.id} class="option"><div class="row between"><b><Icon k={q.icon} /> {q.name}</b><div class="row"><button type="button" class="small" aria-pressed={tool === `p:${q.id}`} onClick={() => setTool(`p:${q.id}`)}>Ustaw</button><button type="button" class="small" aria-label={`Usuń: ${q.name}`} onClick={() => upd((d) => { d.props.splice(i, 1); })}><Icon k="trash" size={16} /></button></div></div>
      <div class="grid2"><Text {...t} k={`${k}.name`} label="Co to jest" /><Select {...t} k={`${k}.path`} label="Pomaga drodze" options={pathNames} /><Text {...t} k={`${k}.idea`} label="Co robią dzieci" area rows={2} /><Text {...t} k={`${k}.reaction`} label="Jak reaguje przeciwnik" area rows={2} /><Stepper {...t} k={`${k}.power`} label="Moc" min={1} max={3} /><Stepper {...t} k={`${k}.uses`} label="Ile razy" min={0} max={9} format={(v) => (v ? String(v) : 'Bez limitu')} /></div>
      <Section title="Ikona"><div class="faces">{ITEM_ICONS.map((x) => <button key={x} type="button" aria-label={`Ikona ${x}`} aria-pressed={q.icon === x} onClick={() => set('boards', b.id, `${k}.icon`, x, false)}><Icon k={x} size={24} /></button>)}</div></Section></fieldset>; })}
    <div><button type="button" onClick={() => { const q = prop({ pos: free() }); upd((d) => { d.props.push(q); }); setTool(`p:${q.id}`); }}><Icon k="plus" />Dodaj rzecz</button></div>
    <h3>Zmiana nastroju</h3><p class="hint">Gdy złość spadnie do podanej liczby, przeciwnik mówi coś nowego i zdradza, co lubi.</p>
    {b.phases.map((f, i) => <div key={f.id} class="intent phase"><Stepper {...t} k={`phases.${i}.at`} label="Przy złości" min={1} max={11} /><Text {...t} k={`phases.${i}.says`} label="Mówi" /><Select {...t} k={`phases.${i}.likes`} label="Mocniej działa" options={{ '': 'Nic', ...pathNames }} /><button type="button" aria-label="Usuń zmianę nastroju" onClick={() => upd((d) => { d.phases.splice(i, 1); })}><Icon k="x" /></button></div>)}
    <div><button type="button" onClick={() => upd((d) => { d.phases.push(phase()); })}><Icon k="plus" />Dodaj zmianę</button></div>
    <div class="grid2"><Text {...t} k="read" label="Przeczytaj dzieciom na wejściu" area /><Text {...t} k="setup" label="Jak to ułożyć naprawdę" area placeholder="Kartki jako pola, poduszka jako piecyk…" /></div></>;
}
const Size = ({ n, v, go, min, max }) => <div class="field"><span class="lab">{n}</span><div class="stepper"><button type="button" aria-label={`${n}: mniej`} disabled={v <= min} onClick={() => go(v - 1)}><Icon k="minus" /></button><output>{v}</output><button type="button" aria-label={`${n}: więcej`} disabled={v >= max} onClick={() => go(v + 1)}><Icon k="plus" /></button></div></div>;
