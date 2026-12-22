const questButton = byId("quest");
questButton.onclick=()=>{
  if(questButton.dataset.done==="true"){
    if(confirm("Zagrać w kampanię od początku? Iskierka zachowa doświadczenie i powtórki.")) post({type:"campaign_restart"});
  } else post({type:"adventure"});
};
for(const el of document.querySelectorAll(".field button")){
  el.onclick=()=>{
    byId("s_"+el.dataset.sensor).value=el.dataset.value;
    for(const button of document.querySelectorAll(".field button")){
      if(button.dataset.sensor===el.dataset.sensor) button.setAttribute("aria-pressed",button===el);
    }
  };
}
byId("m9").onclick=()=>post({type:"set_mode",mode:"board"});
byId("resize").onclick=()=>post({type:"set_mode",mode:"board",size:boardSize===8?10:8});
let boardSize=8, lastBoard=null;
function showQuest(m){
  const a=m.adventure;
  if (!a) return;
  const done=a.index===a.total;
  questButton.dataset.done=String(done);
  questButton.disabled=a.active || m.screen==="paused";
  byId("chapter").textContent=done?"Kampania ukończona":(a.active?"Teraz":a.index?"Kontynuuj":"Rozpocznij")+" · "+(a.index+1)+"/"+a.total;
  byId("questName").textContent=done?"Zagraj ponownie":a.title;
  if(m.buddy) byId("buddy").textContent="Iskierka · poziom "+m.buddy.level+" · "+m.buddy.xp+" PD";
  byId("runes").textContent="◆ ".repeat(a.runes.length)+"◇ ".repeat(5-a.runes.length);
  questButton.title=a.runes.join(" · ") || "Iskierka i pięć zaginionych run";
  if(a.active && !locked) byId("rules").textContent=a.goal+(m.board?" Klikaj sąsiednie pola lub użyj strzałek.":"");
  if(a.active && m.screen==="altar_show") byId("rules").textContent="Zapamiętaj podświetlone karty. Poczekaj na napis „Twoja kolej”.";
  if(done && m.screen==="catalog") byId("rules").textContent=a.goal;
  if(done && m.screen!=="paused") byId("chapter").title=a.goal;
  byId("boardTools").hidden=!m.board;
  byId("resize").hidden=a.active;
  byId("deck").hidden=!!m.board || m.mode==="forest_quest";
  if(!m.board){ lastBoard=null; return; }
  boardSize=m.board.size;
  byId("resize").textContent=boardSize===8?"Nowa 10 × 10":"Nowa 8 × 8";
  byId("fire").disabled=m.board.status!=="playing";
  byId("position").textContent="Życie "+m.board.hp+"/3 · Tura "+m.board.turn+" · "+(m.board.key===null?"Kryształ zdobyty":"Znajdź kryształ");
}
function drawBoard(m){
  const b=m.board, size=b.size, step=224/size;
  const pos=i=>[48+(i%size+.5)*step,8+(Math.floor(i/size)+.5)*step];
  const from=lastBoard?.goblin;
  lastBoard=b;
  const start=performance.now();
  function frame(now){
    if(lastBoard!==b) return;
    g.fillStyle="#101e25";g.fillRect(0,0,320,240);
    const t=from===b.path[0] && b.path.length===2 && !matchMedia("(prefers-reduced-motion: reduce)").matches ? Math.min(1,(now-start)/280):1;
    const glyph=(x,y,char,color)=>{
      g.fillStyle=color;g.textAlign="center";g.font="bold "+Math.floor(step*.74)+"px Segoe UI Symbol";g.fillText(char,x,y+step*.25);
    };
    for(let i=0;i<size*size;i++){
      const [x,y]=pos(i);
      const near=Math.abs(b.hero%size-i%size)+Math.abs(Math.floor(b.hero/size)-Math.floor(i/size))===1;
      g.fillStyle=b.walls.includes(i)?"#777467":near?"#37675f":(i+Math.floor(i/size))%2?"#1c373c":"#203f43";
      g.fillRect(x-step/2+1,y-step/2+1,step-2,step-2);
      if(i===b.gate) glyph(x,y,"Ω","#f8c770");
      if(i===b.key) glyph(x,y,"◆","#86eaff");
      if(i===b.hero) glyph(x,y,"♟","#fff6d8");
    }
    if(b.goblin!==null){
      const [x,y]=pos(b.goblin),[sx,sy]=pos(t===1?b.goblin:from);
      glyph(sx+(x-sx)*t,sy+(y-sy)*t,"♜","#ff886e");
    }
    if(b.status!=="playing"){
      g.fillStyle="#0a131bea";g.fillRect(0,94,320,52);
      g.fillStyle="#ffdea0";g.font="bold 20px Georgia";g.fillText(b.status==="won"?"Brama otwarta!":"Spróbuj od nowa",160,127);
    }
    if(t<1) requestAnimationFrame(frame);
  }
  frame(start);
}
function moveTo(cell){
  if(lastBoard?.status==="playing") post({type:"board_move",cell});
}
cv.onclick=e=>{
  if(!lastBoard) return;
  const rect=cv.getBoundingClientRect();
  const x=Math.floor(((e.clientX-rect.left)*320/rect.width-48)*boardSize/224);
  const y=Math.floor(((e.clientY-rect.top)*240/rect.height-8)*boardSize/224);
  if(x>=0 && y>=0 && x<boardSize && y<boardSize) moveTo(x+y*boardSize);
};
byId("fire").onclick=()=>post({type:"card_tap",slot:1});
window.addEventListener("keydown",e=>{
  if (!lastBoard || e.repeat || e.target.matches("input,select")) return;
  const delta={ArrowUp:-boardSize,ArrowDown:boardSize,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(delta){ e.preventDefault(); moveTo(lastBoard.hero+delta); }
});
