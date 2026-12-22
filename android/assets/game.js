"use strict";
const $=id=>document.getElementById(id);
const pets=[
 ["Iskierka","Smok ognia","Rozgrzej jajko. Przytrzymaj runę, aż rozbłyśnie.","Złoty płomień"],
 ["Lunek","Wilk księżycowy","Nie spłosz wilczka. Utrzymaj telefon nieruchomo przez 3 sekundy.","Tropienie"],
 ["Mądruś","Sowa runiczna","Co po angielsku oznacza słowo „forest”?","Wskazówka"],
 ["Kamyk","Kamienny golem","Obudź głaz. Dotknij trzech run w kolejności od najmniejszej do największej.","Kamienna tarcza"]
];
const trails=["Polana Księżycowa","Srebrny Potok","Las Szeptów","Most Strażnika"];
const target=[30,50,70,90],storeKey="dolina-1";
let state={trip:0,d:0,walked:0,fruit:3,pals:[{xp:0,form:0,born:Date.now()},null,null,null],lead:0};
try {const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&saved.pals)state=saved;}catch(e){}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state));}catch(e){say("Nie udało się zapisać gry.");}}
let device={},mode="map",picked=0,walk="off",scan=false,hold=0,clock=0,order=0,notice;
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
function say(s){clearTimeout(notice);$("toast").hidden=false;$("toast").textContent=s;notice=setTimeout(()=>$("toast").hidden=true,2900);}
const who=()=>[1,2,3,0][state.trip%4];
const goal=()=>target[state.trip%4];
const asking=()=>state.d>=goal();
const xp=(n,amount)=>state.pals[n].xp+=amount;
function phone(name,arg){if(window.Trail){if(name==="buzz")Trail.buzz();else Trail[name](arg);}}
function cancel(){
 clearInterval(clock);clock=0;hold=0;order=0;
 phone("sense",false);if(scan){scan=false;phone("scan",false);}
}
function go(next){
 unselect();cancel();if(walk!=="off"){walk="off";phone("walk",false);}
 mode=next;render();window.scrollTo(0,0);
}
function button(fn,label,cls=""){return `<button class="${cls}" data-act="${fn}">${label}</button>`;}
function progress(p){return '<div class="track"><i id="bar" style="width:'+Math.min(100,p)+'%"></i></div>';}
const tabs=[["map","map","Wyprawa"],["pets","paw","Chowańce"],["nest","heart","Opieka"],["kit","bag","Plecak"]];
function render(){
 $("nav").innerHTML=tabs.map(([key,ico,title])=>button(key,icon(ico)+title,mode===key?"on":"")).join("");
 $("app").innerHTML=`<header><h1>Dolina Iskierki</h1><div class="stats">${icon("star")} ${state.trip} <span style="opacity:.45">·</span> ${icon("paw")} ${state.pals.filter(Boolean).length}/4</div></header>`+
 ({map:mapPage,pets:collection,nest:nest,kit:packPage,meet:encounter,win:reward})[mode]();
 if(mode==="map")refresh();
 if(mode==="meet")challenge();
}
function mapPage(){
 const n=who(),pal=state.pals[state.lead];
 return `<div class="map"><div id="viewport"><div class="world">${landscape()}<div id="grove"></div>
 <div class="beacon"></div><div class="pin">${pet(n)}</div>
 <div class="maplabel">${state.pals[n]?pets[n][0]:"Tajemnicze ślady"}</div>
 <div class="hero" id="hero">${pet(state.lead,pal.form)}</div>
 </div></div><button id="zoom" aria-label="Powiększenie mapy" data-act="zoom">+</button><button class="pill" data-act="chooser" id="pill">${icon("compass")} Tryb domowy</button></div>
 <section class="panel"><div><div class="kicker">Szlak ${String(state.trip+1).padStart(2,"0")} · Tropienie</div>
 <h2>${trails[state.trip%4]}</h2></div>
 <div class="row"><span id="hint"></span><b id="meters"></b></div>${progress(0)}
 <button class="primary" data-act="forward" id="forward"></button>
 <button data-act="chooser" id="switch"></button>
 <small id="status"></small></section>`;
}
function refresh(){
 if(mode!=="map")return;
 const f=Math.min(1,state.d/goal()),gps=walk!=="off";
 $("grove").innerHTML=grove();
 const points=[[66,90],[71,79],[63,71],[41,65],[28,55],[28,41],[37,31],[51,24]];
 const i=Math.min(6,Math.floor(f*7)),t=f*7-i;
 const coord=k=>points[i][k]*(1-t)+points[i+1][k]*t;
 $("hero").style.left=coord(0)+"%";$("hero").style.top=coord(1)+"%";
 $("hero").hidden=asking();$("hero").style.display=asking()?"none":"grid";
 $("meters").textContent=state.d+" / "+goal()+" m";
 $("hint").textContent=asking()?"Chowaniec odnaleziony!":f>.65?"Ślady są świeże!":"Do spotkania "+(goal()-state.d)+" m";
 $("bar").style.width=f*100+"%";
 $("forward").disabled=gps&&!asking();
 $("forward").innerHTML=asking()?icon("paw")+" Rozpocznij spotkanie":gps?icon("steps")+" Spacer trwa":icon("steps")+" Zrób krok · +5 m";
 $("pill").innerHTML=icon(gps?"gps":"compass")+(gps?"Spacer GPS":"Tryb domowy");
 $("switch").innerHTML=gps?"Zakończ spacer":icon("gps")+" Spacer z GPS";
 $("status").textContent=gps?(walk==="on"?"Dystans jest przybliżony. Po sygnale zatrzymaj się, zanim spojrzysz na ekran.":"Czekam na dokładny sygnał GPS. Wyjdź na otwartą przestrzeń."):"Dotknij owocu, żeby go zebrać. Szukaj ✦ na szlaku! Mapa jest bajkowa.";
}
function add(d,gps){
 if(mode!=="map"||asking())return;
 state.d=Math.min(goal(),state.d+d);
 if(gps)state.walked+=d;
 if(asking()){phone("buzz");if(walk!=="off"){phone("walk",false);walk="off";}}
 save();refresh();
}
function chooser(){
 if(asking())return say("Zatrzymaj się i rozpocznij spotkanie.");
 if(walk!=="off"){phone("walk",false);walk="off";return refresh();}
 if(!device.gps)return say("GPS niedostępny. Zagraj przyciskiem kroku.");
 $("status").innerHTML='Wybierz z dorosłym bezpieczny szlak. Telefon liczy metry na pierwszym planie. Nie zapisuje trasy. Gdy odejdziesz z ekranu, pomiar się zatrzyma.';
 $("switch").innerHTML="Włącz GPS na ten spacer";$("switch").dataset.act="start";
}
function encounter(){
 const n=who();
 return `<section class="panel center"><div class="kicker">Spotkanie · ${pets[n][1]}</div>
 <div class="portrait">${pet(n)}</div><h2>${pets[n][0]}</h2>
 <p id="task">${pets[n][2]}</p>${progress(0)}
 <div id="actions"></div><small id="clue">Możesz wrócić do spotkania później.</small>${button("map","Wróć na szlak")}</section>`;
}
function challenge(){
 const n=who(),a=$("actions");
 if(n===2)a.innerHTML=["Most","Las","Kamień"].map((x,i)=>button(i===1?"answer":"wrong",x)).join("");
 else if(n===3)a.innerHTML=[2,3,1].map(x=>button("r"+x,"◆ "+x)).join("");
 else{
   a.innerHTML='<button class="primary" style="touch-action:none" id="hold">Przytrzymaj runę</button>';
   if(n===1&&device.accel){
    $("clue").textContent="Możesz też przytrzymać runę zamiast używać czujnika.";
    phone("sense",true);
   }else if(n===1)$("task").textContent="Uspokój wilczka. Przytrzymaj runę przez 3 sekundy.";
   const h=$("hold");
   h.onpointerdown=e=>{
    if(clock)return;
    h.setPointerCapture(e.pointerId);hold=performance.now();clock=setInterval(()=>tick(true),50);
   };
   h.onpointercancel=h.onlostpointercapture=h.onpointerup=()=>{clearInterval(clock);clock=0;tick(false);};
 }
}
function tick(still){
 if(mode!=="meet")return;
 const now=performance.now();
 if(!still)hold=0;else if(!hold)hold=now;
 const p=hold?(now-hold)/(who()===1?30:20):0;
 $("bar").style.width=Math.min(100,p)+"%";
 if(p>=100)win();
}
function win(){
 if(mode!=="meet")return;
 const n=who();picked=n;
 if(!state.pals[n])state.pals[n]={xp:0,form:0,born:Date.now()};
 xp(n,4);xp(state.lead,3);state.fruit+=2;state.trip++;state.d=0;state.harvest=0;state.secret=false;
 phone("buzz");save();go("win");
}
function reward(){
 return `<section class="panel center"><div class="kicker">Próba ukończona</div>
 <div class="portrait">${pet(picked,state.pals[picked].form)}</div>
 <h2>${pets[picked][0]} jest z Tobą!</h2><p>Zdobywasz 2 jagody. Twój towarzysz zyskuje 3 punkty doświadczenia.</p>
 ${button("nest","Odwiedź chowańca","primary")}${button("map","Kolejna wyprawa")}</section>`;
}
function collection(){
 return '<section class="panel"><h2>Moja drużyna</h2><p>Wybierz chowańca, aby zajrzeć do jego legowiska.</p><div class="grid">'+pets.map(([name,type],i)=>{
 const p=state.pals[i];return button("pick"+i,pet(i,p&&p.form)+"<h3>"+(p?name:"???")+"</h3><small>"+(p?(state.lead===i?"Na wyprawie":p.xp+" PD"):type)+"</small>","animal"+(p?"":" off"));
 }).join("")+'</div></section>';
}
function evolution(p){return p.form<2 && p.xp>=[8,24][p.form] && Date.now()-p.born>=[600000,172800000][p.form];}
function nest(){
 const p=state.pals[picked],name=pets[picked],goal=[8,24][p.form];
 return `<section class="panel center"><div class="kicker">${["Maluch","Odkrywca","Strażnik"][p.form]} · ${name[1]}</div>
 <div class="portrait">${pet(picked,p.form)}</div><h2>${name[0]}</h2>
 <div class="card"><div class="row"><span>Doświadczenie</span><b>${p.xp} PD</b></div>${progress(goal?p.xp/goal*100:100)}
 <small>${goal?"Przemiana po "+(p.form?"2 dniach":"10 minutach")+" i zdobyciu "+goal+" PD.":"Ostatnia forma · "+name[3]}</small></div>
 ${evolution(p)?button("evolve","Rozpocznij przemianę","primary"):""}
 ${state.pack.length?button("meal",fruit(state.pack[0].k)+" Nakarm · "+foods[state.pack[0].k][0],"primary"):""}
 ${button("feed","Nakarm jagodą · zapas "+state.fruit)}
 ${button("pet","Pogłaszcz")}
 ${state.lead===picked?"<small>Towarzyszy Ci na szlaku</small>":button("lead","Zabierz na wyprawę","primary")}
 ${button("pets","Wszystkie chowańce")}</section>`;
}
function supplies(){
 const label=v=>v?"Dostępny":"Brak";
 return `<section class="panel"><div class="card">
 <div class="row">Zdobyte gwiazdy <b>${state.trip}</b></div><div class="row">Jagody <b>${state.fruit}</b></div><div class="row">Spacer GPS <b>${state.walked} m</b></div></div>
 <h3>Magiczna karta</h3><p>Przyłóż własny znacznik NFC-A, aby odebrać jagodę raz dziennie. Bez zapisu na karcie.</p>
 ${button("scan",scan?"Anuluj odczyt":"Włącz czytnik NFC","primary")}
 <div class="card"><h3>Czujniki telefonu</h3>${[["GPS",device.gps],["Akcelerometr",device.accel],["Żyroskop",device.gyro],["NFC",device.nfc]].map(([k,v])=>'<div class="row">'+k+'<small>'+(k==="NFC"&&v&&!device.enabled?"Wyłączony":label(v))+'</small></div>').join("")}</div>
 <small>Wersja 0.2 · Gra offline. Postępy są zapisane na tym urządzeniu.</small></section>`;
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");if(!b)return;
 const a=b.dataset.act;
 if(tabs.some(t=>t[0]===a)){if(a==="nest"&&b.closest("nav"))picked=state.lead;return go(a);}
 if(a==="secret"||a==="zoom"||/^find[012]$/.test(a))return atlas(a);
 if(["pending","slot","snack","rotate","helpfit","leave"].includes(a))return packAction(a,b);
 if(a==="forward"&&asking()&&state.found!=null){say("Najpierw spakuj owoc lub zostaw go na szlaku.");return go("kit");}
 if(a==="forward")return asking()?go("meet"):add(5,false);
 if(a==="chooser")return chooser();
 if(a==="start"){b.dataset.act="chooser";phone("walk",true);return;}
 if(a==="answer")return win();
 if(a==="wrong")return say("Spróbuj jeszcze raz. Tu rosną drzewa.");
 if(/^r[123]$/.test(a)){
   if(+a[1]===order+1){order++;b.disabled=true;$("bar").style.width=order*100/3+"%";if(order===3)win();}
   else say("Zacznij od najmniejszej wolnej runy.");
   return;
 }
 if(a.startsWith("pick")){const id=+a[4];if(!state.pals[id])return say("Wypatruj śladów na kolejnych szlakach.");picked=id;return go("nest");}
 if(a==="scan"){
   if(state.tagDay===today())return say("Dzisiejsza jagoda już odebrana.");
   if(!device.enabled)return say("Sprawdź, czy NFC jest włączone.");
   scan=!scan;phone("scan",scan);render();if(scan)say("Przyłóż znacznik do tyłu telefonu.");return;
 }
 const p=state.pals[picked];
 if(a==="lead")state.lead=picked;
 if(a==="pet"){if(p.day!==today()){p.day=today();p.xp++;}say(pets[picked][0]+" przytula się do Ciebie.");}
 if(a==="meal")return eat(0,picked);
 if(a==="feed"){if(!state.fruit)return say("Jagody znajdziesz na wyprawie.");state.fruit--;p.xp++;say("Mniam! +1 PD");}
 if(a==="evolve"&&evolution(p)){p.form++;phone("buzz");say("Nowa forma!");}
 save();render();
});
window.receive=function(event,value){
 if(event==="device"){device=value;if(mode==="kit")render();}
 if(event==="walk"){walk=["search","on"].includes(value)?value:"off";if(value==="denied"||value==="disabled")say("Potrzebna jest dokładna lokalizacja i włączony GPS.");refresh();}
 if(event==="distance"&&walk!=="off"){walk="on";add(value,true);}
 if(event==="steady"&&!clock&&mode==="meet"&&who()===1)tick(value);
 if(event==="tag"&&mode==="kit"&&scan&&state.tagDay!==today()){state.tagDay=today();state.fruit++;scan=false;save();render();say("Jagoda w plecaku!");}
 if(event==="pause"){cancel();drag=null;if(mode==="meet"||mode==="kit")go("map");}
};
// Owoce na szlaku i układanka w plecaku
const foods=[
 ["Borówka","6051ad","aea2ff",[[0,0]],'<circle cx="25" cy="29" r="17" fill="#6554cf"/><path fill="#372981" d="M22 18l7 3 6-5-1 7 6 3-8 1-3 6-2-7-6-2 5-2Z"/>'],
 ["Rajskie jabłka","b33e50","ff9891",[[0,0],[1,0]],'<path fill="#fc5052" d="M24 16C-1 4 3 47 20 44L25 43C45 54 54 3 24 16Z"/><path fill="#c52949" d="M10 34Q30 49 43 23Q39 50 25 43Q14 47 10 34"/>'],
 ["Słoneczne gruszki","a16821","ffd769",[[0,0],[0,1],[1,1]],'<path fill="#ffce37" d="M18 15Q24 6 30 16C32 26 42 23 40 36C39 49 7 49 8 34C8 25 17 26 18 15"/><path fill="#f69730" d="M11 38Q30 45 37 26Q47 47 21 45Z"/>'],
 ["Smocze śliwki","933782","ffade9",[[0,0],[1,0],[2,0],[1,1]],'<ellipse cx="24" cy="29" rx="16" ry="17" fill="#ed5cbe"/><path fill="#ac368e" d="M22 13Q39 34 14 42Q37 53 40 30Q38 12 22 13"/>']
];
function fruit(k){
 return svg("0 0 48 48",'<path d="M24 18Q24 7 18 5" stroke="#674338" stroke-width="4" fill="none"/>'+foods[k][4]+'<path d="M24 13Q26 1 41 4Q38 15 24 13" fill="#94ef71"/><ellipse cx="16" cy="23" rx="3" ry="5" transform="rotate(32 16 23)" fill="#fff9dc"/>');
}
state.pack??=[];
state.harvest??=0;
let selected=-1,turn=0,drag;
function unselect(){selected=-1;turn=0;drag=null;}
function cells(k,r){
 let a=foods[k][3];
 for(let i=0;i<r;i++){
  const h=Math.max(...a.map(c=>c[1]));
  a=a.map(([x,y])=>[h-y,x]);
 }
 return a;
}
function occupant(x,y){
 return state.pack.findIndex(p=>cells(p.k,p.r).some(([a,b])=>p.x+a===x&&p.y+b===y));
}
function fits(k,r,x,y){
 return cells(k,r).every(([a,b])=>{
  const id=occupant(x+a,y+b);
  return x+a>=0&&x+a<5&&y+b>=0&&y+b<4&&(id<0||id===selected);
 });
}
const activeFood=()=>selected<0?state.found:state.pack[selected].k;
const tile=k=>'--shade:#'+foods[k][1]+';--rim:#'+foods[k][2];
const countFood=()=>state.pack.reduce((s,p)=>s+foods[p.k][3].length,0);
function preview(k){
 const a=cells(k,turn),w=1+Math.max(...a.map(c=>c[0]));
 return '<div class="sample" style="grid-template-columns:repeat('+w+',26px);'+tile(k)+'">'+a.map(([x,y])=>'<i style="grid-area:'+(y+1)+'/'+(x+1)+'">'+fruit(k)+'</i>').join("")+'</div>';
}
function packPage(){
 const k=activeFood(),has=k!=null;
 let grid="";
 for(let y=0;y<4;y++)for(let x=0;x<5;x++){
  const i=occupant(x,y),p=state.pack[i];
  const edge=p?[[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>occupant(x+a,y+b)===i?'0':'3px').join(" "):"";
  grid+='<button data-act="slot" data-x="'+x+'" data-y="'+y+'" aria-label="'+(p?foods[p.k][0]:"Wolne")+' '+(x+1)+','+(y+1)+'" class="'+(p?i===selected?'chosen filled':'filled':'')+'" style="'+(p?tile(p.k)+';border-width:'+edge:'')+'">'+(p?fruit(p.k):'<span>+</span>')+'</button>';
 }
 return `<section class="panel bagpage">
 <div class="row"><h2>Leśny plecak</h2><b>${countFood()} / 20</b></div>
 <div class="satchel"><div class="lid"><i></i>${icon("paw")}<i></i></div><div id="slots">${grid}</div></div>
 <div class="row packinfo">${has?preview(k):pet(state.lead,state.pals[state.lead].form)}
 <div><b>${has?foods[k][0]:countFood()?"Co zjemy?":"Czas na zbiory!"}</b><small>${has?"Dotknij pola lub przeciągnij owoc.":countFood()?"Wybierz owoc, żeby go przełożyć lub nakarmić pupila.":"Dotknij jabłka na mapie."}</small></div></div>
 ${has?'<div class="grid">'+button("rotate","↻ Obróć")+button("helpfit","✦ Pomóż mi")+'</div>':""}
 ${selected>=0?button("snack",icon("heart")+" Nakarm · "+pets[state.lead][0],"primary"):""}
 ${selected>=0&&state.found!=null?button("pending","Wróć do znaleziska"):""}
 ${selected<0&&state.found!=null?button("leave","Zostaw na szlaku"):button("map","Wróć na szlak","primary")}
 <details><summary>Magiczna karta i zapasy · ${state.fruit} jagód</summary>${supplies()}</details></section>`;
}
function put(x,y){
 const k=activeFood();
 if(k==null)return;
 if(!fits(k,turn,x,y))return say("Tu ciasno! Obróć albo spróbuj obok.");
 const p={k,r:turn,x,y};
 if(selected<0){state.pack.push(p);state.harvest|=1<<state.source;delete state.found;delete state.source;}
 else state.pack[selected]=p;
 unselect();save();render();phone("buzz");say("Pasuje! ✦");
}
function eat(i,n){
 const p=state.pack.splice(i,1)[0],gain=foods[p.k][3].length;
 xp(n,gain);unselect();save();render();say("Mniam! +"+gain+" PD");
}
function packAction(a,b){
 if(a==="pending"){unselect();render();}
 if(a==="leave"){delete state.found;delete state.source;save();go("map");}
 if(a==="snack"&&selected>=0)eat(selected,state.lead);
 if(a==="rotate"){turn=(turn+1)%4;render();}
 if(a==="helpfit"){
  for(let r=0;r<4;r++)for(let y=0;y<4;y++)for(let x=0;x<5;x++)
   if(fits(activeFood(),r,x,y)){turn=r;return put(x,y);}
  say("Nakarm pupila, żeby zrobić miejsce.");
 }
 if(a==="slot"){
  const x=+b.dataset.x,y=+b.dataset.y,i=occupant(x,y);
  if(i>=0&&i!==selected){selected=i;turn=state.pack[i].r;render();}
  else if(activeFood()!=null)put(x,y);
  else say("Poszukaj owoców na szlaku.");
 }
}
document.addEventListener("pointerdown",e=>{
 const b=e.target.closest("#slots button,.sample");
 if(!b||!e.isPrimary)return;
 const x=+b.dataset.x,y=+b.dataset.y,id=b.matches(".sample")?selected:occupant(x,y);
 if(id<0&&!b.matches(".sample"))return;
 const p=state.pack[id];
 drag={id,sx:e.clientX,sy:e.clientY,dx:p&&b.dataset.x!=null?x-p.x:0,dy:p&&b.dataset.y!=null?y-p.y:0};
});
document.addEventListener("pointermove",e=>{
 if(!drag||!e.isPrimary||mode!=="kit")return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7)return;
 if(selected!==drag.id){selected=drag.id;turn=state.pack[selected].r;}
 drag.moved=true;
 const rect=$("slots").getBoundingClientRect();
 const x=drag.x=Math.floor((e.clientX-rect.left)*5/rect.width)-drag.dx;
 const y=drag.y=Math.floor((e.clientY-rect.top)*4/rect.height)-drag.dy;
 const k=activeFood(),ok=fits(k,turn,x,y);
 Array.from($("slots").children).forEach(b=>b.style.boxShadow="");
 for(const [a,b] of cells(k,turn)){
  if(x+a>=0&&x+a<5&&y+b>=0&&y+b<4)$("slots").children[(y+b)*5+x+a].style.boxShadow="inset 0 0 0 5px "+(ok?"#aaff99":"#ff735e");
 }
});
document.addEventListener("pointercancel",()=>{if(drag&&mode==="kit")render();drag=null;});
document.addEventListener("pointerup",e=>{
 if(!e.isPrimary)return;
 const d=drag;drag=null;
 if(d?.moved&&mode==="kit"){render();put(d.x,d.y);}
});
function grove(){
 const f=state.d/goal(),secret=state.secret;
 const paths=svg("0 0 400 365",'<g fill="none" stroke-linecap="round" stroke-width="6" stroke-dasharray="3 11" stroke="#fff4af"><path d="M170 241Q140 300 69 297"/>'+(f>=.33?'<path d="M111 155Q64 149 53 99"/>':'')+(secret?'<path d="M215 85C260 67 262 21 345 68"/>':'')+'</g>');
 const spots=[[16,81],[14,30],[86,19]];
 return paths+spots.map(([x,y],i)=>{
  if((state.harvest>>i)&1||i===1&&f<.33||i===2&&f<.6)return "";
  const locked=i===2&&!secret,k=kind(i);
  return '<button style="left:'+x+'%;top:'+y+'%" class="crop '+(locked?"magic":"")+'" aria-label="'+(locked?"Odkryj ścieżkę":foods[k][0])+'" data-act="'+(locked?"secret":"find"+i)+'">'+(locked?"✦":fruit(k))+'</button>';
 }).join("");
}
function kind(i){return i===2?3:(state.trip+i+1)%3;}
function atlas(a){
 if(a==="zoom"){
  const box=$("viewport");
  box.classList.toggle("near");
  $("zoom").textContent=box.classList.contains("near")?"−":"+";
  box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
  box.scrollTop=(box.scrollHeight-box.clientHeight)/2;
 }else if(a==="secret"){
  state.secret=true;save();refresh();phone("buzz");say("Ukryty sad! Dotknij śliwki.");
 }else{
  const i=+a[4];
  if(state.found==null){state.found=kind(i);state.source=i;save();}
  go("kit");
 }
}
render();
