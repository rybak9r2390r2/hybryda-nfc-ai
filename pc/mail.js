// Wymiana gotowych elementów opowieści przez dorosłych. Bez sieci i profili publicznych.
const clubs=[
 ["♫ Muzyka","Orkiestra na molo","Wymyślcie początek melodii. Wystukajcie go na stole.","Posłuchajcie początku, powtórzcie go razem i wymyślcie zakończenie.",["dwa klaśnięcia","stuk i szelest","trzy ciche pstryknięcia"],["głośne ta-dam","mruczący refren","wielka cisza i ukłon"]],
 ["✎ Rysowanie","Zwierzak z dwóch stron","Narysujcie górę stworka. Zróbcie mu znak szczególny.","Odtwórzcie górę z opisu. Dorysujcie dół i pokażcie, jak stworzenie się porusza.",guestTops,guestBottoms],
 ["⚙ Wynalazki","Poczta przez ocean","Z papieru zbudujcie maszynę, która przewiezie list. Wybierzcie napęd.","Zbudujcie własną wersję maszyny. Pokażcie, jak dostarczy list na ląd.",["żagiel z gazety","mechaniczne łapki","koło z tektury"],["zjeżdżalnia listów","port na poduszce","winda z koperty"]],
 ["☘ Przyroda","Hotel dla skrzatów","Wybierzcie wzór dachu. Znajdźcie go w otoczeniu lub narysujcie.","Zaprojektujcie wejście pasujące do dachu. Narysujcie szyld hotelu.",["żyłki liścia","paski jak u pszczoły","łuski szyszki"],["drzwi w kształcie kropli","tunel z płatków","brama z wąsami"]]
];
const replies=["Dzięki za wspólną zabawę!","Wasz pomysł nas zainspirował!","Przybijamy wam wirtualną piątkę!"];
const postKey="port-poczta-v1";
function stamp(body){
 const c=Array.from(body).reduce((a,d,i)=>a+(+d)*(i%2?3:1),0)%10;
 return body+c
}
function parseCard(code){
 if(typeof code!=="string"||!/^1[0-3][0-2][0-9]{3}(?:[0-2][0-2])?[0-9]$/.test(code)||stamp(code.slice(0,-1))!==code)return null;
 return {club:+code[1],a:+code[2],b:code.length===9?+code[6]:null,thanks:+code[7],base:code.slice(0,6)}
}
let mail={out:[],received:[],album:[]},topic=0,stampChoice=0,thank=0,letter="",paperError="";
try{
 const m=JSON.parse(localStorage.getItem(postKey));
 if(m&&["out","received","album"].every(k=>Array.isArray(m[k])&&m[k].length<=100&&m[k].every(v=>parseCard(v)&&v.length===(k==="album"?9:7))))mail=m
}catch{}
function postSave(){
 try{localStorage.setItem(postKey,JSON.stringify(mail))}
 catch{paperError="Brak trwałego zapisu poczty. Przepiszcie kod na papier."}
}
function address(code){
 const p=parseCard(code),g=clubs[p.club];
 return '<div class="paper"><b>'+g[1]+'</b>'+g[4][p.a]+(p.b==null?'':' + '+g[5][p.b]+'<p>'+replies[p.thanks]+'</p>')+
 '<strong class="stamp">'+code+'</strong></div>'
}
function options(a,values){return values.map((v,i)=>btn(a,v,"",i)).join("")}
function mailHome(msg=""){
 show("Poczta Kuzynów",'<div class="hint">Dwa domy albo dwie grupy w klasie mogą zagrać o różnych porach. Przekazujcie przez dorosłego wyłącznie kod pocztówki. Zapis gry zostaje u was.</div>'+
 (msg?'<b>'+msg+'</b>':'')+'<h3>Rozpocznijcie wspólną misję</h3><div class="double">'+options("postStart",clubs.map(c=>c[0]))+'</div>'+
 '<h3>Macie kod?</h3>'+field("postCode","Zaproszenie (7 cyfr) lub odpowiedź (9 cyfr)","",12)+primary("postRead","Otwórz pocztówkę")+
 '<small>Na jednym komputerze przepiszcie zaproszenie na kartkę i przekażcie klawiaturę drugiej grupie. Kody są umowne i nie potwierdzają tożsamości.</small>'+
 '<details><summary>Wysłane zaproszenia ('+mail.out.length+')</summary>'+mail.out.slice().reverse().map(code=>address(code)+(parseCard(code).club===1&&!mail.album.some(k=>parseCard(k).base===parseCard(code).base)?btn("postSolo","Nikt nie odpisze? Nela przyniesie drugą połowę","",code):"")).join("")+'</details>'+
 '<details><summary>Do dokończenia ('+mail.received.length+')</summary>'+mail.received.map(code=>btn("postOpen",clubs[parseCard(code).club][1]+" · "+code,"",code)).join("")+'</details>'+
 '<details><summary>Album wspólnych misji ('+mail.album.length+')</summary>'+mail.album.slice().reverse().map(code=>address(code)+(parseCard(code).club===1?btn("postInvite","Zaproś do portu","gold",code):"")).join("")+'</details>'+
 '<small>Na wspólnym komputerze archiwum widzą kolejne grupy. Poczta ma osobny zapis lokalny do 100 kart w każdej sekcji. Nie trafia do kopii JSON.</small>'+
 btn("postClear","Wyczyść pocztę tego stanowiska","danger")+'<small>'+paperError+'</small>')
}
function replyPage(code){
 letter=code;
 const p=parseCard(code),g=clubs[p.club];
 show(g[1],'<b>Druga część • wasza kolej</b>'+address(code)+'<p>'+g[3]+'</p><p>Odłóżcie ekran. Gdy skończycie, wybierzcie drugą część pomysłu.</p>'+options("postFinish",g[5]))
}
function rememberCard(code){
 if(!mail.album.includes(code))mail.album=[...mail.album,code].slice(-100);
 mail.received=mail.received.filter(k=>parseCard(k).base!==parseCard(code).base);postSave()
}
function inviteCheck(top,bottom,solo){
 const g={top,bottom};
 show("Zaproś do portu",'<div class="guest">'+guestArt(g)+'</div>'+(solo?quote("Nela","Drugą połowę przyniosłam z Urzędu Pocztowego Nieodebranych Ogonów. Pasuje jak ulał. Prawie."):"")+
  '<div class="paper"><b>Do zapisu gry trafią tylko dwie cechy</b>'+guestTops[top]+' + '+guestBottoms[bottom]+'</div>'+
  '<small>Kod pocztówki, nadawca, pozdrowienie i reszta albumu zostają w poczcie. Wyczyszczenie poczty nie usunie stworka z portu. Inna rodzina z tymi samymi cechami zobaczy takiego samego stworka.</small>'+
  primary("postWelcome","Zaproś do portu",""+top+bottom)+btn("postHome","Wróć do poczty"))
}
function post(a,v){
 if(a==="postHome")return mailHome();
 if(a==="postInvite"){
  const p=parseCard(v);
  if(!p||p.club!==1||p.b===null||!mail.album.includes(v))return mailHome();
  return inviteCheck(p.a,p.b,false)
 }
 if(a==="postSolo"){
  const p=parseCard(v);
  if(!p||p.club!==1||p.b!==null||!mail.out.includes(v))return mailHome();
  return show("Druga połowa od Neli",quote("Nela","Druga grupa jeszcze nie odpisała? Nic nie szkodzi. W urzędzie leżą trzy nieodebrane połowy. Która pasuje do waszej góry?")+
   '<p>Góra • '+guestTops[p.a]+'. Wybierzcie dół. Zaproszenie dla drugiej grupy nadal działa.</p>'+guestBottoms.map((t,i)=>btn("postSoloPick",t,"",""+p.a+i)).join(""))
 }
 if(a==="postSoloPick"||a==="postWelcome"){
  if(!/^[0-2][0-2]$/.test(v||""))return mailHome();
  if(a==="postSoloPick")return inviteCheck(+v[0],+v[1],true);
  return guestWelcome(+v[0],+v[1])
 }
 if(a==="postClear"){
  if(confirm("Usunąć lokalne zaproszenia i pocztówki? Gra zostanie zachowana. Stworek zaproszony do portu zostaje w zapisie gry.")){mail={out:[],received:[],album:[]};postSave();mailHome()}
  return
 }
 if(a==="postStart"){
  topic=+v;const g=clubs[topic];
  return show(g[1],'<b>Pierwsza część • wspólny pomysł</b><p>'+g[2]+'</p><p>Najpierw spróbujcie na żywo. Potem zaznaczcie, co przekażecie drugiej grupie.</p>'+options("postMake",g[4]))
 }
 if(a==="postMake"){
  let code;
  do{code=stamp("1"+topic+v+String(Math.floor(Math.random()*1000)).padStart(3,"0"))}
  while(mail.out.includes(code)||mail.album.some(c=>c.startsWith(code.slice(0,6))));
  mail.out=[...mail.out,code].slice(-100);postSave();
  return show("Zaproszenie gotowe",address(code)+'<p>Przekażcie siedem cyfr dorosłemu. Druga grupa wpisze je w Poczcie Kuzynów i odeśle dziewięć cyfr.</p><small>'+paperError+'</small>'+primary("postHome","Wróć do poczty"))
 }
 if(a==="postOpen")return replyPage(v);
 if(a==="postRead"){
  const code=val("postCode").replace(/\s/g,""),p=parseCard(code);
  if(!p)return mailHome("Sprawdźcie cyfry. Ten kod nie pasuje do pocztówki.");
  if(p.b!==null){
   if(!mail.out.includes(stamp(p.base)))return mailHome("Odpowiedź jest dla innego zaproszenia. Otwórzcie ją tam, gdzie powstała pierwsza część.");
   rememberCard(code);
   return show("Mamy komplet!",address(code)+'<p>Odegrajcie lub narysujcie obie części razem. Przy następnym spotkaniu pokażcie sobie, jak każda grupa wyobraziła sobie całość.</p>'+primary("postHome","Zobacz pocztę"))
  }
  if(!mail.received.includes(code))mail.received=[...mail.received,code].slice(-100);
  postSave();return replyPage(code)
 }
 if(a==="postFinish"){
  stampChoice=+v;
  return show("Dołączcie pozdrowienie",options("postThanks",replies))
 }
 if(a==="postThanks"){
  const code=stamp(parseCard(letter).base+stampChoice+v);rememberCard(code);
  return show("Odpowiedź gotowa",address(code)+'<p>Przekażcie dziewięć cyfr przez rodzica lub nauczyciela. Pierwsza grupa wpisze je w Poczcie Kuzynów.</p><small>'+paperError+'</small>'+primary("postHome","Wróć do poczty"))
 }
}
