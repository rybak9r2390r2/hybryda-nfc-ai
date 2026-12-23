// Śledztwo na telefonie prowadzącego: notes detektywa, łączenie rzeczy i wielki finał.
import { useState } from 'preact/hooks';
import { find, beings } from '../model/edit.js';
import { CLUE, label } from '../model/schema.js';
import { clues, suspects } from '../model/tell.js';
import { has } from '../engine/rules.js';
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { Read, Secret, ShowKids } from './Phone.jsx';

const known = (play, o) => !!(play.asked?.[o.id] || play.met[o.id]);

export function Notes({ p, play, act, kids }) {
  const all = clues(p), got = all.filter((i) => play.found[i.id]), who = suspects(p);
  return <div class="stack">
    <section class="card"><h2>Tropy: {got.length} z {all.length}</h2><div class="cluebar" aria-hidden="true">{all.map((i) => <i key={i.id} class={play.found[i.id] ? 'on' : ''} />)}</div>
      {!got.length && <p class="hint">Notes jest jeszcze pusty.</p>}
      {got.map((i) => <div key={i.id} class="row nowrap thingline"><Avatar o={i} size={48} /><span><b>{i.name}</b><small>{i.desc}</small></span><ShowKids onClick={() => kids({ title: i.name, text: i.desc, o: i })}>Pokaż</ShowKids></div>)}</section>
    {who.length > 0 && <section class="card"><h2>Podejrzani</h2>{who.map((o) => { const char = find(p, 'chars', o.id), line = <><Avatar o={o} size={52} /><span><b>{label(o)}</b><small>{known(play, o) ? 'Przesłuchanie za Wami' : 'Jeszcze bez przesłuchania'}</small></span>{known(play, o) && <Icon k="check" />}</>;
      return char ? <button key={o.id} type="button" class="person" aria-label={`Przesłuchaj: ${label(o)}`} onClick={() => act({ type: 'talk', char: o.id })}>{line}</button> : <div key={o.id} class="row nowrap person flat">{line}</div>; })}
      <p class="hint">Dotknij postaci, aby zadać jej pytania.</p></section>}</div>;
}
/** Wybór rzeczy do połączenia. Nieudana próba niczego nie zabiera. */
export function Mix({ p, play, act }) {
  const [on, setOn] = useState([]), items = Object.keys(play.items).map((id) => find(p, 'items', id)).filter((i) => i && i.kind !== CLUE), pick = on.filter((id) => has(play, id));
  if (items.length < 2) return <p class="hint">Do łączenia potrzebne są co najmniej dwie znalezione rzeczy.</p>;
  return <div class="stack tight mix"><small class="eyebrow">Co dzieci chcą połączyć?</small><div class="row">{items.map((i) => <button key={i.id} type="button" class="small" aria-pressed={pick.includes(i.id)} onClick={() => setOn(pick.includes(i.id) ? pick.filter((x) => x !== i.id) : [...pick, i.id])}><Icon k={i.icon} size={18} />{i.name}</button>)}</div>
    <button type="button" class={pick.length > 1 ? 'primary' : ''} disabled={pick.length < 2} onClick={() => { act({ type: 'combine', items: pick }); setOn([]); }}><Icon k="hammer" />Połącz</button></div>;
}
export function Recipe({ p, play, r }) {
  return <Secret><p>Potrzebne:</p><ul class="parts">{r.parts.map((id) => { const i = find(p, 'items', id), at = p.places.find((o) => o.items.includes(id)); return <li key={id}><Icon k={play.found[id] ? 'check' : 'minus'} size={16} />{label(i)}{!play.found[id] && at ? `, szukajcie tu: ${label(at)}` : ''}</li>; })}</ul>{r.real && <p>{r.real}</p>}</Secret>;
}
/** Wielki finał: dzieci wybierają podejrzanego i trop, a prowadzący czyta odpowiedź. */
export function Finale({ p, play, act, s, quest }) {
  const [sel, setSel] = useState(''), who = (x) => beings(p).find((o) => o.id === x.who), list = s.suspects.filter(who), x = list.find((y) => y.id === sel);
  const got = clues(p).filter((i) => has(play, i.id)), solved = (y) => !!play.solved?.[y.id], n = list.filter(solved).length;
  return <div class="stack finaleroom"><b>Zdradzone tajemnice: {n} z {list.length}</b>
    <div class="lineup" role="group" aria-label="Kogo pytają dzieci?">{list.map((y) => <button key={y.id} type="button" aria-pressed={sel === y.id} onClick={() => setSel(sel === y.id ? '' : y.id)}><Avatar o={who(y)} size={72} /><b>{label(who(y))}</b>{solved(y) && <Icon k="check" size={18} />}</button>)}</div>
    {!x && <p class="hint">Dotknij postaci, którą wybrały dzieci.</p>}
    {x && <section class="stack asking"><Read>{x.opens}</Read>{who(x).acting && <Secret>{who(x).acting}</Secret>}
      <small class="eyebrow">Jaki trop pokazują dzieci?</small>{got.length ? <div class="stack tight">{got.map((i) => <button key={i.id} type="button" class="answer" onClick={() => act({ type: 'show', quest, suspect: x.id, clue: i.id })}><span class="row nowrap"><Icon k={i.icon} />{i.name}</span>{x.answers.some((a) => a.clue === i.id && a.right) && <Icon k="star" size={18} />}</button>)}</div> : <p class="hint">Dzieci nie mają jeszcze żadnego tropu.</p>}
      <p class="hint">Gwiazdka jest tylko dla Ciebie: po tym tropie postać zdradzi swoją tajemnicę.</p>
      <button type="button" class="big" onClick={() => act({ type: 'accuse', quest, suspect: x.id })}><Icon k="hand" />Dzieci wskazują: {label(who(x))}</button></section>}</div>;
}
/** Zapowiedź misji, która właśnie się zaczęła. */
export function News({ p, play, act }) {
  const list = (play.news || []).map((id) => find(p, 'quests', id)).filter(Boolean);
  if (!list.length) return null;
  return <div class="newsbox" role="status"><Icon k="flag" size={26} /><div><b>{list.length > 1 ? 'Nowe misje!' : 'Nowa misja!'}</b>{list.map((q) => <span key={q.id}>{label(q)}</span>)}</div><button type="button" onClick={() => act({ type: 'news' })}>Dobrze</button></div>;
}
