const byId=id=>document.getElementById(id);
const modes=["scan_and_charge","dragon","forest_quest","altar","catalog","rpg_battle","escape","edu_quiz","board"];
const events=[];
function record(direction,msg){
  events.unshift(direction+" "+JSON.stringify(msg));
  events.length=Math.min(40,events.length);
  if(byId("work").open) showLog();
}
function showLog(){ byId("events").textContent=events.join("\n\n"); }
byId("work").ontoggle=showLog;
byId("mute").onchange=()=>window.speechSynthesis?.cancel();
byId("read").onclick=()=>{
  const text=byId("rules").textContent;
  if(!micArmed && window.speechSynthesis && !byId("mute").checked) speak(text,currentScene);
};
function updateRoom(m){
  const active=modes.indexOf(m.mode);
  const title=byId("m"+(active+1))?.textContent || "Konsola";
  if(byId("game").textContent!==title) byId("voice").textContent="";
  byId("game").textContent=title;
  document.querySelectorAll("nav button").forEach((el,i)=>el.setAttribute("aria-pressed",i===active));
  byId("rules").textContent=m.screen==="paused"?"Gra wstrzymana. Wznów ją w Pilocie MG.":m.rules;
  byId("deck").hidden=m.mode==="forest_quest";
  byId("led").style.background=m.card?.color || (m.screen==="paused"?"#ffc265":"#72efc0");
  byId("read").disabled=!!m.muted || !window.speechSynthesis || m.screen==="paused";
  const ctx=m.context || ({rpg_battle:"rpg",edu_quiz:"edu",escape:"escape"})[m.mode];
  for(const el of box.children){
    const slot=el.dataset.slot;
    el.querySelector("small").textContent=m.catalog_cards?.[slot].roles?.[ctx] || "Karta "+slot;
    el.classList.toggle("chosen",+slot===m.card?.slot);
  }
}
// Własne glify żywiołów i przedmiotów. Ścieżki są stałe, bez treści z sieci.
const marks=[
"M24 4C29 16 15 16 15 26Q10 25 12 18C-3 44 29 54 38 35Q45 23 30 12L31 23Q25 20 24 4ZM23 44Q14 39 24 27Q34 39 23 44",
"M24 4C21 14 9 23 9 31A15 14 0 0 0 39 31C39 23 27 14 24 4ZM15 31Q15 37 22 39",
"M10 37Q0 11 42 6Q43 48 10 37M5 43L34 15M18 30L18 21M23 25L32 25",
"M4 17H28A6 6 0 1 0 22 11M8 24H38A5 5 0 1 0 33 19M4 31H26A6 6 0 1 1 20 37",
"M24 4L41 11Q43 34 24 44Q5 34 7 11ZM24 11V36M14 19H34",
"M27 3L8 28H22L19 45L40 18H26Z",
"M30 5A20 20 0 1 0 43 31A17 17 0 0 1 30 5ZM35 8V20M29 14H41",
"M35 24A11 11 0 1 1 13 24A11 11 0 1 1 35 24M24 3V9M24 39V45M3 24H9M39 24H45M9 9L13 13M35 35L39 39M9 39L13 35M35 13L39 9",
"M24 3L40 16L36 36L24 45L12 36L8 16ZM8 16H40M24 3L17 16L24 45L31 16Z",
"M29 25A11 11 0 1 0 23 19L5 37V44H13V38H19V34ZM34 12H35",
"M8 42Q3 30 19 22L8 10L24 15L31 5L32 18L43 28L38 35L25 31L17 42M27 23L30 24M14 24L5 21",
"M13 6H39Q47 6 43 15H36M37 9V37Q37 43 31 43H9Q2 43 5 34H27Q25 43 31 43M11 33V11Q11 6 16 6M18 16H30M18 23H28"
];
function emblem(slot){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg"), path=document.createElementNS(ns,"path");
  svg.setAttribute("viewBox","0 0 48 48");
  svg.setAttribute("aria-hidden","true");
  path.setAttribute("d",marks[slot-1]); svg.append(path);
  return svg;
}
function drawNight(g){
  const sky=g.createLinearGradient(0,0,0,240);
  sky.addColorStop(0,"#101932"); sky.addColorStop(.52,"#287273"); sky.addColorStop(1,"#11232c");
  g.fillStyle=sky; g.fillRect(0,0,320,240);
  g.fillStyle="#ffedbf";
  for(let i=1;i<72;i++) g.fillRect(i*97%320,i*i*7%113,1.3,1.3);
  g.shadowColor="#ffde90"; g.shadowBlur=22;
  g.beginPath(); g.arc(160,77,32,0,7); g.fill(); g.shadowBlur=0;
  for(let j=0;j<3;j++){
    g.fillStyle=["#235058","#183940","#0b1c25"][j];
    g.beginPath(); g.moveTo(0,240);
    for(let i=0;i<14;i++) g.lineTo(i*25,81+32*j+Math.sin(i*4+j)*16+45*Math.sin(i/4));
    g.lineTo(320,240);g.fill();
    for(let i=0;i<36;i++){
      const x=i*10-8, y=113+28*j-0.42*Math.abs(160-x)+i*17%27;
      for(let k=0;k<6;k++){
        g.beginPath();g.moveTo(x,y+8*k);g.lineTo(x-5-k*2,y+20+9*k);g.lineTo(x+5+k*2,y+20+9*k);g.fill();
      }
    }
  }
  g.fillStyle="#0b1c25";g.fillRect(0,182,320,58);
  g.fillStyle="#fff0cb";g.font="bold 22px Georgia";g.fillText("Przyłóż kartę",160,195);
  g.fillStyle="#aed4cc";g.font="13px Segoe UI";g.fillText("Wybierz jeden z czterech żywiołów",160,218);
}
