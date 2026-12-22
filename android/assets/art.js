const svg=(v,s)=>'<svg viewBox="'+v+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
const glyphs={
 map:"M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21",
 paw:"M6 17Q12 6 18 17C21 23 14 20 12 20S3 23 6 17ZM4 8a2 2 0 1 0 .1 0M9 3a2 2 0 1 0 .1 0M15 3a2 2 0 1 0 .1 0M20 8a2 2 0 1 0 .1 0",
 compass:"M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L13 13L8 16L11 11Z",
 star:"M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z",
 steps:"M7 16Q2 4 8 3Q13 4 11 15ZM7 19L11 18L11 21L8 22ZM15 11Q12 2 17 2Q21 3 19 12ZM15 14L19 15L18 18L15 17Z",
 gps:"M5 10A7 7 0 1 1 19 10Q19 15 12 22Q5 15 5 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10",
 arrow:"M4 12H20M14 6L20 12L14 18",
 heart:"M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z",
 bag:"M4 20V10A8 7 0 0 1 20 10V20Q20 22 18 22H6Q4 22 4 20M9 3V1H15V3M8 21V13H16V21M8 8H16"
};
function icon(k){return svg("0 0 24 24",'<path d="'+glyphs[k]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')}
function pet(n,level=0){
 const fur=["#66dbb8","#aecfe8","#f4b65b","#b0b88e"][n], dark=["#299c8f","#526f98","#9e5632","#5c806c"][n];
 const other=s=>s+'<g transform="translate(120) scale(-1 1)">'+s+'</g>';
 const horns=[
 '<path fill="#f3b551" d="M22 38Q15 23 23 7L42 30L60 10L78 30L97 7Q105 25 98 38Z"/>'+other('<path fill="#479f89" d="M29 49Q0 21 4 48L20 62Z"/>'),
 other('<path fill="#5879a7" d="M15 53L13 4Q38 12 49 37Z"/><path fill="#edb8a1" d="M20 40L19 16L38 33Z"/>'),
 other('<path fill="#ce8142" d="M14 49L9 14L48 29Z"/>'),
 '<path fill="#71c676" d="M57 33Q59 7 88 8Q78 34 57 33Q22 28 32 9Q54 10 57 33"/>'][n];
 const face=[
 '<ellipse cx="60" cy="72" rx="26" ry="15" fill="#bef1c7"/><path d="M51 67h1m16 0h1" stroke="#226c62" stroke-width="4" stroke-linecap="round"/>',
 '<path fill="#f5efdf" d="M12 60L34 64L60 48L86 64L108 60L95 82L60 96L26 82Z"/><path fill="#1b3444" d="M51 67Q60 64 69 67L60 75Z"/>',
 other('<circle fill="#fff1d2" cx="39" cy="54" r="22"/>')+'<path d="M52 64L60 59L68 64L60 74Z" fill="#bf5825"/>',
 '<path fill="#50725c" d="M20 33L44 25L40 40ZM99 33L76 23L80 41ZM24 69L42 82L21 80Z"/>'][n];
 return svg("0 0 120 112",'<ellipse cx="60" cy="102" rx="42" ry="7" fill="#112d3233"/><g class="float">'+
 (level?other('<path fill="#ffce72" d="M39 92Q3 51 1 75L9 78L4 88L22 88L20 99Z"/>'):'')+
 '<ellipse cx="60" cy="84" rx="31" ry="20" fill="'+dark+'"/>'+horns+
 '<path fill="'+dark+'" d="M16 51C18 6 101 6 104 51L111 72Q60 115 9 72Z"/>'+
 '<path fill="'+fur+'" d="M16 50C18 9 101 9 104 50L109 68Q60 108 11 68Z"/>'+face+
 '<path fill="#fff2a1" d="M60 22L66 31L60 40L54 31Z"/>'+
 other('<g class="blink"><ellipse fill="#142d39" cx="39" cy="53" rx="10" ry="12"/><circle fill="#ffbf52" cx="39" cy="55" r="7"/><ellipse fill="#132731" cx="39" cy="53" rx="4" ry="8"/><circle fill="#fff" cx="35" cy="49" r="3"/></g><ellipse fill="'+fur+'" cx="38" cy="97" rx="12" ry="8"/>')+
 (n===2?'':'<path d="M51 75Q60 83 69 75" stroke="#24534c" fill="none" stroke-width="2.5" stroke-linecap="round"/>')+
 (level>1?'<path fill="#fff19e" d="M41 23L36 3L52 13L60 0L68 13L84 3L79 23Z"/>':'')+'</g>');
}
function landscape(){
 let seed=127;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 let trees="",glints="";
 for(let y=-6;y<395;y+=16)for(let x=-15;x<425;x+=21){
   let X=x+rnd()*18,Y=y+rnd()*13;
   if(Math.abs(X-205)<105 && Y<95||Math.abs(X-210+94*Math.sin((Y-155)/65))<70||Math.abs(Y-190+X*.09)<40||rnd()<.17)continue;
   trees+='<use href="#pine" transform="translate('+X+' '+Y+') scale('+(.56+rnd()*.85)+')"/>';
 }
 for(let i=0;i<66;i++)glints+='<circle cx="'+rnd()*400+'" cy="'+rnd()*370+'" r="'+(1+rnd()*1.7)+'" fill="#fff2a4" opacity=".65"/>';
 const river="M-20 174Q49 220 124 185T266 157T430 136";
 const trail="M190 389C358 301 300 260 195 244S80 156 144 114S332 121 234 -10";
 return svg("0 0 400 365",`<defs>
 <linearGradient id="meadow" x2="0" y2="1"><stop stop-color="#83bf8d"/><stop offset=".54" stop-color="#d0df8a"/><stop offset="1" stop-color="#619d6e"/></linearGradient>
 <g id="pine"><ellipse rx="15" ry="7" fill="#183c343b"/><path fill="#675638" d="M-3 0V-18H3V0Z"/>
 <path fill="#1e6654" d="M0 -47L-13 -21H-8L-19 -6Q0 1 19 -6L8 -21H13Z"/>
 <path fill="#479964" d="M0 -47L-14 -20H-8L-18 -7L0 -12Z"/>
 <path fill="#90be68" d="M0 -47L-10 -26L0 -31Z"/></g></defs>
 <rect width="400" height="365" fill="url(#meadow)"/>
 <g fill="#e1ec9955"><ellipse cx="138" cy="240" rx="106" ry="60"/><ellipse cx="290" cy="92" rx="101" ry="43"/></g>
 <g fill="none" stroke-linecap="round"><path d="${trail}" stroke="#a5805366" stroke-width="32"/><path d="${trail}" stroke="#f8da99" stroke-width="26"/><path d="${trail}" stroke="#c59f62" stroke-dasharray="3 9" stroke-width="3"/>
 <path d="${river}" stroke="#fcf5b0" stroke-width="49"/><path d="${river}" stroke="#469da1" stroke-width="42"/><path d="${river}" stroke="#65d2c9" stroke-width="34"/><path d="${river}" stroke="#baf0d9" stroke-width="2.5" stroke-dasharray="17 27"/></g>
 <g transform="translate(111 190) rotate(-17)"><rect x="-20" y="-35" width="40" height="70" rx="4" fill="#805233"/>${Array.from({length:8},(_,i)=>'<rect x="-22" y="'+(i*9-35)+'" width="44" height="7" rx="2" fill="#dc9b56"/>').join("")}<path d="M-17 -34V35M17 -34V35" stroke="#75472e" stroke-width="4"/></g>
 ${trees}${glints}<g transform="translate(321 205)"><rect width="45" height="31" fill="#eac57b"/><path d="M-8 0L22 -31L52 0Z" fill="#a54327"/><path d="M-8 -5L22 -34L52 -5" fill="none" stroke="#ffe29a" stroke-width="5"/><path d="M15 31V17Q22 6 30 17V31" fill="#59382a"/></g>`);
}
