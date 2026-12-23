// Przykładowa przygoda: śledztwo dla dzieci w wieku 6-7 lat, do zagrania w domu albo w ogrodzie. Działa bez internetu.
import { newProject, make, stop, step, option, node, reply, cond, effect, variable, prop, phase, path, intent } from '../model/schema.js';
import { CHARS, ENEMIES } from './library.js';
import { PLAN_IMAGE, PLAN_W, PLAN_H } from './sampleMap.js';
import { finale } from './sampleFinale.js';

const pick = (list, name) => structuredClone(list.find((o) => o.name === name));
const flag = (v) => effect({ kind: 'flag', ref: v.id }), give = (i) => effect({ kind: 'give', ref: i.id }), begin = (q) => effect({ kind: 'quest', ref: q.id }), trust = (c) => effect({ kind: 'trust', ref: c.id, value: 1 });
const when = (v) => cond({ kind: 'flag', ref: v.id }), owns = (i) => cond({ kind: 'item', ref: i.id });

export function sampleProject() {
  const garden = make.maps({ name: 'Miasto Iskierki', kind: 'plan', width: PLAN_W, height: PLAN_H, note: 'Przykładowa mapa. Podmień na swoją.' });
  const p = newProject({ name: 'Kto zabrał lewe skarpetki?', summary: 'W nocy ze wszystkich sznurków w Mieście Iskierki zniknęły lewe skarpetki. Potrzebni są najlepsi detektywi na świecie. Czyli Wy!', maps: [garden], mainMap: garden.id });
  p.assets.garden = { name: 'Miasto Iskierki.webp', data: PLAN_IMAGE };
  garden.image = 'garden';
  const it = items(p), who = cast(p, it), at = places(p, it, who);
  const line = (...list) => list.map(([x, y]) => [PLAN_H - y, x]);
  p.areas.push(make.areas({ map: garden.id, name: 'Rzeka Bez Dna', real: 'Strumyk', nogo: true, color: '#e4572e', points: line([0, 440], [50, 440], [120, 560], [190, 620], [165, 690], [105, 790], [40, 800], [95, 700], [92, 620], [0, 510]) }));
  const visit = (o, says) => stop({ place: o.id, says });
  p.routes.push(make.routes({ map: garden.id, name: 'Obchód listonoszki', color: '#e4572e', who: who.nela.id, note: 'Nela roznosi pocztę od domu do domu. Dzieci muszą ją dogonić, żeby pogadać.',
    points: line([497, 390], [495, 440], [462, 520], [458, 640], [462, 780], [450, 850], [375, 895], [320, 912], [255, 872], [170, 850], [255, 880], [325, 925], [385, 905], [470, 860], [590, 855], [690, 850], [725, 905], [800, 945], [735, 895], [705, 830], [748, 680], [800, 615], [775, 560], [790, 510], [700, 482], [600, 470], [530, 430], [497, 390]),
    stops: [
      visit(at.post, 'Nela wraca na pocztę po nowe listy. Przy okazji kręci się trzy razy w prawo.'),
      visit(at.hollow, 'Nela przynosi Profesorowi pocztówkę. Profesor czyta ją do góry nogami i bardzo chwali.'),
      visit(at.den, 'Nela kładzie list pod samym noskiem Liska. Lisek chrapie trochę za głośno.'),
      visit(at.cave, 'Nela zostawia list przed okrągłymi drzwiami i ucieka na palcach. Ze środka słychać: „Apsik! Dziękuję!”.'),
      visit(at.bridge, 'Nela czyta Kamykowi list na głos. Kamyk słucha. Bardzo. Powoli.'),
      visit(at.cabin, 'Nela wsuwa list pod drzwi domku z uszami. Potem nadstawia ucha. „Lunek tak lubi listy! Ciekawe, gdzie dziś biega?”'),
    ] }));
  story(p, it, who, at);
  p.maps.push(make.maps({ name: 'Okolica', note: 'Prawdziwa mapa. Wyszukaj swój park i zaznacz miejsca.' }));
  return p;
}

function items(p) {
  const it = {}, add = (k, o) => { p.items.push(it[k] = make.items(o)); }, clue = (k, o) => add(k, { kind: 'clue', ...o });
  clue('steps', { name: 'Urwane ślady', icon: 'paw', desc: 'Idą, idą… i nagle się kończą. Jak to możliwe?', prop: 'Pięć papierowych śladów stóp' });
  clue('bridge', { name: 'Pusty most', icon: 'eye', desc: 'Kamyk mówi: „Nikt. Nie szedł. Mostem”.', prop: 'Karta tropu' });
  clue('hoot', { name: 'Nocne „hu, hu!”', icon: 'bell', desc: 'Skarpetnik słyszał to w nocy, tuż nad głową.', prop: 'Karta tropu' });
  clue('feather', { name: 'Skarpetka z piórkiem', icon: 'fan', desc: 'Mokra lewa skarpetka. Przykleiło się do niej piórko.', prop: 'Skarpetka z piórkiem i metalowym spinaczem w środku' });
  clue('yarn', { name: 'Kłębek wełny', icon: 'heart', desc: 'Wypadł z torby Neli. Bardzo szybko chciała go schować.', prop: 'Kłębek włóczki' });
  clue('glasses', { name: 'Okulary Profesora', icon: 'search', desc: 'Bez nich Profesor nie odróżnia Neli od drzewa.', prop: 'Okulary z drucika lub stare oprawki bez szkieł' });
  clue('stripes', { name: 'Latające paski', icon: 'star', desc: 'Lisek widział w nocy, jak po niebie leciały kolorowe paski.', prop: 'Karta tropu' });
  clue('nobody', { name: 'Most bez strażnika', icon: 'lock', desc: 'Lunek biegł w nocy przez most. Nikt nie zapytał go o hasło!', prop: 'Karta tropu' });
  add('tissue', { name: 'Chusteczka', icon: 'letter', kind: 'gift', effect: 'calm', desc: 'Dla każdego, kto ma katar.', prop: 'Paczka chusteczek' });
  add('stick', { name: 'Kijek', icon: 'wand', desc: 'Długi i prosty.', prop: 'Kijek o długości ręki dziecka, bez ostrych końców' });
  add('string', { name: 'Sznurek', icon: 'route', desc: 'Listonoszka wiąże nim paczki.', prop: 'Około metra sznurka' });
  add('magnet', { name: 'Magnes', icon: 'gem', desc: 'Lubi wszystko, co metalowe.', prop: 'Jeden duży magnes, większy niż dziecięca pięść. Małych nie używaj, bo można je połknąć.' });
  add('rod', { name: 'Wędka', icon: 'bow', effect: 'none', desc: 'Łowi wszystko, co wpadło do rzeki.', prop: '' });
  add('bell', { name: 'Dzwonek Neli', icon: 'bell', kind: 'gift', desc: 'Dzyń! Listonoszka idzie!', prop: 'Dzwonek albo pęk kluczy' });
  add('badge', { name: 'Order Lewej Skarpetki', icon: 'letter', kind: 'keepsake', desc: 'Honorowa Poczta Miasta Iskierki dziękuje!', prop: 'Order z wydruku, po jednej dla każdego dziecka' });
  p.recipes.push(it.recipe = make.recipes({ name: 'Wędka na skarpetki', trouble: 'W rzece pod mostem pływa coś miękkiego. Ręką nie sięgniecie. Z czego można zrobić wędkę?', parts: [it.stick.id, it.string.id, it.magnet.id], result: it.rod.id, success: 'To najlepsza wędka w Mieście Iskierki! Teraz trzeba tylko coś złowić.', miss: 'Wędka bez jednej części łowi tylko powietrze. Złapaliście bardzo dorodne powietrze!', real: 'Zwiąż to razem z dziećmi. Magnes przywiąż kilka razy i pociągnij mocno, zanim go oddasz.' }));
  return it;
}

function cast(p, it) {
  const char = (name, o) => { const c = make.chars({ ...pick(CHARS, name), ...o }); p.chars.push(c); return c; };
  const nela = char('Nela', { want: 'Chce odzyskać lewe skarpetki całego miasta.', secret: 'W torbie chowa kłębek wełny. Robi po kryjomu szalik na urodziny Kamyka.', greeting: 'Dzień dobry! Poczta otwarta, tylko listonoszka trochę krzywa.', hint: 'Pomyślmy jak detektywi. Kto umie zniknąć w połowie drogi?', farewell: 'Powodzenia, detektywi! Nyan!', rumor: 'Całe miasto mówi, że macie nosa do zagadek.' });
  const owl = char('Profesor Mądruś', { look: { ...pick(CHARS, 'Profesor Mądruś').look, hat: 'none' }, want: 'Chce ogrzać zmarznięte pisklęta.', secret: 'To on ma skarpetki, ale o tym nie wie. Zgubił okulary i wziął je za pisklęta.', greeting: 'Hu, hu! Kto tam? Drzewo? Listonosz? Szafa?', hint: 'Nauka mówi: pokażcie trop i słuchajcie, co kto powie.', farewell: 'Ciii… Idźcie na palcach. Ktoś tu śpi.', rumor: 'Hu! Podobno drzewa w tym mieście chodzą i zadają pytania.', acting: 'Mów powoli i mądrze. Mruż oczy i zwracaj się do lampy albo drzewa zamiast do dzieci.', costume: 'Szalik albo koc jako skrzydła. Bez okularów!' });
  const stone = char('Kamyk', { want: 'Chce, żeby wszyscy wierzyli, że jest dobrym strażnikiem.', secret: 'Nie stał na moście całą noc. Poszedł tańczyć i wstydzi się przyznać. Dziś ma urodziny.', greeting: '… … Dzień. Dobry.', hint: 'Myślcie. Powoli. Ja. Myślę. Od wtorku.', farewell: 'Będę. Tu. Stał.' });
  const fox = char('Lisek Drzemek', { hint: 'Chrrr… Kto nie śpi w nocy, ten dużo widzi… chrrr.', secret: 'Nigdy nie śpi. Udaje, bo przy śpiących wszyscy mówią sekrety. W nocy otworzył jedno oko i widział lecące skarpetki.' });
  const wolf = char('Lunek', { want: 'Chce przestać się bać własnego echa.', secret: 'W nocy odpowiedział na „hu, hu” swoim „auuu”, przestraszył się echa i uciekł z domu.', greeting: 'Cii… Kto tam? To Wy, czy moje echo?', hint: 'Cii… Popatrzcie, kto w nocy powinien stać, a nie stał.', farewell: 'Auu! Przepraszam, to z radości.' });
  const P = (idea, reaction, ending) => path({ idea, reaction, ending });
  const goblin = make.enemies({ ...pick(ENEMIES, 'Skarpetnik'), mood: 3, weakTo: [it.tissue.id], want: 'Wszyscy krzyczą, że to on zabrał skarpetki. A to nieprawda!', secret: 'Skarpetka na nosie spadła mu w nocy prosto z nieba. Grzeje, bo on ma katar.', greeting: 'To nie ja! Apsik! Ta skarpetka sama spadła z nieba!',
    acting: 'Skrzekliwy głos i wielki katar. Jest bardziej obrażony niż groźny.', repeatLine: 'To już słyszałem! Apsik!', happyEnd: 'Skarpetnik wyciera nos. „Dobrze, powiem. W nocy ktoś nade mną robił: hu, hu!”',
    intents: [intent({ says: 'Zaraz… zaraz… APSIK!', does: 'Wszyscy robią trzy skoki do tyłu.', effect: 'none' }), intent({ says: 'Nie słucham! La, la, la!', does: 'Zatyka uszy. Następny pomysł trzeba pokazać bez słów.', effect: 'none' }), intent({ says: 'Obrażam się na zawsze! Na pięć minut!', does: 'Odwraca się plecami.', effect: 'mood' })],
    paths: {
      heart: P('Powiedzcie, że mu wierzycie, albo pomóżcie na katar.', 'Naprawdę mi wierzycie? Nikt mi nigdy nie wierzy!', 'Skarpetnik ociera łzę. „W nocy słyszałem nad głową: hu, hu! I wtedy spadła mi na nos skarpetka”.'),
      trick: P('Zróbcie z nim zabawę w detektywa. Niech pokaże, jak to było.', 'O! Ja też chcę być detektywem!', 'Skarpetnik pokazuje całą noc jak w teatrze. Leży, śpi, a nad nim coś woła: „Hu, hu!”. I bach! Skarpetka na nosie!'),
      brave: P('Wyzwijcie go na najśmieszniejszą minę.', 'Ha, ha! Apsik! Nie mogę się złościć, kiedy tak robicie!', 'Skarpetnik śmieje się tak, że spada mu skarpetka. „Dobra, powiem! W nocy ktoś nade mną wołał: hu, hu!”'),
    } });
  p.enemies.push(goblin);
  return { nela, owl, stone, goblin, fox, wolf };
}

function places(p, it, { nela, owl, stone, goblin, fox, wolf }) {
  const add = (x, y, o) => { const q = make.places({ map: p.mainMap, trigger: 'manual', pos: [PLAN_H - y, x], ...o }); p.places.push(q); return q; };
  return {
    post: add(497, 385, { name: 'Poczta Neli', who: [nela.id], items: [it.string.id], read: 'Duży dom ma na dachu kocie uszy. Przed drzwiami kotka w berecie układa paczki i kręci się w kółko, zawsze w prawo.', secret: 'Kłębek wełny trzymaj w torbie Neli. Gdy Nela rusza w drogę, torba idzie z nią.', real: 'Taras przed domem', rainPlan: 'Przedpokój', prep: 'Karton, a pod nim pierwszy papierowy ślad. Następne ślady idą po trawie i nagle się urywają. Obok sznurek, a za krzakiem okulary.', homePrep: 'Karton, a pod nim pierwszy papierowy ślad. Następne ślady idą korytarzem i nagle się urywają. Obok sznurek, a za butami okulary.' }),
    bridge: add(152, 852, { name: 'Most Mgieł', who: [stone.id], items: [it.stick.id], read: 'Na środku mostu stoi kamień. Kamień patrzy.', real: 'Mostek nad strumykiem', rainPlan: 'Dywan w korytarzu', prep: 'Rozłóż niebieski koc jako rzekę, z dala od prawdziwej wody. Schowaj pod nim skarpetkę z piórkiem i metalowym spinaczem. Obok połóż kijek.', homePrep: 'Niebieski koc to rzeka. Schowaj pod nim skarpetkę z piórkiem i metalowym spinaczem. Obok połóż kijek.' }),
    cave: add(815, 938, { name: 'Jaskinia Skarpetnika', trigger: 'qr', who: [goblin.id], items: [it.magnet.id], read: 'Z ciemnej jaskini słychać: „Apsik!”.', real: 'Altana', rainPlan: 'Pod stołem w kuchni', prep: 'Koc przewieszony przez ławkę. Duży magnes na widoku.', homePrep: 'Koc przewieszony przez stół. Duży magnes na widoku.' }),
    hollow: add(272, 560, { name: 'Dziupla Mądrusia', trigger: 'qr', who: [owl.id], read: 'Na drzewie stoi domek, a obok niego sowa. Kłania się gałęzi.', secret: 'Tu śpią wszystkie skarpetki. Przykryj je kocem i nie pozwól jeszcze zajrzeć: „Ciii, śpią!”.', real: 'Stary dąb', rainPlan: 'Fotel z kocem', prep: 'Kosz pełen lewych skarpetek, przykryty kocem.', homePrep: 'Kosz pełen lewych skarpetek, przykryty kocem.' }),
    den: add(800, 612, { name: 'Lisia Nora', who: [fox.id], read: 'W norce leży rudy kłębek i chrapie. Jedno ucho pilnie słucha.', real: 'Krzak przy szopie', rainPlan: 'Kanapa z kocem', prep: 'Rudy pluszak albo karta Liska pod kocykiem.', homePrep: 'Rudy pluszak albo karta Liska pod kocykiem.' }),
    cabin: add(402, 672, { name: 'Domek Lunka', read: 'Mały drewniany domek ma wilcze uszy. Miska jest pełna, kość nietknięta, a w środku cisza.', real: 'Schodki za domem', rainPlan: 'Drzwi do łazienki', prep: 'Miska i kilka kopert pod drzwiami. Kłaczki szarej wełny prowadzą stąd do kryjówki.', homePrep: 'Miska i kilka kopert pod drzwiami. Kłaczki szarej wełny prowadzą stąd do kryjówki.' }),
    ferns: add(42, 655, { name: 'Paprociowa Kryjówka', hidden: true, who: [wolf.id], read: 'Paprocie się trzęsą. Wystaje z nich szary ogon.', secret: 'Lunek jest bardzo nieśmiały. Mów szeptem.', real: 'Krzaki po drugiej stronie ogrodu', rainPlan: 'Za zasłoną', prep: 'Szary pluszak albo karta Lunka. Niech wystaje tylko ogon lub ucho.', homePrep: 'Szary pluszak albo karta Lunka. Niech wystaje tylko ogon lub ucho.' }),
    ring: add(180, 262, { name: 'Polana Wielkiego Zebrania', hidden: true, read: 'Dookoła rosną ogromne grzyby, a między drzewami świecą lampki. To tutaj miasto zbiera się w najważniejszych sprawach.', real: 'Trawnik obok placu zabaw', rainPlan: 'Dywan w największym pokoju', prep: 'Zostaw wolne miejsce na krąg.', homePrep: 'Zostaw wolne miejsce na krąg.' }),
  };
}

function story(p, it, who, at) {
  const { nela, owl, stone, goblin, fox, wolf } = who;
  const v = Object.fromEntries(Object.entries({ agreed: 'Zgodzili się pomóc Neli', password: 'Znają kocie hasło', friend: 'Zaprzyjaźnili się z Kamykiem' }).map(([k, name]) => [k, variable({ name })]));
  p.vars.push(...Object.values(v));
  const quest = (o) => { const q = make.quests(o); p.quests.push(q); return q; };

  const start = quest({ name: 'List od Neli', giver: nela.id });
  const main = quest({ name: 'Kto zabrał lewe skarpetki?', giver: nela.id, main: true, auto: false });
  const bell = quest({ name: 'Zgubiony dzwonek', giver: nela.id, auto: false });
  const river = quest({ name: 'Coś pływa w rzece', giver: stone.id, auto: false });
  const lost = quest({ name: 'Zguba Profesora', giver: owl.id, auto: false });
  const sleepy = quest({ name: 'Rudy śpioch', giver: fox.id, auto: false });
  const home = quest({ name: 'Gdzie jest Lunek?', giver: nela.id, auto: false });
  talks(who, it, v, { main, bell, river, lost, sleepy, home });

  start.steps.push(
    step({ kind: 'story', name: 'Pilny list', read: 'Puk, puk! Przyszedł list. „Ratunku! Potrzebuję detektywów. Przyjdźcie szybko na pocztę. Nela”.', secret: 'Rozdaj odznaki detektywów i notesy z wydruków.' }),
    step({ kind: 'go', place: at.post.id, read: 'Detektywi chodzą po cichu. Najpierw na palcach, potem na czworakach, a na końcu jak koty.' }),
    step({ kind: 'talk', place: at.post.id, ref: nela.id, secret: 'Nela prosi o pomoc. Gdy dzieci powiedzą „Pomożemy!”, zacznie się główna misja.', effects: [flag(v.agreed), begin(main)] }),
  );

  const o = (text, more = {}) => option({ text, ...more });
  const board = make.boards({ name: 'Jaskinia pełna kichania', enemy: goblin.id, place: at.cave.id, cols: 5, rows: 4, team: [0, 2], foe: [4, 1], cells: { '2,0': 'wall', '2,3': 'wall', '1,1': 'bush' }, read: 'W jaskini siedzi ktoś mały i zielony. Na nosie ma lewą skarpetkę!', setup: 'Plansza jest dla chętnych. Można po prostu stanąć naprzeciwko jaskini z koca.',
    props: [prop({ name: 'Ciepły koc', icon: 'heart', pos: [3, 2], path: 'heart', power: 1, idea: 'Okrywacie Skarpetnika kocem.', reaction: 'Oooch. Jak miło. Apsik!' })], phases: [phase({ at: 1, says: 'Dobrze już, dobrze. A macie coś na katar?', likes: 'heart' })] });
  p.boards.push(board);
  const happy = effect({ kind: 'give', ref: it.badge.id });
  main.steps.push(
    step({ kind: 'find', name: 'Ślad pod kartonem', place: at.post.id, ref: it.steps.id, read: 'Zajrzyjcie pod karton. Ślady! Idźcie po nich, stopa za stopą.', secret: 'Gdy ślady się urwą, zapytaj: „Dokąd poszedł złodziej?”. Nie podpowiadaj, niech zgadują.', hints: ['Karton stoi przed pocztą.', 'Podnieście karton i patrzcie na ziemię.'] }),
    step({ kind: 'talk', place: at.bridge.id, ref: stone.id, read: 'Dalej jest tylko most. Strażnik mostu na pewno coś widział!', secret: 'Najważniejsze pytanie: „Czy ktoś tędy szedł w nocy?”.', hints: ['Zapytajcie, kto szedł w nocy mostem.'], effects: [give(it.bridge)] }),
    step({ kind: 'task', name: 'Krok kamienia', place: at.bridge.id, read: 'Przez most przechodzi się tylko krokiem kamienia. Bardzo, bardzo wolno. A gdy Kamyk klaśnie, wszyscy zamieniają się w głaz!', calm: 'Kamień może też siedzieć i ruszać samymi rękami.', secret: 'Kamyk po cichu nuci i podryguje. To ślad jego tajemnicy.', rumor: 'Podobno po moście chodziły dziś głazy!' }),
    step({ kind: 'meet', name: 'Kto tu kicha?', place: at.cave.id, ref: board.id, read: 'Słyszycie? Apsik! To chyba on! A może… nie on?', secret: 'Skarpetnik jest niewinny. Dzieci mają go uspokoić i wysłuchać.', effects: [give(it.hoot)] }),
    step({ kind: 'riddle', name: 'Jak uciekł złodziej?', read: 'Ślady nagle się urwały. Nikt nie szedł mostem. A w nocy coś robiło „hu, hu”. Pokażcie, jak uciekł złodziej!', secret: 'Niech pokażą to ciałem. Odleciał.', hints: ['Popatrzcie w górę.', 'Pomachajcie rękami. Co to przypomina?'], options: [
      o('Odleciał!', { good: true, scene: 'Tak! Złodziej ma skrzydła! Pomachajcie nimi i lećcie do domku na drzewie!' }),
      o('Zakopał się', { scene: 'Kopiecie, kopiecie… i wykopujecie zdziwionego kreta. „Zajęte!” – mówi kret.' }),
      o('Skoczył bardzo daleko', { scene: 'Sprawdźmy! Każdy skacze najdalej, jak umie. Nikt nie doskoczył do końca śladów.' })] }),
    step({ kind: 'talk', place: at.hollow.id, ref: owl.id, read: 'Przy domku na drzewie ktoś mówi „hu, hu”. I kłania się gałęzi.', secret: 'Profesor nie kłamie. Naprawdę myśli, że ma pisklęta. Nie zdradzaj tego.', hints: ['Zapytajcie, co robił w nocy.'] }),
    step({ kind: 'task', name: 'Wszyscy na zebranie!', place: at.ring.id, read: 'Detektywi zwołują Wielkie Zebranie! Biegnijcie po wszystkich podejrzanych i posadźcie ich w kręgu.', calm: 'Podejrzani mogą leżeć na stole. Dzieci tylko układają krąg.', secret: 'Podejrzani to karty z wydruków albo pluszaki. Rozłóż je wcześniej w miejscach, gdzie mieszkają.' }),
    finale(at.ring, it, who),
    step({ kind: 'end', name: 'Hu… to nie pisklęta!', needs: [owns(it.glasses)], effects: [happy], read: 'Profesor zakłada okulary. „Hu… to nie są pisklęta? To skarpetki!” Kamyk dostaje szalik i tańczy, a Wy zostajecie Honorowymi Listonoszami!', secret: 'Odkryj kosz ze skarpetkami. Rozdaj ordery. Potem urodziny Kamyka, czyli coś pysznego dla wszystkich.' }),
    step({ kind: 'end', name: 'Pisklę pachnie praniem', effects: [happy], read: 'Profesor wącha jedno pisklę. „Hu? Pachnie proszkiem do prania!” Skarpetki wracają do domów, a Wy zostajecie Honorowymi Listonoszami!', secret: 'Odkryj kosz ze skarpetkami. Rozdaj ordery. Potem urodziny Kamyka, czyli coś pysznego dla wszystkich.' }),
  );

  bell.steps.push(
    step({ kind: 'find', name: 'Dzyń, dzyń!', ref: it.bell.id, read: 'Ciii… Zamknijcie oczy i słuchajcie. Skąd dzwoni dzwonek?', secret: 'Schowaj się z dzwonkiem albo kluczami i zadzwoń co chwilę. Dzieci szukają słuchem.', hints: ['Stańcie i nic nie mówcie. Teraz słychać lepiej.'] }),
    step({ kind: 'end', name: 'Co wypadło z torby?', effects: [give(it.yarn), trust(nela)], secret: 'Nela może być już w drodze. Zobacz na mapie, gdzie jest teraz.', read: 'Dogońcie Nelę i oddajcie jej dzwonek! Nela skacze z radości! Hop! Z jej torby wypada kłębek wełny. „Ojej! Nic nie widzieliście!”' }),
  );
  river.steps.push(
    step({ kind: 'make', name: 'Potrzebna wędka', place: at.bridge.id, ref: it.recipe.id, secret: 'Kijek leży przy moście, sznurek na poczcie, magnes w jaskini. Dzieci mogą wrócić tu później.', hints: ['Trzeba czegoś długiego.', 'Listonoszka wiąże czymś paczki.', 'W jaskini leży coś, co lubi metal.'] }),
    step({ kind: 'find', name: 'Łowimy!', place: at.bridge.id, ref: it.feather.id, read: 'Zarzućcie wędkę za most. Powoli… Bierze!', secret: 'Magnes łapie metalowy spinacz w skarpetce. Pilnuj magnesu i zabierz go po zabawie.' }),
  );
  lost.steps.push(
    step({ kind: 'find', name: 'Gdzie są okulary?', place: at.post.id, ref: it.glasses.id, read: 'Profesor zgubił okulary, gdy leciał nad pocztą. Szukajcie czegoś z drucika.', secret: 'Dzięki okularom zakończenie będzie zabawniejsze. Bez nich też da się skończyć.', hints: ['Nie patrzcie w górę. Spadły w dół.'] }),
  );
  sleepy.steps.push(
    step({ kind: 'task', name: 'Rozśmieszcie Liska', place: at.den.id, read: 'Kto naprawdę śpi, ten się nie śmieje. Róbcie najgłupsze miny na świecie! Bez dotykania i bez krzyku.', calm: 'Można opowiadać żarty szeptem albo robić miny tylko oczami.', secret: 'Zaciskaj usta i chrap coraz dziwniej. Wybuchnij śmiechem dopiero, gdy każde dziecko coś pokaże.' }),
    step({ kind: 'end', name: 'Wcale nie spał!', effects: [give(it.stripes), trust(fox)], read: 'Pfff… hi, hi, hi! Dobrze już, nie śpię! W nocy otworzyłem jedno oko. I wiecie co? Po niebie leciały kolorowe paski!' }),
  );
  home.steps.push(
    step({ kind: 'go', place: at.cabin.id, secret: 'Niech dzieci zapukają i posłuchają pod drzwiami. Kłaczki szarej wełny prowadzą do kryjówki.' }),
    step({ kind: 'task', name: 'Najcichsze „auuu” na świecie', place: at.ferns.id, read: 'W paprociach ktoś się trzęsie! Lunek boi się głośnych dźwięków. Zawołajcie go najcichszym „auuu” na świecie.', calm: 'Można też tylko pomachać i poczekać.', secret: 'Odpowiadaj cichutkim „auuu”. Gdy zrobi się naprawdę cicho, wysuń ucho, a potem całego Lunka.', hints: ['Za głośno! Jeszcze ciszej.'] }),
    step({ kind: 'talk', place: at.ferns.id, ref: wolf.id, secret: 'Najważniejsze pytanie: „Którędy uciekałeś?”.', hints: ['Zapytajcie, którędy biegł.'], effects: [give(it.nobody)] }),
    step({ kind: 'end', name: 'Echo ma przyjaciół', effects: [trust(wolf)], read: 'Zawyjcie wszyscy razem: auuu! Echo odpowiada: auuu! Lunek nadstawia uszu. „Ono wcale nie jest straszne. Ono też szuka przyjaciół!”' }),
  );
}

/** Każda odpowiedź dzieci ma własną reakcję. Pytania wracają do tej samej wypowiedzi, więc można zadać wszystkie. */
function talks({ nela, owl, stone, fox, wolf }, it, v, { main, bell, river, lost, sleepy, home }) {
  const ask = (n, ...list) => { for (const [text, reaction, effects = [], more = {}] of list) n.options.push(reply({ text, reaction, effects, next: n.id, ...more })); return n; };
  const lostBell = 'A wiecie, co jeszcze? Od tego kręcenia zgubiłam dzwonek!';
  nela.talk.push(
    ask(node({ entry: true, needs: [when(v.agreed)], says: 'Macie już złodzieja? Ja nic nie ukrywam. Zupełnie nic. Nie patrzcie na moją torbę!' }),
      ['Co masz w torbie?', 'Listy! Same listy. Takie… miękkie i z wełny.'],
      ['Kto to mógł zrobić?', 'Skarpetnik! On ma skarpetkę na nosie! Chociaż… Kamyk też jest jakiś dziwny.'],
      ['Czy coś zgubiłaś?', `Skąd wiecie? ${lostBell} Znajdziecie go?`, [begin(bell)]],
      ['Dla kogo są te listy?', 'Dla Lunka, wilczka. Jego domek jest pusty, a on nigdy nie wychodzi sam! Martwię się. Poszukacie go?', [begin(home)]]),
    ask(node({ entry: true, says: 'Nareszcie jesteście! Ktoś w nocy zabrał wszystkie lewe skarpetki w mieście. Znajdziecie złodzieja? Zrobię Was wtedy Honorowymi Listonoszami!' }),
      ['Pomożemy!', 'Hurra! Pod tamtym kartonem złodziej zostawił ślad. Od niego zacznijcie!', [flag(v.agreed), begin(main)], { next: '' }],
      ['A widziałaś go?', 'Nie, ale słyszałam. Tup, tup… i APSIK! Ktoś tu ma katar. Weźcie chusteczki, przydadzą się. To co, pomożecie?', [give(it.tissue)]],
      ['Czemu kręcisz się w kółko?', `Mam na łapkach dwie prawe skarpetki, więc ciągle skręcam w prawo! ${lostBell} To co, pomożecie?`, [begin(bell)]],
      ['Miau!', 'Mrrr, miau! Nareszcie ktoś mówi po kociemu! Zdradzę Wam tajne hasło do Kamyka: „Miau, miau, pudełko”. To co, pomożecie?', [flag(v.password), trust(nela)]]),
  );
  const answers = ask(node({ entry: true, needs: [when(v.friend)], says: 'Pytajcie. Odpowiem. Powoli.' }),
    ['Czy ktoś tędy szedł w nocy?', 'Nikt. Nie szedł. Mostem. Stałem. Tu. Całą. Noc. … Prawie.', [give(it.bridge)]],
    ['Co tak chlupocze?', 'Coś. Wpadło. Do rzeki. Miękkie. Nie sięgnę. Wyłowicie?', [begin(river)]],
    ['Dlaczego podrygujesz?', 'Nie. Podryguję. To. Wiatr. Kamienie. Nie. Tańczą. Nikt. Tak. Nie mówił.']);
  const guard = ask(node({ entry: true, says: '… … Stać. Tu. Most. Hasło?' }),
    ['Miau, miau, pudełko!', 'Kocie. Hasło. Moje. Ulubione. Macie. Kijek. Dla przyjaciół.', [flag(v.friend), give(it.stick), trust(stone)], { next: answers.id, needs: [when(v.password)] }],
    ['Nie znamy hasła. Czy możemy przejść?', '… … Nikt. Nigdy. Tak ładnie. Nie zapytał. Można.', [flag(v.friend)], { next: answers.id }],
    ['Z drogi, kamieniu!', '… … Nie mam. Nóg. Do schodzenia. Z drogi. Spróbujcie. Ładniej.']);
  stone.talk.push(answers, guard);
  owl.talk.push(ask(node({ entry: true, says: 'Hu, hu! Dzień dobry, Nelo! Czemu masz dziś na głowie liście?' }),
    ['To jest drzewo!', 'Drzewo? Hu! To dlatego Nela tak długo milczy.'],
    ['Gdzie są Pana okulary?', 'Zgubiłem je w nocy nad pocztą. Bez nich wszystko jest takie puchate! Poszukacie?', [begin(lost)]],
    ['Co Pan robił w nocy?', 'Latałem i ratowałem maluchy. Tak strasznie marzły na sznurku! Ale ciii, to tajemnica nauki.'],
    ['Czy ma Pan nasze skarpetki?', 'Skarpetki? Ani jednej! Mam tylko pisklęta. Śpią. Tamto w paski to Edward.']));
  fox.talk.push(
    ask(node({ entry: true, needs: [owns(it.stripes)], says: 'No dobrze, nie śpię. Ale nikomu nie mówcie, bo zepsujecie mi opinię.' }),
      ['Jak wyglądały te paski?', 'Czerwone, niebieskie, jeden w kropki. Machały, jakby ktoś je niósł.'],
      ['Kto je niósł?', 'Nie wiem. Zamknąłem oko. Byłem bardzo zajęty spaniem.'],
      ['Czemu udajesz, że śpisz?', 'Bo przy śpiących wszyscy mówią sekrety! Na przykład Nela mówi do swojej torby: „Kamyk się ucieszy”.']),
    ask(node({ entry: true, says: 'Chrrr… Śpię. Naprawdę. Proszę zostawić wiadomość. Chrrr…' }),
      ['Jak śpisz, to czemu mówisz?', 'Chrrr… Gadam przez sen. To bardzo rzadka choroba.'],
      ['Widziałeś coś w nocy?', 'Może tak, może nie. Śpiący nie powie. Chyba że ktoś go rozśmieszy… Chrrr.', [begin(sleepy)]],
      ['Dobranoc, Lisku!', 'Dobranoc… To znaczy: chrrr!']),
  );
  wolf.talk.push(ask(node({ entry: true, says: 'Cii… Kto tam? To Wy, czy moje echo?' }),
    ['To my, detektywi!', 'Uff. Echo nigdy się tak nie przedstawia.'],
    ['Czego się boisz?', 'W nocy ktoś zawołał: „hu, hu!”. Odpowiedziałem grzecznie: „auuu!”. I wtedy coś zawyło tuż za mną! Teraz myślę, że to było echo.'],
    ['Którędy uciekałeś?', 'Przez most! Bardzo szybko. Nikt nie zapytał mnie o hasło. Tam w ogóle nie było strażnika!', [give(it.nobody)]],
    ['Już się nie bój. Jesteśmy z Tobą!', 'Naprawdę? Wszyscy? To ja też spróbuję być odważny. Po cichutku.']));
}
