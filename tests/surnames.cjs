const assert=require('node:assert/strict'),E=require('../engine'),D=require('../scoresheet'),M=require('../matchshare');
const p=(side='A',set=1,size=6)=>({app:'ROTACyL',v:1,format:size+'x'+size,side,set,name:'Equipo '+side,roster:Array.from({length:size+2},(_,i)=>i+1),liberos:[],captain:1,line:Array.from({length:size},(_,i)=>i+1),color:'#079ac8',libColor:'#151515'});
const newM=size=>E.newMatch({competition:'Amistoso',format:size+'x'+size,serve:'A',left:'A',nameA:'LOCAL',nameB:'VISITANTE'});
for(const size of [4,6]){
 const m=newM(size),a=p('A',1,size),b=p('B',1,size);
 assert(!E.encode(a).includes('surnames'));
 assert.deepEqual(E.surnames({1:' García López ',9:'otro',2:'',99:'fuera'},a.roster),{1:'García López'});
 const withNames={...a,surnames:{1:'García López',2:'O’Neill & Álvarez'}};
 assert.deepEqual(E.decode(E.encode(withNames)).surnames,withNames.surnames);
 for(const invalid of [{99:'Otro'},{1:3},{1:'a'.repeat(101)},{1:'A\nB'},[],JSON.parse('{"__proto__":"bad"}')])assert.throws(()=>E.encode({...a,surnames:invalid}));
 E.accept(m,withNames);assert.equal(m.meta.surnames.A[1],'García López');assert.equal(m.draft.A.surnames,undefined);
 E.setSurnames(m,'A',a.roster,{...m.meta.surnames.A,1:'Corregido'});
 E.accept(m,{...a,surnames:{1:'Anterior',3:'Pérez'}});assert.deepEqual(m.meta.surnames.A,{1:'Corregido',2:'O’Neill & Álvarez',3:'Pérez'});
 E.accept(m,a);assert.equal(m.meta.surnames.A[1],'Corregido');
 E.accept(m,{...b,surnames:{1:'Rival García'}});assert.equal(m.meta.surnames.B[1],'Rival García');
 E.start(m,'A','A');for(let i=0;i<25;i++)E.point(m,'A');E.closeSet(m);
 for(let num=2;num<=3;num++){E.accept(m,p('A',num,size));E.accept(m,p('B',num,size));E.start(m,'B','B');for(let i=0;i<25;i++)E.point(m,'A');E.closeSet(m)}
 const draft=D.project(m);assert.equal(draft.teams.A.roster[0].name,'Corregido');assert.equal(draft.teams.B.roster[0].name,'Rival García');assert(D.html(draft).includes('O’Neill &amp; Álvarez'));assert.deepEqual(JSON.parse(JSON.stringify(m)).meta.surnames,m.meta.surnames);
 console.log('PASS '+size+'x'+size+' surname validation, default QR privacy, optional QR roundtrip, referee priority, teams isolated, later sets and acta');
}
const m=newM(6);E.accept(m,{...p(),surnames:{1:'Old',8:'Last'}});E.accept(m,{...p(),name:'Other team',roster:[1,2,3,4,5,6],line:[1,2,3,4,5,6]});assert.deepEqual(m.meta.surnames.A,{});
console.log('PASS name map cleared when changing team before start');
