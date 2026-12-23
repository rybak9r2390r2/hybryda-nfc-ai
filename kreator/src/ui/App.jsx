import { useEffect } from 'preact/hooks';
import { project, undo, redo, canUndo, canRedo } from '../state/store.js';
import { view, sel, tool, dialog, toast, say, reset, removeSelected, duplicateSelected } from '../state/ui.js';
import { saveState, closeProject, openProject, flush, addProject } from '../state/projects.js';
import { locate } from '../model/edit.js';
import { check } from '../model/check.js';
import { uid } from '../model/schema.js';
import { Start } from './Start.jsx';
import { MapView } from './MapView.jsx';
import { Entities } from './Entities.jsx';
import { Check } from './Check.jsx';
import { Trial } from '../play/Trial.jsx';
import { Prepare } from '../print/Prepare.jsx';
import { Game } from '../play/Game.jsx';
import { game, restoreGame } from '../state/game.js';
import { restoreRole } from '../state/role.js';
import { receive, receiving } from '../state/transfer.js';
import { trial, startTrial, stepBack } from '../state/trial.js';
import { Dialogs, exportProject } from './Dialogs.jsx';
import { Icon } from './icons.jsx';

const NAV = [['map', 'map', 'Mapa'], ['quests', 'flag', 'Misje'], ['chars', 'paw', 'Postacie'], ['enemies', 'foe', 'Wrogowie'], ['boards', 'grid', 'Plansze'], ['items', 'bag', 'Rzeczy'], ['recipes', 'hammer', 'Przepisy'], ['check', 'check', 'Sprawdź']];
const SAVED = { saved: 'Zapisane', saving: 'Zapisuję…', error: 'Nie zapisano!', elsewhere: 'Otwarte w innej karcie' };

function keys(e) {
  if (!project.value || dialog.value || game.value) return;
  const k = e.key.toLowerCase(), typing = e.target.closest?.('input,textarea,select'), mod = e.ctrlKey || e.metaKey;
  const act = (fn) => { e.preventDefault(); fn(); };
  if (view.value === 'play' && mod && (k === 'z' || k === 'y')) return act(k === 'z' ? stepBack : () => {});
  if (mod && k === 'z') return act(e.shiftKey ? redo : undo);
  if (mod && k === 'y') return act(redo);
  if (mod && k === 'k') return act(() => { dialog.value = { kind: 'find' }; });
  if (mod && k === 's') return act(() => { flush(); dialog.value = { kind: 'versions' }; });
  if (typing) return;
  if (view.value === 'play') return;
  const hit = sel.value && locate(project.value, sel.value);
  if (mod && k === 'd' && hit) return act(() => duplicateSelected(hit.coll, sel.value));
  if (mod || e.altKey) return;
  if (k === 'delete' && hit) return act(() => removeSelected(hit.coll, sel.value));
  if (k === 'escape') { if (tool.value !== 'move') tool.value = 'move'; else sel.value = null; return; }
  const t = { v: 'move', m: 'place', o: 'area', t: 'route' }[k];
  if (view.value === 'map' && t) act(() => { tool.value = t; if (t !== 'move') sel.value = null; });
}
export function App() {
  useEffect(() => {
    addEventListener('keydown', keys);
    if (receiving()) { receive().finally(() => {}); return () => removeEventListener('keydown', keys); }
    let last; try { last = localStorage.getItem('kreator:last'); } catch { /* prywatne okno */ }
    restoreGame().then((on) => on || restoreRole()).then((on) => { if (!on && last) return openProject(last).then((ok) => ok && reset()); }).catch((e) => { console.error(e); say('Nie udało się otworzyć ostatniej przygody.'); });
    return () => removeEventListener('keydown', keys);
  }, []);
  const p = project.value;
  return <>{p && game.value ? <Game /> : p ? <Workshop p={p} /> : <Start />}{p && <Dialogs />}{toast.value && <div class="toast" role="status">{toast.value.text}{toast.value.action && <button type="button" onClick={() => { toast.value.action.run(); toast.value = null; }}>{toast.value.action.text}</button>}</div>}</>;
}
function Workshop({ p }) {
  const v = view.value, stops = check(p).filter((x) => x.level === 'stop').length;
  return <div class="app"><header class="topbar"><button type="button" aria-label="Wszystkie przygody" title="Wszystkie przygody" onClick={async () => { if (!await closeProject()) say('Zapis się nie udał. Zapisz przygodę do pliku, zanim wyjdziesz.'); }}><Icon k="home" /></button><button type="button" class="title" title="O przygodzie" onClick={() => { dialog.value = { kind: 'project' }; }}>{p.name || 'Bez tytułu'}</button>
    <span class={`saved ${saveState.value}`} role="status">{SAVED[saveState.value]}</span>
    <button type="button" aria-label="Cofnij" title="Cofnij (Ctrl+Z)" disabled={!canUndo.value} onClick={undo}><Icon k="undo" /></button><button type="button" aria-label="Ponów" title="Ponów (Ctrl+Y)" disabled={!canRedo.value} onClick={redo}><Icon k="redo" /></button><button type="button" aria-label="Znajdź" title="Znajdź (Ctrl+K)" onClick={() => { dialog.value = { kind: 'find' }; }}><Icon k="search" /></button><button type="button" aria-label="Historia wersji" title="Historia wersji (Ctrl+S)" onClick={() => { flush(); dialog.value = { kind: 'versions' }; }}><Icon k="history" /></button><button type="button" class="wide primary" title="Zagraj na próbę na tym ekranie" aria-label="Wypróbuj" onClick={() => { if (trial.value) view.value = 'play'; else startTrial(); }}><Icon k="play" /><span>Wypróbuj</span></button><button type="button" class="wide" title="Wydruki, lista rzeczy i telefon" aria-label="Przygotuj zabawę" aria-current={v === 'ready' ? 'page' : undefined} onClick={() => { view.value = 'ready'; }}><Icon k="print" /><span>Przygotuj</span></button><button type="button" class="wide" title="Zapisz kopię do pliku" aria-label="Zapisz do pliku" onClick={exportProject}><Icon k="download" /><span>Zapisz do pliku</span></button></header>
    {saveState.value === 'elsewhere' && <div class="alert">Ta przygoda jest zmieniana w innej karcie. Tu już się nie zapisuje.<button type="button" onClick={async () => { await openProject(p.id); reset(); }}>Wczytaj najnowszą</button><button type="button" onClick={async () => { await addProject({ ...p, id: uid(), name: `${p.name} (kopia)`, updated: Date.now() }); reset(); }}>Zachowaj moją jako kopię</button></div>}
    {saveState.value === 'error' && <div class="alert">Przeglądarka nie zapisała zmian, prawdopodobnie brakuje miejsca.<button type="button" onClick={exportProject}>Zapisz do pliku</button></div>}
    <nav class="rail" aria-label="Pracownia">{NAV.map(([k, i, n]) => <button key={k} type="button" aria-current={v === k ? 'page' : undefined} onClick={() => { if (v !== k) { view.value = k; sel.value = null; tool.value = 'move'; } }}><Icon k={i} size={24} />{n}{k === 'check' && stops > 0 && <b class="badge">{stops}</b>}</button>)}</nav>
    <div class="work">{v === 'map' ? <MapView /> : v === 'check' ? <Check /> : v === 'play' ? <Trial /> : v === 'ready' ? <Prepare /> : <Entities key={v} coll={v} />}</div></div>;
}
