// Ekran prowadzącego. Dostaje przygodę, stan gry i funkcję act, więc ten sam działa w próbie i na telefonie.
import { useEffect, useRef, useState } from 'preact/hooks';
import { STEPS, WEATHER, PATHS, ITEM_EFFECTS, label } from '../model/schema.js';
import { find, beings } from '../model/edit.js';
import { stepName } from '../model/checkStory.js';
import { stepNow } from '../engine/play.js';
import { allowed, visible } from '../engine/rules.js';
import { level } from '../engine/meet.js';
import { MapController } from '../map/controller.js';
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { Meet } from './Meet.jsx';

const TABS = [['now', 'flag', 'Teraz'], ['map', 'map', 'Mapa'], ['team', 'bag', 'Drużyna'], ['log', 'book', 'Kronika']];
export const Read = ({ children }) => (children ? <blockquote class="read"><small>Przeczytaj na głos</small>{children}</blockquote> : null);
export const Secret = ({ children }) => (children ? <div class="secretbox"><small><Icon k="lock" size={14} />Tylko dla Ciebie</small>{children}</div> : null);

export function Phone({ p, play, act, back }) {
  const [tab, setTab] = useState('now'), scroll = useRef();
  const steps = Object.values(play.quests).map((q) => q.step).join();
  useEffect(() => { scroll.current?.scrollTo(0, 0); }, [tab, steps, play.talk?.node, play.talk?.char, play.meet?.board, play.over]);
  const m = play.meet && find(p, 'boards', play.meet.board);
  return <div class="phone"><header><b>{label(p)}</b><span class="sparks" title="Iskry drużyny"><Icon k="star" size={18} />{play.sparks}</span><button type="button" aria-label="Cofnij ostatni ruch" disabled={!back} onClick={() => back?.()}><Icon k="undo" /></button></header>
    <div class="screen" ref={scroll}>{play.meet && m ? <Meet p={p} play={play} act={act} b={m} /> : play.talk ? <Talk p={p} play={play} act={act} /> : tab === 'now' ? <Now p={p} play={play} act={act} /> : tab === 'map' ? <Places p={p} play={play} act={act} /> : tab === 'team' ? <Team p={p} play={play} act={act} /> : <Log play={play} />}</div>
    {!play.meet && !play.talk && <nav aria-label="Telefon">{TABS.map(([k, i, n]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><Icon k={i} />{n}</button>)}</nav>}
    {play.scene && <div class="scene" role="alertdialog" aria-label={play.scene.title}><h3>{play.scene.title}</h3><Read>{play.scene.text}</Read><button type="button" class="primary" onClick={() => act({ type: 'scene' })}>Dalej</button></div>}</div>;
}
function Now({ p, play, act }) {
  const on = p.quests.filter((q) => play.quests[q.id]?.state === 'on'), wait = p.quests.filter((q) => !play.quests[q.id] && q.steps.length);
  const end = play.over && find(p, 'quests', play.over.quest)?.steps.find((s) => s.id === play.over.ending);
  return <div class="stack">{play.over && <section class="finale"><Icon k="star" size={44} /><h2>{end?.name || 'Koniec przygody'}</h2><Read>{end?.read}</Read><p>Brawo! {play.heroes.map((h) => h.name).join(', ')}</p></section>}
    {on.sort((a, b) => b.main - a.main).map((q) => <StepNow key={q.id} p={p} play={play} act={act} q={q} />)}
    {!on.length && !play.over && <p class="hint">Żadna misja nie trwa.{wait.length ? ' Wybierz, od czego zaczynacie.' : ''}</p>}
    {wait.length > 0 && !play.over && <details class="section"><summary><h3>Czekające misje</h3><Icon k="down" size={18} /></summary><div class="stack">{wait.map((q) => <div key={q.id} class="row between"><span>{label(q)}</span><button type="button" onClick={() => act({ type: 'start', quest: q.id })}>Zacznij</button></div>)}</div></details>}</div>;
}
const DONE = { story: 'Dalej', go: 'Doszli na miejsce', talk: 'Rozmowa skończona', find: 'Znaleźli', task: 'Zrobione', end: 'Zakończ misję' };

function StepNow({ p, play, act, q }) {
  const s = stepNow(p, play, q.id), id = q.id;
  if (!s) return <section class="card"><b>{label(q)}</b><p>Ten krok zniknął z misji.</p><button type="button" onClick={() => act({ type: 'jump', quest: id, step: q.steps[0]?.id })}>Zacznij misję od nowa</button></section>;
  const o = find(p, 'places', s.place), item = s.kind === 'find' && find(p, 'items', s.ref), who = s.kind === 'talk' && find(p, 'chars', s.ref), board = s.kind === 'meet' && find(p, 'boards', s.ref), foe = board && find(p, 'enemies', board.enemy);
  const shown = play.hints[s.id] || 0, answers = s.options.filter((x) => allowed(p, play, x.needs));
  return <section class={`card ${s.kind}`} data-step={s.id}><small class="eyebrow">{label(q)}</small><h2><Icon k={STEPS[s.kind].icon} size={24} />{stepName(p, s)}</h2>
    {o && <PlaceLine o={o} play={play} arriving={s.kind === 'go'} />}
    <Read>{s.read || (s.kind === 'go' ? o?.read : '')}</Read>
    {item && <div class="row nowrap thingline"><Avatar o={item} size={48} /><span><b>{item.name}</b><small>{item.prop || item.desc}</small></span></div>}
    {who && <button type="button" class="person" onClick={() => act({ type: 'talk', char: who.id })}><Avatar o={who} size={56} /><span><b>Rozmawiaj: {who.name}</b><small>{who.acting}</small></span></button>}
    {foe && <button type="button" class="primary big" onClick={() => act({ type: 'meet', board: board.id, quest: id })}><Icon k="foe" />Zaczynamy: {foe.name}</button>}
    <Secret>{s.secret}</Secret>
    {s.kind === 'task' && s.calm && <p class="calm"><b>Spokojna wersja:</b> {s.calm}</p>}
    {answers.length > 0 && <div class="stack tight">{s.kind === 'riddle' && <small class="eyebrow">Co odpowiedzieli?</small>}{answers.map((x) => <button key={x.id} type="button" class="answer" onClick={() => act({ type: 'answer', quest: id, option: x.id })}>{x.text || '…'}{x.good && <Icon k="check" size={18} />}</button>)}</div>}
    {s.hints.slice(0, shown).map((h, n) => <p key={n} class="hintline"><Icon k="bulb" size={18} />{h}</p>)}
    {shown < s.hints.length && <button type="button" onClick={() => act({ type: 'hint', quest: id })}><Icon k="bulb" />Podpowiedź {shown + 1} z {s.hints.length}</button>}
    {DONE[s.kind] ? <button type="button" class={`big${who && !play.log.some((l) => l.kind === 'talk' && l.text.includes(who.name)) ? '' : ' primary'}`} onClick={() => act({ type: 'done', quest: id })}><Icon k="check" />{DONE[s.kind]}</button> : <button type="button" class="quiet" onClick={() => act({ type: 'skip', quest: id })}>Pomiń ten krok</button>}</section>;
}
function PlaceLine({ o, play, arriving }) {
  const w = play.weather && o.weather[play.weather];
  return <div class="placeline"><b><Icon k="pin" size={18} />{label(o)}</b>{o.real && <span>Naprawdę: {o.real}</span>}{w && <Read>{w}</Read>}{play.weather === 'rain' && o.rainPlan && <span>Pod dachem: {o.rainPlan}</span>}{arriving && o.prep && <span>Przygotowane: {o.prep}</span>}</div>;
}
function Talk({ p, play, act }) {
  const t = play.talk, c = find(p, 'chars', t.char), n = c?.talk.find((x) => x.id === t.node);
  if (!c) return <button type="button" onClick={() => act({ type: 'bye' })}>Wróć</button>;
  const options = n?.options.filter((o) => allowed(p, play, o.needs)) || [];
  return <div class="stack talk"><div class="speaker"><Avatar o={c} size={132} /><h2>{c.name}</h2></div>
    {t.rumor && <Read>{t.rumor}</Read>}
    <Read>{n ? n.says : t.over ? c.farewell || 'Do zobaczenia!' : c.greeting || 'Dzień dobry!'}</Read>
    {options.length > 0 && <><small class="eyebrow">Co mówią dzieci?</small><div class="stack tight">{options.map((o) => <button key={o.id} type="button" class="answer" onClick={() => act({ type: 'reply', option: o.id })}>{o.text || '…'}</button>)}</div></>}
    {(c.acting || c.costume || c.secret) && <Secret>{[c.acting, c.costume && `Rekwizyt: ${c.costume}.`, c.secret && `Sekret: ${c.secret}`].filter(Boolean).map((x) => <p key={x}>{x}</p>)}</Secret>}
    {c.hint && <details class="section"><summary><h3>Podpowiedź i żarty</h3><Icon k="down" size={18} /></summary><div class="stack"><p>„{c.hint}”</p>{c.jokes.map((j) => <p key={j}>„{j}”</p>)}</div></details>}
    <button type="button" class="primary big" onClick={() => act({ type: 'bye' })}>Koniec rozmowy</button></div>;
}
function Places({ p, play, act }) {
  const el = useRef(), ctl = useRef(), [map, setMap] = useState(p.mainMap), [sel, setSel] = useState(null);
  const m = find(p, 'maps', map) || p.maps[0], seen = visible(p, play), o = seen.find((x) => x.id === sel);
  const view = { ...p, places: seen.map((x) => ({ ...x, hidden: false })) };
  useEffect(() => { ctl.current = new MapController(el.current, { select: setSel, draft() {}, tiles() {}, create() {}, move() {} }); return () => ctl.current.destroy(); }, []);
  useEffect(() => { ctl.current.setMap(m, p.assets[m.image]?.data, seen.filter((x) => x.map === m.id), { play: true }); }, [m.id, m.layer, m.image]);
  useEffect(() => { ctl.current.render(view, sel, true); });
  return <div class="stack">{p.maps.length > 1 && <div class="maptabs">{p.maps.map((x) => <button key={x.id} type="button" class="small" aria-pressed={x.id === m.id} onClick={() => { setMap(x.id); setSel(null); }}>{label(x)}</button>)}</div>}
    <div class="minimap" ref={el} />
    {o ? <section class="card"><h2>{label(o)}</h2><PlaceLine o={{ ...o, name: 'Tu jesteście' }} play={play} arriving /><Read>{o.read}</Read><Secret>{o.secret}</Secret>
      {o.who.map((id) => beings(p).find((x) => x.id === id)).filter(Boolean).map((x) => (find(p, 'chars', x.id) ? <button key={x.id} type="button" class="person" onClick={() => act({ type: 'talk', char: x.id })}><Avatar o={x} size={48} /><span><b>Rozmawiaj: {x.name}</b></span></button> : <div key={x.id} class="row nowrap"><Avatar o={x} size={48} /><b>Czeka tu: {x.name}</b></div>))}
      {o.items.map((id) => find(p, 'items', id)).filter((x) => x && !play.found[x.id]).map((x) => <button key={x.id} type="button" class="person" onClick={() => act({ type: 'take', item: x.id })}><Avatar o={x} size={48} /><span><b>Znaleźli: {x.name}</b></span></button>)}
      {!play.visited[o.id] && <button type="button" onClick={() => act({ type: 'visit', place: o.id })}><Icon k="check" />Zaznacz jako odkryte</button>}</section> : <p class="hint">Dotknij miejsca na mapie.</p>}</div>;
}
function Team({ p, play, act }) {
  const items = Object.entries(play.items).map(([id, n]) => ({ i: find(p, 'items', id), n })).filter((x) => x.i);
  return <div class="stack"><section class="card"><h2>Bohaterowie</h2>{play.heroes.map((h) => <div key={h.id} class="row between"><span><b>{h.name}</b><small> dar: {PATHS[h.gift].name}</small></span><span title={`Gwiazdki: ${h.stars}`}>Poziom {level(h)} <Icon k="star" size={16} />{h.stars}</span></div>)}</section>
    <section class="card"><h2>Rzeczy</h2>{!items.length && <p class="hint">Jeszcze nic nie znaleźli.</p>}{items.map(({ i, n }) => <div key={i.id} class="row nowrap thingline"><Avatar o={i} size={44} /><span><b>{i.name}</b><small>{i.desc}</small><small>{ITEM_EFFECTS[i.effect]}{n > 0 && i.effect !== 'none' ? `, zostało: ${n}` : ''}</small></span>{['reveal', 'hint', 'unlock'].includes(i.effect) && <button type="button" onClick={() => act({ type: 'use', item: i.id })}>Użyj</button>}</div>)}</section>
    <section class="card"><h2>Pogoda</h2><div class="row">{Object.entries({ '': 'Zwykła', ...WEATHER }).map(([k, n]) => <button key={k} type="button" class="small" aria-pressed={play.weather === k} onClick={() => act({ type: 'weather', value: k })}>{n}</button>)}</div></section></div>;
}
const Log = ({ play }) => <section class="card"><h2>Kronika</h2>{play.log.length ? <ol class="log">{play.log.map((l) => <li key={l.n} class={l.kind}>{l.text}</li>)}</ol> : <p class="hint">Jeszcze nic się nie wydarzyło.</p>}</section>;
