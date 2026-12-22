import { signal, computed } from '@preact/signals';
import { produce } from 'immer';

export const project = signal(null);
const past = signal([]), future = signal([]);
export const canUndo = computed(() => past.value.length > 0);
export const canRedo = computed(() => future.value.length > 0);
const LIMIT = 200, MERGE_MS = 1500;
let lastKey = null, lastTime = 0;

export function open(p) { past.value = []; future.value = []; lastKey = null; project.value = p; }

/** Jedyna droga zmiany projektu. Ten sam `key` w krótkim odstępie (pisanie w polu) to jeden krok cofania. */
export function change(fn, key = null) {
  const before = project.value;
  let result;
  const next = produce(before, (d) => { result = fn(d); });
  if (next === before) return result;
  const now = Date.now();
  const merge = key && key === lastKey && now - lastTime < MERGE_MS;
  if (!merge) past.value = [...past.value.slice(1 - LIMIT), before];
  future.value = [];
  lastKey = key; lastTime = now;
  project.value = next;
  return result;
}
export function undo() {
  const prev = past.value.at(-1);
  if (!prev) return;
  future.value = [...future.value, project.value];
  past.value = past.value.slice(0, -1);
  lastKey = null;
  project.value = prev;
}
export function redo() {
  const next = future.value.at(-1);
  if (!next) return;
  past.value = [...past.value, project.value];
  future.value = future.value.slice(0, -1);
  lastKey = null;
  project.value = next;
}
