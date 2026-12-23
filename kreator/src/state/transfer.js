// Wysyłanie przygody na telefon w domowym Wi-Fi. Działa tylko, gdy serwer uruchomiono plikiem TELEFON.bat.
import { produce } from 'immer';
import { project } from './store.js';
import { pruneAssets } from '../model/edit.js';
import { parseProject } from '../model/normalize.js';
import { receiveProject } from './projects.js';
import { openGame } from './game.js';
import { say } from './ui.js';

const HASH = /^#odbierz=([\w-]{16,64})$/;
export const receiving = () => HASH.test(location.hash);

/** Zwraca adres dla telefonu albo null, gdy tryb telefonu jest wyłączony. */
export async function sendToPhone() {
  const r = await fetch('/api/przygoda', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Kreator': '1' }, body: JSON.stringify(produce(project.value, pruneAssets)) }).catch(() => null);
  if (!r?.ok) return null;
  return (await r.json()).url;
}
export async function receive() {
  const token = location.hash.match(HASH)[1];
  history.replaceState(null, '', location.pathname);
  try {
    const r = await fetch(`/api/przygoda/${token}`);
    if (!r.ok) throw new Error('Ten link już nie działa. Wyślij przygodę z komputera jeszcze raz.');
    const { project: p } = parseProject(await r.text());
    await receiveProject(p); await openGame(p.id);
    say('Przygoda jest na telefonie.');
  } catch (e) { console.warn(e); say(e.message || 'Nie udało się odebrać przygody.'); }
}
