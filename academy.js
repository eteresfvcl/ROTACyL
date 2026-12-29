/* Local-only training engine. Awards are self-assessment, never credentials. */
(function(g){
 'use strict';
 const B=g.RotaAcademyBank||(typeof require==='function'?require('./academy-bank.js'):null);
 const Q=Object.fromEntries(B.questions.map(q=>[q.id,q])),T=Object.fromEntries(B.topics.map(t=>[t.id,t]));
 const A={},MAX=1000,clone=x=>JSON.parse(JSON.stringify(x)),ok=(x,m)=>{if(!x)throw Error(m||'Progreso arbitral incompatible. Conserva una copia de seguridad.')},int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const unique=a=>new Set(a).size===a.length,day=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
 const dayNum=s=>Date.parse(s+'T00:00:00Z')/86400000;
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(dayNum(s))&&new Date(dayNum(s)*86400000).toISOString().slice(0,10)===s;
 const id=()=>g.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const modes=['daily','practice','exam'];
 A.empty=()=>({version:1,attempts:[],active:null,last:null});
 A.today=()=>day(Date.now());A.bank=B;A.question=x=>Q[x];A.limit=MAX;
 function validateRun(r,complete){
  if(!r||!modes.includes(r.mode)||!['fivb','mini','fvcl'].includes(r.source)||typeof r.id!=='string'||!/^[a-zA-Z0-9-]{1,100}$/.test(r.id)||!validDay(r.day)||r.bank!==B.version||!Array.isArray(r.items)||!r.items.length||r.items.length>20||!unique(r.items.map(i=>i.q))||!(r.topic===null||T[r.topic]?.source===r.source))return false;
  if(r.mode==='daily'&&(r.source!=='fivb'||r.topic!==null||r.items.length!==5))return false;
  if(r.mode==='exam'&&(!r.topic||r.items.length!==B.questions.filter(q=>q.topic===r.topic).length))return false;
  if(!r.items.every(i=>Q[i.q]?.source===r.source&&(!r.topic||Q[i.q].topic===r.topic)&&Array.isArray(i.order)&&i.order.length===3&&unique(i.order)&&i.order.every(x=>int(x,0,2))))return false;
  if(!Array.isArray(r.answers)||r.answers.length>r.items.length||!r.answers.every(x=>int(x,0,2)))return false;
  return complete?r.answers.length===r.items.length:r.answers.length<=r.items.length;
 }
 function summary(r){return {id:r.id,bank:r.bank,day:r.day,mode:r.mode,topic:r.topic,source:r.source,total:r.items.length,correct:r.answers.filter((a,i)=>a===Q[r.items[i].q].correct).length}}
 function validSummary(r){return r&&typeof r.id==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(r.id)&&typeof r.bank==='string'&&/^\d{4}-\d{2}-\d{2}\.\d+$/.test(r.bank)&&validDay(r.day)&&modes.includes(r.mode)&&['fivb','mini','fvcl'].includes(r.source)&&(r.topic===null||T[r.topic]?.source===r.source)&&int(r.total,1,20)&&int(r.correct,0,r.total)&&(r.mode!=='daily'||r.topic===null&&r.source==='fivb'&&r.total===5)&&(r.mode!=='exam'||r.topic&&r.total>=8)}
 A.validate=s=>{ok(s&&s.version===1&&Array.isArray(s.attempts)&&s.attempts.length<=MAX&&s.attempts.every(validSummary)&&unique(s.attempts.map(r=>r.id)));ok(s.active===null||validateRun(s.active,false)&&!s.attempts.some(r=>r.id===s.active.id));ok(s.last===null||validateRun(s.last,true)&&s.attempts.some(r=>JSON.stringify(summary(s.last))===JSON.stringify(r)));return s};
 const shuffle=(a,rng=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const seeded=v=>{let n=2166136261;for(const c of v)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}};
 A.start=(s,{mode='practice',source='fivb',topic=null,size=5,date=A.today()}={})=>{A.validate(s);ok(!s.active,'Termina o descarta el cuestionario en curso.');ok(s.attempts.length<MAX,'Has alcanzado el límite de historial. Conserva tu copia de seguridad.');ok(modes.includes(mode)&&['fivb','mini','fvcl'].includes(source)&&validDay(date));if(mode==='daily'){ok(!s.attempts.some(r=>r.mode==='daily'&&r.day===date),'Ya has completado el reto de hoy.');source='fivb';topic=null;size=5}
  if(mode==='exam'){ok(T[topic]?.source===source,'Selecciona una temática.');size=B.questions.filter(q=>q.topic===topic).length}
  const pool=B.questions.filter(q=>q.source===source&&(!topic||q.topic===topic));ok(int(size,1,20)&&pool.length>=size,'No hay suficientes preguntas para ese cuestionario.');
  const rng=mode==='daily'?seeded(B.version+date):Math.random;const items=shuffle(pool,rng).slice(0,size).map(q=>({q:q.id,order:shuffle([0,1,2],rng)}));
  const next=clone(s);next.active={id:id(),bank:B.version,day:date,mode,topic,source,items,answers:[]};return A.validate(next)};
 A.answer=(s,index,choice)=>{A.validate(s);ok(s.active&&index===s.active.answers.length&&index<s.active.items.length&&int(choice,0,2),'Esta pregunta ya está respondida.');let n=clone(s);n.active.answers.push(choice);return A.validate(n)};
 A.finish=s=>{A.validate(s);ok(s.active&&s.active.answers.length===s.active.items.length);const n=clone(s);n.last=n.active;n.attempts.push(summary(n.active));n.active=null;return A.validate(n)};
 A.discard=s=>{A.validate(s);return {...s,active:null}};
 A.result=summary;
 A.merge=(l,r)=>{A.validate(l);A.validate(r);let n=clone(l),added=0,duplicates=0,conflicts=0;const map=new Map(n.attempts.map(x=>[x.id,x]));for(const a of r.attempts){if(map.has(a.id)){JSON.stringify(map.get(a.id))===JSON.stringify(a)?duplicates++:conflicts++;continue}ok(n.attempts.length<MAX,'El historial formativo combinado supera el límite. Conserva ambas copias.');n.attempts.push(clone(a));map.set(a.id,a);added++}if(!n.active&&r.active&&!map.has(r.active.id))n.active=clone(r.active);if(n.active&&map.has(n.active.id))n.active=null;if(!n.last&&r.last&&map.has(r.last.id)&&JSON.stringify(map.get(r.last.id))===JSON.stringify(summary(r.last)))n.last=clone(r.last);return {data:A.validate(n),added,duplicates,conflicts}};
 A.progress=(s,today=A.today())=>{A.validate(s);const exams=s.attempts.filter(r=>r.mode==='exam'&&r.bank===B.version),medals=Object.fromEntries(B.topics.map(t=>{const best=Math.max(0,...exams.filter(r=>r.topic===t.id).map(r=>r.correct/r.total));return [t.id,best===1?'gold':best>=.85?'silver':best>=.7?'bronze':null]}));
  const dates=[...new Set(s.attempts.filter(r=>r.mode==='daily').map(r=>dayNum(r.day)))].filter(d=>d<=dayNum(today)).sort((a,b)=>a-b);let bestStreak=0,cur=0,last=null;for(const d of dates){cur=d===last+1?cur+1:1;bestStreak=Math.max(bestStreak,cur);last=d}const streak=last!==null&&dayNum(today)-last<=1?cur:0;
  let perfect=0;for(const r of s.attempts)if(r.correct===r.total)perfect=Math.max(perfect,r.total);
  return {answered:s.attempts.reduce((n,r)=>n+r.total,0),correct:s.attempts.reduce((n,r)=>n+r.correct,0),medals,streak,bestStreak,doneToday:s.attempts.some(r=>r.mode==='daily'&&r.day===today),awards:{streak:bestStreak>=7,perfect:perfect>=20,integral:Object.values(medals).every(m=>m==='gold')}}};
 g.RotaAcademy=A;if(typeof module!=='undefined')module.exports=A;
})(globalThis);
