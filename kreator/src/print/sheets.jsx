// Strony A4. Każdy zestaw dostaje przygodę i zwraca listę stron.
import { Avatar } from '../ui/fields.jsx';
import { Icon } from '../ui/icons.jsx';
import { SOLID, STEPS, PATHS, WEATHER, CLUE, label, spot } from '../model/schema.js';
import { find, beings } from '../model/edit.js';
import { clues, suspects, isCase } from '../model/tell.js';
import { stepName } from '../model/checkStory.js';
import { placeMark, shortCode } from '../model/code.js';
import { placesInOrder } from '../model/prep.js';
import { MISSIONS } from '../data/missions.js';
import { landMap } from './landMap.js';
import { qr } from './Prepare.jsx';

const chunk = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const Html = ({ h, c }) => <div class={c} dangerouslySetInnerHTML={{ __html: h }} />;
const Card = ({ o, sub, kind }) => <article class={`pcard ${kind}`}><Avatar o={o} size={150} /><h3>{label(o)}</h3><p>{sub}</p></article>;

const each = (p, fn) => Array.from({ length: Math.min(12, Math.max(1, p.players)) }, (_, i) => fn(i));
/** Pamiątki, które drużyna dostaje w nagrodę. */
const prizes = (p) => { const ids = new Set(p.quests.flatMap((q) => q.steps.flatMap((s) => [s, ...s.options].flatMap((x) => x.effects.filter((e) => e.kind === 'give').map((e) => e.ref))))); return p.items.filter((i) => i.kind === 'keepsake' && ids.has(i.id)); };

export const SHEETS = [
  { id: 'country', name: 'Mapa krainy', hint: 'Dla dzieci. Nie ma na niej ukrytych miejsc, a przeciwnik jest znakiem zapytania.', pages: (p) => p.maps.filter((m) => p.places.some((o) => o.map === m.id && !o.hidden)).map((m) => [<h1>{label(p)}</h1>, <Html c="land" h={landMap(p, m)} />, <p class="foot">Mapa należy do drużyny: ______________________________</p>]) },
  { id: 'letter', name: 'List z prośbą o pomoc', hint: 'Zaczyna przygodę.', pages: (p) => { const q = p.quests.find((x) => x.main) || p.quests[0], c = q && find(p, 'chars', q.giver), text = p.summary || q?.steps.find((s) => s.kind === 'story')?.read; return text ? [[<div class="stamp">{c ? <Avatar o={c} size={110} /> : <Icon k="star" size={90} />}</div>, <h1>Do dzielnej drużyny!</h1>, <p>{text}</p>, <p>Przybądźcie jak najszybciej. Mapa jest w kopercie.</p>, <p class="sign">{c ? label(c) : 'Mieszkańcy krainy'}</p>]] : []; } },
  { id: 'insignia', name: 'Odznaki detektywów', hint: 'Do wycięcia, po jednej dla dziecka.', pages: (p) => (isCase(p) ? chunk(each(p, (i) => <article key={i} class="medal"><Icon k="search" size={90} /><h3>Detektyw</h3><span class="nameline" /></article>), 6) : []) },
  { id: 'notebook', name: 'Notes detektywa', hint: 'Po jednej stronie dla dziecka. Niewinnych można skreślać, tropy rysować.', pages: (p) => { const who = suspects(p), n = clues(p).length; return isCase(p) ? each(p, () => [<h1>Notes detektywa</h1>, <p class="foot">Imię: ______________________________</p>, who.length > 0 && <><h2>Kto to zrobił?</h2><div class="faceset">{who.map((o) => <div key={o.id}><Avatar o={o} size={120} /><b>{label(o)}</b><i /></div>)}</div></>, n > 0 && <><h2>Tropy</h2><div class="clueboxes">{Array.from({ length: Math.min(n, 9) }, (_, i) => <div key={i}>{i + 1}</div>)}</div></>]) : []; } },
  { id: 'clueset', name: 'Karty tropów', hint: 'Do wycięcia. Wręczaj po znalezieniu tropu.', pages: (p) => chunk(clues(p).map((o) => <Card key={o.id} o={o} kind="item" sub={o.desc} />), 9) },
  { id: 'lineup-cards', name: 'Karty postaci', hint: 'Duże, zamiast pluszaków. Najpierw podejrzani do kręgu, potem reszta mieszkańców.', pages: (p) => chunk([...new Set([...suspects(p), ...p.chars])].map((o) => <Card key={o.id} o={o} kind="friend" sub={o.greeting} />), 4) },
  { id: 'prizes', name: 'Nagrody', hint: 'Na koniec, po jednej dla dziecka.', pages: (p) => prizes(p).flatMap((o) => chunk(each(p, (i) => <article key={i} class="medal"><Avatar o={o} size={130} /><h3>{label(o)}</h3><p>{o.desc}</p><span class="nameline" /></article>), 6)) },
  { id: 'people', name: 'Karty postaci i przeciwników', hint: 'Do wycięcia.', pages: (p) => chunk([...p.chars.map((o) => <Card key={o.id} o={o} kind="friend" sub={o.greeting} />), ...p.enemies.map((o) => <Card key={o.id} o={o} kind="foe" sub={o.greeting} />)], 9) },
  { id: 'things', name: 'Karty przedmiotów', hint: 'Do wycięcia i rozdania po znalezieniu.', pages: (p) => chunk(p.items.filter((o) => o.kind !== CLUE).map((o) => <Card key={o.id} o={o} kind="item" sub={o.desc} />), 9) },
  { id: 'missions', name: 'Tajne misje', hint: 'Po jednej karteczce dla dziecka.', pages: (p) => { const own = p.missions.filter((x) => x.trim()); return chunk((own.length ? own : MISSIONS).map((m) => <article key={m} class="slip"><small>Tajna misja. Nikomu nie pokazuj!</small><p>{m}</p></article>), 12); } },
  { id: 'boards', name: 'Plansze spotkań', hint: 'Z pionkami do wycięcia.', pages: (p) => p.boards.map((b) => { const e = find(p, 'enemies', b.enemy); return [<h1>{label(b)}</h1>, <div class="pboard" style={{ '--cols': b.cols }}>{Array.from({ length: b.rows * b.cols }, (_, i) => { const x = i % b.cols, y = Math.floor(i / b.cols), t = b.cells[`${x},${y}`], o = b.props.find((q) => q.pos[0] === x && q.pos[1] === y); return <div key={i} class={`cell ${t || ''}`}>{o && <><Icon k={o.icon} size={30} /><small>{o.name}</small></>}{!o && t && <small>{SOLID.includes(t) ? 'stop' : ''}</small>}</div>; })}</div>, <div class="pawns"><div><Icon k="paw" size={50} /><small>Drużyna</small></div>{e && <div><Avatar o={e} size={64} /><small>{e.name}</small></div>}</div>]; }) },
  { id: 'codes', name: 'Kody miejsc', hint: 'Do przyklejenia w miejscach z kodem QR.', pages: (p) => chunk(p.places.filter((o) => o.trigger === 'qr' || o.trigger === 'nfc').map((o) => <article key={o.id} class="code"><Html h={qr(placeMark(o))} /><b>{shortCode(p, o)}</b><small>{spot(o, p.venue).real || label(o)}</small></article>), 6) },
  { id: 'crib', name: 'Ściąga prowadzącego', hint: 'Zawiera wszystkie sekrety. Nie pokazuj dzieciom.', pages: (p) => p.quests.filter((q) => q.steps.length).map((q) => [<h1>{label(q)}</h1>, <ol>{q.steps.map((s) => <li key={s.id}><b>{stepName(p, s)}</b> <small>{STEPS[s.kind].name}{s.place ? `, ${spot(find(p, 'places', s.place), p.venue).real || label(find(p, 'places', s.place))}` : ''}</small>{s.read && <p>{s.read}</p>}{s.options.map((o) => <p key={o.id} class="opt">{s.kind === 'riddle' ? (o.good ? 'Dobrze: ' : 'Źle: ') : 'Wybór: '}{o.text}. {o.scene}</p>)}{s.secret && <p class="sec">{s.secret}</p>}{s.calm && <p class="opt">Spokojnie: {s.calm}</p>}{s.kind === 'make' && <Made p={p} r={find(p, 'recipes', s.ref)} />}{s.kind === 'finale' && <Room p={p} s={s} />}{s.kind === 'meet' && <Foe p={p} b={find(p, 'boards', s.ref)} />}</li>)}</ol>]).concat(walkPages(p), weatherPage(p)) },
];
const walkPages = (p) => p.routes.map((r) => [r, r.stops.length > 1 && find(p, 'chars', r.who)]).filter((x) => x[1]).map(([r, c]) => [<h1>{label(c)} w drodze</h1>, <p>Przestawiaj pluszaka albo kartę, gdy dzieci są zajęte czymś innym. Po ostatnim przystanku zacznij od nowa.</p>, <ol>{r.stops.map((s) => { const o = find(p, 'places', s.place); return <li key={s.id}><b>{label(o)}</b> <small>{spot(o, p.venue).real}</small>{s.says && <p>{s.says}</p>}</li>; })}</ol>]);
function Made({ p, r }) { return r ? <p class="opt">{r.trouble} Potrzebne: {r.parts.map((id) => label(find(p, 'items', id))).join(', ')}. {r.real}</p> : null; }
function Room({ p, s }) {
  return s.suspects.map((x) => { const o = beings(p).find((y) => y.id === x.who); return o ? <div key={x.id} class="foebox"><p><b>{label(o)}{x.guilty ? ' (winny)' : ''}:</b> {x.opens}</p>{x.answers.map((a) => <p key={a.id}><b>{label(find(p, 'items', a.clue))}{a.right ? ' ★' : ''}:</b> {a.text}</p>)}<p><b>Po oskarżeniu:</b> {x.accused}</p></div> : null; });
}
function Foe({ p, b }) {
  const e = b && find(p, 'enemies', b.enemy); if (!e) return null;
  return <div class="foebox">{Object.entries(PATHS).map(([k, d]) => <p key={k}><b>{d.name}:</b> {e.paths[k].idea} <i>{e.paths[k].ending}</i></p>)}{e.happyEnd && <p><b>Kończymy po dobremu:</b> {e.happyEnd}</p>}</div>;
}
function weatherPage(p) {
  const rows = placesInOrder(p).filter((o) => o.rainPlan || Object.values(o.weather).some(Boolean));
  return rows.length ? [[<h1>Gdy zmieni się pogoda</h1>, <ul>{rows.map((o) => <li key={o.id}><b>{label(o)}</b>{o.rainPlan && <p>Pod dachem: {o.rainPlan}</p>}{Object.entries(WEATHER).map(([k, n]) => o.weather[k] && <p key={k}>{n}: {o.weather[k]}</p>)}</li>)}</ul>]] : [];
}
