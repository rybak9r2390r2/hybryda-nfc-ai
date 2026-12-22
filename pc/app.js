const $=id=>document.getElementById(id), key="dolina-port-pc-1",modal=$("modal");
const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(a,t,c="",v="")=>'<button data-a="'+a+'" data-v="'+esc(v)+'" class="'+c+'">'+t+'</button>';
const primary=(a,t,v)=>btn(a,t,"primary",v);
const field=(id,label,v,max=28)=>'<label>'+label+'<input autocomplete="off" id="'+id+'" maxlength="'+max+'" value="'+esc(v)+'"></label>';
const box=(id,label,v)=>'<label>'+label+'<textarea id="'+id+'" maxlength="250">'+esc(v)+'</textarea></label>';
const val=id=>$(id).value.trim();
const sel=(a,list,v,i=0)=>'<select aria-label="'+esc(a)+'" data-pick="'+a+'" data-i="'+i+'">'+list.map((k,j)=>'<option value="'+j+'" '+(j===v?"selected":"")+'>'+esc(k)+'</option>').join("")+'</select>';
const quote=(name,line,pic=nela())=>'<div class="quote">'+pic+'<div><b>'+esc(name)+'</b><p>'+esc(line)+'</p></div></div>';
// Starsze zapisy nie znają startów ani gościa z poczty.
function upgrade(x){if(x&&typeof x==="object"){if(!x.starts)x.starts=[0,1];if(!("guest" in x))x.guest=null}return x}
let s=fresh(),point=0,draft,notice,reading=false,blocked=false;
try{const raw=localStorage.getItem(key);if(raw){const old=JSON.parse(raw);upgrade(old);if(valid(old))s=old;else blocked=true}}catch{blocked=true}
function save(){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(s));$("saveState").textContent="✓ Zapisano w tej przeglądarce"}
 catch{$("saveState").textContent="Brak automatycznego zapisu • użyj Zapis gry → Pobierz kopię"}
}
function say(t){clearTimeout(notice);$("toast").hidden=false;$("toast").textContent=t;notice=setTimeout(()=>$("toast").hidden=true,3200)}
function show(title,html,wide=false){
 modal.className=wide?"wide":"";
 modal.innerHTML='<div class="line"><h2>'+esc(title)+'</h2>'+btn("close","Zamknij")+'</div>'+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function currentZone(){return s.phase==="fight"?s.turn.pos[s.turn.active]:2}
function crew(){
 return s.names.map((name,i)=>{
  const t=s.turn,f=s.phase==="fight",active=f&&i===t.active;
  return '<div class="player '+(active?'active':f&&t.passed[i]?'done':'')+'">'+matePic(s.pets[i])+'<div><strong>'+(i+1)+' · '+esc(name)+'</strong><small>'+tools[s.weapons[i]]+' · '+mates[s.pets[i]]+'</small>'+
   (f?'<small>'+zones[t.pos[i]]+' · '+(t.bag[i]?'★ '+t.bag[i]:'bez światła')+' · '+(t.passed[i]?'po turze':active?'gra':'czeka')+'</small>':"")+'</div></div>'
 }).join("")
}
function render(){
 save();const idx=stages.indexOf(s.phase);
 $("day").textContent=(s.phase==="end"?"Dzień 2 · Poranek":s.phase==="camp"?"Dzień 1 · Ognisko":"Dzień 1 · Wybrzeże")+"  /  Rozdział I";
 $("steps").innerHTML=["Budowa","Drużyna","Sekret","Starcie","Ognisko","Poranek"].map((n,i)=>'<span class="'+(idx===i?'on':idx>i?'past':'')+'">'+(idx>i?'✓':i+1)+' '+n+'</span>').join("");
 $("chart").innerHTML=coast(s);$("crew").innerHTML=crew();
 $("info").innerHTML=s.phase==="fight"?boardInfo():'<div class="line"><span>Dotknij miejsca na mapie, aby je odwiedzić.</span><span class="row">'+guestBadge()+btn("side",esc(s.npc)+(s.side?" ✓":" · misja poboczna"))+'</span></div>';
 $("story").innerHTML=({build,gear,reveal,fight,camp,end})[s.phase]()
}
function build(){
 return '<div class="eyebrow">Warsztat dzieci　/　01</div><h2>Zbudujcie latarnię</h2>'+quote("Nela · kocia poczta","Statki znowu parkują w piekarni! Potrzebuję waszej pomocy.")+
 '<p>Z pudełka i papieru zróbcie latarnię lub ułóżcie ją tutaj. Wymyślcie znak, który oznacza „wróć do domu”.</p>'+
 '<div class="double">'+s.names.map((n,i)=>field("name"+i,"Gracz "+(i+1),n,16)).join("")+'</div>'+field("tower","Nazwa waszej latarni",s.tower)+
 '<label>Kolor dachu i pasa</label><div class="row">'+colors.map((c,i)=>btn("color",["Koral","Morski","Fiolet","Złoto"][i],s.color===c?"chosen":"",i)).join("")+'</div>'+
 field("signal","Wasz znak powrotu",s.signal,70)+'<div class="row">'+signals.map((v,i)=>btn("signal",["Błyski","Uszy","Klaśnięcia"][i],"",i)).join("")+'</div>'+
 primary("built","Gotowe! Wybierzcie drużynę →")
}
function gear(){
 return '<div class="eyebrow">Przymierzalnia</div><h2>Kto idzie z wami?</h2><p>Każdy wybiera kartę broni i pomocnika. Zamiana pupila wymienia ich miejscami.</p>'+
 s.names.map((n,i)=>'<div class="paper"><b>'+esc(n)+'</b>'+sel("Broń",tools,s.weapons[i],i)+'<small>'+["Wszystkie drogi zwycięstwa pozostają dostępne.","W pierwszej rundzie zużyj akcję, aby opóźnić zamknięcie drogi.","W trzeciej rundzie osłoń obrócone lustro bez wydawania akcji."][s.weapons[i]]+'</small>'+sel("Pomocnik",mates,s.pets[i],i)+'<small>'+(s.pets[i]?"Raz przytrzyma lub otworzy przejście.":"Raz przyciągnie chmurę ze światłem do ciebie.")+'</small></div>').join("")+
 primary("ready","Ruszamy do portu →")+btn("back","Wróć do warsztatu")
}
function reveal(){
 return '<div class="eyebrow">Niespodzianka w porcie</div><h2>'+esc(s.tower)+'</h2><p class="hero">'+esc(s.secret)+'</p>'+quote("Nela","Ktoś nam odpowiada! Pokażcie swój znak. Ja będę statkiem. A gdzie moje pudełko?")+'<div class="paper"><b>'+esc(s.signal)+'</b>Teraz odegrajcie znak razem, z dala od ekranu.</div>'+btn("side","Odwiedź · "+esc(s.npc)+(s.side?" ✓":""))+primary("arrive","Nadpływa Admirał! →")
}
function boardInfo(){
 const t=s.turn;
 return '<div class="paper"><div class="line"><b>Latarnia '+["☆ ☆","★ ☆","★ ★"][t.lights]+'</b><b>'+(t.closed===t.round?"Droga do latarni zamknięta":"Droga otwarta")+'</b></div><div>'+
 ['Schowek '+(t.key<0?"pusty":"· klucz na "+(t.key?"Rynku":"Molo")),t.cloud<0?"Chmura znikła":"Chmura · "+zones[t.cloud],"Lustro → "+(t.mirror?"woda":"miasto")].join("　/　")+'</div>'+
 (t.asked?"<b>Admirał mówi, że odbity blask razi załogę.</b>":"")+(t.sender>=0?"<b>Sygnał czeka na odpowiedź • "+esc(s.signal)+"</b>":"")+'<small>'+esc(s.log.slice(-2).join("　•　"))+'</small></div>'
}
function fight(){
 const t=s.turn,i=t.active;
 return '<div class="eyebrow">Runda '+t.round+'　/　Admirał Ciemnooki</div><div class="paper"><b>„'+intent[Math.min(3,t.round-1)]+'”</b>'+(t.delay&&t.round===2?'Po tej rundzie spróbuję zamknąć drogę.':'')+'</div>'+
 '<h2>'+esc(s.names[i])+' · '+zones[t.pos[i]]+'</h2><p>Przynieście dwa światła do latarni lub pomóżcie Admirałowi. Dlaczego zasłania oczy?</p>'+
 '<small>'+(t.moved[i]?'✓ Po ruchu':'1 ruch')+'　•　'+(t.used[i]?'✓ Po akcji':'1 akcja')+'　•　'+mates[s.pets[i]]+(t.help[i]?' śpi':' czuwa')+'</small>'+
 (t.sender>=0?'<b>Odpowiedzcie na znak • '+esc(s.signal)+'</b>':"")+
 '<div class="row">'+legal(s).map(o=>btn("action",o.label,o.id==="pass"?"primary":o.id.startsWith("move")?"sub":"gold",o.id)).join("")+'</div>'+
 '<details><summary>Jak wygrać? Trzy sposoby</summary><ol><li>Na Molo otwórzcie schowek. Na Rynku zabierzcie światło z chmury. Każde trzeba włożyć do latarni.</li><li>Zapytajcie Admirała o oczy i obróćcie lustro na Rynku.</li><li>Włóżcie jedno światło, nadajcie przy latarni swój znak i odpowiedzcie drugim bohaterem.</li></ol><p>Ruch i akcja w dowolnej kolejności. Kolejnego gracza włącza „Zakończ turę”. Po trzeciej rundzie Admirał odpoczywa. Czas na dokończenie próby jest nieograniczony.</p></details>'+btn("idea","Mamy własne rozwiązanie")
}
function camp(){
 return '<div class="eyebrow">Ognisko · zwycięstwo</div><h2>Statek w porcie!</h2><p>'+esc(s.result)+'</p>'+quote("Nela","Admirał oddał lampy! I przysłał nam rachunek za ser. Co tu wpisać w rubryce „liczba myszy”?")+
 '<p>Rozłóżcie koc. Wybierzcie wspólny skarb od załogi i opowiedzcie, co zapamiętacie z wyprawy.</p><div class="row">'+["Łuk Gwiazdy","Tarcza Odbić"].map(t=>btn("treasure",t,s.treasure===t?"chosen":"",t)).join("")+'</div>'+
 field("memory","Do kroniki • pamiątka drużyny",s.memory,100)+guestCamp()+
 '<small>Sen rozpocznie nowy dzień. Aby wrócić później do ogniska, wystarczy zamknąć grę po zapisie.</small>'+primary("sleep","Śpimy do rana ☾")
}
function end(){
 return '<div class="eyebrow">List od załogi</div><h2>Dzień dobry, budowniczowie!</h2><p class="hero">„'+esc(s.tower)+'” świeci na waszą cześć. Załoga pamięta znak. '+esc(s.signal)+'!</p>'+
 quote("Nela","Dostałam od załogi najpiękniejszy prezent. Pudełko po waszym skarbie.")+'<div class="paper"><b>'+esc(s.treasure)+'</b>'+esc(s.memory||s.result)+'</div><p>'+esc(s.side?s.reward:s.npc+" czeka na kolejną wyprawę.")+'</p>'+btn("journal","Otwórz kronikę")+primary("again","Zagraj ponownie na tej mapie")
}
function gate(){
 show("Za kulisami",'<p>Przekaż komputer dorosłemu. Tu planujemy niespodziankę. Wpisz słowo PORT, żeby odsłonić ustawienia.</p>'+field("gate","Słowo prowadzącego","",4)+primary("open","Odsłoń pracownię")+'<small>To zasłona przed przypadkowym podejrzeniem, bez ochrony hasłem.</small>')
}
function editor(){
 show("Pracownia portu",'<p>Wybierz stanowisko, następnie kliknij wolne miejsce na szkicu. Zmieniasz pozycję znacznika. Kolejność drogi pozostaje stała.</p><div class="chart" id="editmap">'+coast(draft,true)+'</div><div class="row">'+zones.map((n,i)=>btn("place",n,i===point?"chosen":"",i)).join("")+'</div>'+
 field("place","Gdzie gramy • "+zones[point],draft.places[point])+
 '<small>Ustawcie trzy miejsca na jednym stole albo w pobliżu dorosłego. Znaczniki obrazują trasę w grze.</small>'+
 '<div class="double">'+draft.starts.map((n,i)=>'<label>Start · '+esc(draft.names[i])+sel("Start",zones,n,i)+'</label>').join("")+'</div><small>Początkowe miejsca dotyczą kolejnego rozpoczęcia starcia.</small>'+box("secret","Sekret po zakończeniu budowy",draft.secret)+
 '<h3>Postać poboczna</h3>'+field("npc","Imię",draft.npc)+
 '<label>Gdzie czeka?'+sel("Miejsce",zones,draft.home)+'</label>'+box("quest","Zadanie poza ekranem",draft.quest)+box("reward","Co zmieni się rano?",draft.reward)+
 primary("publish","Zapisz scenę i ukryj sekrety"))
}
function readEditor(){
 for(const id of ["secret","npc","quest","reward"])draft[id]=val(id)||draft[id];
 draft.places[point]=val("place")||draft.places[point]
}
function side(){
 show(s.npc,'<div class="eyebrow">'+zones[s.home]+' • '+esc(s.places[s.home])+'</div><p class="hero">'+esc(s.quest)+'</p>'+(s.side?'<div class="hint">✓ Ukończono. Wróćcie tu po nocy.</div>':primary("solved","Dorosły potwierdza wykonanie")))
}

function saveMenu(){
 show("Zapis gry",'<p>'+esc($("saveState").textContent)+'. Przy wznowieniu otwórz ten sam plik w tej samej przeglądarce. Przed zmianą komputera lub lokalizacji pliku pobierz kopię.</p>'+
 primary("download","Pobierz kopię JSON")+btn("import","Wczytaj kopię z pliku")+'<small>Plik zawiera też sekret prowadzącego. Zachowaj go dla siebie.</small>'+btn("reset","Nowa gra i przywrócenie domyślnej mapy","danger"))
}
function leaveDialog(){modal.close();modal.replaceChildren();draft=null}
function quiet(){if(window.speechSynthesis)speechSynthesis.cancel();reading=false;$("voice").textContent="▷ Posłuchaj"}
function speak(){
 if(reading)return quiet();
 if(!window.speechSynthesis)return say("Przeczytajcie tekst wspólnie.");
 const t=Array.from($("story").querySelectorAll("h2,p,.paper")).filter(el=>!el.closest("details")&&!el.querySelector("select")).map(el=>el.innerText).join(". ");
 const u=new SpeechSynthesisUtterance(t);u.lang="pl-PL";
 u.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith("pl")&&v.localService)||null;
 reading=true;$("voice").textContent="■ Zatrzymaj";
 u.onend=u.onerror=()=>{if(reading){reading=false;$("voice").textContent="▷ Posłuchaj"}};
 speechSynthesis.speak(u)
}
function handle(a,v){
 if(a==="voice")return speak();
 if(a.startsWith("post")){if(reading)quiet();return post(a,v)}
 if(a.startsWith("guest")){if(reading)quiet();return guestAct(a,v)}
 if(a==="help")return show("Pierwsza wyprawa",'<p>Usiądźcie razem przy komputerze. Każde dziecko wybiera bohatera. Przy jednym dziecku drugą rolę bierze dorosły.</p><div class="paper"><b>Na stole lub w pokoju</b><ol><li>Narysujcie trzy kartki • Molo, Rynek, Latarnia. Na Molo połóżcie klucz i papierową gwiazdkę, drugą schowajcie na Rynku pod kartką z chmurą.</li><li>Zbudujcie latarnię z pudełka. Wybierzcie własny sygnał powrotu.</li><li>Podczas gry przesuwajcie też papierowe gwiazdki. Po każdym ruchu w świecie wybierajcie akcję na ekranie.</li></ol></div><p>Można zagrać w całości myszką. Ustawienia dla dorosłego znajdziesz pod przyciskiem „Prowadzący”. Po przygotowaniu zamknij je przed przekazaniem komputera dzieciom.</p>'+primary("close","Zaczynamy!"));
 if(reading)quiet();
 if(a==="close")return leaveDialog();
 if(a==="gm")return gate();
 if(a==="open"){
  if(val("gate").toUpperCase()!=="PORT"){ $("gate").focus();return }
  point=0;draft=JSON.parse(JSON.stringify(s));return editor()
 }
 if(a==="place"){readEditor();point=+v;return editor()}
 if(a==="publish"){
  readEditor();
  if(draft.quest!==s.quest||draft.npc!==s.npc)draft.side=false;
  s=draft;leaveDialog();say("Scena zapisana. Można zaprosić dzieci.")
 }
 if(a==="side")return side();
 if(a==="solved"&&!s.side){s.side=true;log(s,s.npc+" • zadanie wykonane");leaveDialog();say("Rano przyjdzie wiadomość!")}
 if(a==="loc"){
  const i=+v;
  return show(zones[i],'<p>Wasze miejsce • '+esc(s.places[i])+'</p><p>'+["Tu przybijają statki. Znajdziecie tu schowek na światło.","Na środku targu stoi wielkie lustro.","Tu stoi wasza latarnia. "+esc(s.tower)][i]+'</p>'+(i===s.home?btn("side","Porozmawiaj • "+esc(s.npc)):"")+guestAt(i)+(s.phase==="fight"&&legal(s).some(o=>o.id==="move"+i)?primary("action","Przejdź tutaj","move"+i):""))
 }
 if(a==="journal")return show("Kronika drużyny",'<p>'+esc(s.names.join(" i "))+'　•　'+esc(s.tower)+'</p>'+(s.log.length?'<ol>'+s.log.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>':'<p>Pierwszy wpis powstanie po ukończeniu latarni.</p>')+guestJournal()+btn("download","Pobierz zapis gry"))
 if(a==="save")return saveMenu();
 if(a==="download"){
  const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:"application/json"})),link=document.createElement("a");
  link.href=url;link.download="Port-Gwiazd-zapis.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return
 }
 if(a==="import")return $("importer").click();
 if(a==="reset"||a==="again"){
  if(!confirm("Rozpocząć nową grę? Bieżący zapis zostanie zastąpiony."))return;
  const old=s;s=fresh();blocked=false;
  if(a==="again")for(const k of ["names","points","starts","places","tower","color","signal","npc","home","secret","quest","reward","guest"])s[k]=old[k];
  leaveDialog()
 }
 if(a==="color")s.color=colors[+v];
 if(a==="signal")s.signal=signals[+v];
 if(a==="built"){
  for(const id of ["name0","name1","tower","signal"])if(!val(id)){ $(id).focus();return say("Uzupełnijcie puste pole.") }
  s.phase="gear"
 }
 if(a==="back")s.phase="build";
 if(a==="ready"){s.phase="reveal";log(s,"Zbudowaliśmy latarnię „"+s.tower+"”. Znak • "+s.signal)}
 if(a==="arrive"){s.phase="fight";s.turn=startTurn();s.turn.pos=[...s.starts];log(s,"Admirał próbuje zabrać światło.")}
 if(a==="action"){
  if(modal.open)leaveDialog();if(!act(s,v))return;
  if(v==="ask"&&s.phase==="fight")return renderWithClue()
 }
 if(a==="idea")return show("Wasze rozwiązanie",box("idea","Jak sprowadziliście statek do portu?","")+primary("accept","Dorosły zatwierdza zakończenie"))
 if(a==="accept"&&s.phase==="fight"){
  if(!val("idea"))return $("idea").focus();
  win(s,"Pomysł drużyny • "+val("idea"));leaveDialog()
 }
 if(a==="treasure")s.treasure=v;
 if(a==="sleep"){
  if(!s.treasure)return say("Najpierw wybierzcie wspólny skarb.");
  s.phase="end";log(s,"Noc w obozie • "+s.treasure+" • "+s.memory);
  if(s.side)log(s,s.reward)
 }
 render()
}
function renderWithClue(){
 render();show("Admirał Ciemnooki","<p class='hero'>„Lustro razi moją załogę! Myślałem, że muszę schować wszystkie światła. Znacie lepszy sposób?”</p>")
}
document.addEventListener("input",e=>{
 const id=e.target.id;if(!["tower","signal","memory","name0","name1"].includes(id))return;
 if(id.startsWith("name"))s.names[+id[4]]=e.target.value.trim();else s[id]=e.target.value.trim();
 $("crew").innerHTML=crew();save()
});
document.addEventListener("change",e=>{
 const k=e.target.dataset.pick,i=+e.target.dataset.i,v=+e.target.value;
 if(!k)return;
 if(k==="Start"){draft.starts[i]=v;return}
 if(k==="Miejsce"){draft.home=v;return}
 if(k==="Broń")s.weapons[i]=v;
 if(k==="Pomocnik"){s.pets[i]=v;s.pets[1-i]=1-v}
 render()
});
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-a]");
 if(b)return handle(b.dataset.a,b.dataset.v);
 const map=e.target.closest("#editmap");
 if(!map)return;
 const r=map.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*100/r.width),y=Math.round((e.clientY-r.top)*100/r.height);
 if(x<11||x>89||y<36||y>78||draft.points.some(([a,b],i)=>i!==point&&Math.hypot((a-x)*1.5,b-y)<30)){
  $("editmap").nextElementSibling.setAttribute("title","Wybierz wolne miejsce.");
  const m=map.querySelector(".warning")||document.createElement("span");m.className="warning";m.textContent="Wybierz wolne miejsce bliżej środka.";map.append(m);setTimeout(()=>m.remove(),2100);return
 }
 draft.points[point]=[x,y];map.innerHTML=coast(draft,true)
});
$("importer").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;
 try{
  if(f.size>150000)throw Error();
  const x=upgrade(JSON.parse(await f.text()));if(!valid(x))throw Error();
  if(!confirm("Wczytać tę przygodę zamiast bieżącego zapisu?"))return;
  s=x;blocked=false;leaveDialog();render();say("Wczytano zapis")
 }catch{leaveDialog();say("Niepoprawny zapis. Bieżąca gra jest bez zmian.")}
};
modal.addEventListener("cancel",e=>{e.preventDefault();leaveDialog()});
$("mark").innerHTML=icon("compass");
render()
