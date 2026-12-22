function nela(){
 const cheek='<path d="M18 45L15 10Q18 4 46 28" fill="#e69a54"/><path d="M23 36L22 19L37 29" fill="#f3b3a5"/><ellipse cx="39" cy="56" rx="8" ry="11" fill="#203841"/><circle cx="37" cy="52" r="3" fill="white"/><path d="M27 67L5 63M26 73L6 78" stroke="#573522" stroke-width="2"/>';
 return svg("0 0 120 112",'<ellipse cx="60" cy="89" rx="32" ry="19" fill="#c5783b"/><rect x="14" y="24" width="92" height="66" rx="32" fill="#ffc378"/><ellipse cx="60" cy="69" rx="26" ry="20" fill="#fff3d4"/>'+cheek+'<g transform="translate(120) scale(-1 1)">'+cheek+'</g><path d="M54 63H66L60 69Z" fill="#a24d48"/><path d="M49 73Q55 80 60 69Q65 80 71 73" fill="none" stroke="#61352c" stroke-width="2"/><g transform="rotate(13 66 25)"><ellipse cx="69" cy="20" rx="36" ry="13" fill="#233e64"/><rect x="44" y="24" width="50" height="9" rx="4" fill="#34517d"/><circle cx="69" cy="6" r="5" fill="#e7ad55"/><path fill="#fdd074" d="M76 14L80 20L87 21L80 25L76 30L73 24L66 21L73 19Z"/></g><path fill="#ec6b49" d="M33 87Q60 96 87 87L78 99L55 103Z"/>')
}
const matePic=k=>k===0?nela():pet(3);
function coast(s,edit=false){
 let seed=1345;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const night=s.phase==="camp",dawn=s.phase==="end";
 const pts=s.points.map(([x,y])=>[x*7.6,y*4.9]);
 const use=(id,x,y,z=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+z+')"/>';
 const trail=pts.map(([x,y])=>x+','+y).join(' ');
 const waves=Array.from({length:110},()=>'<path d="M'+rnd()*760+' '+rnd()*490+'q6 5 12 0t12 0" fill="none" stroke="#e4ffff" opacity=".39" stroke-width="2"/>').join('');
 const trees=Array.from({length:58},(_,i)=>use("tree",i<24?rnd()*260:270+rnd()*456,i<24?20+rnd()*116:10+rnd()*56,.42+rnd()*.7)).join("");
 const [lx,ly]=pts[2],color=s.color;
 const light=s.turn?.lights||0;
 return svg("0 0 760 490",`<defs>
 <linearGradient id="sea" x2=".28" y2="1"><stop stop-color="#98ded3"/><stop offset="1" stop-color="#368ea1"/></linearGradient>
 <linearGradient id="grass" x2=".25" y2="1"><stop stop-color="#70a67a"/><stop offset="1" stop-color="#c1d881"/></linearGradient>
 <g id="tree"><ellipse rx="19" ry="7" fill="#294c4140"/><path d="M0 -23V0" stroke="#795439" stroke-width="7"/><path fill="#1e6352" d="M0 -67L-17 -36H-11L-22 -18H-15L-25 -5Q0 3 25 -5L15 -18H22L11 -36H17Z"/><path fill="#459563" d="M0 -67L-17 -36H-10L-22 -18H-14L-25 -6L-1 -15Z"/><path fill="#a3c95e" d="M0 -67L-12 -43L0 -47Z"/></g>
 <g id="house"><ellipse cy="1" rx="41" ry="9" fill="#36584944"/><path fill="#fff0b5" d="M-32 0V-40L-13 -67L32 -40V0Z"/><path fill="#e1ae6d" d="M6 -40H32V0H6Z"/><path fill="#c3583b" d="M-13 -68H18L43 -34H9Z"/><path d="M-39 -34L-13 -68L12 -34" stroke="#853c2b" stroke-width="6" fill="none"/><rect x="-20" y="-25" width="14" height="25" rx="6" fill="#73503e"/><rect x="14" y="-27" width="11" height="13" fill="#31666b"/></g>
 <g id="ship"><ellipse cy="8" rx="42" ry="10" fill="#14647a66"/><path d="M-41 -11H39L27 8H-27Z" fill="#8f4e3a"/><path d="M0 -11V-85" stroke="#69432b" stroke-width="4"/><path fill="#fff4cc" d="M-4 -74L-36 -18H-4ZM4 -62Q36 -45 34 -20H4Z"/><path fill="#f16f46" d="M0 -85L-28 -78L0 -73Z"/></g>
 </defs><rect width="760" height="490" fill="url(#sea)"/>${waves}
 <path d="M-30 -30H810V106Q730 91 649 198T499 256Q447 230 386 279T228 256Q165 205 100 247T-30 260Z" fill="url(#grass)" stroke="#ffedb9" stroke-width="18"/>
 <path fill="#579f73" d="M-10 42L88 -40L175 37L268 -18L370 45L502 -32L661 32L741 -9L784 49V83H-10Z"/>${trees}
 <g fill="#c3da88" stroke="#fff1bc" stroke-width="10">${pts.map(([x,y],i)=>'<ellipse cx="'+x+'" cy="'+(y-14)+'" rx="'+(i===1?101:86)+'" ry="62"/>').join("")}</g>
 <polyline points="${trail}" fill="none" stroke="#896649" stroke-width="27" stroke-linejoin="round"/><polyline points="${trail}" fill="none" stroke="#f6c783" stroke-width="21" stroke-linejoin="round"/><polyline points="${trail}" fill="none" stroke="#b4814c" stroke-width="3" stroke-dasharray="4 9"/>
 <g transform="translate(${pts[0].join(" ")})"><g transform="rotate(15)">${Array.from({length:10},(_,i)=>'<rect x="-26" y="'+(23+i*10)+'" width="52" height="10" rx="2" fill="#c88952" stroke="#905936"/>').join("")}</g>${use("house",-17,-23,.87)}${use("tree",39,-18,.9)}${use("tree",67,-28,.57)}</g>
 <g transform="translate(${pts[1].join(" ")})">${use("tree",-76,-28,.84)}${use("house",-37,-30,.89)}${use("house",22,-40,1.18)}${use("house",62,-18,.7)}<path d="M-63 -15H12V-44H-63Z" fill="#805338"/><path d="M-70 -38H19L11 -57H-61Z" fill="#fff2c2"/>${[-60,-40,-20,0].map(x=>'<path d="M'+x+' -57h10l4 19h-12Z" fill="#dc6440"/>').join("")}</g>
 <g transform="translate(${lx} ${ly})">${use("tree",-48,-28,.88)}${use("tree",40,-20,.64)}
 <path d="M-32 -19L-19 -111H19L32 -19Z" fill="#fff2d1" stroke="#af7942" stroke-width="2"/><path d="M-27 -54L-23 -81H23L27 -54Z" fill="${color}"/>
 <path d="M-8 -19V-37Q0 -48 8 -37V-19Z" fill="#60463a"/><rect x="-17" y="-139" width="34" height="28" fill="#f8cb6d" stroke="#3b5350" stroke-width="5"/><path fill="${color}" d="M-26 -139L0 -161L26 -139Z"/><path d="M-26 -110H26" stroke="#524838" stroke-width="7"/>
 ${[0,1].map(i=>'<circle cx="'+(i*15-7.5)+'" cy="-67" r="6" fill="'+(light>i||dawn?'#fff5a4':'#25495a')+'"/>').join("")}
 ${s.phase!=="build"?'<path fill="#fff498" opacity=".46" d="M-17 -126L-190 -154V-85Z"/>':""}</g>
 ${guestOnMap(s.guest,pts[0],pts[2])}${use("ship",dawn?136:370,425,1.04)}${use("ship",503,363,.51)}
 <g transform="translate(696 423)"><circle r="39" fill="#ffefc9" stroke="#bd975a" stroke-width="3"/><path d="M0 -32L8 -8L32 0L8 8L0 32L-8 8L-32 0L-8 -8Z" fill="#256064"/><path d="M0 -32L8 -8L0 0L-8 -8Z" fill="#bd513f"/><circle r="5" fill="#eeb657"/></g>
 ${night?'<rect width="760" height="490" fill="#101e50" opacity=".54"/><circle cx="552" cy="65" r="32" fill="#ffe3a3"/><circle cx="566" cy="53" r="30" fill="#28405a"/>':""}
 `)+s.points.map(([x,y],i)=>'<button data-a="'+(edit?'place':'loc')+'" data-v="'+i+'" style="left:'+x+'%;top:'+y+'%" class="pin '+((edit?point:currentZone())===i?'sel':'')+'">'+
 (!edit&&s.phase==='fight'?'<span class="pawn">'+s.turn.pos.map((v,j)=>v===i?'<i class="'+(j?'blue':'')+'">'+(j+1)+'</i>':'').join('')+'</span>':'')+zones[i]+'</button>').join("")
}
