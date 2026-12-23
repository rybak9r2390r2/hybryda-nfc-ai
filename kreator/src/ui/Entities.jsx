import { useState } from 'preact/hooks';
import { project, change } from '../state/store.js';
import { sel, create, dialog, say } from '../state/ui.js';
import { draftQuest } from '../model/draft.js';
import { COLL, label, ITEM_KINDS, CHAR_ROLES } from '../model/schema.js';
import { usedIn } from '../model/edit.js';
import { EDITORS } from './editors.jsx';
import { Avatar } from './fields.jsx';
import { Icon } from './icons.jsx';

export function Entities({ coll }) {
  const [q, setQ] = useState(''), p = project.value, C = COLL[coll], t = q.trim().toLowerCase();
  const all = p[coll], list = all.filter((o) => JSON.stringify([o.name, o.want, o.desc, o.greeting, o.trouble]).toLowerCase().includes(t));
  const o = all.find((x) => x.id === sel.value), Editor = EDITORS[coll];
  const about = {
    quests: (x) => [x.main && 'Główna', `kroki: ${x.steps.length}`, !x.auto && 'ręcznie'].filter(Boolean).join(', '),
    boards: (x) => label(p.enemies.find((e) => e.id === x.enemy) || { name: 'Bez przeciwnika' }),
    recipes: (x) => x.parts.map((id) => label(p.items.find((i) => i.id === id))).join(' + ') || 'Bez składników',
  }[coll];
  const sub = about || ((x) => { const at = usedIn(p, x.id).find((u) => u.coll === 'places'); return at ? label(at.obj) : coll === 'items' ? ITEM_KINDS[x.kind] : x.role === 'companion' ? CHAR_ROLES.companion : 'Nie ma go na mapie'; });
  return <div class={`entities${o ? ' has-sel' : ''}`}>
    <aside class="outline"><h2>{C.many}</h2><div class="row"><button type="button" class="primary" onClick={() => create(coll)}><Icon k="plus" />{C.add}</button><Second coll={coll} /></div>
      {all.length > 5 && <input type="search" aria-label={`Szukaj: ${C.many}`} placeholder="Szukaj" value={q} onInput={(e) => setQ(e.target.value)} />}
      <div>{list.map((x) => <button key={x.id} type="button" class="line big" aria-current={x.id === o?.id} onClick={() => { sel.value = x.id; }}><Avatar o={x} size={42} /><span>{label(x)}<small>{sub(x)}</small></span></button>)}</div></aside>
    <main class="editor" key={o?.id}>{o ? <div class="stack wide"><button type="button" class="onlysmall back" onClick={() => { sel.value = null; }}><Icon k="back" />{C.many}</button><Editor o={o} /></div> : <Empty coll={coll} any={all.length > 0} />}</main></div>;
}
const WHY = { chars: 'Postacie zlecają zadania, podpowiadają i rozśmieszają.', enemies: 'Przeciwnika można przekonać, przechytrzyć albo pokonać w zabawie. Nikt nie ginie.', quests: 'Misja łączy miejsca, rozmowy, zagadki i spotkania w opowieść z zakończeniem.', boards: 'Plansza, na której drużyna spotyka przeciwnika i szuka na niego sposobu.', items: 'Przedmioty mają działanie w grze i prawdziwy rekwizyt do znalezienia.', recipes: 'Dwie albo trzy znalezione rzeczy dają nową, która rozwiązuje jakiś kłopot. Trzy przepisy na przygodę zupełnie wystarczą.' };
const Empty = ({ coll, any }) => <div class="empty"><Icon k={COLL[coll].icon} size={64} /><h2>{any ? 'Wybierz z listy' : `${COLL[coll].many}: jeszcze pusto`}</h2><p>{WHY[coll]}</p><Second coll={coll} long /></div>;

function Second({ coll, long }) {
  if (coll === 'boards' || coll === 'recipes') return null;
  const draft = () => { const id = change((d) => draftQuest(d)); if (id) sel.value = id; else say('Do szkicu potrzebne są co najmniej dwa miejsca na pierwszej mapie.'); };
  if (coll === 'quests') return <button type="button" title="Układa misję z miejsc i postaci, które już są na mapie" onClick={draft}><Icon k="dice" />{long ? 'Ułóż szkic z mojej mapy' : 'Ułóż szkic'}</button>;
  return <button type="button" onClick={() => { dialog.value = { kind: 'library', coll }; }}><Icon k="book" />{long ? 'Weź gotowe z biblioteki' : 'Biblioteka'}</button>;
}
