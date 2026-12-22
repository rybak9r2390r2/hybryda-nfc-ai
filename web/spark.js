// Animacja towarzysza śledzi stan z serwera. Nie zmienia punktów ani gry.
const buddy=byId("buddy");
buddy.innerHTML=`
<button type="button" id="companion" aria-expanded="false" aria-controls="journal">
<svg viewBox="0 0 128 120" aria-hidden="true">
 <defs>
 <linearGradient id="jade" x2=".24" y2="1"><stop stop-color="#bfffdc"/><stop offset=".5" stop-color="#53c6af"/><stop offset="1" stop-color="#227575"/></linearGradient>
 <linearGradient id="amber" x2="0" y2="1"><stop stop-color="#ffe2a1"/><stop offset="1" stop-color="#d5713c"/></linearGradient>
 <g id="ear"><path d="M37 49Q8 24 11 45Q14 66 40 62" fill="url(#jade)"/><path d="M35 55L17 43Q19 54 35 58" fill="#287f76"/></g>
 <g id="pupil"><ellipse rx="9" ry="12" fill="#1c343a"/><ellipse cy="1" rx="7" ry="9" fill="#ffc15a"/><ellipse rx="4" ry="9" fill="#142029"/><circle cx="-3" cy="-4" r="3" fill="white"/></g>
 </defs>
 <ellipse cx="64" cy="111" rx="48" ry="6" fill="#0005"/>
 <g id="wings" fill="url(#amber)" stroke="#ffcf83" stroke-width="2">
 <path d="M46 96Q18 53 4 69L13 76L9 87Q24 82 30 98Z"/>
 <path d="M82 96Q110 53 124 69L115 76L119 87Q104 82 98 98Z"/></g>
 <path d="M75 91Q106 111 120 91Q122 113 82 109" fill="url(#jade)"/>
 <ellipse cx="64" cy="88" rx="31" ry="23" fill="url(#jade)"/>
 <ellipse cx="64" cy="95" rx="19" ry="14" fill="#ffd38d"/>
 <g id="snout">
 <path fill="url(#amber)" d="M31 43Q20 38 25 7Q33 23 51 27L64 10L78 27Q97 20 103 7Q107 38 91 43Z"/>
 <use href="#ear"/><use href="#ear" transform="translate(128) scale(-1 1)"/>
 <path fill="url(#jade)" d="M26 56C26 9 102 9 102 56C116 93 12 93 26 56"/>
 <path fill="#f3d097" d="M64 29L70 36L64 44L58 36Z"/>
 <g id="eyes"><use href="#pupil" x="44" y="54"/><use href="#pupil" x="84" y="54"/></g>
 <path id="lids" d="M36 55Q44 63 52 55M76 55Q84 63 92 55" stroke="#19363c" stroke-width="3" fill="none"/>
 <ellipse cx="64" cy="73" rx="24" ry="13" fill="#a2e3bf"/>
 <path d="M52 73Q64 83 76 73" fill="none" stroke="#27514f" stroke-width="2"/>
 <g fill="#35605a"><circle cx="58" cy="68" r="2"/><circle cx="70" cy="68" r="2"/></g>
 </g>
 <g fill="url(#jade)"><ellipse cx="39" cy="104" rx="13" ry="8"/><ellipse cx="89" cy="104" rx="13" ry="8"/></g>
 <path class="shell" fill="#f1dfb5" d="M26 74L44 88L55 77L73 91L90 76L102 81Q99 113 64 113Q29 113 26 74"/>
 </svg>
 <span><b>Iskierka</b><small id="level"></small><progress id="xp"></progress><small id="mood"></small></span></button>
 <div id="journal" hidden><b id="rank"></b><ul id="memories"></ul></div>`;
byId("companion").onclick=()=>{
  byId("journal").hidden=!byId("journal").hidden;
  byId("companion").setAttribute("aria-expanded",!byId("journal").hidden);
};
let lastXP;
function showBuddy(m){
  const c=m.buddy;
  if(!c) return;
  const sleeping=m.muted || m.screen==="paused" || m.screen==="dragon";
  const joy=c.xp>lastXP || /_win$|^full$/.test(m.screen);
  lastXP=c.xp;
  buddy.dataset.mood=sleeping?"sleep":joy?"joy":m.screen==="charging"?"magic":"watch";
  buddy.classList.toggle("egg",c.level===1);
  byId("level").textContent="Poz. "+c.level+" · "+c.xp+" PD";
  byId("rank").textContent=c.level_name+(c.next_xp?" · do awansu "+(c.next_xp-c.xp)+" PD":" · najwyższy poziom");
  byId("xp").max=c.next_xp || c.xp || 1;
  byId("xp").value=c.xp;
  byId("mood").textContent={sleep:"Drzemie",joy:"Świętuje!",magic:"Czuje magię",watch:"Wspomnienia"}[buddy.dataset.mood];
  const items=c.memories.length?c.memories.slice().reverse():["Pierwsza przygoda przed nami."];
  byId("memories").replaceChildren(...items.map(text=>{
    const li=document.createElement("li");li.textContent=text;return li;
  }));
}
