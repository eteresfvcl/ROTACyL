const assert=require('node:assert/strict'),E=require('./engine.js');
const p=(side,set=1)=>({app:'ROTACyL',v:1,side,set,name:'Equipo '+side+' – Ávila',roster:[1,2,3,4,5,6,7,8,9,10,11,12],liberos:[11,12],captain:1,line:[1,2,3,4,5,6],color:'#079ac8',libColor:'#151515'});
const m=E.newMatch({competition:'Prueba',serve:'A',left:'A'});
function start(a,b){E.accept(m,p('A',m.number));E.accept(m,p('B',m.number));E.start(m,a,b)}
assert.deepEqual(E.decode(E.encode(p('A'))),p('A'));
assert.throws(()=>E.validate({...p('A'),line:[1,1,2,3,4,5]}));
assert.throws(()=>E.validate({...p('A'),line:[1,2,3,4,5,11]}));
start('A','A');E.point(m,'A');assert.deepEqual(m.set.A.line,[1,2,3,4,5,6]);E.point(m,'B');assert.deepEqual(m.set.B.line,[2,3,4,5,6,1]);E.point(m,'A');assert.deepEqual(m.set.A.line,[2,3,4,5,6,1]);assert.equal(m.set.serve,'A');
for(let i=1;i<=4;i++){E.sub(m,'A',i,6+i);assert.deepEqual(E.available(m,'A',6+i),[i]);E.sub(m,'A',6+i,i);assert.deepEqual(E.available(m,'A',i),[])}
assert.equal(m.set.A.subs,8);assert.throws(()=>E.sub(m,'A',5,7));E.time(m,'A');E.time(m,'A');assert.throws(()=>E.time(m,'A'));
while(m.set.score.A<24)E.point(m,'A');while(m.set.score.B<24)E.point(m,'B');E.point(m,'A');assert.equal(m.set.winner,null);E.point(m,'A');assert.equal(m.set.winner,'A');E.closeSet(m);assert.deepEqual(m.sets,{A:1,B:0});assert.deepEqual(E.defaults(m),{serve:'B',left:'B'});
for(let t of ['B','A','B']){const d=E.defaults(m);start(d.serve,d.left);for(let i=0;i<25;i++)E.point(m,t);E.closeSet(m)}
assert.equal(m.number,5);assert.deepEqual(m.sets,{A:2,B:2});assert.deepEqual(E.defaults(m),{serve:null,left:null});start('B','A');for(let i=0;i<8;i++)E.point(m,'A');assert.equal(m.set.left,'B');assert.equal(m.set.switched,true);for(let i=0;i<8;i++)E.point(m,'B');assert.equal(m.set.left,'B');for(let i=8;i<15;i++)E.point(m,'A');E.closeSet(m);assert.equal(m.finished,true);assert.deepEqual(m.sets,{A:3,B:2});assert.equal(m.completed.length,5);
console.log('OK: QR, validación de dorsales, rotaciones, 8 sustituciones, 2 tiempos muertos, deuce, quinto set y cambio de campo');
