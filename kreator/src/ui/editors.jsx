import { project, change } from '../state/store.js';
import { sel, show, removeSelected, duplicateSelected, mapId } from '../state/ui.js';
import { find, beings, usedIn, station, resizePlan } from '../model/edit.js';
import { TRIGGERS, CHAR_ROLES, ITEM_KINDS, FOE_EFFECTS, ITEM_EFFECTS, PATHS, WEATHER, LAYERS, intent, stop, label } from '../model/schema.js';
import { length, distance, walk } from '../model/geo.js';
import { SHAPES, HATS, faceSvg } from './face.js';
import { Icon, ITEM_ICONS } from './icons.jsx';
import { Text, Select, Toggle, Stepper, Colors, Pick, ImageField, Section, Avatar, set } from './fields.jsx';
import { saveToLibrary } from './Library.jsx';
import { Crop } from './Crop.jsx';
import { TalkEditor } from './TalkEditor.jsx';
import { RecipeEditor } from './RecipeEditor.jsx';
import { QuestEditor } from './QuestEditor.jsx';
import { BoardEditor } from './BoardEditor.jsx';

const Actions = ({ coll, o, library }) => <div class="row actions">
  <button type="button" onClick={() => duplicateSelected(coll, o.id)}><Icon k="copy" />Powiel</button>
  {library && <button type="button" onClick={() => saveToLibrary(coll, o)}><Icon k="book" />Do biblioteki</button>}
  <button type="button" class="danger" onClick={() => removeSelected(coll, o.id)}><Icon k="trash" />Usuń</button></div>;

const Where = ({ o }) => {
  const p = project.value, at = p.places.find((x) => x.who.includes(o.id));
  return <div class="field"><span class="lab">Gdzie stoi</span><div class="row nowrap"><select name="station" value={at?.id || ''} onChange={(e) => { const v = e.target.value; change((d) => station(d, o.id, v)); }}><option value="">Nigdzie</option>{p.places.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>{at && <button type="button" onClick={() => show('places', at.id)}><Icon k="map" />Pokaż</button>}</div></div>;
};

export function PlaceEditor({ o }) {
  const p = project.value, c = 'places', t = { coll: c, o }, map = p.maps.find((m) => m.id === o.map);
  return <><h2>Miejsce</h2>
    <Text {...t} k="name" label="Nazwa w krainie" /><Text {...t} k="real" label="Gdzie to jest naprawdę" placeholder="np. ławka przy fontannie" />
    <Text {...t} k="read" label="Przeczytaj dzieciom" area placeholder="Co widać, słychać i czuć, gdy tu dojdą?" />
    <Pick label="Kto tu jest" ids={o.who} all={beings(p)} empty="Nie ma jeszcze postaci." onChange={(v) => set(c, o.id, 'who', v, false)} />
    <Pick label="Co tu jest schowane" ids={o.items} all={p.items} empty="Nie ma jeszcze przedmiotów." onChange={(v) => set(c, o.id, 'items', v, false)} />
    <Section title="Odkrywanie" open><Select {...t} k="trigger" label="Skąd wiadomo, że doszli" options={TRIGGERS} />
      {o.trigger === 'gps' && map?.kind === 'geo' && <Stepper {...t} k="radius" label="Zasięg" min={5} max={200} step={5} format={(v) => `${v} m`} hint="GPS myli się zwykle o kilka–kilkanaście metrów." />}
      {o.trigger === 'gps' && map?.kind === 'plan' && <p class="bad">Na planie GPS nie działa. Wybierz inny sposób.</p>}
      <Toggle {...t} k="hidden" label="Ukryte" hint="Pojawi się na mapie dopiero, gdy coś je odkryje." /></Section>
    <Section title="Tylko dla prowadzącego" open><Text {...t} k="secret" label="Sekret" area /><Text {...t} k="prep" label="Co przygotować" area rows={2} placeholder="Co położyć, gdzie i kiedy" /></Section>
    <Section title="W domu i przy złej pogodzie" open={!!o.rainPlan}><Text {...t} k="rainPlan" label="Gdzie to zagrać w domu" placeholder="np. dywan w korytarzu" /><Text {...t} k="homePrep" label="Co przygotować w domu" area rows={2} hint="Puste oznacza: to samo, co wyżej." />{Object.entries(WEATHER).map(([k, n]) => <Text key={k} {...t} k={`weather.${k}`} label={`${n}: co się zmienia`} area rows={2} />)}</Section>
    <Section title="Wygląd"><Colors value={o.color} onPick={(v) => set(c, o.id, 'color', v === o.color ? '' : v, false)} label="Kolor pinezki" /><ImageField {...t} label="Obrazek miejsca" /></Section>
    <Actions coll={c} o={o} /></>;
}
export function AreaEditor({ o }) {
  const t = { coll: 'areas', o };
  return <><h2>Obszar</h2><Text {...t} k="name" label="Nazwa w krainie" /><Text {...t} k="real" label="Czym jest naprawdę" />
    <Toggle {...t} k="nogo" label="Tu nie wchodzimy" hint="Ulica, woda, cudzy teren. Kreator ostrzeże, gdy postawisz tu miejsce." />
    {!o.nogo && <><Colors value={o.color} onPick={(v) => set('areas', o.id, 'color', v, false)} /><Text {...t} k="read" label="Przeczytaj dzieciom przy wejściu" area /></>}
    <Text {...t} k="secret" label="Notatka prowadzącego" area rows={2} />
    <p class="hint">Przeciągnij białe punkty, aby zmienić kształt. Małe punkty dodają róg, podwójne kliknięcie go usuwa.</p><Actions coll="areas" o={o} /></>;
}
export function RouteEditor({ o }) {
  const p = project.value, t = { coll: 'routes', o }, stops = (l) => set('routes', o.id, 'stops', l, false), here = p.places.filter((x) => x.map === o.map), geo = find(project.value, 'maps', o.map)?.kind === 'geo', m = geo ? length(o.points) : 0;
  return <><h2>Trasa</h2><Text {...t} k="name" label="Nazwa" />
    {geo && <p class="fact"><b>{distance(m)}</b> około {walk(m)} min spaceru z dziećmi, bez postojów</p>}
    <Colors value={o.color} onPick={(v) => set('routes', o.id, 'color', v, false)} list={['#2b2458', '#e4572e', '#8f7bea', '#176655', '#d92f5c', '#1f6fb2']} />
    <Select {...t} k="who" label="Kto chodzi tą trasą" options={{ '': 'Nikt, to tylko droga na mapie', ...Object.fromEntries(p.chars.map((c) => [c.id, label(c)])) }} hint="W grze postać staje przy kolejnych miejscach. Dotykasz „Idzie dalej” i przestawiasz pluszaka." />
    {o.who && <Pick label="Przystanki po kolei" ids={o.stops.map((s) => s.place)} all={here} empty="Najpierw postaw miejsca na mapie." hint="Po ostatnim postać wraca do pierwszego. Tam też zaczyna grę." onChange={(ids) => stops(ids.map((id) => o.stops.find((s) => s.place === id) || stop({ place: id })))} />}
    {o.who && o.stops.map((s, i) => <Text key={s.id} {...t} k={`stops.${i}.says`} label={`Gdy dojdzie: ${label(find(p, 'places', s.place) || {})}`} area rows={2} placeholder="np. Nela wrzuca list do skrzynki." />)}
    {o.who && o.stops.length > 1 && <div><button type="button" onClick={() => set('routes', o.id, 'points', [...o.stops, o.stops[0]].map((s) => [...find(p, 'places', s.place).pos]), false)}><Icon k="route" />Poprowadź linię przez przystanki</button></div>}
    <Text {...t} k="note" label="Co się dzieje po drodze" area /><p class="hint">Przeciągnij punkty na mapie, aby poprawić przebieg.</p><Actions coll="routes" o={o} /></>;
}
export function MapEditor({ m }) {
  const t = { coll: 'maps', o: m }, p = project.value;
  return <><h2>Mapa</h2><Text {...t} k="name" label="Nazwa" />
    {m.kind === 'geo' ? <Select {...t} k="layer" label="Podkład" options={LAYERS} hint="Zdjęcie lotnicze najlepiej pokazuje ogród i ścieżki." />
      : <ImageField {...t} label="Rysunek lub plan" max={2000} after={(x, r, d) => resizePlan(d, x, r)} />}
    {m.kind === 'plan' && <Crop key={m.image} m={m} />}
    <Text {...t} k="note" label="Notatka" area rows={2} />
    {p.mainMap !== m.id && <button type="button" onClick={() => change((d) => { d.mainMap = m.id; })}>Ustaw jako pierwszą</button>}
    {p.maps.length > 1 && <button type="button" class="danger" onClick={() => { removeSelected('maps', m.id); mapId.value = project.value.mainMap; }}><Icon k="trash" />Usuń mapę i to, co na niej</button>}</>;
}

export function LookEditor({ coll, o }) {
  const pick = (k, v) => set(coll, o.id, `look.${k}`, v, false);
  return <div class="look"><div class="portrait" style={{ '--c': o.look.color }}><Avatar o={o} size={190} /></div><div class="stack">
    <Text coll={coll} o={o} k="name" label="Imię" />
    <div class="field"><span class="lab">Postać</span><div class="faces">{Object.entries(SHAPES).map(([s, n]) => <button key={s} type="button" title={n} aria-label={n} aria-pressed={o.look.shape === s} onClick={() => pick('shape', s)} dangerouslySetInnerHTML={{ __html: faceSvg({ ...o.look, shape: s, hat: 'none' }, 38) }} />)}</div></div>
    <div class="row top"><Colors value={o.look.color} onPick={(v) => pick('color', v)} /><Select coll={coll} o={o} k="look.hat" label="Na głowie" options={HATS} /></div><ImageField coll={coll} o={o} label="Własny portret zamiast rysunku" /></div></div>;
}
export function CharEditor({ o }) {
  const t = { coll: 'chars', o };
  return <><LookEditor coll="chars" o={o} />
    <div class="grid2"><Select {...t} k="role" label="Rola" options={CHAR_ROLES} /><Where o={o} /><Text {...t} k="want" label="Czego chce" /><Text {...t} k="secret" label="Co ukrywa" /></div>
    <h3>Co mówi</h3><div class="grid2"><Text {...t} k="greeting" label="Powitanie" area /><Text {...t} k="hint" label="Podpowiedź, gdy utkną" area /><Text {...t} k="farewell" label="Pożegnanie" area /><Text {...t} k="rumor" label="Plotka o drużynie" hint="Powtarza ją przy następnym spotkaniu, trochę przekręconą." area /></div>
    <Section title="Rozmowa z wyborami" open={o.talk.length > 0} count={o.talk.length}><TalkEditor o={o} /></Section>
    <Lines coll="chars" o={o} k="jokes" label="Żarty na zapas" add="Dodaj żart" />
    <h3>Jak ją zagrać</h3><div class="grid2"><Text {...t} k="acting" label="Głos i gesty" area /><Text {...t} k="costume" label="Rekwizyt lub przebranie" area /></div><Actions coll="chars" o={o} library /></>;
}
function Lines({ coll, o, k, label: name, add }) {
  return <div class="field"><span class="lab">{name}</span>{o[k].map((v, i) => <div class="row nowrap" key={i}><input type="text" name={`${k}${i}`} aria-label={`${name} ${i + 1}`} value={v} onInput={(e) => set(coll, o.id, `${k}.${i}`, e.target.value)} /><button type="button" aria-label="Usuń" onClick={() => set(coll, o.id, k, o[k].filter((_, j) => j !== i), false)}><Icon k="x" /></button></div>)}<div><button type="button" onClick={() => set(coll, o.id, k, [...o[k], ''], false)}><Icon k="plus" />{add}</button></div></div>;
}
export function EnemyEditor({ o }) {
  const c = 'enemies', t = { coll: c, o }, p = project.value;
  const intents = (v) => set(c, o.id, 'intents', v, false);
  return <><LookEditor coll={c} o={o} />
    <div class="grid2"><Where o={o} /><Stepper {...t} k="mood" label="Złość na start" min={1} max={12} hint="Mniej to krótsze spotkanie. 5 wystarcza na około 10 minut." /><Text {...t} k="want" label="Dlaczego przeszkadza" /><Text {...t} k="secret" label="Co ukrywa" /><Text {...t} k="greeting" label="Wejście" area /><Text {...t} k="repeatLine" label="Gdy powtarzacie ten sam pomysł" area /></div>
    <h3>Trzy drogi do zwycięstwa</h3><p class="hint">Nikt nie ginie. Gdy złość spadnie do zera, zakończenie zależy od drogi, której drużyna użyła najczęściej.</p>
    <div class="paths">{Object.entries(PATHS).map(([k, d]) => <fieldset key={k} class={`path ${k}`}><legend><Icon k={d.icon} />{d.name}</legend><span class="hint">{d.hint}</span><Text {...t} k={`paths.${k}.idea`} label="Pomysł dla dzieci" area /><Text {...t} k={`paths.${k}.reaction`} label="Jak reaguje" area rows={2} /><Text {...t} k={`paths.${k}.ending`} label="Zakończenie" area /></fieldset>)}</div>
    <h3>Co zapowiada w swojej turze</h3><div class="stack">{o.intents.map((i, n) => <div class="intent" key={i.id}><b>{n + 1}</b><Text {...t} k={`intents.${n}.says`} label="Mówi" /><Text {...t} k={`intents.${n}.does`} label="Skutek, jeśli nikt go nie powstrzyma" /><Select {...t} k={`intents.${n}.effect`} label="W grze" options={FOE_EFFECTS} /><button type="button" aria-label="Usuń zapowiedź" onClick={() => intents(o.intents.filter((x) => x !== i))}><Icon k="x" /></button></div>)}<div><button type="button" onClick={() => intents([...o.intents, intent()])}><Icon k="plus" />Dodaj zapowiedź</button></div></div>
    <div class="grid2"><Pick label="Ma słabość do" ids={o.weakTo} all={p.items} empty="Nie ma jeszcze przedmiotów." onChange={(v) => set(c, o.id, 'weakTo', v, false)} hint="Te przedmioty działają na niego podwójnie." /><Text {...t} k="happyEnd" label="Kończymy po dobremu" area hint="Miłe zakończenie na każdą chwilę, gdy trzeba przerwać." /><Text {...t} k="acting" label="Jak go zagrać" area /><Text {...t} k="costume" label="Przebranie" area /></div><Actions coll={c} o={o} library /></>;
}
export function ItemEditor({ o }) {
  const t = { coll: 'items', o }, used = usedIn(project.value, o.id);
  return <><div class="look"><div class="portrait item"><Avatar o={o} size={150} /></div><div class="stack"><Text {...t} k="name" label="Nazwa" />
    <div class="field"><span class="lab">Ikona</span><div class="faces">{ITEM_ICONS.map((i) => <button key={i} type="button" aria-label={`Ikona ${i}`} aria-pressed={o.icon === i} onClick={() => set('items', o.id, 'icon', i, false)}><Icon k={i} size={26} /></button>)}</div></div><ImageField {...t} /></div></div>
    <div class="grid2"><Select {...t} k="kind" label="Rodzaj" options={ITEM_KINDS} /><Select {...t} k="effect" label="Co robi" options={ITEM_EFFECTS} />{o.effect !== 'none' && <><Stepper {...t} k="power" label="Moc" min={1} max={3} /><Stepper {...t} k="uses" label="Ile razy" min={0} max={9} format={(v) => (v ? String(v) : 'Bez limitu')} /></>}<Text {...t} k="desc" label="Opis do przeczytania" area /><Text {...t} k="prop" label="Prawdziwy rekwizyt" area /></div>
    <div class="field"><span class="lab">Gdzie występuje</span>{used.length ? <div class="chips">{used.map((u) => <button key={u.obj.id} type="button" class="chip" onClick={() => show(u.coll, u.obj.id)}>{label(u.obj)}</button>)}</div> : <span class="hint">Jeszcze nigdzie. Schowaj go w jakimś miejscu na mapie.</span>}</div><Actions coll="items" o={o} library /></>;
}
export const EDITORS = { places: PlaceEditor, areas: AreaEditor, routes: RouteEditor, chars: CharEditor, enemies: EnemyEditor, items: ItemEditor,
  recipes: (x) => <><RecipeEditor {...x} /><Actions coll="recipes" o={x.o} /></>,
  quests: (x) => <><QuestEditor {...x} /><Actions coll="quests" o={x.o} /></>, boards: (x) => <><BoardEditor {...x} /><Actions coll="boards" o={x.o} /></> };
