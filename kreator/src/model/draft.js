// Układa szkic misji z tego, co już jest na mapie. Dorosły poprawia, zamiast zaczynać od pustej strony.
import { make, step, option, label } from './schema.js';
import { find } from './edit.js';

const TASKS = [
  ['Przejście jak we śnie', 'Dalej można iść tylko w zwolnionym tempie. Kto przyspieszy, ten wraca jako żółw.', 'Wystarczy poruszać w zwolnionym tempie rękami.'],
  ['Strażnik śmiechu', 'Zróbcie razem najdziwniejszą rzeźbę świata i nie roześmiejcie się przez pięć sekund.', 'Rzeźbę można zrobić samymi dłońmi.'],
  ['Hasło dnia', 'Wymyślcie hasło, którego nie używał jeszcze nikt na świecie, i powiedzcie je na trzy.', 'Hasło może być szeptem.'],
  ['Most z niczego', 'Ułóżcie drogę z trzech rzeczy, które znajdziecie obok, i przejdźcie po niej gęsiego.', 'Po drodze mogą przejść palce.'],
];
const RIDDLES = [
  ['Im więcej ze mnie zabierasz, tym jestem większa. Co to?', 'Dziura', 'Zupa', 'Zupa się obraża i trzeba ją przeprosić, siorbiąc.', 'Można do mnie wpaść.'],
  ['Idzie za tobą cały dzień, a w nocy znika. Kto to?', 'Cień', 'Młodszy brat', 'Wszyscy oglądają się za siebie i wołają: „Mamy cię!”.', 'Najlepiej widać go w słońcu.'],
  ['Ma szyję, ale nie ma głowy. Co to?', 'Butelka', 'Zmarznięta żyrafa', 'Trzeba przejść kawałek jak żyrafa w golfie.', 'Można z niej pić.'],
];
const take = (list, rnd) => list.splice(Math.floor(rnd() * list.length), 1)[0];

/** Dodaje misję i zwraca jej identyfikator albo null, gdy na mapie jest za mało miejsc. */
export function draftQuest(p, rnd = Math.random) {
  const foeAt = (o) => o.who.map((id) => find(p, 'enemies', id)).find(Boolean);
  const pool = p.places.filter((o) => o.map === p.mainMap && !o.hidden);
  if (pool.length < 2) return null;
  const last = pool.filter(foeAt), final = last.length ? last[Math.floor(rnd() * last.length)] : null;
  const rest = pool.filter((o) => !foeAt(o)), route = [];
  while (rest.length && route.length < 4) route.push(take(rest, rnd));
  if (final) route.push(final);
  const tasks = [...TASKS], riddles = [...RIDDLES], steps = [], giver = route.flatMap((o) => o.who).map((id) => find(p, 'chars', id)).find(Boolean);
  const foe = final && foeAt(final);
  steps.push(step({ kind: 'story', name: 'Początek', read: p.summary || (foe ? `W krainie dzieje się coś dziwnego. Wszystkie ślady prowadzą do miejsca „${label(final)}”.` : 'Ktoś zostawił dla was wiadomość: „Przyjdźcie szybko. I weźcie dobry humor”.') }));
  for (const o of route) {
    steps.push(step({ kind: 'go', place: o.id }));
    for (const id of o.who) if (find(p, 'chars', id)) steps.push(step({ kind: 'talk', place: o.id, ref: id }));
    if (o === final) {
      let b = p.boards.find((x) => x.enemy === foe.id);
      if (!b) { b = make.boards({ name: `Spotkanie: ${label(foe)}`, enemy: foe.id, place: o.id }); p.boards.push(b); }
      steps.push(step({ kind: 'meet', place: o.id, ref: b.id }));
    } else if (riddles.length && (rnd() < 0.5 || !tasks.length)) {
      const [read, good, bad, scene, hint] = take(riddles, rnd);
      steps.push(step({ kind: 'riddle', name: 'Zagadka', place: o.id, read, secret: `${good}.`, hints: [hint], options: [option({ text: good, good: true }), option({ text: bad, scene })] }));
    } else { const [name, read, calm] = take(tasks, rnd); steps.push(step({ kind: 'task', name, place: o.id, read, calm })); }
    for (const id of o.items) steps.push(step({ kind: 'find', place: o.id, ref: id }));
  }
  steps.push(step({ kind: 'end', name: 'Wielki finał', read: foe ? `${label(foe)} już się nie złości. Kraina robi wam miejsce na mapie i wpisuje wasze imiona największymi literami.` : 'Kraina znów jest cała, a na mapie pojawia się nowa nazwa. Wymyślcie ją razem.' }));
  const q = make.quests({ name: foe ? `Tajemnica: ${label(foe)}` : 'Nieznany szlak', giver: giver?.id || '', main: !p.quests.some((x) => x.main), steps });
  p.quests.push(q);
  return q.id;
}
