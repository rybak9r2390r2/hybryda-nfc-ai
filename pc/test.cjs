const fs=require("node:fs"),path=require("node:path");
const rules=fs.readFileSync(path.join(__dirname,"rules.js"),"utf8");
const vm=require("node:vm");
console.log(vm.runInNewContext(rules+"\n"+test.toString()+"\ntest()",{}),"OK");
function test(){
 let trials=0;
 function check(c,m){if(!c)throw Error(m)}
 function battle(sequence,expected,geared=false){
  const s=fresh();s.phase="fight";s.turn=startTurn();
  if(!geared){s.weapons=[0,0];s.turn.help=[true,true]}
  for(const id of sequence.split(" ")){
   check(valid(s),"invalid before "+id);
   check(act(s,id),"illegal "+id+" in "+JSON.stringify(s.turn));
   check(valid(JSON.parse(JSON.stringify(s))),"invalid after "+id)
  }
  check(s.phase==="camp"&&s.result.includes(expected),"outcome "+sequence);
  check(!act(s,"pass"),"move after win");
  trials++
 }
 battle("chest move1 pass cloud move2 pass mirror pass light pass move2 light","Dwa");
 battle("ask pass mirror","Porozumienie");
 battle("chest move1 pass cloud move2 pass pass light pass pass send pass answer","sygnał");
 battle("chest move1 pass cloud move2 rock pass move2 light pass light","Dwa",true);
 battle("sword pass cloud move2 pass move1 key pass light pass pass send pass answer","sygnał",true);
 battle("pass pass pass pass pass pass move1 key pass mirror pass ask","Porozumienie");
 let seed=300;
 for(let j=0;j<600;j++){
  const s=fresh();s.phase="fight";s.turn=startTurn();s.weapons=[j%3,Math.floor(j/3)%3];
  if(j%2)s.pets.reverse();
  for(let n=0;n<100&&s.phase==="fight";n++){
   const choices=legal(s);check(choices.length,"dead end");
   seed=seed*16807%2147483647;
   const move=choices[seed%choices.length].id;
   check(act(s,move)&&valid(s),"random "+move+" "+JSON.stringify(s))
  }
  trials++
 }
 const old=fresh();delete old.guest;check(valid(old),"save without guest");
 for(let top=0;top<3;top++)for(let bottom=0;bottom<3;bottom++)for(let stage=0;stage<4;stage++){
  const x=fresh();x.guest={v:1,top,bottom,stage};check(valid(JSON.parse(JSON.stringify(x))),"guest "+top+bottom+stage);trials++
 }
 for(const g of [{v:1,top:0,bottom:0,stage:4},{v:1,top:3,bottom:0,stage:0},{v:2,top:0,bottom:0,stage:0},{v:1,top:0,bottom:0,stage:0,code:"1234567"},[],"x",{v:1,top:0.5,bottom:0,stage:0}]){
  const x=fresh();x.guest=g;check(!valid(x),"bad guest "+JSON.stringify(g))
 }
 return trials
}
