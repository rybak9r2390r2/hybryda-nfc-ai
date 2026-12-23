import { signal, effect } from '@preact/signals';
import * as db from './db.js';
import { project, open } from './store.js';
import { normalize } from '../model/normalize.js';
import { pruneAssets } from '../model/edit.js';
import { uid } from '../model/schema.js';
import { produce } from 'immer';

export const saveState = signal('saved'); // saved | saving | error | elsewhere
export const projects = signal([]);

const AUTO_VERSION_MS = 10 * 60 * 1000, KEEP_AUTO = 15;
const channel = 'BroadcastChannel' in self ? new BroadcastChannel('dolina-kreator') : null;
const tab = uid();
let timer = null, saved = null, lastVersion = 0, queue = Promise.resolve();

export async function refresh() {
  projects.value = (await db.all('projects')).sort((a, b) => b.updated - a.updated)
    .map(({ id, name, updated, places, chars, enemies, maps }) => ({ id, name, updated, places: places.length, chars: chars.length + enemies.length, maps: maps.length }));
}

function schedule() { saveState.value = 'saving'; clearTimeout(timer); timer = setTimeout(flush, 500); }

export function flush() {
  clearTimeout(timer); timer = null;
  const p = project.value;
  if (!p || p === saved || saveState.value === 'elsewhere') return queue;
  queue = queue.then(async () => {
    try {
      // Niezużyte obrazki znikają tylko z zapisu, w pamięci zostają na potrzeby cofania.
      const data = produce(p, (d) => { d.updated = Date.now(); pruneAssets(d); });
      await db.put('projects', data);
      if (Date.now() - lastVersion > AUTO_VERSION_MS) { lastVersion = Date.now(); await saveVersion('', data); }
      saved = p;
      if (project.value === p) saveState.value = 'saved';
      else if (project.value?.id === p.id && !timer) schedule(); // cofnięto w trakcie zapisu
      channel?.postMessage({ tab, saved: p.id });
    } catch (e) { console.error(e); saveState.value = 'error'; }
  });
  return queue;
}

effect(() => {
  const p = project.value;
  if (!p || saveState.peek() === 'elsewhere') return;
  if (p === saved) { clearTimeout(timer); timer = null; saveState.value = 'saved'; return; } // cofnięto do zapisanego stanu
  schedule();
});
channel?.addEventListener('message', ({ data }) => {
  if (data.tab !== tab && data.saved && data.saved === project.value?.id) { clearTimeout(timer); saveState.value = 'elsewhere'; }
});
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
if (typeof addEventListener !== 'undefined') addEventListener('beforeunload', (e) => { if (timer || saveState.value === 'saving') { flush(); e.preventDefault(); } });

export async function openProject(id) {
  const raw = await db.get('projects', id);
  if (!raw) return false;
  const { project: p } = normalize(raw);
  saved = p; lastVersion = Date.now(); saveState.value = 'saved';
  open(p);
  try { localStorage.setItem('kreator:last', id); } catch { /* prywatne okno */ }
  return true;
}
export async function addProject(p) {
  await db.put('projects', p);
  navigator.storage?.persist?.();
  return openProject(p.id);
}
/** Przygoda przysłana z komputera. Poprzednia wersja na telefonie trafia do historii, a trwająca gra zostaje. */
export async function receiveProject(p) {
  const old = await db.get('projects', p.id);
  if (old) await saveVersion('Przed przysłaniem nowej', old);
  return addProject(p);
}
export async function closeProject() {
  await flush();
  if (saveState.value === 'error') return false;
  open(null); saved = null; saveState.value = 'saved';
  try { localStorage.removeItem('kreator:last'); } catch { /* prywatne okno */ }
  await refresh();
  return true;
}
export async function deleteProject(id) {
  for (const v of await db.versionsOf(id)) await db.del('versions', v.key);
  for (const g of await db.playsOf(id)) await db.del('plays', g.id);
  await db.del('projects', id);
  await refresh();
}

export async function saveVersion(name, data = project.value) {
  const time = Date.now();
  await db.put('versions', { key: `${data.id}:${time}:${uid()}`, project: data.id, time, name, data });
  const auto = (await db.versionsOf(data.id)).filter((v) => !v.name).sort((a, b) => b.time - a.time);
  for (const v of auto.slice(KEEP_AUTO)) await db.del('versions', v.key);
}
export const listVersions = async (id) => (await db.versionsOf(id)).sort((a, b) => b.time - a.time);
