// Ostateczna wersja historii. Uruchomienie: node historia/zrob-pdf-ostateczna.mjs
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


// Koło z pięcioma buziami. Zgodnie z ruchem wskazówek: Lisek, Skarpetnik, Profesor, Nela, Lunek.
const RING = ['Lisek', 'Skarpetnik', 'Profesor', 'Nela', 'Lunek'], MADE = { Lisek: 'sock', Skarpetnik: 'hat', Profesor: 'slippers', Nela: 'scarf', Lunek: 'gloves' };
const at = (i, r) => { const a = (i * 72 - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
/** turn = -1: koło po pociągnięciu za nuty. Prezenty na stole nie ruszają się z miejsca. */
const table = (turn) => `<svg viewBox="-150 -150 300 300" width="250" height="250"><circle r="98" fill="#f3f0fb" stroke="#3a2a78" stroke-width="2"/>${RING.map((n, i) => { const [x, y] = at(i + turn, 66), [u, v] = at(i, 124); return `<g transform="translate(${x - 25} ${y - 25})">${face(n, 50)}</g><g transform="translate(${u - 24} ${v - 24})">${draw(PIC[MADE[n]], 48)}</g>`; }).join('')}<circle r="5" fill="#ffb52e"/></svg>`;
const wheel = `<svg viewBox="-200 -200 400 400" width="640" height="640"><circle r="196" fill="#fbfaff" stroke="#3a2a78" stroke-width="2" stroke-dasharray="7 5"/>${RING.map((n, i) => `<g transform="rotate(${i * 72})"><path d="M0 -190V-172M-6 -183L0 -190L6 -183" fill="none" stroke="#8a80a5" stroke-width="2.5"/><g transform="translate(-45 -168)">${face(n, 90)}</g><text y="-62" text-anchor="middle" font-family="Baloo" font-weight="700" font-size="15" fill="#3a2a78">${n}</text></g>`).join('')}<circle r="9" fill="#ffb52e"/></svg>`;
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

.tables{display:grid;grid-template-columns:1fr 1fr;gap:4mm;text-align:center;margin:3mm 0}.tables b{display:block;font:700 13pt Baloo;color:#3a2a78}.tables p{font-size:10.4pt;margin:0}.tables>div>svg{display:block;margin:1mm auto}
.wheel{display:block;margin:4mm auto}.pair{display:grid;grid-template-columns:1fr 1fr;position:relative;border:.5mm dashed #8a80a5;border-radius:3mm}.pair>div{display:grid;place-items:center;gap:2mm;padding:6mm;font:700 13pt Baloo;color:#3a2a78}.pair>div+div{border-left:.5mm dashed #8a80a5}.pair>svg{position:absolute;left:50%;top:22mm;transform:translateX(-50%)}
.finale{border-top:1mm solid #3a2a78;margin-top:4mm;padding-top:4mm}.finale>h2{break-after:avoid}.wish{align-content:start;padding-top:4mm;grid-template-columns:auto auto;justify-content:center}.tear{position:relative;overflow:hidden}.tear>svg.t{position:absolute;right:0;bottom:0}.row2{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:5mm}.letter{min-height:78mm;font-size:18pt;line-height:1.45}
</style></head><body>

<h1>Kto okradł miasto?</h1><p class="sub">Tajemnica pięciu paczek</p>
<img class="map" src="${PLAN_IMAGE}" alt="">
<p class="lead">W Mieście Iskierki zginęła lewa skarpetka. Podejrzany nosi ją na nosie. Sprawa rozwiązana? O nie. Dopiero się zaczyna!</p>
<p>Śledztwo i przedstawienie dla dzieci w wieku 6-7 lat. Dzieci są detektywami, a dorośli grają mieszkańców albo użyczają głosu pluszakom. Zabawa trwa około godziny z przerwą. Jest też wersja na 30 minut.</p>
<div class="note"><b>Tylko dla dorosłych.</b> Strony 2-3 czyta prowadzący przed zabawą. Kto gra jedną postać i sam chce mieć zagadkę, niech weźmie tylko swoją kartę roli.</div>

<div class="page"><h2>Co się naprawdę stało</h2>
<ol class="night">
<li><b>Tajna próba.</b> Dziś są urodziny Kamyka, strażnika, który marznie na moście. Wczoraj wieczorem pięcioro przyjaciół ćwiczyło u Neli na poczcie „Sto lat”. Każdy przyniósł dla niego coś ciepłego. Paczki były jednakowe i nikt nie zdradził, co jest w środku.</li>
<li><b>Koło z buziami.</b> Na okrągłym stole leżało papierowe koło. Każdy postawił paczkę przy swojej buzi i wszyscy poszli śpiewać do kuchni.</li>
<li><b>SZURRR i TRRRACH!</b> Profesor wrócił po nuty. Kartka utknęła pod kołem, więc pociągnął. Róg się urwał, okulary spadły pod krzesło, a koło <b>obróciło się o jedną buzię</b>. Bez okularów niczego nie zauważył.</li>
<li><b>Stuk, stuk… stuk.</b> Kamyk usłyszał śpiew i zapukał. Zawsze mu odpowiadają, po jednym stuknięciu od każdego. Tym razem ze strachu o niespodziankę zgasili światło i siedzieli cicho. Smutny Kamyk wrócił na most.</li>
<li><b>Paczki do domu.</b> Nela rozdała paczki według buzi, bo każdy chciał rano dołożyć życzenia. Koło schowała pod poduszkę na krześle, a Profesora odprowadziła do domu.</li>
<li><b>Rano</b> w paczkach były cudze rzeczy! Każdy pomyślał: „Okradli mnie! A teraz pomyślą, że to ja kradnę!” i wszystko schował. Tylko Lisek napisał list do detektywów. Profesor niczego się nie domyślił.</li></ol>
<div class="tables"><div><b>Przed szarpnięciem</b>${table(0)}<p>Każda paczka leży przy buzi tego, kto ją zrobił.</p></div><div><b>Po szarpnięciu</b>${table(-1)}<p>Paczki stoją tak samo. Przesunęły się tylko buzie.</p></div></div></div>

<div class="page"><h2>Kto co ma</h2>
<table><tr><th colspan="2">Mieszkaniec</th><th colspan="2">Chowa u siebie</th><th colspan="2">Sam zrobił</th><th>Dlaczego wygląda na winnego</th></tr>
${[['Lisek', 'gloves', 'rękawiczki', 'sock', 'skarpetki', 'Wezwał detektywów, a śpi na cudzej rzeczy.'], ['Skarpetnik', 'sock', 'lewa skarpetka', 'hat', 'czapka', 'Ma skradzioną skarpetkę na nosie!'], ['Profesor', 'hat', 'czapka', 'slippers', 'kapcie', 'Nie daje zajrzeć do kosza.'], ['Nela', 'slippers', 'kapcie', 'scarf', 'szalik', 'Uciekła z posterunku.'], ['Lunek', 'scarf', 'szalik', 'gloves', 'rękawiczki', 'Schował się i nie wychodzi.']].map(([n, i, a, j, b, c]) => `<tr><td>${face(n, 34)}</td><td><b>${n}</b></td><td>${draw(PIC[i], 32)}</td><td>${a}</td><td>${draw(PIC[j], 32)}</td><td>${b}</td><td>${c}</td></tr>`).join('')}
<tr><td>${face('Kamyk', 34)}</td><td><b>Kamyk</b></td><td></td><td>nic</td><td></td><td>nic</td><td>Nic mu nie zginęło, a kłamie, że nie był pod pocztą.</td></tr></table>
<h2 style="margin-top:6mm">Co przygotować</h2>
<div class="cols"><ul><li><b>Pięć ciepłych rzeczy:</b> para skarpetek, czapka z pomponem, kapcie, długi szalik, rękawiczki</li><li><b>Wydruki:</b> koło, list, skarpetki z sercem, nuty i okulary</li><li>Pięć kartek z ostatniej strony na życzenia</li><li>Kosz albo torba z uchwytem i ściereczka dla Profesora</li><li>Książka, którą Profesor trzyma do góry nogami</li><li>Torba i beret dla Neli</li><li>Rudy włos z białym końcem, może być z włóczki</li><li>Kartka na tropy i kredki</li><li>Sześć krzeseł albo poduszek do kręgu</li><li>Coś pysznego na urodziny</li></ul></div>
<h3 style="margin-top:4mm">Gdzie co leży</h3>
<ul><li><b>Nela:</b> kapcie w torbie, czubki trochę wystają.</li><li><b>Lisek:</b> rękawiczki pod poduszką, obok karta z prawą skarpetką.</li><li><b>Skarpetnik:</b> papierowa lewa skarpetka na nosie. Prawdziwą parę schowaj czystą na finał.</li><li><b>Lunek:</b> szalik na szyi, koniec wystaje zza fotela.</li><li><b>Profesor:</b> czapka w koszu pod ściereczką. W książce nuty z urwanym rogiem.</li><li><b>Poczta:</b> okulary pod krzesłem. Koło i urwany róg nut pod poduszką na krześle.</li></ul>
<div class="note"><b>Znak ciszy.</b> Na początku umówcie się, że gdy detektyw kładzie palec na ustach, wszyscy zastygają. Dorośli też, nawet w połowie kichnięcia.</div></div>

<div class="page"><h2>Śledztwo</h2>
${scene(1, 'List z plamą', 'Posterunek: stół, lampka i pusta kartka na tropy', ['Nela'], [
  t('Dzieci wymyślają nazwę swojego biura i ćwiczą znak ciszy. Puk, puk! Wpada zdyszana Nela z listem. Z jej torby wystają czubki kapci.'),
  say('Nela', 'Przesyłka pilna! Podpis wpadł w kałużę. Co mam w torbie? Buty! Jestem kotem, mam cztery łapy!'),
  t('I ucieka, zanim ktoś zdąży zapytać o coś więcej.'),
  task('przeczytać list. W kopercie jest rudy włos z białym końcem. Nela też jest ruda, ale białego końca nie ma. Kto ma taki ogon?')], 'komuś zginęła lewa skarpetka. Listonoszka coś ukrywa.')}
${scene(2, 'Poduszka zeznaje', 'Lisia Nora: kanapa, koc i poduszka', ['Lisek'], [
  t('Lisek chrapie. Dzieci robią najgłupsze miny świata, aż ktoś parska śmiechem. Lisek twierdzi, że to poduszka. Przesłuchajcie ją!'),
  say('Lisek', '(grubym głosem poduszki) Proszę mnie obrócić. Z drugiej strony lepiej pamiętam.'),
  t('Pod spodem leżą cudze rękawiczki.'),
  say('Lisek', 'To nie moje! Były w mojej paczce. Kto mi uwierzy, że mnie okradli, kiedy śpię na cudzych rękawiczkach? Ale wiem, kto ma moją skarpetkę. Widziałem ją w oknie. Na nosie Skarpetnika!'),
  task('zabrać kartę z prawą skarpetką. Jest na niej pół serca. Drugie pół ma ta skradziona.')], 'list napisał Lisek. Jest okradziony, a sam ma coś cudzego.')}
${scene(3, 'Podejrzany nos', 'Jaskinia: koc przewieszony przez stół', ['Skarpetnik'], [
  say('Skarpetnik', 'Wszyscy pytają mnie o skarpetkę. Może ktoś wreszcie zapyta skarpetkę o mnie?'),
  t('Skarpetka odpowiada cienkim głosem: „Było ciemno. Potem ktoś otworzył paczkę. I nagle na całym świecie zrobił się nos”. Połówki serca pasują! Niech dzieci się ucieszą, że złapały złodzieja.'),
  say('Skarpetnik', 'To nie moje! Znalazłem ją w swojej paczce i ogrzewa mi katar. A mnie zginęła czapka z pomponem! Sam ją zrobiłem! To miał być prez… a… a… APSIK!'),
  task('zatrzymać kichnięcie znakiem ciszy. Potem zapytać, co jeszcze pamięta. Skarpetnik: „Wczoraj ktoś tak pukał: stuk, stuk… stuk”. Nauczcie się tego rytmu.')], 'wiadomo, gdzie jest skarpetka. Nie wiadomo, jak tam trafiła. Złodziej też jest okradziony!')}
${scene(4, 'Strażnik, któremu nikt nie odpowiedział', 'Most: dwa paski papieru albo niebieski koc', ['Kamyk'], [
  t('Przez most idzie się krokiem kamienia, bardzo powoli. Kamyk na powitanie wystukuje: stuk, stuk… stuk. To ten rytm!'),
  say('Kamyk', 'Na poczcie? Ja? Skąd. Przecież. Nawet mi. Nie otworzyli.'),
  t('Zróbcie pauzę, aż dzieci zauważą, że się wygadał.'),
  say('Kamyk', 'Śpiewali. Chciałem też. Zawsze pukam. A oni odpowiadają. Po jednym stuknięciu. Wczoraj nic. Więc zapukałem sobie. W drugą rękę.'),
  task('pocieszyć Kamyka i zapamiętać, na co czekał: na pięć stuknięć.')], 'Kamyk był pod drzwiami, ale nie wszedł. Nic nie zabrał i jest mu smutno.')}
${scene(5, 'Wilczek z bardzo długim ogonem', 'Kryjówka: za fotelem', ['Lunek'], [
  t('Zza fotela wystaje koniec szalika i powoli się wsuwa. Lunek boi się hałasu, więc wołajcie najcichszym „auuu” na świecie. Odpowiada jak echo i powtarza każde słowo. Powiedzcie: „Nie mam szalika”.'),
  say('Lunek', 'Nie mam szalika… ojej. To nie moje! Chciałem go oddać, ale jak zapytacie, skąd go mam, to się wygadam, że to prezent na urodziny Kamyka. Ojej! Wygadałem się.'),
  t('Sam zrobił rękawiczki. Wczoraj wszyscy śpiewali w kuchni, a z pokoju dobiegło długie „szurrr” i krótkie „trrrach”.'),
  task('szukać w domu, co robi takie dźwięki. Lunek wybiera najbardziej podobne: przesuwany i darty papier.')], 'cudze rzeczy to prezenty. Od teraz dzieci też mają tajemnicę przed Kamykiem!')}
${scene(6, 'Kapcie, które się wykluły', 'Dziupla: fotel i kosz przykryty ściereczką', ['Profesor'], [
  t('Profesor czyta książkę do góry nogami i kłania się lampie.'),
  say('Profesor', 'Ciii! Zapakowałem kapcie, a rano miały puchatą główkę. Wykluły się! Słyszycie, jak piszczy?'),
  t('Gdy unosi kosz za ucho, dorosły robi „pii!”. Dzieci odkrywają czapkę i sprawdzają, kto piszczał. Potrząsają czapką: cisza. Podnoszą pusty kosz: „pii!”.'),
  say('Profesor', 'Czyli cały ranek śpiewałem kołysanki koszowi? I co, zasnął?'),
  t('Z książki wypada kartka z nutami. Ma urwany róg.'),
  task('zabrać nuty. I pomyśleć: kto miał w torbie kapcie i mówił, że to jego buty?')], 'Profesor nie widzi bez okularów. Ktoś ma jego kapcie. Czas wrócić do Neli!')}
${scene(7, 'Przeszukanie poczty', 'Poczta: krzesło z poduszką, a pod nim okulary', ['Nela'], [
  t('Nela przymierza kapcie na przednie łapy. Przyłapana wreszcie mówi prawdę.'),
  say('Nela', 'To nie moje! Moja paczka miała w środku szalik. Bałam się, że mnie zamkniecie, a ja mam jeszcze cztery listy!'),
  task('przeszukać pocztę. Detektywi znajdują okulary, a pod poduszką koło z buziami i urwany róg. Róg pasuje do nut Profesora!'),
  say('Nela', 'Na tym kole stały nasze paczki, każda przy swojej buzi. Potem je rozdałam. Patrzyłam na buzie, naprawdę!'),
  t('Nie wyjaśniajcie jeszcze niczego. Zabierzcie koło i zwołajcie całe miasto.')], 'ktoś wyszarpnął nuty spod koła. Co się wtedy stało?')}
</div>

<div class="finale"><h2>Wielki finał</h2><p style="margin-bottom:2mm"><b>Najpierw przerwa</b> na picie i przekąskę. W kręgu stawiamy sześć krzeseł. Szóste jest dla Kamyka, który kończy obchód i czeka za drzwiami.</p>
${scene(8, 'Wszyscy są winni!', 'Koło leży na środku podłogi', ['Nela', 'Lisek', 'Skarpetnik', 'Lunek', 'Profesor'], [
  t('Każdy pokazuje na kogoś innego: „To on!”. Lisek opowiada sprawę, ale wszystko myli, a detektywi go poprawiają.'),
  say('Lisek', 'Wczoraj na poczcie nie było nikogo. Potem Kamyk wleciał przez komin, zjadł pięć paczek i wysiedział dwa kapcie…'),
  t('Teraz każdy kładzie znalezioną rzecz <b>przy swojej buzi</b>. Dzieci pytają o każdą: „Kto to zrobił?”. Żadna się nie zgadza! Dajcie Profesorowi okulary i nuty. Niech pokaże, jak je wczoraj wyciągał.'),
  task('co się stanie, jeśli obrócimy tylko koło, a rzeczy zostawimy? Dzieci obracają je <b>o jedną buzię, tak jak chodzą wskazówki zegara</b>. Wszystko pasuje!'),
  say('Profesor', 'Hu! A ja myślałem, że przesunąłem tylko nuty.'),
  t('Zapytajcie głośno: „To kto okradł miasto?”. <b>Nikt!</b>'),
  say('Lisek', 'Przepraszam, Skarpetniku. Zobaczyłem skarpetkę i przestałem myśleć.'),
  say('Skarpetnik', 'Przyjmuję. Nos się jeszcze zastanawia.')], 'jedno szarpnięcie i kilka małych kłamstw zrobiły z miasta bandę złodziei.')}
${scene(9, 'Raz, dwa, trzy!', 'Krąg, wszyscy twarzami do środka', ['Skarpetnik', 'Lisek', 'Lunek', 'Nela', 'Profesor'], [
  t('Siadacie tak: po prawej ręce Skarpetnika Lisek, po prawej Liska Lunek, dalej Nela, potem Profesor. Po prawej Profesora znów jest Skarpetnik. Każdy trzyma to, co znalazł rano.'),
  task('na okrzyk detektywów „Raz, dwa, trzy!” każdy podaje swoją rzecz <b>w prawo</b>. Jednym ruchem wszystkie prezenty wracają do tych, którzy je zrobili!'),
  t('Lisek zamienia papierową skarpetkę na prawdziwą parę. Dzieci rysują życzenia i dokładają je do prezentów.')], 'wystarczyło usiąść razem i powiedzieć: „To nie moje”.')}
${scene(10, 'Stuk, stuk… stuk', 'Drzwi, a potem stół z czymś pysznym', ['Kamyk'], [
  t('Zza drzwi słychać pukanie. Nikt z dorosłych się nie rusza. Poczekajcie, aż dzieci same odpowiedzą: stuk, stuk, stuk, stuk, stuk. Pięć razy!'),
  say('Kamyk', 'Odpowiedzieliście. Mogę tu usiąść?'),
  say('Nela', 'A jak myślisz, po co ci kapcie? Przecież nie na most!'),
  t('Kamyk ubiera się od stóp do głów i pierwszy raz mówi bez przerw: „Jest mi ciepło nawet w środku!”. Śpiewacie „Sto lat”, a detektywi dostają ordery.'),
  say('Kamyk', 'A jak zapukam jutro? Też odpowiecie?'),
  t('Pozwólcie odpowiedzieć dzieciom. Potem Profesor podnosi kosz. „Pii!” Kamyk kiwa głową: „Dobrze. Jeden już się zgłosił”.')], 'gdy ktoś puka, warto odpowiedzieć.')}
</div>

<div class="page"><h2>Karty ról</h2><p style="margin-bottom:4mm">Rozetnij i daj każdemu jego kartę. Mówcie swoimi słowami. Zgadzać się muszą tylko rzeczy i to, kto co słyszał. Wczoraj wieczorem wszyscy oprócz Kamyka byli na próbie.</p>
${role('Nela', 'Nela, listonoszka', { how: 'Zdyszana, mówi szybko, robi trzy rzeczy naraz.', night: 'Próba była u Ciebie. Po niej rozdałaś paczki według buzi na kole i schowałaś koło pod poduszkę.', morning: 'W Twojej paczce były cudze kapcie.', hide: 'kapcie w torbie. Uciekasz, zanim ktoś zapyta.', tell: 'wszystko, ale dopiero gdy dzieci wrócą na pocztę. Ty zrobiłaś szalik.', moment: 'kapcie na przednich łapach.', props: 'beret, torba, kapcie, list. W kręgu po prawej masz Profesora.' })}
${role('Lisek', 'Lisek Drzemek', { how: 'Mówi przez sen i chrapie w najgorszym momencie.', night: 'Zapakowałeś lewą skarpetkę, bo prawa nie była gotowa. Potem próba i spanie.', morning: 'Chciałeś dołożyć prawą, a w paczce były cudze rękawiczki. Napisałeś list.', hide: 'rękawiczki pod poduszką.', tell: 'że Skarpetnik ma Twoją skarpetkę. Dajesz dzieciom kartę z prawą.', moment: 'głos poduszki, a w finale opowieść na opak i przeprosiny.', props: 'koc, poduszka, rękawiczki, karta skarpetki. W kręgu po prawej masz Lunka.' })}
${role('Skarpetnik', 'Skarpetnik, goblin', { how: 'Skrzekliwy, zakatarzony, bardziej obrażony niż groźny. Nie strasz dzieci.', night: 'Kichałeś w kuchni. Słyszałeś pukanie: stuk, stuk… stuk.', morning: 'W paczce zamiast Twojej czapki była jedna skarpetka. Idealna na nos!', hide: 'nic. Przykro Ci, że wszyscy od razu myślą o Tobie.', tell: 'że zginęła Ci czapka i jak ktoś pukał. Nauczcie się rytmu razem.', moment: 'skarpetka zeznaje cienkim głosem.', props: 'papierowa skarpetka, chusteczki. W kręgu po prawej masz Liska.' })}
${role('Kamyk', 'Kamyk, strażnik mostu', { how: 'Po jednym słowie, bardzo wolno, z kamienną miną.', night: 'Usłyszałeś śpiew i zapukałeś: stuk, stuk… stuk. Nikt nie odpowiedział.', morning: 'Stoisz na moście i myślisz, że Cię nie chcą.', hide: 'że byłeś pod drzwiami i długo czekałeś.', tell: 'że zawsze odpowiadało Ci pięć stuknięć.', moment: 'w finale pukasz jeszcze raz i czekasz na dzieci.', props: 'szary koc. O prezentach nic nie wiesz! Podczas zebrania jesteś za drzwiami.' })}
${role('Lunek', 'Lunek, wilczek', { how: 'Szeptem. Chowa się przy każdym głośnym dźwięku i powtarza słowa jak echo.', night: 'Z kuchni słyszałeś długie „szurrr” i krótkie „trrrach”. Nie widziałeś, co to.', morning: 'W paczce był cudzy szalik. Bardzo długi.', hide: 'szalik, ale słabo, bo wystaje.', tell: 'że to prezenty na urodziny Kamyka. Ty zrobiłeś rękawiczki.', moment: 'najcichsze „auuu” i wygadanie się.', props: 'szalik, coś szarego. W kręgu po prawej masz Nelę.' })}
${role('Profesor', 'Profesor Mądruś, sowa', { how: 'Uroczysty i pewny siebie. Kłania się lampie, bo zgubił okulary.', night: 'Wróciłeś po nuty. Utknęły, więc pociągnąłeś. Szurrr, trrrach! Nic się przecież nie stało.', morning: 'Zapakowałeś kapcie, a w paczce było coś puchatego. Wykluły się!', hide: 'nic. O nuty możesz opowiedzieć od razu, gdy ktoś zapyta.', tell: 'że masz pisklę i że ono piszczy. Robisz „pii!”, gdy rusza się ucho kosza.', moment: 'zakładasz okulary i pokazujesz, jak wyciągałeś nuty.', props: 'książka do góry nogami, nuty, kosz, czapka. W kręgu po prawej masz Skarpetnika.' })}
</div>

<div class="page"><h2>Gdy coś pójdzie inaczej</h2>
${when('Dzieci od razu mówią: „Paczki się zamieniły!”', 'Brawo! Zapiszcie to na kartce. Zapytaj: „A jak? I dlaczego u wszystkich naraz?”. Odpowiedź daje dopiero koło.')}
${when('Dogonią Nelę już w pierwszej scenie', 'Nela pokazuje kapcie i mówi: „To nie moje!”. O kole przypomni sobie dopiero na poczcie. Gra toczy się dalej.')}
${when('Same znajdą koło wcześniej', 'Niech je zabiorą i próbują zgadnąć, do czego służy. Nie tłumacz.')}
${when('Obrócą koło w złą stronę', 'Nic nie będzie pasować. To dobrze. Zapytaj: „A w drugą?”.')}
${when('Ktoś wygada się Kamykowi', 'Kamyk szepcze: „To ja. Poćwiczę. Zdziwienie.” i pokazuje trzy coraz dziwniejsze miny. Dzieci wybierają najlepszą na finał.')}
${when('Dziecko boi się Skarpetnika', 'Niech pierwsza odezwie się skarpetka.')}
${when('„Czemu nikt nie powiedział prawdy?”', 'Najlepsze pytanie całej zabawy. Odpowiedzcie szczerze: „Bałem się, że pomyślicie, że to ja”.')}
<div class="note"><h3>Wersja na 30 minut</h3><p>Pomińcie most i kryjówkę Lunka (sceny 4 i 5). Rzeczy zostają te same. Skarpetnik mówi dodatkowo: „Zawsze odpowiadamy Kamykowi pięć razy, a wczoraj siedzieliśmy cicho”. Lunek przychodzi sam na pocztę, oddaje szalik i opowiada o prezentach oraz o „szurrr”.</p></div>
<div class="note" style="background:#e8f5e4"><h3>Mało dorosłych?</h3><p>Jedna osoba może grać wszystkich. Pluszaki siedzą w kręgu, a dzieci podają prezenty za nie. Gdy brakuje rąk, po „Raz, dwa, trzy!” przesuwajcie rzeczy po kolei.</p></div>
<h3>Próba w pięć minut</h3>
<ul><li>Połóż rzeczy przy buziach według tabeli „Kto co ma”. Obróć koło o jedną buzię zgodnie z zegarem. Skarpetka ma leżeć przy Lisku.</li><li>Usiądźcie w kręgu i podajcie rzeczy w prawo. Jeśli się nie zgadza, siedzicie w odwrotnej kolejności.</li><li>Przećwicz „pii!” i pukanie: dwa szybkie, przerwa, jedno wolne.</li></ul></div>

<div class="page" style="text-align:center"><h2>Do wycięcia: koło z poczty</h2><p>Wytnij i schowaj pod poduszkę na krześle Neli.</p><div style="margin-top:8mm">${wheel.replace('<svg ', '<svg class="wheel" ')}</div></div>

<div class="page"><h2>Do wycięcia: list i dowody</h2>
<div class="cut letter"><div>RATUNKU!<br>ZGINĘŁA MI LEWA SKARPETKA W PASKI.<br>PRAWA JEST ZE MNĄ.<br>POMOŻECIE?<br><br>TWÓJ</div><svg width="150" height="84" viewBox="0 0 170 95"><path d="M20 50Q10 18 48 24Q70 2 98 20Q142 8 148 44Q166 70 124 76Q96 98 70 80Q26 90 20 50Z" fill="#8a6443"/></svg></div>
<div class="pair"><div>${draw(PIC.sock, 130)}Lewa (na nos Skarpetnika)</div><div>${draw(PIC.sock, 130)}Prawa (dla Liska)</div><svg width="70" height="64" viewBox="0 0 70 64"><path d="M35 60Q2 36 6 18Q12 0 35 16Q58 0 64 18Q68 36 35 60Z" fill="#d9472f"/><path d="M35 14V62" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/></svg></div>
<p style="margin-top:4mm">Róg nut <b>oderwij</b> palcami po czerwonej linii. Ma być postrzępiony.</p><div class="row2" style="margin-top:2mm"><div class="cut tear" style="min-height:66mm"><svg width="250" height="150" viewBox="0 0 250 150" fill="none" stroke="#2b2140" stroke-width="3" stroke-linecap="round"><path d="M20 50H230M20 64H230M20 78H230M20 92H230M20 106H230"/><g fill="#2b2140"><ellipse cx="60" cy="100" rx="9" ry="7"/><ellipse cx="105" cy="86" rx="9" ry="7"/><ellipse cx="150" cy="72" rx="9" ry="7"/></g><path d="M68 100V50M113 86V38M158 72V26"/></svg><span style="justify-self:start;padding-left:4mm">Sto lat, Kamyku!</span><svg class="t" width="110" height="100" viewBox="0 0 110 100" fill="none"><path d="M0 100L14 82L28 84L38 62L56 60L64 40L84 36L92 14L110 6" stroke="#b8451f" stroke-width="3" stroke-dasharray="6 5"/></svg></div><div class="cut" style="min-height:66mm">${draw(PIC.glasses, 210)}<span>Okulary Profesora</span></div></div></div>

<div class="page"><h2>Do wycięcia: życzenia i ordery</h2>
<div class="cuts" style="grid-template-columns:1fr 1fr">${RING.map((n) => cut(`${draw(PIC[MADE[n]], 60)}<span>Dla Kamyka!</span>`, 'wish')).join('')}${[1, 2, 3].map(() => cut(`<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ffd45e" stroke="#2b2140" stroke-width="3"/><path d="M50 18L59 40L83 42L65 58L71 82L50 69L29 82L35 58L17 42L41 40Z" fill="#fff" stroke="#2b2140" stroke-width="3" stroke-linejoin="round"/></svg><span>Detektyw Miasta Iskierki</span>`)).join('')}</div></div>
</body></html>`;
const b = await chromium.launch(), page = await b.newPage(); await page.setContent(html, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
writeFileSync(new URL('./kto-okradl-miasto-ostateczna.pdf', import.meta.url), await page.pdf({ preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<i></i>', footerTemplate: '<div style="font:9px sans-serif;color:#8a80a5;width:100%;text-align:center"><span class="pageNumber"></span></div>', margin: { top: '15mm', bottom: '16mm', left: '17mm', right: '17mm' } })); await b.close();
