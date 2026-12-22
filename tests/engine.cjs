const assert=require('node:assert/strict');require('../engine.js');const E=RotaEngine;let pass=0,fail=0;function test(name,fn){try{fn();console.log('PASS',name);pass++}catch(e){console.log('FAIL',name,e.message);fail++}}
function payload(side='A',set=1,format='6x6',extra={}){return {app:'ROTACyL',v:1,format,side,set,name:'Equipo '+side,roster:[1,2,3,4,5,6,7,8,9,10],liberos:format==='6x6'?[9,10]:[],captain:1,line:format==='6x6'?[1,2,3,4,5,6]:[1,2,3,4],color:'#079ac8',libColor:'#151515',...extra}}
function newMatch(format='6x6',competition='Copa de España'){return E.newMatch({competition,format,serve:'A',left:'A',maxSets:3,setPoints:25,lastSetPoints:25})}
function start(m){for(let t of ['A','B'])E.accept(m,payload(t,m.number,m.meta.format));E.start(m,'A','A');return m}
test('QR roundtrip accents and captain',()=>assert.equal(E.decode(E.encode(payload('A',1,'6x6',{name:'Río Duero'}))).name,'Río Duero'));
test('reject duplicate line',()=>assert.throws(()=>E.validate(payload('A',1,'6x6',{line:[1,1,3,4,5,6]}))));
test('reject libero in rotation',()=>assert.throws(()=>E.validate(payload('A',1,'6x6',{line:[1,2,3,4,5,9]}))));
test('reject missing captain',()=>assert.throws(()=>E.validate(payload('A',1,'6x6',{captain:null}))));
test('reject wrong QR set and format',()=>{let m=newMatch();assert.throws(()=>E.accept(m,payload('A',2)));assert.throws(()=>E.accept(m,payload('A',1,'4x4')))});
test('4x4 six rotations / score / no libero',()=>{let m=start(newMatch('4x4'));E.point(m,'B');assert.deepEqual(m.set.B.line,[2,3,4,1]);E.point(m,'B');assert.deepEqual(m.set.B.line,[2,3,4,1]);assert.equal(m.set.score.B,2);assert.equal(E.timeLimit(m),2)});
test('6x6 sideout and same-server points',()=>{let m=start(newMatch());E.point(m,'B');assert.deepEqual(m.set.B.line,[2,3,4,5,6,1]);E.point(m,'B');assert.deepEqual(m.set.B.line,[2,3,4,5,6,1]);E.point(m,'A');assert.deepEqual(m.set.A.line,[2,3,4,5,6,1])});
test('ordinary substitution and return',()=>{let m=start(newMatch());E.sub(m,'A',1,7);assert.equal(m.set.A.line[0],7);assert.equal(m.set.A.captain,null);E.sub(m,'A',7,1);assert.equal(m.set.A.captain,1);assert.throws(()=>E.sub(m,'A',1,8));assert.throws(()=>E.sub(m,'A',2,9))});
test('timeout limit 6x6',()=>{let m=start(newMatch());E.time(m,'A');E.time(m,'A');assert.throws(()=>E.time(m,'A'))});
test('deuce 26-24',()=>{let m=start(newMatch());for(let i=0;i<24;i++){E.point(m,'A');E.point(m,'B')}E.point(m,'A');assert.equal(m.set.winner,null);E.point(m,'A');assert.equal(m.set.winner,'A')});
test('preserve roster in next set',()=>{let m=start(newMatch());for(let i=0;i<25;i++)E.point(m,'A');E.closeSet(m);assert.throws(()=>E.accept(m,payload('A',2,'6x6',{roster:[1,2,3,4,5,6,9,10]})));E.accept(m,payload('A',2));assert.equal(m.draft.A.set,2)});
test('Copa 2-1 ends at third set',()=>{let m=newMatch();for(let i=1;i<=3;i++){start(m);for(let n=0;n<25;n++)E.point(m,i===2?'B':'A');E.closeSet(m)}assert.equal(m.finished,true);assert.deepEqual(m.sets,{A:2,B:1})});
test('Copa must finish at 2-0 according to 7.1',()=>{let m=newMatch();for(let i=1;i<=2;i++){start(m);for(let n=0;n<25;n++)E.point(m,'A');E.closeSet(m)}assert.equal(m.finished,true)});
test('two teams cannot share identical name',()=>{let m=newMatch();E.accept(m,payload('A',1,'6x6',{name:'Igual'}));assert.throws(()=>E.accept(m,payload('B',1,'6x6',{name:'Igual'})))});
test('disqualification blocks next set',()=>{let m=start(newMatch());E.sanction(m,{team:'A',kind:'disqualification',target:'player',dorsal:1,replacement:7});for(let i=0;i<25;i++)E.point(m,'B');E.closeSet(m);assert.throws(()=>E.accept(m,payload('A',2)))});
test('backup serializes and resumes',()=>{let m=start(newMatch());E.point(m,'B');let r=JSON.parse(JSON.stringify(m));E.point(r,'B');assert.equal(r.set.score.B,2)});
test('cup manual finish partial set',()=>{let m=start(newMatch());E.point(m,'A');E.finishCup(m);assert.equal(m.finished,true);assert.equal(m.completed[0].partial,true)});
test('equal kit colors with libero should not validate',()=>assert.throws(()=>E.validate(payload('A',1,'6x6',{libColor:'#079ac8'}))));
console.log('TOTAL',pass,fail);

if(fail)process.exitCode=1;
