import { signal, effect } from '@preact/signals';
import { project, change, undo } from './store.js';
import { COLL, label } from '../model/schema.js';
import { locate, remove, duplicate, add, usedIn } from '../model/edit.js';

export const view = signal('map');      // map | chars | enemies | items | check
export const sel = signal(null);        // identyfikator wybranego obiektu
export const mapId = signal(null);
export const tool = signal('move');     // move | place | area | route
export const land = signal(false);      // widok krainy, czyli to, co zobaczą dzieci
export const dialog = signal(null);
export const toast = signal(null);
export const openStep = signal(null);   // rozwinięty krok misji
export const focusOn = signal(null);    // prośba o pokazanie obiektu na mapie

let toastTimer;
export function say(text, action = null) {
  toast.value = { text, action };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = null; }, action ? 8000 : 4000);
}

effect(() => {
  const p = project.value;
  if (!p) return;
  if (!p.maps.some((m) => m.id === mapId.peek())) mapId.value = p.mainMap;
  if (sel.peek() && !locate(p, sel.peek())) sel.value = null;
});

export function reset() { view.value = 'map'; sel.value = null; tool.value = 'move'; land.value = false; mapId.value = project.value?.mainMap ?? null; dialog.value = null; }

/** Otwiera obiekt tam, gdzie się go edytuje. */
export function show(coll, id, step = null) {
  if (step) openStep.value = step;
  tool.value = 'move';
  if (coll === 'maps') { view.value = 'map'; mapId.value = id; sel.value = null; return; }
  if (COLL[coll].onMap) {
    const o = locate(project.value, id)?.obj;
    if (!o) return;
    view.value = 'map'; mapId.value = o.map; sel.value = id; focusOn.value = { id };
  } else { view.value = coll; sel.value = id; }
}
export function create(coll, init) {
  const id = change((d) => add(d, coll, init));
  if (!COLL[coll].onMap) view.value = coll;
  sel.value = id; tool.value = 'move';
  return id;
}
export function removeSelected(coll, id) {
  const obj = locate(project.value, id)?.obj;
  if (!obj) return;
  const n = usedIn(project.value, id).length;
  if (change((d) => remove(d, coll, id)) === false) { say('To jedyna mapa. Najpierw dodaj drugą.'); return; }
  sel.value = null;
  say(`Usunięto: ${label(obj)}${n ? ' i odwołania do niego' : ''}.`, { text: 'Cofnij', run: undo });
}
export function duplicateSelected(coll, id) {
  const copy = change((d) => duplicate(d, coll, id));
  if (copy) sel.value = copy;
}
