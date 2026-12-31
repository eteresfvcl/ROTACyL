const assert=require('node:assert/strict'),S=require('../coachstats'),M=require('../matchshare'),A=require('../analysis');
for(const format of ['6x6','4x4']){
 const size=format==='6x6'?6:4, line=Array.from({length:size},(_,i)=>i+1), roster=[...line,9,10],roles={1:'C',3:'C',2:'U',4:'M'};
 const m=S.newSession({format,rosterA:roster,rosterB:roster,serve:'B',target:25});
 S.setLine(m,'A',line,1,roles);
 assert.deepEqual(S.court(m,'A').roles,roles);assert.equal(S.court(m,'A').roles[2],'U');assert.equal(S.roles(line,{2:'',3:'U'})[2],undefined);assert.equal(S.court(m,'A').setterZone,1);
 S.point(m,'A');assert.equal(S.court(m,'A').setterZone,size);
 S.sub(m,'A',3,9);assert.equal(S.court(m,'A').roles[9],'C');assert.equal(S.court(m,'A').setter,1);
 S.sub(m,'A',1,10);assert.equal(S.court(m,'A').setter,10);assert.equal(S.court(m,'A').roles[10],'C');
 S.undo(m);assert.equal(S.court(m,'A').setter,1);
 S.point(m,'B');const before=S.rotationBreakdown(m);assert.equal(before.rows[0][0],1);assert.equal(before.rows[size-1][1],1);
 let c=S.court(m,'A');S.setLine(m,'A',c.line,9,c.roles);assert.equal(S.court(m,'A').setter,9);assert.deepEqual(S.rotationBreakdown(m).rows,before.rows);
 assert.throws(()=>S.setLine(m,'A',c.line,2,c.roles));assert.throws(()=>S.setLine(m,'A',c.line,9,{...c.roles,99:'M'}));
 S.beginSet(m,2,'A',25);assert.equal(S.court(m,'A').setter,1);assert.equal(S.court(m,'A').roles[3],'C');S.finish(m);
 const exported=M.export(m);assert.deepEqual(M.parse(exported).sets[0].ops[0].roles,roles);assert.equal(M.parse(exported).sets[0].ops[0].roles[2],'U');
}
const old=S.newSession({format:'6x6',rosterA:[1,2,3,4,5,6],serve:'A',target:25});S.setLine(old,'A',[1,2,3,4,5,6],2);assert.deepEqual(S.court(old,'A').roles,{2:'C'});
console.log('PASS multiple setters, principal exclusively drives R, substitutions, undo, next set, historical R, exchange, legacy 6x6 and 4x4');
