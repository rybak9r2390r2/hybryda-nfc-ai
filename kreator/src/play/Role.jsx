// Telefon aktora: jedna postać, bez sekretów pozostałych.
import { useEffect, useRef, useState } from 'preact/hooks';
import { project } from '../state/store.js';
import { game } from '../state/game.js';
import { switchRole, tickScene, leaveRole } from '../state/role.js';
import { roleCard, roleOf } from '../model/role.js';
import { PATHS, STEPS, label } from '../model/schema.js';
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { useLive } from './live.js';

const Say = ({ t, name = 'Mówisz' }) => (t?.trim() ? <blockquote class="read"><small><Icon k="talk" size={16} />{name}</small>{t}</blockquote> : null);
const Fact = ({ name, children }) => (children ? <p><b>{name}:</b> {children}</p> : null);
const Ask = ({ q, note, children }) => <details class="section askline"><summary><h3>{q}{note && <small>{note}</small>}</h3><Icon k="down" size={18} /></summary><div class="stack tight">{children}</div></details>;
const spotName = (x) => (x.real ? `${x.name} (${x.real})` : x.name);

export function RolePhone() {
  useLive();
  const p = project.value, { who, now, done } = game.value.role, c = roleCard(p, now), top = useRef();
  const tabs = [['me', 'paw', 'Rola'], ['talk', 'talk', 'Rozmowa'], c.foe && ['foe', 'foe', 'Spotkanie'], c.trials.length > 0 && ['trial', 'search', 'Finał']].filter(Boolean);
  const [tab, setTab] = useState('me'), on = tabs.some((t) => t[0] === tab) ? tab : 'me';
  useEffect(() => { top.current.scrollTop = 0; }, [on, now]);
  return <div class="fullgame"><div class="phone rolephone"><header><Avatar o={c.o} size={40} /><b>{label(c.o)}</b><button type="button" onClick={leaveRole}>Zmień rolę</button></header>
    <main class="screen" ref={top}>{who.length > 1 && <div class="rolechips" role="group" aria-label="Twoje postacie">{who.map((id) => { const o = roleOf(p, id); return <button key={id} type="button" aria-pressed={id === now} onClick={() => switchRole(id)}><Avatar o={o} size={34} />{label(o)}</button>; })}</div>}
      {on === 'me' ? <Me c={c} done={done} /> : on === 'talk' ? <Talk key={now} c={c} /> : on === 'foe' ? <Foe f={c.foe} o={c.o} /> : <Trials c={c} />}</main>
    <nav>{tabs.map(([k, i, n]) => <button key={k} type="button" aria-current={on === k ? 'page' : undefined} onClick={() => setTab(k)}><Icon k={i} />{n}</button>)}</nav></div></div>;
}

function Me({ c, done }) {
  const o = c.o, key = (s) => `${o.id}:${s.id}`, next = c.scenes.find((s) => !done.includes(key(s)));
  return <><section class="card"><h2>Jak grać</h2><p>{o.acting || 'Wymyśl głos i minę. Im śmieszniej, tym lepiej.'}</p><Fact name="Rekwizyt">{o.costume}</Fact><Fact name="Czego chcesz">{o.want}</Fact>
      {c.walk.length > 0 ? <Fact name="Chodzisz od domu do domu">{c.walk.map((s) => s.name).join(' → ')}</Fact> : <Fact name="Czekasz tutaj">{c.homes.map(spotName).join(', ')}</Fact>}
      {o.secret && <div class="secretbox"><small><Icon k="eye" size={16} />Twoja tajemnica</small><p>{o.secret}</p><p>Nie mów o tym od razu. Dzieci mają to odkryć.</p></div>}</section>
    <section class="card"><h2>Twoje sceny</h2>{c.scenes.length ? <p class="hint">Odhaczaj sceny, które już były. Poboczne mogą wypaść wcześniej albo wcale.</p> : <p>Żadna scena nie jest przypisana do tej postaci. Możesz wejść, gdy dzieci do Ciebie przyjdą.</p>}
      {c.scenes.map((s) => { const was = done.includes(key(s)); return <article key={s.id} class={`rolescene${was ? ' was' : ''}${s === next ? ' next' : ''}`}><label class="toggle"><input type="checkbox" checked={was} onChange={() => tickScene(key(s))} /><span>{s === next && <small class="eyebrow">Teraz czekasz na to</small>}<b><Icon k={STEPS[s.kind].icon} size={18} /> {s.name}</b><span class="hint">{s.cue}</span></span></label>
        {!was && <>{s.place && <p><Icon k="pin" size={16} /> {spotName(s.place)}</p>}{s.read && <Fact name="Prowadzący czyta">{s.read}</Fact>}{s.tip && <Fact name="Wskazówka">{s.tip}</Fact>}{s.kind === 'finale' && <p>Usiądź w kręgu z innymi. Twoje odpowiedzi są w zakładce Finał.</p>}</>}</article>; })}</section></>;
}

function Talk({ c }) {
  const o = c.o, jokes = (o.jokes || []).filter((x) => x.trim()), walk = c.walk.filter((s) => s.says);
  return <><section class="card"><h2>Rozmowa</h2><Say t={o.greeting} name="Na powitanie" /><p class="hint">Mów po swojemu, to tylko podpowiedzi. Dotknij pytania dzieci, żeby zobaczyć odpowiedź.</p></section>
    {c.talk.map((n) => <section key={n.id} class="card"><p class="eyebrow">{c.talk.length > 1 ? `${n.no}. ` : ''}{n.when}</p><Say t={n.says} />{n.options.map((r) => <Ask key={r.id} q={r.kids} note={r.when && `Tylko gdy: ${r.when}`}><Say t={r.answer} />{r.gives.length > 0 && <p><Icon k="bag" size={18} /> <b>Daj dzieciom:</b> {r.gives.join(', ')}</p>}{r.then > 0 && <p class="hint">Potem przejdź do punktu {r.then}.</p>}</Ask>)}</section>)}
    {walk.length > 0 && <section class="card"><h2>W drodze</h2>{walk.map((s) => <Say key={s.stop} t={s.says} name={s.name} />)}</section>}
    {(o.hint || o.farewell || jokes.length > 0) && <section class="card"><h2>Na każdą chwilę</h2><Say t={o.hint} name="Gdy dzieci utkną" /><Say t={o.farewell} name="Na pożegnanie" />{jokes.length > 0 && <Ask q="Żarty na zapas">{jokes.map((j, i) => <p key={i}>{j}</p>)}</Ask>}</section>}</>;
}

function Foe({ f, o }) {
  return <><section class="card"><h2>Spotkanie na planszy</h2><p>Na start złość to {o.mood}. Prowadzący liczy i mówi, kiedy maleje. Ty reagujesz na pomysły dzieci.</p><Fact name="Masz słabość do">{f.likes.join(', ')}</Fact></section>
    {Object.entries(PATHS).filter(([k]) => Object.values(f.paths[k]).some((x) => x.trim())).map(([k, d]) => <section key={k} class="card"><h2><Icon k={d.icon} size={24} />{d.name}</h2><Fact name="Dzieci mogą">{f.paths[k].idea}</Fact><Say t={f.paths[k].reaction} name="Reagujesz" /><Say t={f.paths[k].ending} name="Gdy tak wygrają" /></section>)}
    <section class="card"><h2>W swojej turze</h2>{f.intents.map((i) => <div key={i.id} class="announce"><b>{i.says}</b><span>{i.does}</span></div>)}{f.phases.map((x) => <Say key={x.id} t={x.says} name={`Gdy złość spadnie do ${x.at}`} />)}<Say t={f.repeat} name="Gdy powtarzają pomysł" /><Say t={f.happyEnd} name="Gdy trzeba kończyć" /></section></>;
}

function Trials({ c }) {
  return c.trials.map((x) => <section key={x.id} class="card"><h2>Wielkie Zebranie</h2><Say t={x.opens} name="Gdy dzieci wybiorą Ciebie" />{x.answers.length > 0 && <p class="hint">Dotknij tropu, który pokazują dzieci.</p>}
    {x.answers.map((a) => <Ask key={a.id} q={a.clue} note={a.right && 'Teraz zdradzasz swoją tajemnicę'}><Say t={a.text} /></Ask>)}<Say t={x.excuse} name="Na każdy inny trop" /><Say t={x.accused} name="Gdy wskażą Ciebie jako winnego" /></section>);
}
