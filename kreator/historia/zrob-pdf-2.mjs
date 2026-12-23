// Druga wersja historii: pomylone paczki. Uruchomienie: node historia/zrob-pdf-2.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { sampleProject } from '../src/data/sample.js';
import { PLAN_IMAGE } from '../src/data/sampleMap.js';
import { faceSvg } from '../src/ui/face.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const p = sampleProject(), who = Object.fromEntries([...p.chars, ...p.enemies].map((c) => [c.name.split(' ')[0], c.look]));
const face = (n, s = 64) => faceSvg(who[n], s);
const css = readFileSync(new URL('../dist/app.css', import.meta.url), 'utf8').match(/@font-face\{[^}]*\}/g).join('');
const draw = (d, s = 90) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" fill="#ffe9ab" stroke="#2b2140" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const PIC = {
  sock: '<path d="M36 10H64V56L82 72Q90 82 78 88Q66 92 56 84L36 66Z"/><path d="M36 22H64M36 34H64M36 46H64M44 73L62 56M56 84L72 64" fill="none"/>',
  hat: '<path d="M18 68Q18 28 50 28T82 68Z"/><rect x="12" y="66" width="76" height="18" rx="8"/><circle cx="50" cy="18" r="12"/>',
  slippers: '<path d="M10 40Q10 28 24 28Q36 28 42 40L56 46Q66 52 62 60H12Z"/><path d="M34 66Q34 54 48 54Q60 54 66 66L82 72Q92 78 88 86H36Z"/>',
  scarf: '<path d="M22 14Q50 34 78 14L84 30Q50 52 16 30Z"/><path d="M34 36L26 82H46L52 40M54 40L62 86H80L68 34"/><path d="M29 82V90M36 82V90M43 82V90M65 86V94M71 86V94M77 86V94" fill="none"/>',
  gloves: '<path d="M12 84V54Q6 44 12 40Q18 38 20 46V26Q22 18 28 24V20Q34 12 38 20V28Q44 22 46 32V84Z"/><path d="M54 84V32Q56 22 62 28V20Q66 12 72 20V24Q78 18 80 26V46Q82 38 88 40Q94 44 88 54V84Z"/>',
  glasses: '<circle cx="28" cy="54" r="19"/><circle cx="72" cy="54" r="19"/><path d="M47 50Q50 46 53 50M9 50L16 28M91 50L84 28" fill="none"/>',
  foot: '<path d="M30 8Q58 0 66 24Q70 42 62 56Q64 82 48 92Q30 96 30 74Q32 60 26 46Q14 18 30 8Z" fill="#9b7653"/>',
};
const say = (n, t) => `<p class="say">${face(n, 34)}<span><b>${n}:</b> ${t}</span></p>`;
const scene = (n, title, where, faces, parts, know, brk) => `<section class="scene${brk ? ' page' : ''}"><header><b class="no">${n}</b><div><h3>${title}</h3><small>${where}</small></div><div class="faces">${faces.map((f) => face(f, 46)).join('')}</div></header>${parts.join('')}<p class="know"><b>Dzieci już wiedzą:</b> ${know}</p></section>`;
const t = (x) => `<p>${x}</p>`, task = (x) => `<p class="task"><b>Zadanie:</b> ${x}</p>`;
const role = (n, name, l) => `<section class="rolecard"><header>${face(n, 70)}<div><h3>${name}</h3><p>${l.how}</p></div></header>${[['Wczoraj wieczorem', l.night], ['Dziś rano', l.morning], ['Ukrywasz', l.hide], ['Zdradzasz dzieciom', l.tell], ['Twoja chwila', l.moment], ['Rekwizyty', l.props]].map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join('')}</section>`;
const cut = (inner, c = '') => `<div class="cut ${c}">${inner}</div>`;
const when = (q, a) => `<div class="when"><h3>${q}</h3><p>${a}</p></div>`;

const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Kto okradł miasto? Tajemnica pięciu paczek</title><style>${css}
@page{size:A4;margin:15mm 17mm 16mm}*{box-sizing:border-box;margin:0}body{font:11pt/1.47 Nunito,sans-serif;color:#2b2140}
h1,h2,h3{font-family:Baloo,Nunito,sans-serif;line-height:1.15;color:#3a2a78}h1{font-size:36pt}h2{font-size:21pt;margin-bottom:3mm}h3{font-size:14pt}p+p{margin-top:2mm}.page{break-before:page}.sub{font:700 17pt Baloo;color:#b8451f;margin-bottom:4mm}.lead{font-size:13pt;margin:3mm 0}
.map{display:block;height:138mm;margin:0 auto 5mm;border-radius:4mm}.note{background:#fff3cf;border-radius:3mm;padding:3.5mm 5mm;margin:4mm 0;break-inside:avoid}
ol.night{padding-left:6mm}ol.night li{margin-bottom:2mm;padding-left:1mm}ol.night li::marker{font-weight:800;color:#b8451f}
table{width:100%;border-collapse:collapse;margin:2mm 0 3mm}td,th{text-align:left;padding:1.2mm 2mm;border-bottom:.3mm solid #ddd5f0;vertical-align:middle;font-size:10.5pt;line-height:1.3}th{font-family:Baloo;color:#3a2a78}td svg{display:block}
.scene{padding:3.2mm 0 3.4mm;border-top:.5mm solid #ddd5f0;font-size:10.6pt;line-height:1.38}.scene.page{border-top:0;padding-top:0}.scene header,.scene .say,.scene .task,.know{break-inside:avoid}.scene header{display:flex;gap:4mm;align-items:center;margin-bottom:2mm;break-after:avoid}.scene header>div:nth-child(2){flex:1}.scene small{color:#6b5f85;font-size:10pt}.no{font:700 18pt/11mm Baloo;width:11mm;height:11mm;border-radius:50%;background:#3a2a78;color:#fff;text-align:center;flex:none}.faces{display:flex;gap:1mm}
.say{display:flex;gap:3mm;align-items:center;background:#f3f0fb;border-radius:3mm;padding:1.3mm 4mm;margin:1.5mm 0}.say svg{flex:none}.task{background:#e8f5e4;border-radius:3mm;padding:1.8mm 4mm;margin:1.5mm 0}.know{border-left:1mm solid #ffb52e;padding-left:3mm;color:#4d4368}
.rolecard{border:.5mm dashed #8a80a5;border-radius:4mm;padding:4mm 5mm;margin-bottom:4mm;break-inside:avoid;font-size:10.4pt;line-height:1.38}.rolecard header{display:flex;gap:4mm;align-items:center;margin-bottom:1.5mm}.rolecard p+p{margin-top:.8mm}
.when{break-inside:avoid;margin-bottom:3.5mm}.cols{columns:2;column-gap:8mm}.cols li{break-inside:avoid;margin-bottom:1.5mm}ul{padding-left:5mm}
.cuts{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.cut{border:.5mm dashed #8a80a5;border-radius:3mm;min-height:56mm;display:grid;place-items:center;align-content:center;gap:2mm;text-align:center;font:700 13pt Baloo;color:#3a2a78}.letter{min-height:92mm;font-size:21pt;line-height:1.5;color:#2b2140;position:relative;margin-bottom:5mm}.letter svg{position:absolute;right:16mm;bottom:7mm}
.ask{margin-top:4mm;break-inside:avoid}.ask i{display:block;height:9mm;border-bottom:.3mm solid #a99fc4}
</style></head><body>

<h1>Kto okradł miasto?</h1><p class="sub">Tajemnica pięciu paczek</p>
<img class="map" src="${PLAN_IMAGE}" alt="">
<p class="lead">Śledztwo i przedstawienie dla dzieci w wieku 6-7 lat. Dzieci są detektywami. Dorośli grają mieszkańców albo użyczają głosu pluszakom.</p>
<p>Miasto Iskierki obudziło się okradzione. Pięciu mieszkańcom coś zginęło, a każdy z nich ma u siebie coś cudzego. Wszyscy kręcą i wszyscy wyglądają na winnych. Prawda jest taka, że <b>nikt niczego nie ukradł</b>.</p>
<div class="note"><b>Tylko dla dorosłych.</b> Czas zabawy to około godziny z przerwą. Jest też wersja krótka. To nadal wersja robocza, więc można po niej kreślić.</div>

<div class="page"><h2>Co się naprawdę stało</h2>
<ol class="night">
<li><b>Tajna próba.</b> Jutro Kamyk, strażnik mostu, ma urodziny. Nela, Lisek, Skarpetnik, Lunek i Profesor spotykają się wieczorem na poczcie u Neli. Ćwiczą w kuchni „Sto lat”. Każdy choć raz na chwilę wychodzi: po chusteczkę, po poduszkę, po nuty.</li>
<li><b>Pięć paczek.</b> Każdy przyniósł prezent. Wszystkie są zapakowane w ten sam papier z poczty, ze strzałką „GÓRA”. Nikt nie mówi, co ma w środku, bo to niespodzianka. Paczki leżą w sieni na półce. Na każdej jest karteczka z buzią tego, kto ją daje.</li>
<li><b>BĘC!</b> Profesor idzie do sieni po nuty i wpada na półkę. Spadają paczki, karteczki i jego okulary. Zawstydzony woła: „Nic, nic! Robię porządek!”. Bez okularów przykleja karteczki <b>do złych paczek i do góry nogami</b>.</li>
<li><b>Puk, puk.</b> Kamyk zszedł z mostu, bo usłyszał śpiew i zrobiło mu się smutno samemu. Wszyscy wpadają w panikę. Każdy łapie paczkę ze swoją buzią i ucieka tylnymi drzwiami. Kamyk zastaje ciszę i wraca na most.</li>
<li><b>Rano</b> każdy otwiera swoją paczkę, żeby coś w niej dokończyć. Lisek chce dołożyć prawą skarpetkę, bo wieczorem gotowa była dopiero lewa. A w środku leży cudza rzecz!</li>
<li><b>Strach.</b> Każdy oprócz Profesora myśli dwie rzeczy naraz: „Okradli mnie!” i „Pomyślą, że to ja ukradłem!”. Chowa więc znalezisko i nikomu nic nie mówi. Tylko Lisek pisze list do detektywów, ale o tym, co znalazł u siebie, nie wspomina.</li></ol>
<h3>Kto ma czyj prezent</h3>
<table><tr><th colspan="2">U kogo</th><th colspan="2">Co ma u siebie</th><th>Czyj to prezent</th><th>Dlaczego wygląda na winnego</th></tr>
${[['Lisek', 'gloves', 'rękawiczki', 'Lunka', 'Sam wezwał detektywów, a chowa cudze rękawiczki.'], ['Skarpetnik', 'sock', 'skarpetka w paski', 'Liska', 'Ma skradzioną skarpetkę na nosie!'], ['Profesor', 'hat', 'czapka z pomponem', 'Skarpetnika', 'Nie pozwala zajrzeć do kosza.'], ['Nela', 'slippers', 'kapcie', 'Profesora', 'Uciekła i nie daje dotknąć torby.'], ['Lunek', 'scarf', 'długi szalik', 'Neli', 'Schował się i nie otwiera drzwi.']].map(([n, i, a, b, c]) => `<tr><td>${face(n, 32)}</td><td><b>${n}</b></td><td>${draw(PIC[i], 30)}</td><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')}
<tr><td>${face('Kamyk', 32)}</td><td><b>Kamyk</b></td><td></td><td>nic</td><td></td><td>Jedyny nieokradziony. I kłamie, że nie schodził z mostu.</td></tr></table>
<p>To jest <b>kółko</b>: od skarpetki Liska dochodzi się po kolei do każdego i na końcu wraca do Liska.</p></div>

<div class="page"><h2>Jak dzieci mają na to wpaść</h2>
<p>Nie ma jednego tropu, który od razu wszystko zdradza. Prawda składa się z czterech małych odkryć:</p>
<ol class="night" style="margin-top:3mm"><li><b>Wszyscy mówią „To nie moje!”.</b> Przy pierwszej rzeczy dzieci krzykną: „Mamy złodzieja!”. Przy trzeciej coś przestanie się zgadzać. Całe miasto nie może być złodziejem.</li>
<li><b>Karteczki są do góry nogami.</b> Wszystkie! Strzałka „GÓRA” pokazuje w górę, a buzia stoi na głowie. Kto w tym mieście robi wszystko do góry nogami? Profesor, który tak trzyma nawet książkę.</li>
<li><b>Okulary pod półką.</b> Ktoś zgubił je na poczcie, dokładnie tam, gdzie leżały paczki.</li>
<li><b>Wszystko jest ciepłe.</b> Skarpetki, czapka, kapcie, szalik, rękawiczki. Komu mogłoby być zimno? Temu, kto stoi w nocy na moście.</li></ol>
<h2 style="margin-top:7mm">Co przygotować</h2>
<div class="cols"><ul><li>Pięć ciepłych rzeczy: <b>para</b> skarpetek w paski, czapka z pomponem, kapcie, długi szalik, rękawiczki</li><li>Pięć arkuszy takiego samego papieru, na przykład szarego, i taśma, która łatwo się odkleja. Na każdym narysuj strzałkę i napisz „GÓRA”</li><li>Karteczki z buziami, list i karty rzeczy z ostatnich stron</li><li>Koszyk albo torba z uchwytami dla Profesora</li><li>Stare okulary bez szkieł albo te z wydruku</li><li>Pięć kubków na „poczcie” i ślad stopy z wydruku przy drzwiach</li><li>Torba, beret i fartuszek z plamą dla Neli</li><li>Rudy włos z białym końcem, na przykład z włóczki</li><li>Książka, którą Profesor trzyma do góry nogami</li><li>Tablica albo duża kartka na tropy</li><li>Coś pysznego na urodziny, najlepiej ze świeczką</li></ul></div>
<div class="note"><b>Najważniejsze przy układaniu:</b> do każdego domu trafia rzecz z tabeli, rozwinięty papier i karteczka z buzią <b>mieszkańca tego domu</b>, przyklejona do góry nogami względem strzałki. Prawa skarpetka zostaje u Liska. Sprawdź to dwa razy, bo na tym stoi cała zagadka!</div>
<p><b>Mało miejsca?</b> Każdy dom to jedno krzesło albo jeden kąt pokoju. <b>Mało dorosłych?</b> Jedna osoba może grać wszystkich, a pluszaki czekają na swoich krzesłach.</p>
<p><b>Znak ciszy.</b> Umówcie się na początku: gdy detektyw kładzie palec na ustach, wszyscy zastygają. Dorośli też, nawet w połowie kichnięcia.</p></div>

<div class="page"><h2>Historia krok po kroku</h2>
${scene(1, 'List z plamą', 'Posterunek: stół, lampka i pusta tablica', ['Nela'], [
  t('Dzieci dostają odznaki. Puk, puk! Wpada zdyszana Nela, cała w błocie. Kładzie kopertę na stole i mocno przyciska do siebie torbę.'),
  say('Nela', 'List do detektywów! Podpisu nie widać, bo spotkałam kałużę. Nie pytajcie, co mam w torbie! O nic nie pytajcie!'),
  t('I ucieka. W liście ktoś prosi o pomoc, bo zginęła mu lewa skarpetka. Zamiast podpisu jest plama, a w kopercie rudy włos z białym końcem.'),
  task('dzieci same czytają list. Potem narada: czy to włos Neli? Nela też jest ruda, ale jej ogon nie ma białego końca.')], 'ktoś został okradziony, a listonoszka ucieka przed detektywami.')}
${scene(2, 'Listonoszka, która się spieszy', 'Poczta: półka, a pod nią okulary. Na stole pięć kubków', ['Nela'], [
  t('Dzieci doganiają Nelę dopiero wtedy, gdy zaczną chodzić po kociemu, na palcach. Nela porządkuje listy i nie wypuszcza torby.'),
  say('Nela', 'Wczoraj wieczorem? Nikogo tu nie było! Siedziałam sama. Zupełnie sama. Piłam herbatę… z pięciu kubków.'),
  t('Pod półką leżą okulary, a przy drzwiach jest wielki ślad stopy. Nela naprawdę nie wie, skąd się wzięły. O list można pytać śmiało: „Dał mi go ktoś, kto zasnął w połowie zdania”.'),
  task('policzyć kubki, znaleźć okulary i zmierzyć ślad własną stopą. Torby Nela na razie nie otworzy. Jeśli dzieci bardzo nalegają, niech dotkną jej z zewnątrz: w środku jest coś miękkiego.')], 'na poczcie było wczoraj pięć osób. Ktoś zgubił okulary, a ktoś o wielkich stopach stał pod drzwiami. Nela coś chowa.')}
${scene(3, 'Śpioch pod poduszką', 'Lisia Nora: kanapa, koc i poduszka', ['Lisek'], [
  t('Rudy ogon, biały koniec! Lisek chrapie tak głośno, że aż podejrzanie. Gdy dzieci zrobią najgłupsze miny świata, parska śmiechem.'),
  say('Lisek', 'Ja nie spałem! Oglądałem powieki od środka. Dobrze, to ja napisałem list. Zginęła mi lewa skarpetka, taka jak ta!'),
  t('Pokazuje prawą, w paski. Spod poduszki wystaje jednak palec cudzej rękawiczki, a obok leży papier z jego buzią do góry nogami.'),
  say('Lisek', 'To nie moje! Znalazłem je rano w swojej paczce. Jakiej paczce? Nie było żadnej paczki! Chrrr… Idźcie do Skarpetnika. On ma skarpetkę na nosie!'),
  task('zapamiętać wzór skarpetki. Od teraz każdą cudzą rzecz razem z papierem zabieramy na posterunek jako dowód.')], 'list napisał Lisek. Został okradziony, ale sam ma cudze rękawiczki.')}
${scene(4, 'Mamy złodzieja?', 'Jaskinia: koc przewieszony przez stół', ['Skarpetnik'], [
  t('Paski się zgadzają! Skarpetka Liska grzeje zakatarzony nos goblina. Pozwólcie dzieciom świętować zwycięstwo. Skarpetnik jest oburzony.'),
  say('Skarpetnik', 'Wszyscy pytają mnie o skarpetkę. Może ktoś wreszcie zapyta skarpetkę o mnie?'),
  t('Skarpetka odpowiada cienkim głosem: „Leżałam w papierze. Było ciemno. Potem zobaczyłam nos”. Goblin pokazuje papier ze swoją buzią, też do góry nogami.'),
  say('Skarpetnik', 'To nie moje, ale takie ciepłe! A mnie zginęła czapka z pomponem. Sam ją zrobiłem! To miał być prez… a… a… APSIK!'),
  task('przesłuchać skarpetkę. Zatrzymać kichnięcie znakiem ciszy i zgadnąć, jakie słowo zaczyna się na „prez”.')], 'złodziej też jest okradziony! Dwie osoby mają cudze rzeczy i taki sam papier.')}
${scene(5, 'Strażnik, który nie spał', 'Most: dwa paski papieru albo niebieski koc', ['Kamyk'], [
  t('Przez most wolno iść tylko krokiem kamienia, bardzo, bardzo powoli. Kamykowi nic nie zginęło. Podejrzane!'),
  say('Kamyk', 'Stałem. Tu. Całą. Noc. Prawie.'),
  t('Jego wielkie stopy pasują do śladu spod drzwi poczty. Gdy dzieci to pokażą, Kamyk się przyznaje.'),
  say('Kamyk', 'Usłyszałem. Śpiew. Zapukałem. Zrobiło się. Cicho. Dziś wszyscy. Chodzą obok mnie. Na palcach. Chyba mnie. Nie lubią.'),
  task('pocieszyć Kamyka. Nie mówcie mu o żadnych paczkach, nawet jeśli już się domyślacie, co to za słowo na „prez”.')], 'Kamyk zapukał do drzwi i wszyscy uciekli. Jest smutny, ale nic nie zabrał.')}
${scene(6, 'Najcichsze „auuu” na świecie', 'Domek Lunka: za zasłoną albo za fotelem', ['Lunek'], [
  t('Drzwi zamknięte. Lunek boi się hałasu, więc trzeba go zawołać szeptem. Wychodzi zawinięty w bardzo długi szalik, po same uszy.'),
  say('Lunek', 'To nie moje. Ale jest długi i dobrze się w nim chować. Czy ten drugi wilk, co mieszka w ścianie, też przyszedł?'),
  t('Dzieci bawią się z nim w echo, aż przestanie się bać. Wtedy Lunek mówi prawdę, bo on jeden nie umie kłamać.'),
  say('Lunek', 'To były prezenty dla Kamyka. Śpiewaliśmy w kuchni. W sieni zrobiło się BĘC! Ktoś zawołał: „Nic, nic! Robię porządek!”. A ja już siedziałem pod stołem.'),
  task('odegrać tamten wieczór: śpiew, BĘC, okrzyk, pukanie i ucieczka na palcach.')], 'cudze rzeczy to prezenty. Ktoś robił porządek przy paczkach. Tylko kto?')}
${scene(7, 'Kapcie, które się wykluły', 'Dziupla: fotel i kosz przykryty serwetką', ['Profesor'], [
  t('Profesor czyta książkę do góry nogami i kłania się lampie. Nic nie wie o żadnej kradzieży. Jest szczęśliwy.'),
  say('Profesor', 'Ciii! Zapakowałem kapcie, a rano były puchate i miały główkę. Wykluły się! Posłuchajcie, jak piszczy.'),
  t('Unosi kosz za ucho: pii! Spod serwetki wystaje pompon. Gdy ktoś go dotyka, Profesor szepcze: „Ostrożnie, ten koniec chyba gryzie”. „Pii” robi dorosły ustami, zawsze gdy rusza się <b>ucho kosza</b>.'),
  task('sprawdzić, kto naprawdę piszczy. Potrząsnąć czapką: cisza. Podnieść pusty kosz: pii!'),
  say('Profesor', 'Czyli przez cały ranek śpiewałem kołysanki koszowi? A czy chociaż zasnął?'),
  t('Jeśli dzieci chcą już oddać okulary, poproście: „Zachowajmy je na zebranie”.')], 'Profesor ma czapkę Skarpetnika. Nie ma okularów i wszystko trzyma do góry nogami.')}
${scene(8, 'Narada i przekąska', 'Posterunek', [], [
  t('Połóżcie na podłodze znalezione rzeczy, papiery i karteczki. Brakuje jeszcze kapci, a jedna osoba nie pokazała, co ma w torbie. Dajcie dzieciom czas. Pomagają trzy pytania:'),
  `<ul><li>Co jest dziwnego w tych karteczkach?</li><li>Co łączy wszystkie prezenty?</li><li>Kto robił porządek, chociaż nic nie widział?</li></ul>`,
  task('ułożyć kółko z kart: przy każdej buzi rzecz, którą miała u siebie, a dalej buzia tego, czyj to prezent.')], 'prawie wszystko. Czas zwołać całe miasto.')}
${scene(9, 'Wielkie Zebranie', 'Posterunek: krzesła w kręgu. Kamyk pilnuje drzwi na zewnątrz', ['Nela', 'Lisek', 'Skarpetnik', 'Lunek', 'Profesor'], [
  t('Każdy pokazuje palcem na kogoś innego: „To on!”. Dorosły zaczyna opowiadać i <b>specjalnie wszystko myli</b>, a dzieci go poprawiają:'),
  say('Lisek', 'A więc to było tak. Pięciu złodziei włamało się na pocztę przez komin…'),
  t('Potem dzieci pytają po kolei. Każdy ma tylko jedną kwestię prawdy. Nela wreszcie otwiera torbę, a w niej są kapcie. „To nie moje! Bałam się, że mnie zamkniecie, a ja mam jeszcze cztery listy!”'),
  t('Na końcu dzieci wkładają Profesorowi okulary i pokazują mu karteczki.'),
  say('Profesor', 'Hu… Kto to poprzyklejał do góry nogami? Przecież tak robię tylko… ojej. To ja tak posprzątałem?'),
  task('dzieci ogłaszają, kto okradł miasto. Dobra odpowiedź brzmi: nikt! Potem każdy bierze rzecz, którą miał u siebie, i oddaje ją temu, czyj to prezent. Zaczyna Skarpetnik, a kółko kończy Lisek, bo na końcu oddaje rękawiczki Lunkowi.'),
  say('Lisek', 'Przepraszam, Skarpetniku. Zobaczyłem skarpetkę i od razu pomyślałem, że to ty.'),
  say('Skarpetnik', 'Przyjmuję. Nos się jeszcze zastanawia.')], 'jedna pomyłka i kilka małych kłamstw zrobiły z miasta bandę złodziei.')}
${scene(10, 'Sto lat, Kamyku!', 'Tam, gdzie czeka coś pysznego', ['Kamyk'], [
  t('Szybko! Dzieci pakują prezenty jeszcze raz i przyklejają karteczki, tym razem dobrze i głową do góry. Lisek dokłada prawą skarpetkę. Gasimy światło i wołamy Kamyka.'),
  say('Kamyk', 'To dlatego. Chodziliście. Na palcach?'),
  t('Kamyk rozpakowuje wszystko po kolei: skarpetki, czapkę, kapcie, szalik i rękawiczki. Ubrany od stóp do głów, pierwszy raz mówi całe zdanie na jednym oddechu.'),
  say('Kamyk', 'Jest mi ciepło nawet w środku!'),
  task('wspólne „Sto lat”, taniec kamienia i ordery dla detektywów. Na sam koniec Profesor chce posprzątać papier. Wszyscy krzyczą: „NIEEE!”.')], 'gdyby każdy od razu powiedział „znalazłem coś, co nie jest moje”, nie byłoby całej zagadki.')}
</div>

<div class="page"><h2>Karty ról</h2><p style="margin-bottom:4mm">Rozetnij i daj każdemu tylko jego kartę. Nie mów, kto pomylił paczki. Kwestie można zmieniać, byle zgadzały się rzeczy i to, co kto widział.</p>
${role('Nela', 'Nela, listonoszka', { how: 'Zdyszana, mówi szybko, ciągle patrzy na zegarek.', night: 'Próba była u Ciebie. Byłaś w kuchni, usłyszałaś BĘC i pukanie.', morning: 'Chciałaś doszyć frędzle do szalika. W paczce były cudze kapcie.', hide: 'kapcie w torbie i to, że było spotkanie.', tell: 'że list dał Ci ktoś śpiący. O spotkaniu mówisz dopiero, gdy dzieci policzą kubki.', moment: 'na zebraniu otwierasz torbę.', props: 'beret, torba, fartuszek z plamą, kapcie, papier.' })}
${role('Lisek', 'Lisek Drzemek', { how: 'Mówi przez sen i chrapie w najgorszym momencie.', night: 'Śpiewałeś w kuchni i raz przysnąłeś. BĘC Cię obudziło.', morning: 'Chciałeś dołożyć prawą skarpetkę. Zamiast lewej były cudze rękawiczki.', hide: 'rękawiczki pod poduszką.', tell: 'że to Ty napisałeś list i że Skarpetnik ma Twoją skarpetkę.', moment: 'opowiadasz na zebraniu wszystko na opak, a potem przepraszasz Skarpetnika.', props: 'koc, poduszka, prawa skarpetka, rękawiczki, papier.' })}
${role('Skarpetnik', 'Skarpetnik, goblin', { how: 'Skrzekliwy, zakatarzony, bardziej obrażony niż groźny. Nie strasz dzieci.', night: 'Kichałeś w kuchni tak głośno, że mało słyszałeś.', morning: 'Chciałeś sprawdzić, czy nie nakichałeś do paczki. Zamiast czapki była ciepła skarpetka.', hide: 'nic. Skarpetkę masz na nosie. Smutno Ci, że wszyscy od razu myślą o Tobie.', tell: 'że zginęła Ci czapka i że to miał być „prez… apsik!”.', moment: 'skarpetka na nosie zeznaje własnym głosem.', props: 'skarpetka w paski, chusteczki, papier.' })}
${role('Kamyk', 'Kamyk, strażnik mostu', { how: 'Po jednym słowie, bardzo wolno, z kamienną miną.', night: 'Usłyszałeś śpiew i zszedłeś z mostu. Zapukałeś i zrobiło się cicho.', morning: 'Wszyscy omijają Cię na palcach. Myślisz, że Cię nie lubią.', hide: 'że zszedłeś z mostu.', tell: 'o pukaniu, gdy dzieci porównają ślad z Twoją stopą.', moment: 'dostajesz pięć ciepłych prezentów. W zebraniu nie bierzesz udziału, czekasz za drzwiami.', props: 'szary koc. O paczkach nic nie wiesz!' })}
${role('Lunek', 'Lunek, wilczek', { how: 'Szeptem. Chowa się przy każdym głośnym dźwięku.', night: 'W sieni było BĘC, więc wszedłeś pod stół. Ktoś wołał: „Nic, nic! Robię porządek!”.', morning: 'Chciałeś dołożyć rysunek. Zamiast rękawiczek był długi szalik.', hide: 'nic nie umiesz ukryć, dlatego nie otwierasz drzwi.', tell: 'całą prawdę o prezentach, ale nie wiesz, kto wołał.', moment: 'zabawa w echo i najcichsze „auuu”.', props: 'długi szalik, coś szarego, papier.' })}
${role('Profesor', 'Profesor Mądruś, sowa', { how: 'Uroczysty i pewny siebie. Kłania się lampie, bo bez okularów nic nie widzi.', night: 'Strąciłeś coś z półki i ładnie posprzątałeś. Jesteś z tego dumny. Gdzieś zgubiłeś okulary.', morning: 'Zajrzałeś do paczki z kapciami. Były puchate i miały główkę. Wykluły się!', hide: 'nic. Zapytany o porządki od razu się chwalisz: „Oczywiście, zawsze robię porządek!”.', tell: 'że masz w koszu pisklę i że ono piszczy.', moment: 'zakładasz okulary i wszystko rozumiesz.', props: 'szalik jako skrzydła, książka, kosz, czapka z pomponem, papier.' })}
</div>

<div class="page"><h2>Gdy coś pójdzie inaczej</h2>
${when('„To sowa!” już na początku', 'Świetnie, zapiszcie to na tablicy jako podejrzenie. Zapytaj: „A po co sowie cudza skarpetka? I dlaczego ma ją Skarpetnik?”. Śledztwo toczy się dalej, bo trzeba to udowodnić.')}
${when('Dzieci chcą zajrzeć wszędzie od razu', 'Pozwól im. Każdy przyłapany mówi: „To nie moje!”. Tylko torba Neli powinna poczekać do zebrania. Jeśli się nie uda, Nela otwiera ją wcześniej i nic się nie psuje.')}
${when('Ktoś wygada się Kamykowi', 'Kamyk szepcze: „Będę. Udawał. Że nie wiem.”. Dzieci mają wtedy z nim wspólny sekret.')}
${when('„Kto wtedy wyszedł z kuchni?”', 'Bardzo dobre pytanie. Każdy odpowiada zgodnie z prawdą: wychodzili wszyscy. Skarpetnik po chusteczkę, Lisek po poduszkę, Profesor po nuty, Nela po cukier, a Lunek wszedł pod stół.')}
${when('„Czemu nikt nie powiedział prawdy?”', 'To najlepsze pytanie całej zabawy. Niech postacie odpowiedzą szczerze: „Bałem się, że pomyślicie, że to ja”.')}
${when('Dziecko boi się Skarpetnika', 'Niech najpierw odezwie się skarpetka na nosie. Można też podać mu chusteczkę i dopiero wtedy rozmawiać.')}
${when('Dzieci wskażą niewinnego', 'Pokazuje swój papier i mówi, co zginęło jemu. Zapytaj: „To kto nam tu jeszcze nie pasuje?”.')}
${when('Dzieci się nudzą albo robi się późno', 'Pomiń most i Lunka. O prezentach opowie wtedy Skarpetnik, gdy skończy kichać, a Lunek przyniesie szalik na zebranie. O BĘC opowie Nela.')}
<div class="note"><h3>Wersja krótka, około 25 minut</h3><p>Grają tylko Lisek, Skarpetnik, Profesor i Kamyk. Kółko ma trzy rzeczy: skarpetka Liska jest u Skarpetnika, czapka Skarpetnika u Profesora, a <b>kapcie Profesora u Liska</b>. List leży pod drzwiami, okulary znajdują się u Liska, bo tam była próba. O prezentach i BĘC mówi Skarpetnik. Sceny: 1, 3, 4, 7, 9 i 10.</p></div></div>

<div class="page"><h2>Do wycięcia: list</h2>
<div class="cut letter"><div>RATUNKU!<br>W NOCY KTOŚ ZABRAŁ<br>MOJĄ LEWĄ SKARPETKĘ W PASKI.<br>PRZYJDŹCIE SZYBKO!<br><br>TWÓJ</div><svg width="170" height="95" viewBox="0 0 170 95"><path d="M20 50Q10 18 48 24Q70 2 98 20Q142 8 148 44Q166 70 124 76Q96 98 70 80Q26 90 20 50Z" fill="#8a6443"/><circle cx="12" cy="80" r="6" fill="#8a6443"/><circle cx="160" cy="20" r="5" fill="#8a6443"/></svg></div>
<h2>Karteczki na paczki</h2><p style="margin-bottom:3mm">Przyklej do papierów <b>do góry nogami</b>. Przydadzą się też do ułożenia kółka.</p>
<div class="cuts">${['Nela', 'Lisek', 'Skarpetnik', 'Lunek', 'Profesor', 'Kamyk'].map((n) => cut(face(n, 125) + (n === 'Kamyk' ? 'Kamyk (tylko na tablicę)' : n), 'tag')).join('')}</div></div>
<div class="page"><h2>Do wycięcia: rzeczy i tropy</h2><p style="margin-bottom:3mm">Karty na tablicę i do kółka. Mogą też zastąpić prawdziwe rzeczy, których nie masz.</p>
<div class="cuts">${[['sock', 'Skarpetka'], ['hat', 'Czapka'], ['slippers', 'Kapcie'], ['scarf', 'Szalik'], ['gloves', 'Rękawiczki'], ['glasses', 'Okulary']].map(([k, n]) => cut(draw(PIC[k], 130) + n)).join('')}${cut(draw(PIC.foot, 170) + 'Ślad spod drzwi poczty')}</div></div>

<div class="page"><h2>Co byście zmienili?</h2>
${['Która scena jest najsłabsza albo za długa?', 'Jakie jeszcze zadanie rozruszałoby dzieci?', 'Kto z rodziny zagra kogo?', 'Czy dzieci zrozumieją, dlaczego nikt się nie przyznał?', 'Czy macie w domu pięć ciepłych rzeczy, które Kamyk może na siebie włożyć?'].map((q) => `<div class="ask"><h3>${q}</h3><i></i><i></i></div>`).join('')}</div>
</body></html>`;
const b = await chromium.launch(), page = await b.newPage(); await page.setContent(html, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
writeFileSync(new URL('./kto-okradl-miasto-2.pdf', import.meta.url), await page.pdf({ preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<i></i>', footerTemplate: '<div style="font:9px sans-serif;color:#8a80a5;width:100%;text-align:center"><span class="pageNumber"></span></div>', margin: { top: '15mm', bottom: '16mm', left: '17mm', right: '17mm' } })); await b.close();
