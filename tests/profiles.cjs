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
console.log('TOTAL',count);
