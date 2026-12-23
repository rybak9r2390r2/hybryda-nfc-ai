import { newProject, make, step, option, node, reply, cond, effect, variable, prop, phase } from '../model/schema.js';
import { CHARS, ENEMIES, ITEMS } from './library.js';
import { PLAN_SVG, PLAN_W, PLAN_H } from './sampleMap.js';

const pick = (list, name) => structuredClone(list.find((o) => o.name === name));

/** Przykładowa przygoda na narysowanym ogrodzie. Działa bez internetu. */
export function sampleProject() {
  const garden = make.maps({ name: 'Ogród', kind: 'plan', width: PLAN_W, height: PLAN_H, note: 'Przykładowy ogród. Podmień na swój.' });
  const p = newProject({ name: 'Goblin od skarpetek', summary: 'Ktoś ukradł wszystkie lewe skarpetki w Mieście Iskierki. Nela chodzi w dwóch prawych i ciągle skręca w prawo.', maps: [garden], mainMap: garden.id });
  p.assets.garden = { name: 'Ogród.svg', data: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PLAN_SVG)}` };
  garden.image = 'garden';
  const [nela, owl, stone] = ['Nela', 'Profesor Mądruś', 'Kamyk'].map((n) => make.chars(pick(CHARS, n)));
  const [berry, key, sock] = ['Ciepła Jagoda', 'Mosiężny klucz', 'Lewa skarpetka'].map((n) => make.items(pick(ITEMS, n)));
  const goblin = make.enemies({ ...pick(ENEMIES, 'Skarpetnik'), weakTo: [berry.id] });
  p.chars.push(nela, owl, stone); p.items.push(berry, key, sock); p.enemies.push(goblin);
  const at = (x, y) => [PLAN_H - y, x];
  const place = (o) => p.places.push(make.places({ map: garden.id, trigger: 'manual', ...o }));
  place({ name: 'Poczta Neli', real: 'Ławka przy tarasie', pos: at(215, 500), who: [nela.id], read: 'Na ławce siedzi kotka w za dużym berecie. Obok piętrzą się pudełka, a z każdego wystaje prawa skarpetka.', secret: 'Nela siedzi na pierwszym tropie. Zejdzie, gdy dzieci zawołają „Kontrola kartonu!”.', prep: 'Karton na ławce, pod nim kartka z odciskiem goblińskiej stopy.', rainPlan: 'Karton stoi w przedpokoju.' });
  place({ name: 'Most Mgieł', real: 'Mostek nad strumykiem', pos: at(455, 400), who: [stone.id], read: 'Mgła jest tak gęsta, że słychać w niej kroki. Własne.', secret: 'Kamyk przepuści każdego, kto zapyta go wprost, czy można przejść.', prep: 'Rozłóż trzy kartki jako kamienie.', rainPlan: 'Dywan w korytarzu.' });
  place({ name: 'Dziupla Mądrusia', real: 'Stary dąb', pos: at(690, 235), trigger: 'qr', who: [owl.id], items: [berry.id], read: 'Z dziupli wystaje luneta. Patrzy prosto na was.', secret: 'Odpowiedź na zagadkę: grzebień.', prep: 'Jagoda leży między korzeniami od strony płotu.', rainPlan: 'Regał z książkami.' });
  place({ name: 'Jaskinia Skarpetnika', real: 'Altana', pos: at(800, 500), trigger: 'qr', who: [goblin.id], items: [key.id], read: 'W środku jest ciepło i pachnie praniem. Ktoś pociąga nosem.', secret: 'Goblin sam poprosi o szalik, jeśli dzieci zapytają o nos.', prep: 'Skarpetki rozłożone na sznurku. Klucz w lewej skarpetce.', rainPlan: 'Pod stołem w kuchni.' });
  place({ name: 'Schowek pod Prawym Butem', real: 'Skrzynia przy placu zabaw', pos: at(330, 215), hidden: true, items: [sock.id], read: 'Skrzynia, której wczoraj tu nie było.', prep: 'W skrzyni mały drobiazg dla każdego dziecka.', rainPlan: 'Szafka na buty.' });
  const area = (o) => p.areas.push(make.areas({ map: garden.id, ...o }));
  area({ name: 'Miasto Iskierki', real: 'Trawnik', color: '#ffc93c', points: [at(90, 420), at(320, 400), at(350, 580), at(130, 610)] });
  area({ name: 'Szeptany Gaj', real: 'Zagajnik', color: '#8f7bea', points: [at(560, 90), at(840, 75), at(885, 320), at(600, 345)] });
  area({ name: 'Rzeka Bez Dna', real: 'Strumyk', nogo: true, color: '#e4572e', points: [at(425, 430), at(500, 430), at(540, 660), at(470, 665)] });
  p.routes.push(make.routes({ map: garden.id, name: 'Droga listonoszki', points: [at(215, 500), at(330, 440), at(455, 400), at(640, 380), at(690, 235)] }), make.routes({ map: garden.id, name: 'Ślady goblina', color: '#e4572e', points: [at(690, 235), at(660, 385), at(800, 500)] }));
  quests(p, { nela, owl, stone, berry, key, sock, goblin });
  const real = make.maps({ name: 'Okolica', note: 'Prawdziwa mapa. Wyszukaj swój park i zaznacz miejsca.' });
  p.maps.push(real);
  return p;
}

function quests(p, { nela, owl, stone, berry, key, sock, goblin }) {
  const place = (n) => p.places.find((o) => o.name === n).id;
  const [post, bridge, hollow, cave, stash] = ['Poczta Neli', 'Most Mgieł', 'Dziupla Mądrusia', 'Jaskinia Skarpetnika', 'Schowek pod Prawym Butem'].map(place);
  const nose = variable({ name: 'Wiedzą, że goblinowi marznie nos' }), polite = variable({ name: 'Zapytali Kamyka wprost' }), met = variable({ name: 'Poznali Mądrusia' });
  p.vars.push(nose, polite, met);
  const flag = (v) => effect({ kind: 'flag', ref: v.id });

  const n2 = node({ says: 'Lewe skarpetki! Wszystkie! Od rana chodzę w dwóch prawych i cały czas skręcam w prawo. Trzy razy minęłam własną pocztę.' });
  const n3 = node({ says: 'Zostawił odcisk stopy. Mały, zielony i… pociągał nosem. Ślady nosem też umiem czytać.' });
  n2.options.push(reply({ text: 'Widziałaś, kto to zrobił?', next: n3.id }), reply({ text: 'To skręcaj trzy razy w prawo, wyjdzie w lewo!', effects: [effect({ kind: 'trust', ref: nela.id, value: 1 })], next: n3.id }));
  n3.options.push(reply({ text: 'Pociągał nosem? Może mu zimno?', effects: [flag(nose)] }), reply({ text: 'Idziemy po śladach!' }));
  nela.talk.push(node({ entry: true, says: 'Dzień dobry. Czy to wy zamawialiście kota? Bo ja zamawiałam pudełko.', options: [reply({ text: 'Co się stało ze skarpetkami?', next: n2.id }), reply({ text: 'Miau.', effects: [effect({ kind: 'trust', ref: nela.id, value: 1 })], next: n2.id })] }), n2, n3);
  const s2 = node({ says: '… … Można. Nikt. Nigdy. Nie zapytał.' });
  stone.talk.push(node({ entry: true, says: '… … Stać. Tu. Most.', options: [reply({ text: 'Czy możemy przejść?', next: s2.id, effects: [flag(polite), effect({ kind: 'trust', ref: stone.id, value: 1 })] }), reply({ text: 'Z drogi, kamieniu!', next: '' })] }), s2);
  owl.talk.push(node({ entry: true, needs: [cond({ kind: 'flag', ref: nose.id })], says: 'Marznie mu nos? Fascynujące! W takim razie Ciepła Jagoda rozwiąże sprawę szybciej niż pościg.', options: [reply({ text: 'Gdzie ją znajdziemy?', next: '' })] }), node({ entry: true, says: 'Hu, hu. Gdzie są moje okulary? Nie, nie na nosie. Tam sprawdziłem.' }));

  goblin.intents[0].effect = 'trick'; goblin.intents[1].effect = 'mood'; goblin.intents[2].effect = 'spark';
  const line = prop({ name: 'Sznur z praniem', icon: 'fan', pos: [3, 1], path: 'trick', idea: 'Wskakujecie między skarpetki i udajecie pranie.', reaction: 'O nie. Ta skarpetka na mnie patrzy!' });
  const stove = prop({ name: 'Ciepły piecyk', icon: 'lamp', pos: [4, 3], path: 'heart', power: 2, idea: 'Przysuwacie piecyk do goblina.', reaction: 'Mmm. Mój nos… czuję swój nos!' });
  const board = make.boards({ name: 'Jaskinia pełna skarpetek', enemy: goblin.id, place: cave, cells: { '2,0': 'wall', '2,3': 'wall', '2,4': 'wall', '4,0': 'bush', '1,2': 'mist' }, props: [line, stove], phases: [phase({ at: 2, says: 'Dobrze, dobrze… Tylko powiedzcie, czy macie coś ciepłego?', likes: 'heart' })], read: 'Między sznurami prania siedzi ktoś mały i zielony. Na nosie ma skarpetkę.', setup: 'Rozwieście skarpetki na sznurku. Poduszka to piecyk. Dzieci stają na kartkach zamiast na polach.' });
  p.boards.push(board);

  const o = (text, more = {}) => option({ text, ...more });
  const comb = step({ kind: 'riddle', name: 'Zagadka z dziupli', place: hollow, read: 'Mam zęby, ale nie gryzę. Codziennie rano spaceruję po głowie. Kim jestem?', secret: 'Grzebień.', hints: ['Leży w łazience.', 'Pokaż ruch czesania.'], effects: [flag(met)], options: [o('Grzebień', { good: true, scene: 'Profesor klaszcze skrzydłami. „Hu! Dokładnie to miałem pod piórem!”' }), o('Rekin', { scene: 'Z dziupli wynurza się płetwa. To tylko ogon Profesora, ale wszyscy muszą przez chwilę pływać po trawie.' }), o('Babcia', { scene: '„Moja babcia bardzo gryzła” – mówi sowa. „Zwłaszcza pierniki”.' })] });
  const bridgeTalk = step({ kind: 'talk', place: bridge, ref: stone.id, secret: 'Przepuści, gdy ktoś zapyta wprost. Jeśli nie zapytają, stoi i liczy chmury.', hints: ['Kamyk wszystko rozumie dosłownie.'], rumor: 'Słyszałem, że zapytali kamień o drogę. I że kamień odpowiedział!', next: comb.id });
  const tiptoe = step({ kind: 'task', name: 'Cichy łuk przez trawę', read: 'Idziemy naokoło. Trawa podsłuchuje, więc trzeba iść tak, żeby nie zaszeleścić.', calm: 'Wystarczy przejść kawałek najwolniejszym krokiem świata.', secret: 'Jeśli ktoś się zaśmieje, trawa też się śmieje. Nic złego się nie dzieje.', rumor: 'Podobno przeszli tak cicho, że trawa zapomniała, że rośnie.' });
  const fork = step({ kind: 'choice', name: 'Którędy do Profesora?', read: 'Ślady się rozdzielają. Jedne biegną przez Most Mgieł, drugie naokoło, przez szepczącą trawę.', options: [o('Przez Most Mgieł', { next: bridgeTalk.id }), o('Naokoło, po cichu', { next: tiptoe.id })] });
  p.quests.push(make.quests({ name: 'Kto zabrał lewe skarpetki?', giver: nela.id, main: true, steps: [
    step({ kind: 'story', name: 'Alarm na poczcie', read: 'W Mieście Iskierki zniknęły wszystkie lewe skarpetki. Mieszkańcy chodzą w dwóch prawych i ciągle skręcają w prawo. Listonoszka Nela prosi was o pomoc.' }),
    step({ kind: 'go', place: post }),
    step({ kind: 'talk', place: post, ref: nela.id }),
    step({ kind: 'task', name: 'Kontrola kartonu!', place: post, read: 'Nela siedzi na pierwszym tropie i nie chce zejść. Koty słuchają tylko oficjalnych kontroli. Zawołajcie razem: „Kontrola kartonu!”.', calm: 'Można powiedzieć to szeptem, bardzo urzędowym tonem.', secret: 'Pod kartonem leży odcisk stopy.', effects: [effect({ kind: 'trust', ref: nela.id, value: 1 })], rumor: 'Mówią, że skontrolowali karton tak głośno, aż sam się przyznał.' }),
    fork, bridgeTalk, tiptoe, comb,
    step({ kind: 'talk', place: hollow, ref: owl.id }),
    step({ kind: 'find', place: hollow, ref: berry.id, read: 'Gdzieś między korzeniami świeci coś ciepłego.', secret: 'Od strony płotu.', hints: ['Ciepło, cieplej… bliżej płotu.'] }),
    step({ kind: 'meet', place: cave, ref: board.id }),
    step({ kind: 'find', place: stash, ref: sock.id, name: 'Skrzynia, której wczoraj nie było', read: 'Na mapie pojawiła się skrzynia. W środku leżą wszystkie lewe skarpetki.' }),
    step({ kind: 'end', name: 'Szalik dla goblina', needs: [cond({ kind: 'path', ref: goblin.id, value: 'heart' })], read: 'Skarpetnik dostaje jedną skarpetkę na nos, na stałe i zupełnie legalnie. Od dziś pilnuje prania całego miasta. Nela wreszcie skręca w lewo i od razu wpada na pudełko.' }),
    step({ kind: 'end', name: 'Umowa skarpetkowa', needs: [cond({ kind: 'path', ref: goblin.id, value: 'trick' })], read: 'Skarpetnik podpisuje umowę: jest teraz Głównym Kontrolerem Skarpetek. Kontroluje je codziennie. Nosem.' }),
    step({ kind: 'end', name: 'Najgroźniejsza mina świata', needs: [cond({ kind: 'path', ref: goblin.id, value: 'brave' })], read: 'Skarpetnik opowiada wszystkim o najgroźniejszej minie świata. Nikt mu nie wierzy, więc prosi, żebyście pokazali ją jeszcze raz.' }),
    step({ kind: 'end', name: 'Goblin idzie z wami', read: 'Skarpetnik pyta, czy może przejść z wami kawałek. Kawałek kończy się dopiero przy kolacji.' }),
  ] }));
  p.quests.push(make.quests({ name: 'Okulary Profesora', giver: owl.id, needs: [cond({ kind: 'flag', ref: met.id })], steps: [
    step({ kind: 'story', name: 'Zguba naukowa', read: 'Profesor Mądruś zgubił okulary. Prosi o najdokładniejsze śledztwo w historii dziupli.', secret: 'Ma je na nosie. Udawaj, że niczego nie widzisz.' }),
    step({ kind: 'task', name: 'Śledztwo', read: 'Obejrzyjcie Profesora z każdej strony i ułóżcie raport. Każdy mówi jedno zdanie.', calm: 'Raport może być narysowany.', effects: [effect({ kind: 'spark', value: 1 })] }),
    step({ kind: 'end', name: 'Odkrycie roku', read: '„Na nosie! Genialne!” Profesor zapisuje was w przypisach swojej najgrubszej książki.' }),
  ] }));
}
