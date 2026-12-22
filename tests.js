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


// Disciplina, edición manual y persistencia de sanciones.
function fresh(){const q=E.newMatch({competition:'Prueba arbitral',serve:'A',left:'A'});E.accept(q,p('A'));E.accept(q,p('B'));E.start(q,'A','A');return q}
const q=fresh(),san=(kind,team='A',dorsal=1,replacement=null,target='player')=>E.sanction(q,{team,kind,target,dorsal,replacement});
san('warning');assert.deepEqual(q.set.score,{A:0,B:0});
san('penalty');assert.deepEqual(q.set.score,{A:0,B:1});assert.equal(q.set.serve,'B');assert.deepEqual(q.set.B.line,[2,3,4,5,6,1]);
san('penalty');assert.deepEqual(q.set.score,{A:0,B:2});assert.deepEqual(q.set.B.line,[2,3,4,5,6,1]);
san('expulsion','A',1,7);assert(E.blocked(q,'A',1));assert.equal(q.set.A.subs,1);assert.equal(q.set.A.line[0],7);assert.deepEqual(E.available(q,'A',7),[]);assert.equal(q.set.A.captain,null);
san('disqualification','A',8);assert(E.blocked(q,'A',8));assert(!E.available(q,'A',2).includes(8));
san('expulsion','B',2);assert.equal(E.pending(q).length,1);assert.throws(()=>E.point(q,'A'));E.sub(q,'B',2,7);assert.equal(E.pending(q).length,0);
E.correctScore(q,{A:23,B:22,serve:'B',left:'A',reason:'Error de tanteo'});assert.equal(q.set.score.A,23);assert.equal(q.set.serve,'B');const prev=E.clone(q.set.A.line);
E.correctTeam(q,'A',{line:E.rotate(prev),subs:1,tos:1,captain:2,pairs:{1:7},exceptional:[],reason:'Orden corregido'});assert.deepEqual(q.set.A.line,E.rotate(prev));assert.equal(q.set.A.tos,1);assert.equal(q.set.A.subs,1);
assert.throws(()=>E.correctTeam(q,'A',{line:[1,2,3,4,5,6],subs:0,tos:0,captain:2,pairs:{},exceptional:[],reason:'No autorizado'}));
E.correctScore(q,{A:25,B:22,serve:'A',left:'A',reason:'Fin'});assert.equal(q.set.winner,'A');E.correctScore(q,{A:24,B:23,serve:'A',left:'A',reason:'Rectificación'});assert.equal(q.set.winner,null);assert.equal(q.set.end,null);E.point(q,'A');E.closeSet(q);
assert(!E.blocked(q,'A',1));assert(E.blocked(q,'A',8));assert.throws(()=>E.accept(q,{...p('A',2),line:[8,2,3,4,5,6]}));
E.accept(q,p('A',2));E.accept(q,p('B',2));E.start(q,'B','B');assert.equal(q.set.A.subs,0);assert(E.blocked(q,'A',8));
const ex=fresh();ex.set.A.subs=8;E.sanction(ex,{team:'A',target:'player',kind:'disqualification',dorsal:1,replacement:7});assert.equal(ex.set.A.subs,8);assert.equal(ex.set.A.line[0],7);assert.equal(ex.set.events.at(-1).type,'exceptional');assert.equal(E.pending(ex).length,0);
E.correctTeam(ex,'A',{line:E.rotate(ex.set.A.line),subs:8,tos:2,captain:2,pairs:{},exceptional:[7],reason:'Rectificación de orden'});assert.equal(ex.set.A.exceptional[0],7);
const inc=fresh();E.correctScore(inc,{A:17,B:9,serve:'A',left:'A',reason:'Prueba'});E.incomplete(inc,'A','Sin sustituto elegible');assert.equal(inc.set.winner,'B');assert.deepEqual(inc.set.score,{A:17,B:25});
const fin=fresh();E.correctScore(fin,{A:9,B:24,serve:'A',left:'A',reason:'Prueba'});E.sanction(fin,{team:'A',kind:'penalty',target:'coach'});assert.equal(fin.set.winner,'B');assert.deepEqual(fin.set.score,{A:9,B:25});
console.log('OK: amarilla, roja/saque/rotación, expulsión, descalificación entre sets, reemplazo excepcional, bloqueo, corrección manual, reapertura del set y equipo incompleto.');

// Identidades del cuerpo técnico y medición automática de duración.
const staff={coach:' Ana García ',assistant:'Iván Núñez, Luis Díaz',delegate:'María Álvarez'};
const withStaff={...p('A'),staff};
assert.deepEqual(E.decode(E.encode(withStaff)).staff,{...staff,coach:'Ana García'});
assert.throws(()=>E.validate({...withStaff,staff:{coach:'x'.repeat(81)}}),/80 caracteres/);
assert.throws(()=>E.validate({...withStaff,staff:{assistant:123}}),/80 caracteres/);
assert.equal(Object.hasOwn(E.decode(E.encode(p('A'))),'staff'),false);
const oldNow=Date.now;
try{
 let clock=1700000000000;Date.now=()=>clock;
 const timed=E.newMatch({competition:'Prueba de duración',serve:'A',left:'A'});
 clock+=60*60000; // Preparation before first whistle must not count.
 const lengths=[26*60+17,21*60+3,34*60+45];
 for(let i=0;i<3;i++){
  E.accept(timed,i===0?withStaff:p('A',i+1));E.accept(timed,p('B',i+1));E.start(timed,'A','A');
  assert.equal(timed.teams.A.staff.coach,'Ana García');assert.equal(E.setDuration(timed.set),null);
  if(i===0){E.sanction(timed,{team:'A',target:'delegate',kind:'warning'});assert.equal(timed.set.events.at(-1).person,'María Álvarez')}
  clock+=lengths[i]*1000;
  E.correctScore(timed,{A:25,B:20,serve:'A',left:'A',reason:'Simulación'});
  assert.equal(E.setDuration(timed.set),lengths[i]);
  clock+=30000;E.closeSet(timed); // The confirmation is not part of the set.
  assert.equal(E.setDuration(timed.completed.at(-1)),lengths[i]);
  clock+=150000; // 3-minute between-sets gap incl. confirmation delay.
 }
 assert.equal(E.matchDuration(timed),lengths.reduce((a,b)=>a+b,0)+360);
 assert.equal(timed.ended,timed.completed.at(-1).end);
 assert.equal(E.formatDuration(E.setDuration(timed.completed[0])),'26:17');
 assert.equal(E.formatDuration(E.setDuration({})),'—');
 assert.equal(E.elapsed(100,50),null);
}finally{Date.now=oldNow}
console.log('OK: cuerpo técnico QR, retrocompatibilidad, sanción a delegado, duración de sets y encuentro sin preparación ni confirmación final.');

const multiple=fresh();
multiple.teams.A.staff={assistant:'Iván Núñez, Luis Díaz'};
assert.throws(()=>E.sanction(multiple,{team:'A',target:'assistant',kind:'warning'}),/Selecciona la persona/);
E.sanction(multiple,{team:'A',target:'assistant',kind:'warning',person:'Luis Díaz'});
assert.equal(multiple.set.events.at(-1).person,'Luis Díaz');
console.log('OK: sanción identificada individualmente cuando hay varios asistentes.');

// Catálogo completo FVCL 2026/27 y amistosos.
const competitionNames=E.competitionGroups.flatMap(([,names])=>names);
assert.equal(competitionNames.length,22);
assert.equal(new Set(competitionNames).size,22);
assert.deepEqual(E.competitionGroups.map(([label,names])=>[label,names.length]),[['Sénior',3],['Junior',2],['Juvenil',3],['Cadete',4],['Infantil',4],['Alevín',3],['Benjamín',2],['Otros',1]]);
assert(E.isCompetition('Amistoso'));
assert(E.isCompetition('CRE Cadete Femenino Liga Bronce'));
assert(E.isCompetition('Campeonato Junior Masculino de Castilla y León'));
assert(!E.isCompetition(''));
assert(!E.isCompetition('Prueba piloto ROTACyL'));
console.log('OK: 21 competiciones FVCL 2026/27 y Amistoso, sin duplicados.');
