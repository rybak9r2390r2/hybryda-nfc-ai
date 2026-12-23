// Próba przygody na komputerze. Nigdy nie zmienia projektu i nie jest zapisywana.
import { signal, computed } from '@preact/signals';
import { project } from './store.js';
import { view, dialog } from './ui.js';
import { newPlay, act, hero } from '../engine/play.js';

export const trial = signal(null);
const past = signal([]);
export const canStepBack = computed(() => past.value.length > 0);
const NAMES = ['Ola', 'Staś', 'Hania', 'Leon', 'Zosia', 'Antek'], GIFTS = ['heart', 'trick', 'brave'];

export const trialHeroes = signal([]);
export function freshHeroes(n) { return Array.from({ length: n }, (_, i) => hero({ name: NAMES[i % NAMES.length], gift: GIFTS[i % 3] })); }
function begin(actions) {
  const p = project.value;
  if (!trialHeroes.value.length) trialHeroes.value = freshHeroes(Math.min(p.players, 6));
  past.value = []; dialog.value = null;
  trial.value = actions.reduce((s, a) => act(p, s, a), newPlay(p, { heroes: trialHeroes.value }));
  view.value = 'play';
}
export const startTrial = (quest, step) => begin(step ? [{ type: 'jump', quest, step }] : quest && !project.value.quests.find((q) => q.id === quest)?.auto ? [{ type: 'start', quest }] : []);
export const startMeet = (board) => begin([{ type: 'meet', board }]);
export function send(a) {
  const next = act(project.value, trial.value, a);
  if (next === trial.value) return;
  past.value = [...past.value.slice(-199), trial.value]; trial.value = next;
}
export function stepBack() { const s = past.value.at(-1); if (s) { past.value = past.value.slice(0, -1); trial.value = s; } }
export function endTrial() { trial.value = null; past.value = []; }
