const assert=require('node:assert/strict');require('../engine');const E=RotaEngine;
const m=E.newMatch({competition:'Amistoso',format:'6x6',serve:'A',left:'A',venue:'Pista de prueba',locality:'Localidad',ref1:'Árbitro de prueba'});
const payload=t=>({app:'ROTACyL',v:1,format:'6x6',side:t,set:1,name:'Equipo '+t,roster:[1,2,3,4,5,6,7,8],liberos:[8],captain:1,line:[1,2,3,4,5,6],color:'#079ac8',libColor:'#151515'});
E.accept(m,payload('A'));E.accept(m,payload('B'));E.start(m,'A','A');
E.point(m,'A');E.point(m,'A');E.time(m,'B');E.point(m,'B');E.sub(m,'B',2,7);E.point(m,'B');E.point(m,'A');E.sub(m,'A',2,7);E.point(m,'A');
const s=m.set, turns=[],subs=[],times=[];let serve=s.initialServe,slots={A:0,B:0},score=[0,0],line={A:[...s.A.initial],B:[...s.B.initial]};
for(const e of s.events){
 if(e.type==='point'){
  if(e.team!==serve){turns.push({team:serve,slot:slots[serve]+1,end:score[serve==='A'?0:1]});serve=e.team;slots[serve]=(slots[serve]+1)%6;line[serve]=E.rotate(line[serve]);}
  score=e.score;assert.equal(e.server,line[serve][0]);
 }else if(e.type==='sub'){const idx=line[e.team].indexOf(e.out);assert(idx>=0);subs.push({team:e.team,slot:(slots[e.team]+idx)%6+1,out:e.out,in:e.into,score:e.score});line[e.team][idx]=e.into}
 else if(e.type==='timeout')times.push({team:e.team,score:e.score});
}
assert.deepEqual(turns,[{team:'A',slot:1,end:2},{team:'B',slot:2,end:2}]);assert.deepEqual(subs.map(o=>[o.team,o.slot,o.score]),[['B',2,[2,1]],['A',2,[3,2]]]);assert.deepEqual(times,[{team:'B',score:[2,0]}]);assert.deepEqual(score,[4,2]);assert.deepEqual(line.A,s.A.line);assert.deepEqual(line.B,s.B.line);
console.log('PASS acta feasibility: synthetic serve rounds, substitution in original order, timeouts and score recovered from existing referee journal (no official export)');
