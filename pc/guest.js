// Paczka na Molo • gość z rysunkowej pocztówki. Zmienia wyłącznie s.guest, nigdy tury, przedmiotów ani wyniku starcia.
const guestTops=["kocie uszy","smoczy czubek","rogi z liści"],guestBottoms=["płetwy w kaloszach","kółka od walizki","ogon jak sprężyna"];
const guestPeek=["Z paczki wystają dwa puszyste, kocie uszy.","Z paczki wystaje zielony, smoczy czubek. Jest ciepły.","Z paczki wystają rogi z liści. Szeleszczą."];
const guestSeek=[
 ["Prowadzący szeleści papierem za jednym z dwóch pudełek. Kocie uszy nasłuchują. Wskażcie, skąd dochodzi dźwięk.","Pokaż poruszający się róg kartki."],
 ["Smoczy czubek reaguje na ciepło. Udawajcie detektor, a prowadzący podpowiada „cieplej” lub „chłodniej”.","Zbliżaj do siebie dłonie."],
 ["Wśród trzech papierowych listków poszukajcie dwóch z pasującym wzorem żyłek.","Porównajcie zagięcia palcem."]];
const guestSave=[
 ["Ułóżcie z kartek suchą drogę przez kałuże dla papierowej figurki. Płetwy w kaloszach przejdą po niej z obłokiem na plecach.","Poprowadź palec po trasie."],
 ["Zbudujcie z kartki wózek na obłok i wymyślcie, jak go zatrzymać na końcu stołu.","Narysujcie hamulec."],
 ["Pokażcie dłońmi, jak obłok odbija się trzy razy i powoli ląduje na niebie.","Ułóżcie trzy strzałki wysokości."]];
const guestFound=["Kocie uszy znalazły obłok.","Smoczy czubek znalazł obłok.","Rogi z liści znalazły obłok."];
const guestHelped=["Płetwy w kaloszach pomogły mu wrócić na niebo.","Kółka od walizki pomogły mu wrócić na niebo.","Ogon jak sprężyna pomógł mu wrócić na niebo."];
const guestTraits=g=>guestTops[g.top]+" + "+guestBottoms[g.bottom];
const guestMemory=g=>guestFound[g.top]+" "+guestHelped[g.bottom];
// Jedna sylwetka i sześć wymiennych części. Wygląd zależy tylko od dwóch cech.
function guestShape(top,bottom,boxed=false){
 const tops=[
  '<path d="M33 46L36 13L57 33Z" fill="#9d86cf"/><path d="M38 38L39 22L51 32Z" fill="#f3b3c4"/><path d="M87 46L84 13L63 33Z" fill="#9d86cf"/><path d="M82 38L81 22L69 32Z" fill="#f3b3c4"/>',
  '<path d="M40 38L46 16L54 31L60 7L66 31L74 16L80 38Z" fill="#4f9c63" stroke="#2f6b43" stroke-width="2" stroke-linejoin="round"/>',
  '<g fill="#7cbf5a" stroke="#3f7a35" stroke-width="2"><path d="M44 36Q22 26 26 6Q46 14 44 36Z"/><path d="M76 36Q98 26 94 6Q74 14 76 36Z"/></g><path d="M43 33L30 11M77 33L90 11" stroke="#3f7a35" stroke-width="1.5"/>'];
 const bottoms=[
  '<g fill="#f2c230" stroke="#b58a14" stroke-width="2"><path d="M36 82H52V104H36Z"/><path d="M68 82H84V104H68Z"/></g><g fill="#3fa6a0"><path d="M30 104Q44 96 58 104Z"/><path d="M62 104Q76 96 90 104Z"/></g>',
  '<path d="M38 88H82" stroke="#6b5240" stroke-width="5"/><g fill="#334a55" stroke="#c9d3d6" stroke-width="3"><circle cx="40" cy="98" r="9"/><circle cx="80" cy="98" r="9"/></g><circle cx="40" cy="98" r="2" fill="#c9d3d6"/><circle cx="80" cy="98" r="2" fill="#c9d3d6"/>',
  '<g fill="#9d86cf"><ellipse cx="46" cy="90" rx="8" ry="6"/><ellipse cx="74" cy="90" rx="8" ry="6"/></g><path d="M86 74L100 68L90 80L104 74L94 86L108 80" fill="none" stroke="#7a62ad" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'];
 const body='<ellipse cx="60" cy="62" rx="31" ry="28" fill="#b8a3e6" stroke="#7a62ad" stroke-width="2"/><ellipse cx="60" cy="70" rx="17" ry="13" fill="#efe6ff"/>'+
  '<circle cx="49" cy="55" r="5" fill="#263845"/><circle cx="71" cy="55" r="5" fill="#263845"/><circle cx="47.5" cy="53.5" r="1.7" fill="white"/><circle cx="69.5" cy="53.5" r="1.7" fill="white"/><path d="M55 65Q60 69 65 65" fill="none" stroke="#5b3d6b" stroke-width="2" stroke-linecap="round"/>';
 const box='<path d="M18 58H102V110H18Z" fill="#d49a5c" stroke="#8d5d33" stroke-width="2"/><path d="M14 52H106V62H14Z" fill="#e7b273" stroke="#8d5d33" stroke-width="2"/><path d="M54 52H66V110H54Z" fill="#f4e1b4" opacity=".8"/><text x="32" y="92" font-size="16" font-family="Georgia" fill="#5d3b1f">½</text>';
 return (boxed?'':bottoms[bottom])+tops[top]+body+(boxed?box:'')
}
const guestArt=(g,boxed=false)=>svg("0 0 120 112",guestShape(g.top,g.bottom,boxed));
function guestOnMap(g,[x,y],[lx,ly]){
 if(!g)return "";
 const cloud=g.stage===3?'<g transform="translate('+Math.min(lx+58,715)+' '+Math.max(ly-205,32)+')"><ellipse rx="34" ry="15" fill="#ffffff"/><ellipse cx="-14" cy="-9" rx="17" ry="13" fill="#ffffff"/><ellipse cx="12" cy="-12" rx="19" ry="15" fill="#ffffff"/><circle cx="-6" cy="-2" r="2" fill="#41606b"/><circle cx="7" cy="-2" r="2" fill="#41606b"/></g>':'';
 return '<g transform="translate('+(x+34)+' '+(y-8)+') scale(.52)">'+guestShape(g.top,g.bottom,g.stage===0)+'</g>'+cloud
}
function guestBadge(){
 const g=s.guest;
 if(!g)return "";
 return btn("guestOpen",g.stage===0?"📦 Paczka na Molo":g.stage<3?"☁ Kichnięcie pod pomostem":"Stworek z Molo ✓","gold")
}
function guestAt(i){
 const g=s.guest;
 if(!g)return "";
 if(i===0)return guestBadge();
 if(i===2&&g.stage===3)return '<div class="paper"><b>Obłok nad latarnią</b>Obłok próbuje nadać wasz znak • '+esc(s.signal)+'. '+
  (s.signal===signals[0]?'Robi dwa małe deszcze. Nela otwiera parasol dopiero po drugim. „Doskonale. Nareszcie suchy parasol”.':'Wychodzi mu z tego mały, zadowolony deszczyk.')+'</div>';
 return ""
}
const guestJournal=()=>s.guest&&s.guest.stage===3?'<div class="paper"><b>Gość z Poczty Kuzynów</b>'+esc(guestMemory(s.guest))+'</div>':"";
const guestCamp=()=>s.guest&&s.guest.stage===3?'<small>Przy ognisku drzemie wasz stworek • '+esc(guestTraits(s.guest))+'. Obłok pilnuje, żeby nikomu nie padało na koc.</small>':"";
function guestScene(n,replay){
 const g=s.guest,next=(label,step)=>primary("guestStep",label,step+(replay?":r":""));
 const tag=replay?'<div class="hint">Powtórka • ta sama przygoda bez nowej nagrody. Zapis się nie zmienia.</div>':"";
 const task=([text,quiet])=>'<p class="hero">'+text+'</p><small>Wariant cichy • '+quiet+'</small><small>Prowadzący czyta zadanie i odwraca ekran. Można odpowiedzieć ruchem, dźwiękiem lub rysunkiem.</small>';
 if(n===0)return show("Paczka na Molo",tag+'<div class="guest">'+guestArt(g,true)+'</div>'+
  quote("Nela","Przesyłka do… obojga? Mam tu pół adresu, pół znaczka i pół kanapki. W sprawie kanapki odmawiam składania zeznań.")+
  '<p>'+guestPeek[g.top]+' Zgadnijcie, co siedzi w środku. Każdy może zgadywać.</p>'+next("Niech wyjdzie!",1));
 if(n===1)return show("Stworek z dwóch stron",tag+'<div class="guest">'+guestArt(g)+'</div>'+
  quote("Nela","Jeżeli widzicie gdzieś przednią połowę kota, powiedzcie jej, żeby przestała iść. Tylna połowa jeszcze zakłada kalosze.")+
  '<div class="paper"><b>Góra • '+guestTops[g.top]+'　/　Dół • '+guestBottoms[g.bottom]+'</b>Która grupa co wymyśliła? Pokażcie swoją część palcem.</div>'+
  '<h3>Pod pomostem coś kicha</h3><p>To malutki obłok, który boi się wypłynąć. Pomoże go znaleźć pierwsza cecha • '+guestTops[g.top]+'.</p>'+task(guestSeek[g.top])+next("Znaleźliśmy obłok",2));
 if(n===2)return show("Obłok pod pomostem",tag+'<p>Obłok drży i chowa się za palem. Pomoże mu druga cecha • '+guestBottoms[g.bottom]+'.</p>'+task(guestSave[g.bottom])+next("Dorosły potwierdza • obłok jest na niebie",3));
 return show("Obłok nad portem",tag+'<div class="guest">'+guestArt(g)+'</div><p class="hero">'+esc(guestMemory(g))+'</p>'+
  '<p>Obłok został nad portem. Kliknijcie Latarnię na mapie. Obłok spróbuje nadać wasz znak.</p>'+
  (replay?'':'<small>Wspomnienie trafiło do kroniki. Przygoda nie zmienia starcia ani skarbów.</small>')+
  btn("guestStep","Rozegrajcie jeszcze raz","","0:r")+primary("close","Wracamy do portu"))
}
function guestWelcome(top,bottom){
 const g=s.guest;
 if(g&&g.top===top&&g.bottom===bottom){render();say("Ten stworek już mieszka w porcie. Nie dodaliśmy drugiego.");return guestScene(Math.min(g.stage,3),false)}
 if(g&&!confirm("W porcie mieszka już stworek • "+guestTraits(g)+". Zamienić go na nowego gościa?"))return;
 s.guest={v:1,top,bottom,stage:0};render();
 show("Na Molo stoi pół paczki",'<div class="guest">'+guestArt(s.guest,true)+'</div><p>Krawędź jest idealnie gładka. Paczka poczeka na Molo także po zamknięciu gry i po nocy.</p>'+
  '<small>Zanim ją otworzycie, każda grupa może narysować swoją wersję stworka i schować rysunek do koperty „Otworzyć, kiedy się zobaczymy”.</small>'+primary("guestOpen","Podejdźcie do paczki"))
}
function guestAct(a,v){
 const g=s.guest;
 if(!g)return leaveDialog();
 if(a==="guestOpen")return guestScene(g.stage,false);
 if(a==="guestStep"){
  const [n,r]=String(v).split(":"),step=+n;
  if(!(step>=0&&step<=3))return;
  if(r)return guestScene(step,true);
  if(step===g.stage+1){g.stage=step;render()}
  return guestScene(Math.min(step,g.stage),false)
 }
}
