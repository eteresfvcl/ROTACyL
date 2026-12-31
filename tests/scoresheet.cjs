const assert=require('node:assert/strict'),E=require('../engine'),D=require('../scoresheet');
const payload=(t,n,size)=>({app:'ROTACyL',v:1,format:size===4?'4x4':'6x6',side:t,set:n,name:'Equipo '+t,roster:Array.from({length:size+2},(_,i)=>i+1),liberos:[],captain:1,line:Array.from({length:size},(_,i)=>i+1),color:'#079ac8',libColor:'#151515'});
function begin(m,serve='A',left='B'){const size=m.meta.format==='4x4'?4:6;for(const t of ['A','B'])E.accept(m,payload(t,m.number,size));E.start(m,serve,left)}
function make(size=6){return E.newMatch({competition:'Amistoso',format:size===4?'4x4':'6x6',serve:'A',left:'B',matchDate:'2026-12-31',startTime:'12:00',venue:'Pabellón de prueba',locality:'Localidad',ref1:'Árbitro de prueba'})}
for(const size of [4,6]){
 const m=make(size);begin(m);E.point(m,'A');E.time(m,'B');E.point(m,'B');E.sub(m,'B',2,size+1);E.point(m,'B');E.sanction(m,{team:'B',kind:'penalty',target:'player',dorsal:3});E.incident(m,'Solicitud improcedente','B','Prueba');E.sub(m,'B',size+1,2);
 for(let i=0;i<23;i++)E.point(m,'A');E.closeSet(m);
 for(let n=2;n<=3;n++){begin(m,n===2?'B':'A',n===2?'A':'B');for(let i=0;i<25;i++)E.point(m,'A');E.closeSet(m)}
 assert.equal(m.finished,true);const before=JSON.stringify(m),d=D.project(m),s=d.sets[0];assert.equal(JSON.stringify(m),before);
 assert.equal(d.count.A,3);assert.equal(d.winner,'A');assert.equal(s.trusted,true);assert.equal(s.initialLeft,'B');
 assert.deepEqual(s.turns.A.map(x=>[x.slot,x.ownEnd]),[[1,1],[2,25]]);assert.deepEqual(s.turns.B.map(x=>[x.slot,x.ownEnd,x.servers]),[[2,2,[2,size+1]]]);
 assert.deepEqual(s.changes.B.map(x=>x.slot),[2,2]);assert.equal(s.timeouts.B[0].score.join('-'),'1-0');assert.equal(s.sanctions[0].kind,'penalty');assert.equal(s.incidents[0].kind,'Solicitud improcedente');
 const sections=D.sections(d),block=sections.find(x=>x.title==='Set 1').tables.find(x=>x.title.startsWith('Equipo B'));
 assert.equal(block.headers.length,7);assert.equal(block.rows[0][5],size===4?'×':'5');assert.equal(block.rows[2][6],size===4?'×':'—');
 assert(D.html(d).includes('Solicitud improcedente'));assert(D.html(d).includes('No recogidas por ROTACyL'));
 console.log('PASS '+size+'x'+size+' normal rounds, substitution at original slot, timeout, sanction point, improper request, local/visitor not inferred, completed sets, no mutation');
}
const corrected=make();begin(corrected);E.point(corrected,'A');E.correctScore(corrected,{A:4,B:2,serve:'B',left:'B',switched:false,reason:'Corrección de prueba'});E.point(corrected,'B');E.finishMatch(corrected);
let d=D.project(corrected);assert.equal(d.sets[0].trusted,false);assert.equal(d.sets[0].turns.A.length,0);assert(d.sets[0].review.length===1);assert.equal(d.winner,null);assert(d.sets[0].partial);assert(D.html(d).includes('Turnos no reconstruibles'));
const corrupt=make();begin(corrupt);E.point(corrupt,'B');E.finishMatch(corrupt);corrupt.completed[0].events[0].server=99;assert(!D.project(corrupt).sets[0].trusted);
const incomplete=make();begin(incomplete);E.point(incomplete,'A');E.incomplete(incomplete,'B','Equipo incompleto en prueba');E.closeSet(incomplete);E.finishMatch(incomplete);d=D.project(incomplete);assert(!d.sets[0].trusted);assert.equal(d.sets[0].turns.A.length,0);assert.equal(d.sets[0].review[0].kind,'incomplete');
const fifth=make();for(let n=1;n<=5;n++){begin(fifth,'A','A');for(let i=0;i<(n===5?15:25);i++)E.point(fifth,n%2?'A':'B');E.closeSet(fifth)}d=D.project(fifth);assert.equal(d.sets.length,5);assert.equal(d.sets[4].fieldChanges[0].score[0],8);assert.equal(d.sets[4].fieldChanges[0].left,'B');
const old=JSON.parse(JSON.stringify(fifth));delete old.completed[0].events;assert.equal(D.project(old).sets[0].trusted,false);
old.teams.A.name='<script>no</script>';assert(!D.html(D.project(old)).includes('<script>'));
console.log('PASS manual correction, partial finish, corrupted history, incomplete team, fifth-set field change, legacy fallback, escaped HTML');
