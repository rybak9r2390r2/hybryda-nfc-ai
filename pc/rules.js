"use strict";
const zones=["Molo","Rynek","Latarnia"],stages=["build","gear","reveal","fight","camp","end"];
const mates=["Nela","Kamyk"],tools=["Bez broni","Miecz Przecinka","Tarcza Odbić"];
const signals=["Dwa krótkie błyski","Trzy ruchy kocich uszu","Dwa klaśnięcia i pauza"];
const colors=["#cf583d","#147e77","#745ca3","#ca871e"];
const intent=["Zabiorę wolny klucz na Rynek i zamknę drogę do latarni na jedną rundę!","Zdmuchnę chmurę ze światłem na Molo!","Odwrócę lustro w stronę miasta!","Siadam. Kalosze są za duże. Może ja po prostu źle widzę?"];
function fresh(){return {
 phase:"build",starts:[0,1],points:[[18,62],[49,41],[81,58]],places:["Stół","Dywan","Półka"],names:["Maja","Olek"],tower:"Kocia Przystań",
 color:colors[0],signal:signals[0],secret:"W latarni śpi mała gwiazda. Odpowiada waszym znakiem i pyta, jak trafić do domu.",
 npc:"Tola",quest:"Zróbcie z dłoni lunetę. Jedno z was pokazuje gwiazdę, drugie szuka jej przez lunetę.",
 reward:"Tola zostawiła wam na śniadanie dwa ciasteczka w kształcie gwiazdek.",side:false,home:1,
 weapons:[1,2],pets:[0,1],result:"",memory:"",treasure:"",note:"",turn:null,log:[],guest:null}}
// Gość z Poczty Kuzynów. Świat zna tylko wersję wyglądu, dwie cechy i etap zadania.
function validGuest(g){
 if(g===null)return true;
 if(!g||typeof g!=="object"||Array.isArray(g)||Object.keys(g).sort().join()!=="bottom,stage,top,v"||g.v!==1)return false;
 return [g.top,g.bottom].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=2)&&Number.isSafeInteger(g.stage)&&g.stage>=0&&g.stage<=3
}
function startTurn(){return {pos:[0,1],active:0,round:1,used:[false,false],moved:[false,false],passed:[false,false],help:[false,false],gear:[false,false],bag:[0,0],lights:0,key:0,cloud:1,mirror:false,asked:false,closed:0,delay:false,bridge:false,guard:false,sender:-1}}
function log(s,msg){s.log.push(msg);if(s.log.length>60)s.log.shift()}
function win(s,result){s.result=result;s.phase="camp";log(s,"Zwycięstwo • "+result)}
function resolve(s){
 const t=s.turn,n=t.round,events=[];
 if(n===1&&t.key===0){t.key=1;events.push("Klucz trafia na Rynek.")}
 if(n===1&&t.delay)events.push("Przecinek opóźnia zamknięcie o rundę.");
 if((n===1&&!t.delay)||(n===2&&t.delay)){
  if(t.bridge)events.push("Kamyk podtrzymuje przejście.");
  else {t.closed=n+1;events.push("Droga zamknięta na następną rundę.")}
 }
 if(n===2&&t.cloud>=0){t.cloud=0;events.push("Chmura trafia na Molo.")}
 if(n===3&&t.mirror&&!t.guard){t.mirror=false;events.push("Admirał odwraca lustro.")}
 t.round++;t.active=0;t.passed=[false,false];t.used=[false,false];t.moved=[false,false];t.guard=false;
 log(s,"Po rundzie "+n+" • "+(events.join(" ")||"Admirał nie zdołał wam przeszkodzić."))
}
function legal(s){
 const t=s.turn,i=t.active,z=t.pos[i],free=!t.used[i],options=[];
 const add=(id,label)=>options.push({id,label});
 if(!t.moved[i])for(let n=0;n<3;n++)if(Math.abs(n-z)===1&&!(t.closed===t.round&&Math.max(z,n)===2))add("move"+n,"→ "+zones[n]);
 if(free){
  if(z===0&&t.key===0)add("chest","Otwórz schowek ★");
  if(z===1&&t.key===1)add("key","Odzyskaj klucz i odeślij na Molo");
  if(t.cloud===z)add("cloud","Odsuń chmurę ★");
  if(z===2&&t.bag[i])add("light","Włóż światło do latarni");
  if(!t.asked)add("ask","Zapytaj, czemu zasłania oczy");
  if(z===1&&!t.mirror)add("mirror","Obróć lustro ku wodzie");
  if(t.lights>0&&z===2&&t.sender<0)add("send","Nadaj wasz sygnał");
  if(t.sender>=0&&t.sender!==i)add("answer","Powtórz znak i wprowadź statek");
  if(s.weapons[i]===1&&t.round===1&&!t.delay)add("sword","Miecz • opóźnij zamknięcie");
 }
 if(s.weapons[i]===2&&!t.gear[i]&&t.round===3&&t.mirror&&!t.guard)add("shield","Tarcza • osłoń lustro");
 if(!t.help[i]){
  if(s.pets[i]===0&&t.cloud>=0&&t.cloud!==z)add("cat","Nela • przyciągnij chmurę");
  if(s.pets[i]===1&&!t.bridge&&(t.closed===t.round||t.round===1||t.round===2&&t.delay))add("rock","Kamyk • przytrzymaj przejście");
 }
 add("pass","Zakończ turę");
 return options
}
function act(s,id){
 if(s.phase!=="fight")return false;
 const a=legal(s).find(x=>x.id===id);if(!a)return false;
 const t=s.turn,i=t.active;
 log(s,"R"+t.round+" · "+s.names[i]+" — "+a.label);
 if(id.startsWith("move")){t.pos[i]=+id[4];t.moved[i]=true}
 else if(id==="pass"){
  t.passed[i]=true;
  if(t.passed[1-i])resolve(s);else t.active=1-i
 }else if(id==="rock"){t.help[i]=true;t.bridge=true;t.closed=0}
 else if(id==="cat"){t.help[i]=true;t.cloud=t.pos[i]}
 else if(id==="shield"){t.gear[i]=true;t.guard=true}
 else{
  t.used[i]=true;
  if(id==="chest"){t.key=-1;t.bag[i]++}
  if(id==="cloud"){t.cloud=-1;t.bag[i]++}
  if(id==="key")t.key=0;
  if(id==="light"){t.lights++;t.bag[i]--}
  if(id==="mirror")t.mirror=true;
  if(id==="ask"){t.asked=true;log(s,"Admirał • Światło odbite od lustra razi moją załogę!")}
  if(id==="sword"){t.delay=true;t.gear[i]=true}
  if(id==="send")t.sender=i;
  if(id==="answer")win(s,"Własny sygnał latarni");
  else if(t.lights===2)win(s,"Dwa światła dla portu");
  else if(t.asked&&t.mirror)win(s,"Porozumienie z Admirałem")
 }
 return true
}
function valid(x){
 if(!x||!stages.includes(x.phase)||!colors.includes(x.color))return false;
 const list=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
 const num=n=>v=>Number.isSafeInteger(v)&&v>=0&&v<=n;
 const str=v=>typeof v==="string"&&v.length<=512;
 for(const [k,v] of Object.entries(fresh()))if(typeof v==="string"&&!str(x[k]))return false;
 if(!list(x.starts,2,num(2))||!list(x.points,3,p=>list(p,2,num(90))&&p[0]>=11&&p[0]<=89&&p[1]>=36&&p[1]<=78)||!list(x.places,3,str)||!list(x.names,2,str)||!num(2)(x.home)||typeof x.side!=="boolean"||!list(x.weapons,2,num(2))||!list(x.pets,2,num(1))||!Array.isArray(x.log)||x.log.length>60||!x.log.every(str))return false;
 if(!validGuest(x.guest===undefined?null:x.guest))return false;
 if(stages.indexOf(x.phase)<3)return x.turn===null;
 const t=x.turn;
 if(!t||!num(1)(t.active)||!num(50000)(t.round)||!t.round||!num(50000)(t.closed)||!num(2)(t.lights)||!list(t.pos,2,num(2))||!list(t.bag,2,num(2)))return false;
 if(![-1,0,1].includes(t.sender)||![-1,0,1].includes(t.key)||![-1,0,1,2].includes(t.cloud))return false;
 for(const k of ["used","moved","passed","help","gear"])if(!list(t[k],2,v=>typeof v==="boolean"))return false;
 for(const k of ["mirror","asked","delay","bridge","guard"])if(typeof t[k]!=="boolean")return false;
 return t.lights+t.bag[0]+t.bag[1]+Number(t.key!==-1)+Number(t.cloud!==-1)===2
}
