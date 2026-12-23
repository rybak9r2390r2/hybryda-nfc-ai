// Warunki, skutki i wybieranie rzeczy z projektu. Wspólne dla misji i rozmów.
import { useState } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { CONDS, EFFECTS, PATHS, WEATHER, COLL, cond, effect, variable, varKind, label } from '../model/schema.js';
import { usedIn, remove } from '../model/edit.js';
import { edit, set } from './fields.jsx';
import { Icon } from './icons.jsx';

/** Lista wyboru obiektu. W zdarzeniach i licznikach pozwala od razu dodać nowe. */
export function RefPick({ coll, value, onChange, name = 'ref', aria, empty = 'Wybierz…', only }) {
  const [naming, setNaming] = useState(false), p = project.value;
  if (naming) {
    const save = (e) => { const text = e.target.value.trim(); setNaming(false); if (text) { const v = variable({ name: text, kind: only }); change((d) => { d.vars.push(v); }); onChange(v.id); } };
    return <input type="text" autofocus ref={(el) => el?.focus()} aria-label="Nazwa nowego zdarzenia" placeholder={only === 'number' ? 'np. Zebrane gwiazdki' : 'np. Znają hasło'} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { e.stopPropagation(); setNaming(false); } }} />;
  }
  const list = only ? p.vars.filter((v) => v.kind === only) : p[coll];
  return <select name={name} aria-label={aria || COLL[coll]?.one || 'Zdarzenie'} value={value} onChange={(e) => { if (e.target.value === '+') { e.target.value = value; setNaming(true); } else onChange(e.target.value); }}><option value="">{empty}</option>{list.map((o) => <option key={o.id} value={o.id}>{label(o)}</option>)}{only && <option value="+">{only === 'number' ? 'Nowy licznik…' : 'Nowe zdarzenie…'}</option>}</select>;
}
const OF = { path: { any: 'dowolną', ...Object.fromEntries(Object.entries(PATHS).map(([k, v]) => [k, v.name])), kind: 'Po dobremu' }, weather: { '': 'Zwykła', ...WEATHER } };

function Rows({ coll, o, k, kinds, make, title, add, isCond }) {
  const list = k.split('.').reduce((v, x) => v[x], o);
  const at = (i, key, v) => set(coll, o.id, `${k}.${i}.${key}`, v, false);
  const get = (d) => k.split('.').reduce((v, x) => v[x], d);
  const kindChange = (i, kind) => edit(coll, o.id, (d) => { Object.assign(get(d)[i], { kind, ref: '', value: kinds[kind].of ? Object.keys(OF[kinds[kind].of])[0] : 1 }); });
  return <div class="field rules"><span class="lab">{title}</span>
    {list.map((r, i) => { const K = kinds[r.kind], only = K.coll === 'vars' ? varKind(r.kind) : null; return <div class="rule" key={r.id}>
      {isCond && <select aria-label="Tak czy nie" class="yn" value={r.not ? 'nie' : 'tak'} onChange={(e) => at(i, 'not', e.target.value === 'nie')}><option value="tak">gdy</option><option value="nie">gdy nie</option></select>}
      <select aria-label="Rodzaj" value={r.kind} onChange={(e) => kindChange(i, e.target.value)}>{Object.entries(kinds).map(([x, v]) => <option key={x} value={x}>{v.name}</option>)}</select>
      {K.coll && <RefPick coll={K.coll} only={only} value={r.ref} onChange={(v) => at(i, 'ref', v)} />}
      {K.num && <input type="number" aria-label="Liczba" min={isCond ? 1 : -9} max="99" value={r.value} onInput={(e) => { const n = Math.round(Number(e.target.value)); if (e.target.value !== '' && Number.isFinite(n)) at(i, 'value', n); }} />}
      {K.of && <select aria-label="Wartość" value={r.value} onChange={(e) => at(i, 'value', e.target.value)}>{Object.entries(OF[K.of]).map(([x, n]) => <option key={x} value={x}>{n}</option>)}</select>}
      <button type="button" aria-label="Usuń" onClick={() => edit(coll, o.id, (d) => { get(d).splice(i, 1); })}><Icon k="x" size={16} /></button></div>; })}
    <div><button type="button" class="small" onClick={() => edit(coll, o.id, (d) => { get(d).push(make()); })}><Icon k="plus" size={16} />{add}</button></div></div>;
}
export const Conds = (x) => <Rows {...x} kinds={CONDS} make={cond} isCond title={x.title || 'Tylko wtedy'} add="Warunek" />;
export const Effects = (x) => <Rows {...x} kinds={EFFECTS} make={effect} title={x.title || 'Co się zmienia'} add="Skutek" />;

/** Okno z listą zdarzeń i liczników przygody. */
export function Vars() {
  const p = project.value, upd = (id, k, v) => change((d) => { d.vars.find((x) => x.id === id)[k] = v; }, `${id}:${k}`);
  const add = (kind) => change((d) => { d.vars.push(variable({ kind, name: kind === 'number' ? 'Nowy licznik' : 'Nowe zdarzenie' })); });
  return <div class="stack"><h2>Co pamięta świat</h2><p class="hint">Zdarzenia i liczniki łączą misje i rozmowy. Jedna postać może zapamiętać, co dzieci zrobiły, a inna o tym wspomnieć.</p>
    {p.vars.map((v) => { const n = usedIn(p, v.id).length; return <div key={v.id} class="row nowrap"><input type="text" aria-label="Nazwa" value={v.name} onInput={(e) => upd(v.id, 'name', e.target.value)} />{v.kind === 'number' && <input type="number" class="num" aria-label="Wartość na start" title="Wartość na start" value={v.start} onInput={(e) => { const x = Math.round(Number(e.target.value)); if (Number.isFinite(x)) upd(v.id, 'start', x); }} />}<span class="hint used">{n ? `użyte: ${n}` : 'nieużywane'}</span><button type="button" aria-label={`Usuń: ${v.name}`} onClick={() => change((d) => { remove(d, 'vars', v.id); })}><Icon k="trash" size={18} /></button></div>; })}
    {!p.vars.length && <p>Nic jeszcze nie ma. Dodasz je tutaj albo wprost w warunku.</p>}
    <div class="row"><button type="button" onClick={() => add('flag')}><Icon k="plus" />Zdarzenie</button><button type="button" onClick={() => add('number')}><Icon k="plus" />Licznik</button></div></div>;
}
