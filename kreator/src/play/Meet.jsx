// Prowadzenie spotkania. Dorosły wybiera drogę, którą poszły dzieci, i ocenia pomysł.
import { useState } from 'preact/hooks';
import { find } from '../model/edit.js';
import { PATHS, FOE_EFFECTS } from '../model/schema.js';
import { RESULTS, currentIntent, near, power, level } from '../engine/meet.js';
import { Board } from '../ui/Board.jsx';
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { Read, Secret, ShowKids } from './Phone.jsx';

export function Meet({ p, play, act, b, kids }) {
  const m = play.meet, e = find(p, 'enemies', m.enemy), [path, setPath] = useState(''), [hero, setHero] = useState(''), [spark, setSpark] = useState(false), [who, setWho] = useState('team');
  if (!e) return <button type="button" onClick={() => act({ type: 'leave' })}>Wróć</button>;
  if (m.won) return <div class="stack ending"><Avatar o={e} size={150} /><h2>{m.won === 'kind' ? 'Rozstajecie się w zgodzie' : `Zwycięża ${PATHS[m.won].name}`}</h2><Read>{m.says}</Read><button type="button" class="primary big" onClick={() => act({ type: 'leave' })}>Dalej</button></div>;
  const next = currentIntent(e, m), items = Object.keys(play.items).map((id) => find(p, 'items', id)).filter((i) => i && (['calm', 'shield', 'delay', 'boost', 'hint'].includes(i.effect) || e.weakTo.includes(i.id)));
  const props = b.props.filter((o) => m.props[o.id] !== undefined);
  const send = (result) => { act({ type: 'idea', path, result, hero, spark }); setPath(''); setSpark(false); };
  return <div class="stack meet">
    <div class="foehead"><Avatar o={e} size={88} /><div><h2>{e.name}</h2><div class="mood" role="meter" aria-label="Złość" aria-valuemin={0} aria-valuemax={m.max} aria-valuenow={m.mood}>{Array.from({ length: m.max }, (_, i) => <i key={i} class={i < m.mood ? 'on' : ''} />)}</div><small>Złość {m.mood} z {m.max}, runda {m.round}</small></div></div>
    <ShowKids onClick={() => kids({ title: e.name, o: e })} />
    {!m.tries && m.round === 1 && b.read && <Read>{b.read}</Read>}
    {m.says && <Read>{m.says}</Read>}{m.info && <p class="info" role="status">{m.info}</p>}
    {next && <div class="announce"><small>Zapowiada</small><b>„{next.says}”</b><span>{next.does}</span>{next.effect !== 'none' && <em>{FOE_EFFECTS[next.effect]}</em>}</div>}
    <div class="field"><small class="eyebrow">Którą drogą idzie pomysł?</small><div class="ways">{Object.entries(PATHS).map(([k, d]) => <button key={k} type="button" class={k} aria-pressed={path === k} disabled={m.lock === k} onClick={() => setPath(path === k ? '' : k)}><Icon k={m.lock === k ? 'lock' : d.icon} size={26} />{d.name}</button>)}</div></div>
    {path && <section class="card judge"><p>{e.paths[path].idea || PATHS[path].hint}</p>{m.last === path && <p class="hint">To ta sama droga co ostatnio, więc zadziała słabiej.</p>}
      <div class="row" role="group" aria-label="Czyj pomysł">{play.heroes.map((h) => <button key={h.id} type="button" class="small" aria-pressed={hero === h.id} onClick={() => setHero(hero === h.id ? '' : h.id)}>{h.name}{h.gift === path && (m.gifts[h.id] || 0) < level(h) && <Icon k="star" size={14} />}</button>)}</div>
      <label class="toggle"><input type="checkbox" checked={spark} disabled={!play.sparks} onChange={(x) => setSpark(x.target.checked)} /><span><b>Dodaj Iskrę</b><span class="hint">Macie: {play.sparks}</span></span></label>
      <div class="verdicts">{Object.entries(RESULTS).map(([r, n]) => { const x = power(p, play, { path, result: +r, hero, spark }); return <button key={r} type="button" class={+r ? 'primary' : ''} onClick={() => send(+r)}>{n}<small>{x ? `złość −${x}` : '+1 Iskra'}</small></button>; })}</div></section>}
    <div class="field"><div class="row between"><small class="eyebrow">Dotknij pola, aby przesunąć</small><div class="row"><button type="button" class="small" aria-pressed={who === 'team'} onClick={() => setWho('team')}>Drużynę</button><button type="button" class="small" aria-pressed={who === 'foe'} onClick={() => setWho('foe')}>Przeciwnika</button></div></div><Board b={b} team={m.team} foe={m.foe} spent={m.props} onCell={(x, y) => act({ type: 'move', who, x, y })} /></div>
    {props.map((o) => { const ok = near(m, o) && m.props[o.id] !== 0 && m.lock !== o.path; return <button key={o.id} type="button" class="person" disabled={!ok} onClick={() => act({ type: 'prop', prop: o.id })}><span class="avatar ico" style={{ width: 44, height: 44 }}><Icon k={o.icon} size={26} /></span><span><b>{o.name}</b><small>{m.props[o.id] === 0 ? 'Już użyte' : m.lock === o.path ? 'Droga zablokowana na tę turę' : ok ? o.idea : 'Podejdźcie bliżej na planszy'}</small></span></button>; })}
    {items.map((i) => <button key={i.id} type="button" class="person" onClick={() => act({ type: 'use', item: i.id })}><Avatar o={i} size={44} /><span><b>Użyj: {i.name}</b><small>{i.desc}</small></span></button>)}
    <button type="button" class="big" onClick={() => act({ type: 'foe' })}><Icon k="foe" />Tura przeciwnika</button>
    <Secret>{[e.acting, e.costume && `Przebranie: ${e.costume}.`, e.secret && `Sekret: ${e.secret}`, b.setup && `Ułożenie: ${b.setup}`].filter(Boolean).map((x) => <p key={x}>{x}</p>)}</Secret>
    <button type="button" class="quiet" onClick={() => act({ type: 'kind' })}>Kończymy po dobremu</button></div>;
}
