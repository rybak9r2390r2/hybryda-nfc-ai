// Telefon aktora pamięta tylko wybrane postacie i odhaczone sceny. Nie łączy się z telefonem prowadzącego.
import { project } from './store.js';
import { openProject } from './projects.js';
import { game, openGame } from './game.js';
import { roleOf } from '../model/role.js';

const KEY = 'kreator:role';
const save = (r) => { try { if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY); } catch { /* prywatne okno */ } };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const put = (role) => { game.value = { role }; save(role); };

export const startRole = (who) => put({ project: project.value.id, who, now: who[0], done: [] });
export const switchRole = (id) => put({ ...game.value.role, now: id });
export const tickScene = (key) => { const r = game.value.role; put({ ...r, done: r.done.includes(key) ? r.done.filter((x) => x !== key) : [...r.done, key] }); };
export async function leaveRole() { const id = game.value.role.project; save(null); await openGame(id); }
export async function restoreRole() {
  const r = read(); if (!r?.project || !Array.isArray(r.who)) return false;
  if (!await openProject(r.project)) { save(null); return false; }
  const who = r.who.filter((id) => roleOf(project.value, id)); if (!who.length) { save(null); return false; }
  put({ project: r.project, who, now: who.includes(r.now) ? r.now : who[0], done: Array.isArray(r.done) ? r.done : [] }); return true;
}
