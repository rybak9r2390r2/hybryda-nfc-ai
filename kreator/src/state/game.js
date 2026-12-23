// Prawdziwa gra. Każdy ruch od razu trafia do bazy, więc zamknięcie przeglądarki niczego nie gubi.
import { signal, computed } from '@preact/signals';
import * as db from './db.js';
import { project } from './store.js';
import { say } from './ui.js';
import { openProject } from './projects.js';
import { newPlay, act } from '../engine/play.js';

export const game = signal(null);       // { play } albo { setup: true, list }
const past = signal([]);
export const canTakeBack = computed(() => past.value.length > 0);
let queue = Promise.resolve();

function keep(play) {
  queue = queue.then(() => db.put('plays', { ...play, saved: Date.now() })).catch((e) => { console.error(e); say('Nie udało się zapisać gry. Nie zamykaj tej strony.'); });
  return queue;
}
const remember = (id) => { try { if (id) localStorage.setItem('kreator:game', id); else localStorage.removeItem('kreator:game'); } catch { /* prywatne okno */ } };
export const savedPlays = async (id) => (await db.playsOf(id)).sort((a, b) => b.saved - a.saved);

export async function openGame(projectId) {
  if (project.value?.id !== projectId && !await openProject(projectId)) return;
  game.value = { setup: true, list: await savedPlays(projectId) };
}
export function startGame(heroes) { past.value = []; const play = newPlay(project.value, { heroes }); game.value = { play }; remember(play.id); return keep(play); }
export function resumeGame(play) { past.value = []; game.value = { play }; remember(play.id); }
export async function dropGame(id) { await db.del('plays', id); game.value = { setup: true, list: await savedPlays(project.value.id) }; }
export function sendGame(a) {
  const now = game.value.play, next = act(project.value, now, a);
  if (next === now) return;
  past.value = [...past.value.slice(-99), now]; game.value = { play: next }; keep(next);
}
export function takeBack() { const s = past.value.at(-1); if (s) { past.value = past.value.slice(0, -1); game.value = { play: s }; keep(s); } }
export async function leaveGame() { await queue; past.value = []; remember(null); game.value = null; }
/** Po odświeżeniu strony wraca prosto do trwającej gry. */
export async function restoreGame() {
  let id; try { id = localStorage.getItem('kreator:game'); } catch { return false; }
  const play = id && await db.get('plays', id);
  if (!play || !await openProject(play.project)) { remember(null); return false; }
  resumeGame(play); return true;
}
