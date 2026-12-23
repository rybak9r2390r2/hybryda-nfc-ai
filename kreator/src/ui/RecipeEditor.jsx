import { project } from '../state/store.js';
import { make, label } from '../model/schema.js';
import { Text, Label, Pick, Avatar, edit, set } from './fields.jsx';
import { Effects, RefPick } from './Rules.jsx';
import { show } from '../state/ui.js';
import { Icon } from './icons.jsx';

/** Przepis układa się od kłopotu: co przeszkadza, z czego zrobić pomoc i co się wtedy otwiera. */
export function RecipeEditor({ o }) {
  const t = { coll: 'recipes', o }, p = project.value, all = p.items.filter((i) => i.id !== o.result && (o.parts.length < 3 || o.parts.includes(i.id)));
  const fresh = () => edit('recipes', o.id, (d, whole) => { const i = make.items({ name: 'Nowy wynalazek', icon: 'hammer' }); whole.items.push(i); d.result = i.id; });
  const made = p.items.find((i) => i.id === o.result);
  return <><Text {...t} k="name" label="Nazwa przepisu" />
    <Text {...t} k="trouble" label="1. Jaki jest kłopot" area placeholder="np. Coś pływa pod mostem i nie da się tego dosięgnąć." />
    <Pick label="2. Z czego się to robi" ids={o.parts} all={all} empty="Najpierw dodaj przedmioty w zakładce Rzeczy." onChange={(v) => set('recipes', o.id, 'parts', v, false)} hint="Dwa albo trzy składniki. Schowaj je w różnych miejscach." />
    <div class="grid2"><Label label="3. Co powstaje"><RefPick coll="items" value={o.result} onChange={(v) => set('recipes', o.id, 'result', v, false)} /></Label><div class="field end"><div class="row">{made ? <><Avatar o={made} size={44} /><button type="button" onClick={() => show('items', made.id)}>Otwórz: {label(made)}</button></> : <button type="button" onClick={fresh}><Icon k="plus" />Utwórz nową rzecz</button>}</div></div></div>
    <Text {...t} k="success" label="Gdy się uda" area rows={2} /><Text {...t} k="miss" label="Gdy czegoś brakuje" area rows={2} placeholder="Zabawna scenka. Rzeczy zostają u dzieci." />
    <Text {...t} k="real" label="Jak zrobić to naprawdę" area rows={2} hint="Widzisz to tylko Ty. Dzieci najbardziej lubią zrobić to własnymi rękami." />
    <Effects {...t} k="effects" title="4. Co się wtedy otwiera" /></>;
}
