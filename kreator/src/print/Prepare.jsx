// Wszystko przed wyjściem: wydruki dla dzieci, lista rzeczy i telefon.
import { useState } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import { project } from '../state/store.js';
import { openGame } from '../state/game.js';
import { sendToPhone } from '../state/transfer.js';
import { exportProject } from '../ui/Dialogs.jsx';
import { change } from '../state/store.js';
import { MISSIONS } from '../data/missions.js';
import { VENUES } from '../model/schema.js';
import { suspects } from '../model/tell.js';
import { prepList } from '../model/prep.js';
import { Icon } from '../ui/icons.jsx';
import { SHEETS } from './sheets.jsx';

export function qr(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };

export function Prepare() {
  const p = project.value, [tab, setTab] = useState('print');
  return <div class="prepare"><div class="preptabs noprint">{[['print', 'print', 'Wydruki'], ['list', 'check', 'Lista rzeczy'], ['phone', 'phone', 'Telefon']].map(([k, i, n]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}><Icon k={i} />{n}</button>)}<div class="venue" role="group" aria-label="Gdzie gracie">{Object.entries(VENUES).map(([k, n]) => <button key={k} type="button" class="small" aria-pressed={p.venue === k} onClick={() => change((d) => { d.venue = k; })}>{n}</button>)}</div></div>
    {tab === 'print' ? <Prints p={p} /> : tab === 'list' ? <Packing p={p} /> : <ToPhone p={p} />}</div>;
}
function Prints({ p }) {
  const ready = SHEETS.map((s) => ({ ...s, pages: s.pages(p) })).filter((s) => s.pages.length), [off, setOff] = useState(suspects(p).length ? ['crib', 'people'] : ['crib']);
  const on = ready.filter((s) => !off.includes(s.id)), count = on.reduce((n, s) => n + s.pages.length, 0);
  return <div class="printview"><aside class="stack noprint"><h2>Wydruki</h2>{ready.map((s) => <label key={s.id} class="toggle"><input type="checkbox" checked={!off.includes(s.id)} onChange={(e) => setOff(e.target.checked ? off.filter((x) => x !== s.id) : [...off, s.id])} /><span><b>{s.name}</b><span class="hint">{s.hint} Stron: {s.pages.length}.</span></span></label>)}
    <button type="button" class="primary" disabled={!count} onClick={() => window.print()}><Icon k="print" />Drukuj zaznaczone</button>
    <details class="section"><summary><h3>Własne tajne misje</h3><Icon k="down" size={18} /></summary><div class="stack"><p class="hint">Gdy lista jest pusta, używane są gotowe misje.</p>{p.missions.map((m, i) => <div class="row nowrap" key={i}><input type="text" aria-label={`Tajna misja ${i + 1}`} value={m} onInput={(e) => { const v = e.target.value; change((d) => { d.missions[i] = v; }, `m${i}`); }} /><button type="button" aria-label="Usuń misję" onClick={() => change((d) => { d.missions.splice(i, 1); })}><Icon k="x" /></button></div>)}<div class="row"><button type="button" class="small" onClick={() => change((d) => { d.missions.push(''); })}><Icon k="plus" size={16} />Misja</button>{!p.missions.length && <button type="button" class="small" onClick={() => change((d) => { d.missions = [...MISSIONS]; })}>Zacznij od gotowych</button>}</div></div></details></aside>
    <div class="sheets">{on.flatMap((s) => s.pages.map((x, i) => <section key={s.id + i} class={`sheet ${s.id}`}>{x}</section>))}{!count && <p class="hint">Zaznacz, co wydrukować.</p>}</div></div>;
}
function Packing({ p }) {
  const key = `kreator:prep:${p.id}`, [done, setDone] = useState(() => read(key));
  const flip = (id) => { const d = { ...done, [id]: !done[id] }; setDone(d); try { localStorage.setItem(key, JSON.stringify(d)); } catch { /* bez pamięci */ } };
  const groups = prepList(p);
  return <div class="scroll"><div class="stack wide checkpage packing"><div class="row between"><h2>Lista rzeczy</h2><div class="row noprint"><button type="button" onClick={() => { setDone({}); try { localStorage.removeItem(key); } catch { /* bez pamięci */ } }}>Odznacz wszystko</button><button type="button" onClick={() => window.print()}><Icon k="print" />Drukuj listę</button></div></div>
    <p class="hint">Lista powstaje sama z misji, miejsc i postaci.</p>{groups.map((g) => <section key={g.id}><h3>{g.title} <small>{g.list.filter((x) => done[x.id]).length} z {g.list.length}</small></h3>{g.list.map((x) => <label key={x.id} class={`toggle tick${done[x.id] ? ' done' : ''}`}><input type="checkbox" checked={!!done[x.id]} onChange={() => flip(x.id)} /><span>{x.text}</span></label>)}</section>)}</div></div>;
}
function ToPhone({ p }) {
  const [url, setUrl] = useState(''), [state, setState] = useState('');
  const send = async () => { setState('busy'); const u = await sendToPhone(); setUrl(u || ''); setState(u ? 'ok' : 'off'); };
  return <div class="scroll"><div class="stack wide checkpage"><h2>Gra na telefonie</h2>
    <section class="stack"><h3>W domu i ogrodzie, przez Wi-Fi</h3>{state === 'ok' ? <div class="row top"><div class="qrbox" dangerouslySetInnerHTML={{ __html: qr(url) }} /><div class="stack"><p><b>Zeskanuj aparatem telefonu.</b></p><p class="url">{url}</p><p class="hint">Telefon musi być w tej samej sieci Wi-Fi. Link działa, dopóki okno TELEFON.bat jest otwarte. Kto ma link, ten zobaczy całą przygodę razem z sekretami.</p><p><b>Kilkoro dorosłych?</b> Każdy skanuje ten sam kod i wybiera „Gram postać”.</p></div></div>
      : state === 'off' ? <p class="bad">Tryb telefonu jest wyłączony. Zamknij czarne okno kreatora, uruchom <b>TELEFON.bat</b> zamiast START.bat i spróbuj jeszcze raz. Przygody zostaną na miejscu.</p> : <p>Komputer pokaże kod, a telefon pobierze przygodę. Raz pobrana zostaje w telefonie, ale strona musi się wczytać w zasięgu tego Wi-Fi.</p>}
      <div><button type="button" class="primary" disabled={state === 'busy'} onClick={send}><Icon k="phone" />{url ? 'Wyślij jeszcze raz' : 'Wyślij na telefon'}</button></div><p class="hint">Bez HTTPS przeglądarka blokuje GPS i aparat. Miejsca zaliczasz przyciskiem albo krótkim kodem z wydruku.</p></section>
    <section class="stack"><h3>Przez plik</h3><p>Zapisz przygodę, prześlij ją sobie i na telefonie wybierz „Wczytaj z pliku”.</p><div><button type="button" onClick={exportProject}><Icon k="download" />Zapisz przygodę do pliku</button></div></section>
    <section class="stack"><h3>Na tym urządzeniu</h3><p>Gra z zapisem postępu. Możesz ją przerwać i wrócić później.</p><div><button type="button" onClick={() => openGame(p.id)}><Icon k="play" />Graj tutaj</button></div></section></div></div>;
}
