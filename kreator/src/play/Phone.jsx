// Ekran prowadzącego. Dostaje przygodę, stan gry i funkcję act, więc ten sam działa w próbie i na telefonie.
import { useEffect, useRef, useState } from 'preact/hooks';
import { STEPS, WEATHER, PATHS, ITEM_EFFECTS, VENUES, CLUE, label, spot } from '../model/schema.js';
import { find, beings } from '../model/edit.js';
import { stepName } from '../model/checkStory.js';
import { stepNow } from '../engine/play.js';
import { allowed } from '../engine/rules.js';
import { placesNow, walkers, walker } from '../engine/walk.js';
import { level } from '../engine/meet.js';
import { MapController } from '../map/controller.js';
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { Meet } from './Meet.jsx';
import { Kids } from './Kids.jsx';
import { Scan } from './Scan.jsx';
import { Notes, Mix, Recipe, Finale, News } from './Case.jsx';
import { whenStarts, isCase } from '../model/tell.js';
import { chronicle } from '../engine/chronicle.js';
import { meters, side, distance } from '../model/geo.js';
import { placeMark } from '../model/code.js';
import { dialog, say } from '../state/ui.js';

const TABS = [['now', 'flag', 'Teraz'], ['map', 'map', 'Mapa'], ['team', 'bag', 'Drużyna'], ['log', 'book', 'Kronika']];
export const Read = ({ children }) => (children ? <blockquote class="read"><small>Przeczytaj na głos</small>{children}</blockquote> : null);
export const Secret = ({ children }) => (children ? <div class="secretbox"><small><Icon k="lock" size={14} />Tylko dla Ciebie</small>{children}</div> : null);

export const ShowKids = ({ onClick, children = 'Pokaż dzieciom' }) => <button type="button" class="showkids" onClick={onClick}><Icon k="eye" />{children}</button>;

export function Phone({ p, play, act, back, live, exit }) {
  const [tab, setTab] = useState('now'), [kids, setKids] = useState(null), [scan, setScan] = useState(false), scroll = useRef();
  const steps = Object.values(play.quests).map((q) => q.step).join();
  useEffect(() => { scroll.current?.scrollTo(0, 0); }, [tab, steps, play.talk?.node, play.talk?.char, play.talk?.said, play.meet?.board, play.over]);
  const tabs = isCase(p) ? [TABS[0], ['notes', 'search', 'Notes'], ...TABS.slice(1)] : TABS;
  const m = play.meet && find(p, 'boards', play.meet.board);
  const common = { p, play, act, live, kids: setKids, scan: live ? () => setScan(true) : null };
  const arrived = (o) => {
    setScan(false);
    const q = p.quests.find((x) => { const s = stepNow(p, play, x.id); return s?.kind === 'go' && s.place === o.id; });
    say(`Jesteście tu: ${label(o)}.`);
    if (q) act({ type: 'done', quest: q.id }); else act({ type: 'visit', place: o.id });
  };
  return <div class="phone"><header>{exit && <button type="button" aria-label="Wyjdź z gry" onClick={exit}><Icon k="home" /></button>}<b>{label(p)}</b><span class="sparks" title="Iskry drużyny"><Icon k="star" size={18} />{play.sparks}</span><button type="button" aria-label="Cofnij ostatni ruch" disabled={!back} onClick={() => back?.()}><Icon k="undo" /></button></header>
    <div class="screen" ref={scroll}><News p={p} play={play} act={act} />{play.meet && m ? <Meet {...common} b={m} /> : play.talk ? <Talk {...common} /> : tab === 'now' ? <Now {...common} /> : tab === 'notes' ? <Notes {...common} /> : tab === 'map' ? <Places {...common} /> : tab === 'team' ? <Team p={p} play={play} act={act} /> : <Log {...common} />}</div>
    {!play.meet && !play.talk && <nav aria-label="Telefon">{tabs.map(([k, i, n]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><Icon k={i} />{n}</button>)}</nav>}
    {play.scene && <div class="scene" role="alertdialog" aria-label={play.scene.title}>{play.scene.right && <Icon k="star" size={34} />}<h3>{play.scene.title}</h3><Read>{play.scene.text}</Read>{play.scene.tip && <p class="hintline"><Icon k="bulb" size={18} />{play.scene.tip}</p>}<button type="button" class="primary" onClick={() => act({ type: 'scene' })}>Dalej</button></div>}{scan && <Scan p={p} onPlace={arrived} onClose={() => setScan(false)} />}{kids && <Kids show={kids} onClose={() => setKids(null)} />}</div>;
}
function Now(ctx) {
  const { p, play, act } = ctx;
  const on = p.quests.filter((q) => play.quests[q.id]?.state === 'on'), wait = p.quests.filter((q) => !play.quests[q.id] && q.steps.length);
  const end = play.over && find(p, 'quests', play.over.quest)?.steps.find((s) => s.id === play.over.ending);
  return <div class="stack">{play.over && <section class="ending"><Icon k="star" size={44} /><h2>{end?.name || 'Koniec przygody'}</h2><Read>{end?.read}</Read><p>Brawo! {play.heroes.map((h) => h.name).join(', ')}</p>{play.heroes.some((h) => h.mission) && <div class="stack tight"><b>Zgadnijcie tajne misje!</b>{play.heroes.map((h) => h.mission && <details key={h.id} class="section"><summary>{h.name}</summary><p>{h.mission}</p></details>)}</div>}<button type="button" onClick={() => { dialog.value = { kind: 'chronicle', story: chronicle(p, play) }; }}><Icon k="book" />Opowieść na dobranoc</button></section>}
    {on.sort((a, b) => b.main - a.main).flatMap((q, i) => [<StepNow key={q.id} {...ctx} q={q} />, i === 0 && !play.over && <Walkers key="walk" {...ctx} />])}
    {!on.length && !play.over && <Walkers {...ctx} />}
    {!on.length && !play.over && <p class="hint">Żadna misja nie trwa.{wait.length ? ' Wybierz, od czego zaczynacie.' : ''}</p>}
    {wait.length > 0 && !play.over && <details class="section"><summary><h3>Czekające misje</h3><Icon k="down" size={18} /></summary><div class="stack">{wait.map((q) => <div key={q.id} class="row nowrap waiting"><span><b>{label(q)}</b><small>{whenStarts(p, q)}</small></span><button type="button" class="small" onClick={() => act({ type: 'start', quest: q.id })}>Zacznij wcześniej</button></div>)}</div></details>}</div>;
}
/** Kto jest w drodze. Dorosły przestawia pluszaka i dotyka „Idzie dalej”. */
function Walkers({ p, play, act }) {
  return walkers(p, play).map(({ char: c, stop, place, to }) => <section key={c.id} class="card walkcard"><div class="row nowrap"><Avatar o={c} size={48} /><span><small>{label(c)} jest teraz tutaj</small><b>{label(place)}</b></span></div>
    {play.walk && Object.values(play.walk).includes(stop.id) && <Read>{stop.says}</Read>}
    <div class="row"><button type="button" class="small" onClick={() => act({ type: 'talk', char: c.id })}>Dogonili, rozmawiają</button>{to && <button type="button" class="small" onClick={() => act({ type: 'walk', char: c.id })}><Icon k="route" size={18} />Idzie dalej: {label(to)}</button>}</div></section>);
}
const DONE = { story: 'Dalej', go: 'Doszli na miejsce', talk: 'Rozmowa skończona', find: 'Znaleźli', task: 'Zrobione', make: 'Zrobione naprawdę', end: 'Zakończ misję' };

function StepNow({ p, play, act, q, kids, scan, live }) {
  const s = stepNow(p, play, q.id), id = q.id;
  if (!s) return <section class="card"><b>{label(q)}</b><p>Ten krok zniknął z misji.</p><button type="button" onClick={() => act({ type: 'jump', quest: id, step: q.steps[0]?.id })}>Zacznij misję od nowa</button></section>;
  const o = find(p, 'places', s.place), item = s.kind === 'find' && find(p, 'items', s.ref), who = s.kind === 'talk' && find(p, 'chars', s.ref), board = s.kind === 'meet' && find(p, 'boards', s.ref), foe = board && find(p, 'enemies', board.enemy), recipe = s.kind === 'make' && find(p, 'recipes', s.ref);
  const shown = play.hints[s.id] || 0, answers = s.options.filter((x) => allowed(p, play, x.needs));
  return <section class={`card ${s.kind}`} data-step={s.id}><small class="eyebrow">{label(q)}</small><h2><Icon k={STEPS[s.kind].icon} size={24} />{stepName(p, s)}</h2>
    {o && <PlaceLine o={(who && walker(p, play, who.id)?.place) || o} play={play} arriving={s.kind === 'go'} />}
    {s.kind === 'go' && o && <Reach p={p} o={o} live={live} scan={scan} home={play.venue === 'home'} />}
    {o?.image && p.assets[o.image] && s.kind !== 'meet' && <ShowKids onClick={() => kids({ title: label(o), image: o.image })} />}
    <Read>{s.read || (s.kind === 'go' ? o?.read : recipe?.trouble)}</Read>
    {item && <div class="row nowrap thingline"><Avatar o={item} size={48} /><span><b>{item.name}</b><small>{item.prop || item.desc}</small></span><ShowKids onClick={() => kids({ title: item.name, text: item.desc, o: item })}>Pokaż</ShowKids></div>}
    {who && <button type="button" class="person" onClick={() => act({ type: 'talk', char: who.id })}><Avatar o={who} size={56} /><span><b>Rozmawiaj: {who.name}</b><small>{who.acting}</small></span></button>}
    {foe && <button type="button" class="primary big" onClick={() => act({ type: 'meet', board: board.id, quest: id })}><Icon k="foe" />Zaczynamy: {foe.name}</button>}
    <Secret>{s.secret}</Secret>
    {s.kind === 'finale' && <Finale p={p} play={play} act={act} s={s} quest={id} />}
    {recipe && <><Recipe p={p} play={play} r={recipe} /><Mix p={p} play={play} act={act} /></>}
    {s.kind === 'task' && s.calm && <p class="calm"><b>Spokojna wersja:</b> {s.calm}</p>}
    {answers.length > 0 && <div class="stack tight">{s.kind === 'riddle' && <small class="eyebrow">Co odpowiedzieli?</small>}{answers.map((x) => <button key={x.id} type="button" class="answer" onClick={() => act({ type: 'answer', quest: id, option: x.id })}>{x.text || '…'}{x.good && <Icon k="check" size={18} />}</button>)}</div>}
    {s.hints.slice(0, shown).map((h, n) => <p key={n} class="hintline"><Icon k="bulb" size={18} />{h}</p>)}
    {shown < s.hints.length && <button type="button" onClick={() => act({ type: 'hint', quest: id })}><Icon k="bulb" />Podpowiedź {shown + 1} z {s.hints.length}</button>}
    {DONE[s.kind] ? <button type="button" class={`big${who && !play.log.some((l) => l.kind === 'talk' && l.text.includes(who.name)) ? '' : ' primary'}`} onClick={() => act({ type: 'done', quest: id })}><Icon k="check" />{DONE[s.kind]}</button> : <button type="button" class="quiet" onClick={() => act({ type: 'skip', quest: id })}>Pomiń ten krok</button>}</section>;
}
function PlaceLine({ o, play, arriving }) {
  const w = play.weather && o.weather[play.weather], v = play.venue ?? 'out', { real, prep } = spot(o, v);
  return <div class="placeline"><b><Icon k="pin" size={18} />{label(o)}</b>{real && <span>Naprawdę: {real}</span>}{w && <Read>{w}</Read>}{v === 'out' && play.weather === 'rain' && o.rainPlan && <span>Pod dachem: {o.rainPlan}</span>}{arriving && prep && <span>Przygotowane: {prep}</span>}</div>;
}
/** Pomoc w dojściu: odległość z GPS albo kod na miejscu. */
function Reach({ p, o, live, scan, home }) {
  if (!live) return null;
  if (o.trigger === 'qr' || o.trigger === 'nfc') return <button type="button" onClick={scan}><Icon k="grid" />{o.trigger === 'qr' ? 'Zeskanuj kod' : 'Przyłóż naklejkę lub wpisz kod'}</button>;
  if (home || o.trigger !== 'gps' || find(p, 'maps', o.map)?.kind !== 'geo') return null;
  const d = live.pos && meters(live.pos, o.pos), here = d !== undefined && d <= o.radius + Math.min(live.accuracy || 0, 20);
  return <div class={`gps${here ? ' here' : ''}`}>{d !== undefined ? <><b>{here ? 'Jesteście na miejscu!' : distance(d)}</b><span>{here ? '' : `kierunek: ${side(live.pos, o.pos)}, `}dokładność GPS {Math.round(live.accuracy)} m</span></> : <span>{live.error || 'GPS pokaże odległość i kierunek.'}</span>}<button type="button" class="small" onClick={live.toggle}>{live.on ? 'Wyłącz GPS' : 'Włącz GPS'}</button></div>;
}
function Talk({ p, play, act, kids }) {
  const t = play.talk, c = find(p, 'chars', t.char), n = c?.talk.find((x) => x.id === t.node);
  if (!c) return <button type="button" onClick={() => act({ type: 'bye' })}>Wróć</button>;
  const options = n?.options.filter((o) => allowed(p, play, o.needs)) || [];
  return <div class="stack talk"><div class="speaker"><Avatar o={c} size={132} /><h2>{c.name}</h2><ShowKids onClick={() => kids({ title: c.name, o: c })} /></div>
    {t.rumor && <Read>{t.rumor}</Read>}
    {t.said && <Read>{t.said}</Read>}
    {!(t.said && (t.same || t.over)) && <Read>{n ? n.says : t.over ? c.farewell || 'Do zobaczenia!' : c.greeting || 'Dzień dobry!'}</Read>}
    {options.length > 0 && <><small class="eyebrow">Co mówią dzieci?</small><div class="stack tight">{options.map((o) => <button key={o.id} type="button" class={`answer${t.used?.includes(o.id) ? ' used' : ''}`} onClick={() => act({ type: 'reply', option: o.id })}>{o.text || '…'}{t.used?.includes(o.id) && <Icon k="check" size={16} />}</button>)}</div></>}
    {(c.acting || c.costume || c.secret) && <Secret>{[c.acting, c.costume && `Rekwizyt: ${c.costume}.`, c.secret && `Sekret: ${c.secret}`].filter(Boolean).map((x) => <p key={x}>{x}</p>)}</Secret>}
    {c.hint && <details class="section"><summary><h3>Podpowiedź i żarty</h3><Icon k="down" size={18} /></summary><div class="stack"><p>„{c.hint}”</p>{c.jokes.map((j) => <p key={j}>„{j}”</p>)}</div></details>}
    {c.farewell && !(t.over && !t.said) && <p class="hint">Na pożegnanie powiedz: „{c.farewell}”</p>}
    <button type="button" class="primary big" onClick={() => act({ type: 'bye' })}>Koniec rozmowy</button></div>;
}
function Places({ p, play, act, kids, scan, live }) {
  const el = useRef(), ctl = useRef(), [map, setMap] = useState(p.mainMap), [sel, setSel] = useState(null);
  const m = find(p, 'maps', map) || p.maps[0], seen = placesNow(p, play), o = seen.find((x) => x.id === sel);
  const view = { ...p, places: seen };
  useEffect(() => { ctl.current = new MapController(el.current, { select: setSel, draft() {}, tiles() {}, create() {}, move() {} }); return () => ctl.current.destroy(); }, []);
  useEffect(() => { ctl.current.setMap(m, p.assets[m.image]?.data, seen.filter((x) => x.map === m.id), { play: true }); }, [m.id, m.layer, m.image]);
  useEffect(() => { ctl.current.render(view, sel, true); ctl.current.showMe(m.kind === 'geo' && live?.pos, live?.accuracy); });
  return <div class="stack">{p.maps.length > 1 && <div class="maptabs">{p.maps.map((x) => <button key={x.id} type="button" class="small" aria-pressed={x.id === m.id} onClick={() => { setMap(x.id); setSel(null); }}>{label(x)}</button>)}</div>}
    <div class={`minimap${m.kind === 'plan' && m.height > m.width ? ' tall' : ''}`} ref={el} />
    <div class="row"><ShowKids onClick={() => kids({ title: label(m), map: m, p: view })}>Pokaż mapę dzieciom</ShowKids>{scan && <button type="button" onClick={scan}><Icon k="grid" />Zeskanuj miejsce</button>}{live && m.kind === 'geo' && <button type="button" aria-pressed={live.on} onClick={live.toggle}><Icon k="locate" />GPS</button>}</div>{live?.error && <p class="hint" role="status">{live.error}</p>}
    <Walkers p={p} play={play} act={act} />
    {o ? <section class="card"><h2>{label(o)}</h2><PlaceLine o={{ ...o, name: 'Tu jesteście' }} play={play} arriving /><Read>{o.read}</Read><Secret>{o.secret}</Secret>
      {[...o.guests, ...o.who].map((id) => beings(p).find((x) => x.id === id)).filter(Boolean).map((x) => (find(p, 'chars', x.id) ? <button key={x.id} type="button" class="person" onClick={() => act({ type: 'talk', char: x.id })}><Avatar o={x} size={48} /><span><b>Rozmawiaj: {x.name}</b></span></button> : <div key={x.id} class="row nowrap"><Avatar o={x} size={48} /><b>Czeka tu: {x.name}</b></div>))}
      {o.items.map((id) => find(p, 'items', id)).filter((x) => x && !play.found[x.id]).map((x) => <button key={x.id} type="button" class="person" onClick={() => act({ type: 'take', item: x.id })}><Avatar o={x} size={48} /><span><b>Znaleźli: {x.name}</b></span></button>)}
      {!play.visited[o.id] && <button type="button" onClick={() => act({ type: 'visit', place: o.id })}><Icon k="check" />Zaznacz jako odkryte</button>}{live && o.trigger === 'nfc' && 'NDEFReader' in window && <button type="button" onClick={() => writeTag(o)}>Zapisz naklejkę NFC dla tego miejsca</button>}</section> : <p class="hint">Dotknij miejsca na mapie.</p>}</div>;
}
async function writeTag(o) {
  say('Przyłóż naklejkę do telefonu.');
  try { await new window.NDEFReader().write({ records: [{ recordType: 'text', data: placeMark(o) }] }); say('Naklejka zapisana.'); } catch { say('Nie udało się zapisać naklejki.'); }
}
function Team({ p, play, act }) {
  const items = Object.entries(play.items).map(([id, n]) => ({ i: find(p, 'items', id), n })).filter((x) => x.i && x.i.kind !== CLUE);
  return <div class="stack"><section class="card"><h2>Bohaterowie</h2>{play.heroes.map((h) => <div key={h.id} class="row between"><span><b>{h.name}</b><small> dar: {PATHS[h.gift].name}</small></span><span class="starline" title={`Gwiazdki: ${h.stars}`}>Poziom {level(h)} <Icon k="star" size={16} />{h.stars}</span></div>)}</section>
    {play.heroes.some((h) => h.mission) && <section class="card"><h2>Tajne misje</h2><p class="hint">Szepnij każdemu dziecku jego sekret.</p>{play.heroes.map((h) => h.mission && <details key={h.id} class="section"><summary><b>{h.name}</b><Icon k="down" size={18} /></summary><p>{h.mission}</p></details>)}</section>}
    <section class="card"><h2>Rzeczy</h2>{!items.length && <p class="hint">Jeszcze nic nie znaleźli.</p>}{items.map(({ i, n }) => <div key={i.id} class="row nowrap thingline"><Avatar o={i} size={44} /><span><b>{i.name}</b><small>{i.desc}</small><small>{ITEM_EFFECTS[i.effect]}{n > 0 && i.effect !== 'none' ? `, zostało: ${n}` : ''}</small></span>{['reveal', 'hint', 'unlock'].includes(i.effect) && <button type="button" onClick={() => act({ type: 'use', item: i.id })}>Użyj</button>}</div>)}{p.recipes.length > 0 && <Mix p={p} play={play} act={act} />}</section>
    <section class="card"><h2>Gdzie gracie</h2><div class="row">{Object.entries(VENUES).map(([k, n]) => <button key={k} type="button" class="small" aria-pressed={(play.venue ?? 'out') === k} onClick={() => act({ type: 'venue', value: k })}>{n}</button>)}</div></section>
    <section class="card"><h2>Pogoda</h2><div class="row">{Object.entries({ '': 'Zwykła', ...WEATHER }).map(([k, n]) => <button key={k} type="button" class="small" aria-pressed={play.weather === k} onClick={() => act({ type: 'weather', value: k })}>{n}</button>)}</div></section></div>;
}
const Log = ({ p, play }) => <section class="card"><h2>Kronika</h2><button type="button" onClick={() => { dialog.value = { kind: 'chronicle', story: chronicle(p, play) }; }}><Icon k="book" />Opowieść na dobranoc</button>{play.log.length ? <ol class="log">{play.log.map((l) => <li key={l.n} class={l.kind}>{l.text}</li>)}</ol> : <p class="hint">Jeszcze nic się nie wydarzyło.</p>}</section>;
