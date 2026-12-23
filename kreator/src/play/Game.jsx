// Prawdziwa gra na telefonie prowadzącego: wybór zapisu, drużyna i ekran prowadzenia.
import { useState } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { game, startGame, resumeGame, dropGame, sendGame, takeBack, canTakeBack, leaveGame } from '../state/game.js';
import { freshHeroes } from '../state/trial.js';
import { hero } from '../engine/play.js';
import { names } from '../engine/chronicle.js';
import { dealMissions } from '../data/missions.js';
import { PATHS, VENUES, label } from '../model/schema.js';
import { check } from '../model/check.js';
import { beings } from '../model/edit.js';
import { startRole } from '../state/role.js';
import { Avatar } from '../ui/fields.jsx';
import { Phone } from './Phone.jsx';
import { RolePhone } from './Role.jsx';
import { useLive } from './live.js';
import { Icon } from '../ui/icons.jsx';

export function Game() { const g = game.value; return g.role ? <RolePhone /> : g.setup ? <Setup list={g.list} /> : <Running play={g.play} />; }
function Running({ play }) {
  const live = useLive();
  return <div class="fullgame"><Phone p={project.value} play={play} act={sendGame} back={canTakeBack.value ? takeBack : null} live={live} exit={leaveGame} /></div>;
}
const when = (t) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function Setup({ list }) {
  const p = project.value, [team, setTeam] = useState(() => freshHeroes(Math.min(8, p.players)).map((h) => ({ ...h, name: '' }))), [secret, setSecret] = useState(true), [ask, setAsk] = useState(''), [lead, setLead] = useState(true), [who, setWho] = useState([]);
  const stops = check(p).filter((x) => x.level === 'stop').length, upd = (id, k, v) => setTeam(team.map((h) => (h.id === id ? { ...h, [k]: v } : h)));
  const venue = <><h2>Gdzie gracie?</h2><div class="row" role="group" aria-label="Gdzie gracie">{Object.entries(VENUES).map(([k, n]) => <button key={k} type="button" aria-pressed={p.venue === k} onClick={() => change((d) => { d.venue = k; })}>{n}</button>)}</div></>;
  const go = (e) => { e.preventDefault(); const m = secret ? dealMissions(p.missions, team.length) : []; startGame(team.map((h, i) => ({ ...h, name: h.name.trim() || `Dziecko ${i + 1}`, mission: m[i] || '' }))); };
  return <div class="setup"><div class="stack"><div class="row between"><h1>{label(p)}</h1><button type="button" aria-label="Wyjdź z gry" onClick={leaveGame}><Icon k="x" /></button></div>
    {p.summary && <p>{p.summary}</p>}
    <h2>Kim dziś jesteś?</h2><div class="whoami" role="group" aria-label="Kim dziś jesteś"><button type="button" aria-pressed={lead} onClick={() => setLead(true)}><Icon k="map" />Prowadzę zabawę<small>Widzę wszystko</small></button><button type="button" aria-pressed={!lead} onClick={() => setLead(false)}><Icon k="paw" />Gram postać<small>Widzę tylko swoją rolę</small></button></div>
    {!lead ? <RolePick p={p} who={who} setWho={setWho} venue={venue} /> : <>{stops > 0 && <p class="bad">Kreator widzi problemy w tej przygodzie ({stops}). Zajrzyj do „Sprawdź”, zanim wyjdziecie.</p>}
    {list.length > 0 && <section class="stack tight"><h2>Trwające gry</h2>{list.map((s) => <div key={s.id} class="saveline"><button type="button" class="primary" onClick={() => resumeGame(s)}><Icon k="play" /><span>{names(s.heroes.map((h) => h.name))}<small>{when(s.saved)}{s.over ? ', skończona' : ''}</small></span></button>{ask === s.id ? <button type="button" class="danger" onClick={() => dropGame(s.id)}>Usuń na zawsze</button> : <button type="button" aria-label="Usuń zapis gry" onClick={() => setAsk(s.id)}><Icon k="trash" /></button>}</div>)}</section>}
    <form class="stack" onSubmit={go}>{venue}<h2>Kto dziś idzie?</h2>{team.map((h, i) => <div key={h.id} class="heroline"><input type="text" autocomplete="off" aria-label={`Imię ${i + 1}`} placeholder={`Imię ${i + 1}`} value={h.name} onInput={(e) => upd(h.id, 'name', e.target.value)} />
      <div class="gifts" role="group" aria-label={`Dar ${i + 1}`}>{Object.entries(PATHS).map(([k, d]) => <button key={k} type="button" aria-pressed={h.gift === k} onClick={() => upd(h.id, 'gift', k)}><Icon k={d.icon} size={18} />{d.name}</button>)}</div>{team.length > 1 && <button type="button" aria-label={`Usuń dziecko ${i + 1}`} onClick={() => setTeam(team.filter((x) => x.id !== h.id))}><Icon k="x" /></button>}</div>)}
      {team.length < 8 && <div><button type="button" onClick={() => setTeam([...team, hero({ name: '', gift: Object.keys(PATHS)[team.length % 3] })])}><Icon k="plus" />Dodaj dziecko</button></div>}
      <p class="hint">Dar mówi, w czym dziecko jest wyjątkowo dobre: w rozmowie i pomaganiu, w sprytnych pomysłach albo w śmiałych wyzwaniach.</p>
      <label class="toggle"><input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} /><span><b>Tajne misje</b><span class="hint">Każde dziecko dostaje własny, wesoły sekret. Znajdziesz go w zakładce Drużyna.</span></span></label>
      <button type="submit" class="primary big"><Icon k="play" />Zaczynamy</button></form></>}</div></div>;
}
function RolePick({ p, who, setWho, venue }) {
  const flip = (id) => setWho(who.includes(id) ? who.filter((x) => x !== id) : [...who, id]);
  return <><h2>Kogo grasz?</h2><p class="hint">Możesz wybrać kilka postaci. Każdy dorosły robi to na swoim telefonie.</p>{beings(p).length ? <div class="rolepick">{beings(p).map((o) => <button key={o.id} type="button" aria-pressed={who.includes(o.id)} onClick={() => flip(o.id)}><Avatar o={o} size={76} />{label(o)}</button>)}</div> : <p>W tej przygodzie nie ma jeszcze postaci.</p>}
    {venue}<button type="button" class="primary big" disabled={!who.length} onClick={() => startRole(who)}><Icon k="play" />Pokaż moją rolę</button></>;
}
