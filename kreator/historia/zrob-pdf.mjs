// Składa historię do wydruku. Uruchomienie: node historia/zrob-pdf.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { sampleProject } from '../src/data/sample.js';
import { PLAN_IMAGE } from '../src/data/sampleMap.js';
import { faceSvg } from '../src/ui/face.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const p = sampleProject(), who = Object.fromEntries([...p.chars, ...p.enemies].map((c) => [c.name.split(' ')[0], c.look]));
const face = (n, s = 64) => faceSvg(who[n], s);
const css = readFileSync(new URL('../dist/app.css', import.meta.url), 'utf8').match(/@font-face\{[^}]*\}/g).join('');

const scene = (n, title, where, faces, story, task, clue) => `<section class="scene"><header><b class="no">${n}</b><div><h3>${title}</h3><small>${where}</small></div><div class="faces">${faces.map((f) => face(f, 52)).join('')}</div></header>${story.map((x) => `<p>${x}</p>`).join('')}<div class="two"><p><b>Zadanie dzieci</b>${task}</p><p><b>Co dzieci już wiedzą</b>${clue}</p></div></section>`;
const role = (n, name, rows) => `<div class="role">${face(n, 74)}<div><h3>${name}</h3>${rows.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join('')}</div></div>`;
const ask = (q, hint) => `<div class="ask"><h3>${q}</h3><p>${hint}</p><i></i><i></i></div>`;

const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Kto okradł miasto?</title><style>${css}
@page{size:A4;margin:16mm 17mm 17mm}
*{box-sizing:border-box;margin:0}body{font:11.2pt/1.5 Nunito,sans-serif;color:#2b2140}
h1,h2,h3{font-family:Baloo,Nunito,sans-serif;line-height:1.15;color:#3a2a78}h1{font-size:35pt}h2{font-size:21pt;margin-bottom:3mm}h3{font-size:14pt}
p+p{margin-top:2.2mm}.page{break-before:page}.lead{font-size:13pt;margin:3mm 0 5mm}
.map{display:block;height:142mm;margin:0 auto 5mm;border-radius:4mm}
.note{background:#fff3cf;border-radius:3mm;padding:4mm 5mm;margin:4mm 0;break-inside:avoid}
.scene{break-inside:avoid;padding:4.5mm 0;border-top:.5mm solid #ddd5f0}.scene header{display:flex;gap:4mm;align-items:center;margin-bottom:2mm}.scene header>div:nth-child(2){flex:1}.scene small{color:#6b5f85;font-size:10pt}
.no{font:700 18pt/11mm Baloo;width:11mm;height:11mm;border-radius:50%;background:#3a2a78;color:#fff;text-align:center;flex:none}.faces{display:flex;gap:1mm}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:3mm}.two p{margin:0;background:#f3f0fb;border-radius:3mm;padding:3mm 4mm;font-size:10.4pt;line-height:1.42}.two p+p{background:#e8f5e4}.two b{display:block;font-family:Baloo;color:#3a2a78}
.night{list-style:none;padding:0}.night li{padding:1.5mm 0 1.5mm 7mm;border-left:.8mm solid #ffb52e;position:relative}.night li:before{content:'';position:absolute;left:-2.1mm;top:3.2mm;width:3.4mm;height:3.4mm;border-radius:50%;background:#ffb52e}
table{width:100%;border-collapse:collapse;margin-top:1mm}td,th{text-align:left;padding:1mm 2.5mm;border-bottom:.3mm solid #ddd5f0;vertical-align:middle;font-size:10.6pt}th{font-family:Baloo;color:#3a2a78}td svg{display:block}
.role{display:grid;grid-template-columns:22mm 1fr;gap:4mm;padding:3.6mm 0;border-top:.5mm solid #ddd5f0;break-inside:avoid;font-size:10.6pt;line-height:1.42}.role p+p{margin-top:.6mm}
.ask{break-inside:avoid;margin-top:6mm}.ask p{color:#5a4e74}.ask i{display:block;height:9.5mm;border-bottom:.3mm solid #a99fc4}
</style></head><body>

<h1>Kto okradł miasto?</h1>
<p class="lead">Domowe śledztwo dla dzieci w wieku 6-7 lat, trochę jak przedstawienie. Dzieci są detektywami. Dorośli grają mieszkańców albo użyczają głosu pluszakom.</p>
<img class="map" src="${PLAN_IMAGE}" alt="">
<p>W Mieście Iskierki w jedną noc wszystkim coś zginęło. Każdy mieszkaniec coś ukrywa, każdy trochę kręci i każdy wygląda na winnego. Na końcu dzieci zwołują wielkie zebranie i same odkrywają prawdę.</p>
<div class="note"><b>To wersja robocza.</b> Nic nie jest zamknięte. Dalej jest cała tajemnica, potem historia krok po kroku, role i miejsce na nowe pomysły. Najlepiej czytać z długopisem i kreślić bez litości. Dzieciom nie pokazywać!</div>

<div class="page"><h2>Co się naprawdę stało</h2>
<ul class="night">
<li><b>Wieczór.</b> Mieszkańcy spotykają się przy tajnym ognisku. Planują urodziny-niespodziankę dla Kamyka, strażnika mostu. On nie może się o tym dowiedzieć.</li>
<li><b>Ulewa.</b> Wszyscy mokną. Każdy wiesza jedną mokrą rzecz na wspólnym sznurku przy ogniu i biegnie do domu. Lisek obiecuje pilnować. Udaje, że śpi, żeby złapać ewentualnego złodzieja, i… naprawdę zasypia.</li>
<li><b>Później.</b> Kamyk stoi sam na moście i dziwi się, gdzie są wszyscy. Idzie sprawdzić. Przy ognisku nie ma już nikogo prócz śpiącego Liska. Kamyk wiesza swoją mokrą czapkę i dla rozgrzewki tańczy, nucąc: „hu, hu, ha!”.</li>
<li><b>Środek nocy.</b> Kamyk zdążył już odejść. Profesor Mądruś, czyli sowa, wraca po zgubione okulary. Bez nich widzi na sznurku coś małego, mokrego, co trzęsie się na wietrze. „Biedne pisklęta!” Zabiera wszystkie do ciepłej dziupli i woła do nich czule: „hu, hu”. Razem z nimi zabiera własny kapeć.</li>
<li><b>Lunek, mały wilczek,</b> słyszy z domku „hu, hu” i grzecznie odpowiada „auuu!”. Odpowiada mu echo. Lunek ucieka przez most i chowa się w kryjówce. Na moście nikogo nie ma.</li>
<li><b>Rano.</b> Wszystkim czegoś brakuje. Profesor też szuka swojego kapcia. Naprawdę nie wie, że to on jest złodziejem.</li></ul>
<h3 style="margin-top:3mm">Co komu zginęło</h3><p>Każda rzecz jest inna, ale wszystkie są <b>miękkie i ciepłe</b>. To najważniejsza wskazówka: ktoś chciał kogoś ogrzać.</p>
<table><tr><th></th><th>Kto</th><th>Co zginęło</th><th>Dlaczego wygląda na winnego</th></tr>
<tr><td>${face('Lisek', 40)}</td><td>Lisek Drzemek</td><td>lewa skarpetka</td><td>Miał pilnować i nic nie umie wyjaśnić.</td></tr>
<tr><td>${face('Nela', 40)}</td><td>Nela, listonoszka</td><td>rękawiczka</td><td>Uciekła z posterunku i chowa coś w torbie.</td></tr>
<tr><td>${face('Lunek', 40)}</td><td>Lunek</td><td>szalik</td><td>Zniknął z domu tej samej nocy.</td></tr>
<tr><td>${face('Kamyk', 40)}</td><td>Kamyk</td><td>czapka z pomponem</td><td>Kłamie, że całą noc stał na moście.</td></tr>
<tr><td>${face('Skarpetnik', 40)}</td><td>Skarpetnik</td><td>nic!</td><td>Tylko jemu nic nie zginęło, a na nosie ma skarpetkę.</td></tr>
<tr><td>${face('Profesor', 40)}</td><td>Profesor Mądruś</td><td>ciepły kapeć</td><td>Wcale nie wygląda. A to właśnie on.</td></tr></table></div>

<div class="page"><h2>Historia krok po kroku</h2>
${scene(1, 'Brudny list', 'Posterunek detektywów: stół, lampka i pusta tablica', ['Nela'], ['Dzieci mają odznaki i czekają na pierwszą sprawę. Puk, puk! Wpada zdyszana kotka z torbą pełną listów. Rzuca kopertę na stół i ucieka bez słowa.', 'List jest cały w błocie: „RATUNKU! W NOCY KTOŚ ZABRAŁ MOJĄ SKARPETKĘ! PRZYJDŹCIE DO MNIE. TWÓJ…”. Dalej jest już tylko wielka plama. W kopercie leży rudy włos z białą końcówką.'], 'Same czytają list. Oglądają plamę i włos przez lupę. Pierwszy trop trafia na tablicę.', 'Ktoś został okradziony, ale nie wiadomo kto. A listonoszka uciekła. Podejrzane!')}
${scene(2, 'Pogoń za listonoszką', 'Od domu do domu, trasą z mapy', ['Nela'], ['Na poczcie Neli już nie ma, została tylko skrzynka i mokre ślady. Ktoś mówi: „Dopiero co tu była!”. Dzieci biegną do następnego domu.', 'Złapana Nela się tłumaczy: „Uciekłam? Ja się spóźniałam! Zostały mi jeszcze cztery listy!”. Ma ubrudzony fartuszek. Pędziła, wpadła w kałużę i zabrudziła list. Włos nie jest jej. Ale na pytanie o torbę robi się czerwona: „Tam nic nie ma!”.'], 'Gonią Nelę, a w zamian za odpowiedzi pomagają jej dostarczyć jeden list, na przykład idąc jak kot, na palcach.', 'Nela jest niezdarna, a nie zła. Też coś jej zginęło: rękawiczka. I martwi się, że Lunek nie odbiera dziś poczty.')}
${scene(3, 'Śpioch, który nie śpi', 'Lisia Nora: kanapa z kocem', ['Lisek'], ['Rudy ogon z białą końcówką! To Lisek napisał list. Chrapie jednak tak głośno, że trudno w to uwierzyć. Trzeba go rozśmieszyć.', 'Lisek przyznaje, że pilnował skarpetki i zasnął. Raz otworzył oko: po niebie leciało coś w paski. Gdzie wisiała skarpetka? „Na sznurku. Zwykłym sznurku. Na pewno nie przy żadnym ognisku!” I dodaje szeptem: „Skarpetnik ma skarpetkę na nosie. Sami pomyślcie!”.'], 'Robią najgłupsze miny świata, aż Lisek pęknie ze śmiechu.', 'Złodziej nadleciał albo coś rzucił. Lisek wygadał się o jakimś ognisku. Dlaczego nie chciał o nim mówić?')}
${scene(4, 'Miejsce zdarzenia', 'Polana: poduszki dookoła lampki, obok prawdziwy sznurek z klamerkami', ['Lisek', 'Nela'], ['Kubki, poduszki i zgaszone ognisko. Na sznurku pięć pustych klamerek, pod nim piórko, a w błocie wielkie, ciężkie ślady. W trawie leżą czyjeś okulary.', 'Przyłapani mieszkańcy wreszcie szepczą prawdę: „Ciii! Planowaliśmy urodziny-niespodziankę dla Kamyka. Nie mówcie mu ani słowa!”. Od tej chwili dzieci też mają tajemnicę.'], 'Liczą klamerki i pytają, kto co powiesił. Lisek, Nela, Lunek, Profesor… to cztery osoby. Czyja była piąta klamerka?', 'Wszyscy kręcili, bo chronili niespodziankę. Ale ktoś piąty był przy ognisku i nikomu o tym nie powiedział.')}
${scene(5, 'Kichający podejrzany', 'Jaskinia: koc przewieszony przez stół', ['Skarpetnik'], ['„To nie ja! Apsik! Zawsze wszyscy myślą, że to ja!” Goblin jest zły i nie chce gadać. Najpierw trzeba go uspokoić: podać chusteczkę, rozśmieszyć albo przyznać, że mu się wierzy.', 'Skarpetka na nosie jest jego własna, bo druga taka sama jest na jego nodze. Ma katar i grzeje nos. Na ognisko nie przyszedł, bo był chory. Przez katar nie mógł spać i słyszał w nocy: „hu, hu!”.'], 'Znajdują sposób, żeby się uspokoił. Potem sprawdzają obie skarpetki.', 'Skarpetnik jest niewinny. W nocy ktoś mówił „hu, hu”.')}
${scene(6, 'Strażnik, który podryguje', 'Most: niebieski koc na podłodze', ['Kamyk'], ['Kamyk mówi po jednym słowie: „Stałem. Tu. Całą. Noc.”. Nudzi się i jest smutny: „Nikt. Do mnie. Dziś. Nie przyszedł.”. Zginęła mu czapka z pomponem. Gdzie ją zostawił? „Na… sznurku. Ojej.”', 'Gdy myśli, że nikt nie patrzy, tańczy i nuci: „hu, hu, ha!”. A wielkie ślady w błocie pasują do jego stóp.'], 'Przechodzą przez most krokiem kamienia. Muszą przesłuchać Kamyka tak, żeby nie zdradzić niespodzianki!', 'Piąta klamerka jest jego. Kłamał. Mówi „hu, hu”. Wszystko wskazuje na Kamyka!')}
${scene(7, 'Najcichsze „auuu” na świecie', 'Kryjówka: za zasłoną albo w krzakach', ['Lunek'], ['Domek Lunka jest pusty, a miska pełna. Kłaczki szarej wełny prowadzą do kryjówki. Lunek boi się głośnych dźwięków, więc trzeba go zawołać najciszej, jak się da.', 'Opowiada: „Ktoś zawołał «hu, hu», więc odpowiedziałem. I coś odpowiedziało mnie! Uciekłem przez most. Kamyka tam nie było. Ale nad głową coś mi zaszumiało!”'], 'Wołają szeptem „auuu”. Potem uczą Lunka, że echo to nie potwór.', 'Kamyka nie było na moście. Ale coś przeleciało nad mostem, a kamienie nie latają!')}
${scene(8, 'Profesor i jego maluchy', 'Dziupla: fotel, a obok kosz przykryty kocem', ['Profesor'], ['Profesor wita się z lampą i kłania szafie. Sam prosi o pomoc: „Hu, hu! Mnie też okradziono! Zginął mój kapeć!”. Bez okularów nic nie widzi.', 'Gdy ktoś podchodzi do kosza, syczy: „Ciii! Moje pisklęta śpią. Biedactwa, tak zmarzły tej nocy”. Nikt nie może zajrzeć, bo je obudzi.'], 'Mówią szeptem i chodzą na palcach. Mogą zaśpiewać „pisklętom” cichą kołysankę.', 'Profesor też jest okradziony. Ma skrzydła i mówi „hu, hu”. I ma jakieś zmarznięte pisklęta…')}
${scene(9, 'Narada detektywów', 'Z powrotem na posterunku. Dobra chwila na picie i przekąskę', [], ['Na tablicy wiszą już skarpetka, rękawiczka, szalik, czapka i kapeć. Co je łączy? Dzieci dotykają prawdziwych rzeczy z domu i szukają odpowiedzi: wszystkie są <b>miękkie i ciepłe</b>.', 'Komu mogą być potrzebne? I kto ma skrzydła?'], 'Układają tropy i głośno zgadują. Każdy detektyw może mieć inne zdanie.', 'Złodziej latał, zgubił piórko i zabierał tylko to, co grzeje.')}
${scene(10, 'Wielkie Zebranie', 'Posterunek: wszyscy siedzą w kręgu', ['Nela', 'Kamyk', 'Skarpetnik', 'Profesor'], ['Dzieci wzywają mieszkańców po kolei i pokazują każdemu jeden trop. Każdy ma jeden moment prawdy. Nela prosi, żeby Kamyk zasłonił oczy, i pokazuje dzieciom, co chowa w torbie: szalik dla niego! Potem Kamyk przyznaje: „Byłem. Tam. Sam. Tańczyłem.”. Skarpetnik pokazuje drugą skarpetkę na nodze.', 'Na końcu dzieci dają Profesorowi okulary i odkrywają kosz. „To moje pisklęta! O… ten maluch wygląda zupełnie jak mój kapeć. Hu! To ja jestem złodziejem?!”'], 'Wybierają, kogo pytają i jaki trop pokazują. To one wskazują winnego. Pomyłka kończy się śmiesznym alibi i nową podpowiedzią.', 'Nikt nie był zły. Profesor chciał tylko pomóc.')}
${scene(11, 'Niespodzianka!', 'Tam, gdzie stoi stół z czymś pysznym', ['Kamyk', 'Lunek', 'Lisek'], ['Wszystkie rzeczy wracają do właścicieli. Kamyk myślał, że wszyscy o nim zapomnieli, a tu: „STO LAT!”. Dostaje szalik i pierwszy raz tańczy przy wszystkich.', 'Skarpetnik dostaje zaproszenie jako pierwszy, bo za często był oskarżany bez powodu. Dzieci dostają ordery.'], 'Zdradzają wreszcie sekret, którego tak długo pilnowały, i tańczą taniec Kamyka.', 'Nie oskarżaj nikogo tylko dlatego, że wygląda podejrzanie.')}
</div>

<div class="page"><h2>Role</h2><p>Nie trzeba uczyć się tekstu. Wystarczy wiedzieć, jak postać mówi i co ukrywa, a resztę można wymyślać na bieżąco. Kto nie chce grać, tego zastąpi pluszak. Jedna osoba może mieć kilka ról.</p><div style="height:3mm"></div>
${role('Nela', 'Nela, listonoszka', [['Jak grać', 'zdyszana, mówi szybko, ciągle zerka na zegarek'], ['Ukrywa', 'wełnę na szalik dla Kamyka i to, że było ognisko'], ['Gdy nikt nie patrzy', 'biega z listami po domu'], ['Rekwizyt', 'beret, torba, fartuszek z plamą']])}
${role('Lisek', 'Lisek Drzemek', [['Jak grać', 'mówi przez sen, chrapie w najgorszych momentach'], ['Ukrywa', 'że miał pilnować sznurka i zasnął'], ['Gdy nikt nie patrzy', 'otwiera jedno oko i szybko je zamyka'], ['Rekwizyt', 'kocyk albo poduszka']])}
${role('Skarpetnik', 'Skarpetnik, goblin', [['Jak grać', 'skrzekliwie, z wielkim katarem, bardziej obrażony niż groźny'], ['Ukrywa', 'że przykro mu, bo wszyscy zawsze oskarżają właśnie jego'], ['Gdy nikt nie patrzy', 'kicha coraz głośniej'], ['Rekwizyt', 'dwie jednakowe skarpetki: jedna na nos, druga na nogę']])}
${role('Kamyk', 'Kamyk, strażnik mostu', [['Jak grać', 'po jednym słowie, bardzo wolno, z kamienną miną'], ['Ukrywa', 'że zszedł z mostu i tańczył'], ['Gdy nikt nie patrzy', 'podryguje i nuci „hu, hu, ha!”'], ['Rekwizyt', 'szary koc. <b>Nie wie nic o niespodziance</b>']])}
${role('Lunek', 'Lunek, wilczek', [['Jak grać', 'szeptem, chowa się za każdym głośniejszym słowem'], ['Ukrywa', 'że boi się własnego echa'], ['Gdy nikt nie patrzy', 'cicho odpowiada „auuu” na każdy hałas'], ['Rekwizyt', 'coś szarego, z czego wystaje ogon']])}
${role('Profesor', 'Profesor Mądruś, sowa', [['Jak grać', 'mądrze i uroczyście, ale wszystko myli z drzewem albo szafą'], ['Ukrywa', 'nic. Naprawdę wierzy, że w koszu śpią pisklęta'], ['Gdy nikt nie patrzy', 'śpiewa do kosza kołysankę'], ['Rekwizyt', 'szalik jako skrzydła, kosz z kocem']])}
</div>

<div class="page"><h2>Tu potrzebne są nowe pomysły</h2><p>Każda myśl się przyda, także zupełnie szalona. Można też skreślić to, co się nie podoba.</p>
${ask('Czy każdemu powinno zginąć coś innego?', 'Druga możliwość: wszystkim giną lewe skarpetki. Jest śmieszniej, ale znika zagadka „miękkie i ciepłe”.')}
${ask('Czy to nie za trudne albo za długie dla dzieci w wieku 6-7 lat?', 'Co można skrócić, wyrzucić albo podzielić na dwa dni?')}
${ask('Jakie zadania dodać?', 'Najlepiej takie, przy których dzieci się ruszają i śmieją.')}
${ask('Kto mógłby zagrać kogo?', 'I czyj głos albo mina najlepiej pasuje do której postaci?')}
${ask('Czego brakuje? Co jest nudne?', 'Nowa postać, inny winny, inne zakończenie, wszystko wolno.')}
</div></body></html>`;
const b = await chromium.launch(), page = await b.newPage(); await page.setContent(html, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
writeFileSync(new URL('./kto-okradl-miasto.pdf', import.meta.url), await page.pdf({ preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<i></i>', footerTemplate: '<div style="font:9px sans-serif;color:#8a80a5;width:100%;text-align:center"><span class="pageNumber"></span></div>', margin: { top: '16mm', bottom: '17mm', left: '17mm', right: '17mm' } })); await b.close();
