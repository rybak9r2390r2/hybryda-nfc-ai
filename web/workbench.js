// Osobny model napędu. Odtwarzanie ścieżki nigdy nie wysyła ruchu do Sędziego.
const bench=byId("mechanism"), rail=byId("rail"), pen=rail.getContext("2d");
const pitch=45; // mm. Wartość projektowa do symulacji
let carriage=[0,0], sample=null, motion=0;
const center=(cell,size)=>[(cell%size+.5)*pitch,(Math.floor(cell/size)+.5)*pitch];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function clearance(a,b,c){
  const u=b[0]-a[0],v=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((c[0]-a[0])*u+(c[1]-a[1])*v)/(u*u+v*v||1)));
  return distance(c,[a[0]+u*t,a[1]+v*t]);
}
function paintRig(b,xy,piece,magnet){
  const side=b.size*pitch, s=360/side;
  pen.setTransform(1,0,0,1,0,0);
  pen.fillStyle="#0a1820";pen.fillRect(0,0,400,400);
  pen.setTransform(s,0,0,s,20,20);
  pen.lineWidth=1/s;
  function line(a,z,color,width=1){
    pen.beginPath();pen.moveTo(...a);pen.lineTo(...z);
    pen.strokeStyle=color;pen.lineWidth=width/s;pen.stroke();
  }
  function dot(pt,r,color){
    pen.beginPath();pen.arc(...pt,r,0,Math.PI*2);pen.fillStyle=color;pen.fill();
  }
  for(let n=0;n<=side;n+=pitch){
    line([n,0],[n,side],"#31515a");line([0,n],[side,n],"#31515a");
  }
  for(const w of b.walls){
    const [x,y]=center(w,b.size); pen.fillStyle="#57605c";pen.fillRect(x-21,y-21,42,42);
  }
  const radius=+byId("baseSize").value/2;
  dot(center(b.hero,b.size),radius,"#fff1c4");
  if(b.key!==null)dot(center(b.key,b.size),radius,"#76deff");
  for(const n of [0,side]) line([n,0],[n,side],"#759898",5);
  line([0,xy[1]],[side,xy[1]],"#85b9bd",4);
  line([xy[0],0],[xy[0],side],"#749297",1);
  if(b.path.length===2)line(...b.path.map(i=>center(i,b.size)),"#ffc561",3);
  if(piece) dot(piece,radius,"#ef805e");
  dot(xy,5,magnet?"#77ffb5":"#a6bdc9");
  pen.strokeStyle=magnet?"#77ffb5":"#a6bdc9";pen.lineWidth=2/s;
  pen.beginPath();pen.arc(...xy,14,0,Math.PI*2);pen.stroke();
}
function runRig(b,origin){
  const id=++motion;
  const [a,z]=b.path.map(i=>center(i,b.size));
  const size=+byId("baseSize").value, speed=+byId("rigSpeed").value;
  const gap=Math.min(...[b.hero,b.key].filter(x=>x!=null).map(i=>clearance(a,z,center(i,b.size))-size));
  const approach=distance(origin,a), travel=distance(a,z);
  byId("metrics").textContent="Dojazd "+approach.toFixed(1)+" mm · Przesuw "+travel.toFixed(1)+" mm · Luz między podstawkami "+gap.toFixed(1)+" mm";
  if(gap<3){
    byId("rigState").textContent="STOP · odstęp poniżej 3 mm";
    paintRig(b,origin,a,false);return;
  }
  const phases=[
    ["Dojazd",origin,a,approach/150*1000,false],
    ["Chwyt",a,a,350,true],
    ["Przesuw",a,z,travel/speed*1000,true],
    ["Zwolnienie",z,z,350,false]];
  const start=performance.now();
  function frame(now){
    if(id!==motion || !bench.open) return;
    let ms=now-start;
    for(const [name,from,to,duration,magnet] of phases){
      if(ms>=duration){ms-=duration;continue;}
      const t=(1-Math.cos(Math.PI*ms/duration))/2;
      const xy=from.map((x,i)=>x+t*(to[i]-x));
      paintRig(b,xy,magnet?xy:name==="Zwolnienie"?z:a,magnet);
      byId("rigState").textContent=name+" · X "+xy[0].toFixed(1)+" · Y "+xy[1].toFixed(1)+" mm · Magnes "+(magnet?"włączony":"wyłączony");
      requestAnimationFrame(frame);return;
    }
    paintRig(b,z,z,false);
    byId("rigState").textContent="Gotowe · Magnes wyłączony";
  }
  frame(start);
}
function replayRig(){
  const b=lastBoard;
  if(!b || !bench.open) return;
  if(sample)runRig(sample.board,sample.origin);
  else{
    paintRig(b,carriage,b.goblin===null?null:center(b.goblin,b.size),false);
    byId("rigState").textContent="Wykonaj ruch, aby zobaczyć przejazd goblina.";
    byId("metrics").textContent="";
  }
}
function syncRig(b){
  if(!b || !lastBoard || b.size!==lastBoard.size || b.turn<lastBoard.turn){
    motion++;sample=null;carriage=[0,0];
  }
  if(!b)return;
  if(b.path.length===2 && lastBoard?.goblin===b.path[0]){
    sample={board:b,origin:carriage};
    carriage=center(b.goblin,b.size);
  } else if(!b.path.length && b.turn!==lastBoard?.turn){motion++;sample=null;}
  byId("rerun").disabled=!sample;
  if(bench.open)requestAnimationFrame(replayRig);
}
bench.ontoggle=()=>{motion++;replayRig();};
byId("rerun").onclick=replayRig;
byId("baseSize").onchange=byId("rigSpeed").onchange=replayRig;

function updateProp(m){
  const chest=m.screen.startsWith("escape"), gate=!!m.board;
  const prop=byId("prop");
  prop.hidden=!chest&&!gate;
  if(prop.hidden)return;
  const open=m.screen==="escape_win"||m.screen==="board_win";
  prop.className=(gate?"gate":"chest")+(open?" open":"");
  byId("lockState").textContent=gate?(open?"Brama otwarta":m.board.key===null?"Podejdź do bramy":"Brakuje kryształu"):
    open?"Skarbiec otwarty!":"Zamek · "+m.step+" / "+m.total;
}
