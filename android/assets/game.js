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
 cancel();if(walk!=="off"){walk="off";phone("walk",false);}
 mode=next;render();window.scrollTo(0,0);
}
function button(fn,label,cls=""){return `<button class="${cls}" data-act="${fn}">${label}</button>`;}
function progress(p){return '<div class="track"><i id="bar" style="width:'+Math.min(100,p)+'%"></i></div>';}
const tabs=[["map","map","Wyprawa"],["pets","paw","Chowańce"],["nest","heart","Opieka"],["kit","bag","Plecak"]];
function render(){
 $("nav").innerHTML=tabs.map(([key,ico,title])=>button(key,icon(ico)+title,mode===key?"on":"")).join("");
 $("app").innerHTML=`<header><h1>Dolina Iskierki</h1><div class="stats">${icon("star")} ${state.trip} <span style="opacity:.45">·</span> ${icon("paw")} ${state.pals.filter(Boolean).length}/4</div></header>`+
 ({map:mapPage,pets:collection,nest:nest,kit:kit,meet:encounter,win:reward})[mode]();
 if(mode==="map")refresh();
 if(mode==="meet")challenge();
}
function mapPage(){
 const n=who(),pal=state.pals[state.lead];
 return `<div class="map">${landscape()}
 <div class="beacon"></div><div class="pin">${pet(n)}</div>
 <div class="maplabel">${state.pals[n]?pets[n][0]:"Tajemnicze ślady"}</div>
 <div class="hero" id="hero">${pet(state.lead,pal.form)}</div>
 <button class="pill" data-act="chooser" id="pill">${icon("compass")} Tryb domowy</button></div>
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
 $("status").textContent=gps?(walk==="on"?"Dystans jest przybliżony. Po sygnale zatrzymaj się, zanim spojrzysz na ekran.":"Czekam na dokładny sygnał GPS. Wyjdź na otwartą przestrzeń."):"Mapa jest baśniowa. W domu idziesz przyciskiem, na dworze liczy się przebyty dystans.";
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
 xp(n,4);xp(state.lead,3);state.fruit+=2;state.trip++;state.d=0;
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
 ${button("feed","Nakarm jagodą · zapas "+state.fruit)}
 ${button("pet","Pogłaszcz")}
 ${state.lead===picked?"<small>Towarzyszy Ci na szlaku</small>":button("lead","Zabierz na wyprawę","primary")}
 ${button("pets","Wszystkie chowańce")}</section>`;
}
function kit(){
 const label=v=>v?"Dostępny":"Brak";
 return `<section class="panel"><h2>Plecak</h2><div class="card">
 <div class="row">Zdobyte gwiazdy <b>${state.trip}</b></div><div class="row">Jagody <b>${state.fruit}</b></div><div class="row">Spacer GPS <b>${state.walked} m</b></div></div>
 <h3>Magiczna karta</h3><p>Przyłóż własny znacznik NFC-A, aby odebrać jagodę raz dziennie. Bez zapisu na karcie.</p>
 ${button("scan",scan?"Anuluj odczyt":"Włącz czytnik NFC","primary")}
 <div class="card"><h3>Czujniki telefonu</h3>${[["GPS",device.gps],["Akcelerometr",device.accel],["Żyroskop",device.gyro],["NFC",device.nfc]].map(([k,v])=>'<div class="row">'+k+'<small>'+(k==="NFC"&&v&&!device.enabled?"Wyłączony":label(v))+'</small></div>').join("")}</div>
 <small>Wersja 0.1 · Gra offline. Postępy są zapisane na tym urządzeniu.</small></section>`;
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");if(!b)return;
 const a=b.dataset.act;
 if(tabs.some(t=>t[0]===a)){if(a==="nest"&&b.closest("nav"))picked=state.lead;return go(a);}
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
 if(event==="pause"){cancel();if(mode==="meet"||mode==="kit")go("map");}
};
render();
