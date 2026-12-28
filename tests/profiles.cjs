const assert=require('node:assert/strict');require('../engine.js');const E=RotaEngine;let count=0;
function test(name,fn){fn();console.log('PASS',name);count++}
function newMatch(name){return E.newMatch({competition:name,format:E.rulesForCompetition(name).format,serve:'A',left:'A'})}
function begin(m){for(let t of ['A','B'])E.accept(m,{app:'ROTACyL',v:1,format:m.meta.format,set:m.number,side:t,name:'Club '+t,roster:[1,2,3,4,5,6,7,8],line:m.meta.format==='4x4'?[1,2,3,4]:[1,2,3,4,5,6],captain:1,liberos:[],color:'#abcdef',libColor:'#000000'});E.start(m,'A','A')}
function win(m,t,points){begin(m);for(let i=0;i<points;i++)E.point(m,t);assert.equal(m.set.winner,t);E.closeSet(m)}
const cup='Copa de España 2026 · Alevín femenino A',regional='CRE Alevín Femenino';
test('14 divisiones, 217 equipos, no inventar benjamines',()=>{let names=E.competitionGroups.find(g=>g[0]==='Copa de España · Valladolid 2026')[1];assert.equal(names.length,14);assert.equal(names.reduce((n,x)=>n+E.competitionTeams[x].length,0),217);assert.equal(E.competitionTeams['Copa de España 2026 · Benjamín masculino A'].length,0)});
test('FVCL 4x4: 3 sets incluso 2-0; 25 puntos; 1 tiempo',()=>{let m=newMatch(regional);assert.equal(m.meta.format,'4x4');assert.equal(E.timeLimit(m),1);win(m,'A',25);win(m,'A',25);assert(!m.finished);assert.equal(E.target(m),25);assert.equal(E.switchAt(m),null);win(m,'B',25);assert(m.finished);assert.deepEqual(m.sets,{A:2,B:1})});
test('Copa alevín 4x4 acaba 2-0, dos tiempos',()=>{let m=newMatch(cup);assert.equal(m.meta.format,'4x4');assert.equal(E.timeLimit(m),2);win(m,'A',25);win(m,'A',25);assert(m.finished)});
test('Copa alevín 1-1, sorteo, 15 puntos, cambio a 8',()=>{let m=newMatch(cup);win(m,'A',25);win(m,'B',25);assert.equal(E.defaults(m).serve,null);assert.equal(E.defaults(m).left,null);assert.equal(E.target(m),15);begin(m);for(let i=0;i<8;i++)E.point(m,'A');assert.equal(m.set.left,'B');for(let i=0;i<7;i++)E.point(m,'A');assert(m.set.winner);E.closeSet(m);assert(m.finished)});
test('Copa infantil 6x6; desempate idéntico',()=>{let m=newMatch('Copa de España 2026 · Infantil masculino A');assert.equal(m.meta.format,'6x6');win(m,'A',25);win(m,'B',25);assert.equal(E.target(m),15);win(m,'B',15);assert(m.finished)});
test('FVCL 6x6 conserva 3 victorias',()=>{let m=newMatch('Liga de Segunda División Femenina Oro');win(m,'A',25);win(m,'A',25);assert(!m.finished);win(m,'A',25);assert(m.finished)});
test('Copa mini 12 máximo; cambios por parejas',()=>{let m=newMatch(cup);begin(m);assert.equal(E.subLimit(m,'A'),8);let p={...m.teams.A,roster:Array.from({length:13},(_,i)=>i+1)};let n=newMatch(cup);assert.throws(()=>E.accept(n,p))});
test('Coach target uses competition and set profile',()=>{assert.equal(E.coachTarget(regional,'4x4',3),25);assert.equal(E.coachTarget(cup,'4x4',3),15);assert.equal(E.coachTarget('CRE Cadete Masculino','6x6',5),15);assert.equal(E.coachTarget('Amistoso','6x6',2),25)});
test('Athlete labels follow explicit competition gender, unknown or mixed stays neutral',()=>{assert.equal(E.personWord(cup,'captain',true),'Capitana');assert.equal(E.personWord('CRE Cadete Masculino','setter',true),'Colocador');assert.equal(E.personWord('CRE Alevín mixto','players'),'jugadores/as');assert.equal(E.personWord('Amistoso','setter'),'colocador/a')});
test('No libero in all official Benjamin, Alevin and Infantil competitions – FVCL and Copa',()=>{
 const restricted=E.competitionGroups.flatMap(([,a])=>a).filter(n=>/Benjamín|Alevín|Infantil/i.test(n));
 assert(restricted.length>=15);
 for(const comp of restricted){
  const m=newMatch(comp),format=m.meta.format,line=format==='4x4'?[1,2,3,4]:[1,2,3,4,5,6];
  assert.equal(E.rulesForCompetition(comp).liberos,0);
  const a={app:'ROTACyL',v:1,format,side:'A',set:1,name:'Club A',roster:[1,2,3,4,5,6,7,8],line,liberos:[8],captain:1,color:'#abcdef',libColor:'#000000'};
  assert.throws(()=>E.accept(m,a),/no permite líberos/);assert.equal(m.draft.A,null);
  E.accept(m,{...a,liberos:[]});E.accept(m,{...a,side:'B',name:'Club B',liberos:[]});E.start(m,'A','A');
  assert(E.available(m,'A',1).includes(8));assert.throws(()=>E.gameCaptain(m,'A',8));
 }
 assert.equal(E.liberoLimit('INFANTIL','6x6'),0);assert.equal(E.liberoLimit('Amistoso','4x4'),0);assert.equal(E.liberoLimit('CRE Cadete Masculino','6x6'),2);assert.equal(E.liberoLimit('Amistoso','6x6'),2);
});
test('Previously started infantil match can resume with corrected QR next set; history preserved',()=>{
 const m=newMatch('CRE Infantil Masculino');begin(m);m.teams.A.liberos=[8];m.draft.A.liberos=[8];
 for(let i=0;i<25;i++)E.point(m,'A');E.closeSet(m);assert.equal(m.number,2);
 for(const side of ['A','B'])E.accept(m,{...m.teams[side],set:2,side,liberos:[]});
 E.start(m,'B','A');assert.equal(m.teams.A.liberos.length,0);assert.equal(m.completed.length,1);
});
console.log('TOTAL',count);
