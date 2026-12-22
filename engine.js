/* ROTACyL · Dirección Técnica FVCL */
(function(g){
const E={}, clone=x=>JSON.parse(JSON.stringify(x)), other=t=>t==='A'?'B':'A';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const validNum=n=>Number.isInteger(n)&&n>=1&&n<=99;
const color=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
const teamKey=t=>['A','B'].includes(t);
const unique=a=>new Set(a).size===a.length;
E.other=other;E.clone=clone;
E.validate=p=>{
 assert(p&&p.v===1&&p.app==='ROTACyL','QR no reconocido.');
 assert(teamKey(p.side)&&Number.isInteger(p.set)&&p.set>=1&&p.set<=5,'Equipo o set incorrecto.');
 assert(typeof p.name==='string'&&p.name.trim()&&p.name.length<=100,'Nombre de equipo incorrecto.');
 assert(Array.isArray(p.roster)&&p.roster.length>=6&&p.roster.length<=30&&p.roster.every(validNum)&&unique(p.roster),'Convocatoria no válida (dorsales únicos de 1 a 99).');
 assert(Array.isArray(p.liberos)&&p.liberos.length<=2&&unique(p.liberos)&&p.liberos.every(n=>p.roster.includes(n)),'Líberos no válidos.');
 assert(p.roster.includes(p.captain),'Falta capitán/a.');
 assert(Array.isArray(p.line)&&p.line.length===6&&unique(p.line)&&p.line.every(n=>p.roster.includes(n)&&!p.liberos.includes(n)),'Alineación: seis dorsales diferentes, convocados y no líberos.');
 assert(color(p.color)&&color(p.libColor),'Color no válido.');
 return {app:'ROTACyL',v:1,side:p.side,set:p.set,name:p.name.trim(),roster:[...p.roster],liberos:[...p.liberos],captain:p.captain,line:[...p.line],color:p.color,libColor:p.libColor};
};
E.encode=p=>JSON.stringify(E.validate(p)).replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
E.decode=s=>E.validate(JSON.parse(s));
E.newMatch=meta=>({meta:clone(meta),number:1,sets:{A:0,B:0},completed:[],set:null,draft:{A:null,B:null},teams:{A:null,B:null},firstServe:meta.serve,firstLeft:meta.left,finished:false,created:Date.now(),ended:null});
E.accept=(m,p)=>{
 assert(!m.finished&&!m.set,'No se puede cambiar una alineación de un set iniciado.');
 p=E.validate(p);assert(p.set===m.number,'QR del set '+p.set+'; se espera el set '+m.number+'.');
 const old=m.teams[p.side];
 if(old){
  assert(old.name===p.name,'El nombre del equipo no coincide.');
  const sort=a=>[...a].sort((a,b)=>a-b).join(',');
  assert(sort(old.roster)===sort(p.roster)&&sort(old.liberos)===sort(p.liberos)&&old.captain===p.captain,'La convocatoria, líberos o capitán no coinciden con el primer set.');
 }
 m.draft[p.side]=p;return m;
};
E.start=(m,serve,left)=>{
 assert(!m.finished&&!m.set&&m.draft.A&&m.draft.B,'Recibe ambas alineaciones antes de iniciar.');
 assert(teamKey(serve)&&teamKey(left),'Selecciona saque y campo.');
 if(m.number===1){m.firstServe=serve;m.firstLeft=left}
 m.teams={A:clone(m.draft.A),B:clone(m.draft.B)};
 const side=p=>({initial:[...p.line],line:[...p.line],subs:0,tos:0,pairs:{},returned:[],rotations:0,captain:p.line.includes(p.captain)?p.captain:null});
 m.set={number:m.number,score:{A:0,B:0},serve,initialServe:serve,left,initialLeft:left,switched:false,A:side(m.teams.A),B:side(m.teams.B),events:[],start:Date.now(),end:null,winner:null};
 return m;
};
E.rotate=a=>a.slice(1).concat(a[0]);
const ev=(s,data)=>s.events.push({time:Date.now(),score:[s.score.A,s.score.B],...data});
E.point=(m,t)=>{
 const s=m.set;assert(s&&!s.winner&&!m.finished&&teamKey(t),'Set no activo.');
 s.score[t]++;
 let rotation=false,change=false;
 if(s.serve!==t){s[t].line=E.rotate(s[t].line);s[t].rotations++;s.serve=t;rotation=true}
 if(s.number===5&&!s.switched&&s.score[t]===8){s.left=other(s.left);s.switched=true;change=true}
 ev(s,{type:'point',team:t,rotation,change,server:s[t].line[0]});
 const target=s.number===5?15:25;
 if(s.score[t]>=target&&s.score[t]-s.score[other(t)]>=2){s.winner=t;s.end=Date.now();ev(s,{type:'end',team:t})}
 return m;
};
E.available=(m,t,out)=>{
 const s=m.set;if(!s||s.winner||!teamKey(t)||!s[t].line.includes(out)||s[t].subs>=8)return [];
 const x=s[t],p=m.teams[t],i=x.initial.includes(out);
 if(i){
  if(x.returned.includes(out)||x.pairs[out])return [];
  return p.roster.filter(n=>!p.liberos.includes(n)&&!x.line.includes(n)&&!x.initial.includes(n)&&!Object.values(x.pairs).includes(n));
 }
 const starter=Number(Object.keys(x.pairs).find(k=>x.pairs[k]===out));
 return starter&&!x.returned.includes(starter)&&!x.line.includes(starter)?[starter]:[];
};
E.sub=(m,t,out,into)=>{
 assert(E.available(m,t,out).includes(into),'Sustitución no permitida.');
 const s=m.set,x=s[t];
 if(x.initial.includes(out))x.pairs[out]=into;else x.returned.push(into);
 x.line[x.line.indexOf(out)]=into;x.subs++;
 if(into===m.teams[t].captain)x.captain=into;
 else if(x.captain===out)x.captain=null;
 ev(s,{type:'sub',team:t,out,into});return m;
};
E.time=(m,t)=>{
 const s=m.set;assert(s&&!s.winner&&teamKey(t)&&s[t].tos<2,'No hay tiempos muertos disponibles.');
 s[t].tos++;ev(s,{type:'timeout',team:t});return m;
};
E.gameCaptain=(m,t,n)=>{const s=m.set;assert(s&&!s.winner&&teamKey(t)&&(s[t].line.includes(n)||m.teams[t].liberos.includes(n)),'Capitán en juego no válido.');s[t].captain=n;ev(s,{type:'captain',team:t,n});return m};
E.closeSet=m=>{
 const s=m.set;assert(s&&s.winner,'El set todavía no ha terminado.');
 m.sets[s.winner]++;m.completed.push(clone(s));m.set=null;m.draft={A:null,B:null};
 if(m.sets[s.winner]===3){m.finished=true;m.ended=Date.now()}else m.number++;
 return m;
};
E.defaults=m=>({serve:m.number===5?null:m.number%2===1?m.firstServe:other(m.firstServe),left:m.number===5?null:m.number%2===1?m.firstLeft:other(m.firstLeft)});
E.describe=e=>{const t='Equipo '+e.team;switch(e.type){case 'point':return t+' · punto'+(e.rotation?' y rotación':'')+(e.change?' · cambio de campo':'')+' · saque '+e.server;case 'sub':return t+' · sale '+e.out+', entra '+e.into;case 'timeout':return t+' · tiempo muerto';case 'captain':return t+' · capitán en juego '+e.n;case 'end':return t+' gana el set';default:return e.type}};
g.RotaEngine=E;if(typeof module!=='undefined')module.exports=E;
})(globalThis);
