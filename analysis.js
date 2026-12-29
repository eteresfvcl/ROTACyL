/* ROTACyL · observaciones independientes, análisis retrospectivo local.
   No mezcla rallies ni deduce identidades a partir de resultados o fechas aproximadas. */
(function(g){
 'use strict';
 const E=typeof module!=='undefined'&&module.exports?(require('./engine.js'),globalThis.RotaEngine):g.RotaEngine;
 const S=typeof module!=='undefined'&&module.exports?require('./coachstats.js'):g.RotaCoachStats;
 const A={},sides=['A','B'],opp=t=>t==='A'?'B':'A',norm=v=>String(v||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es'),validName=v=>!!norm(v)&&!/^(local|visitante|rival|mi equipo|equipo [ab])$/.test(norm(v)),n=v=>Number.isInteger(v)&&v>=1&&v<=99;
 const dateOf=m=>{if(Number.isFinite(m.created)){const d=new Date(m.created);if(!isNaN(d))return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}return ''};
 A.identity=m=>{try{const i=m.matchIdentity;if(!i)return null;const id=E.matchIdentity({competition:m.competition||'Amistoso',format:m.format,date:i.date,round:i.round,occurrence:i.occurrence,home:i.home?.name,away:i.away?.name,officialRef:i.official?.id||''});if(!id||!sides.every(t=>validName(m.names[t]))||[norm(id.home.name),norm(id.away.name)].sort().join('\u0000')!==sides.map(t=>norm(m.names[t])).sort().join('\u0000'))return null;return id}catch{return null}};
 const officialSignature=i=>JSON.stringify([i.official.key,norm(i.competition),i.format,norm(i.home.name),norm(i.away.name)]);
 function teamRef(m,t,id){const name=m.names[t],date=id?.date||dateOf(m),competition=m.competition||'Amistoso',season=E.seasonOf(date)||'Sin temporada',format=m.format==='4x4'?'4x4':'6x6';if(!validName(name))return null;return {key:JSON.stringify([norm(name),norm(competition),season,format]),name,competition,season,format}}
 function quality(m){let complete=0,points=0,tagged=0,known=0;for(const s of m.sets){if(S.summary(s,m.format).winner)complete++;const c=S.coverage([s]);points+=c.total;tagged+=c.tagged;known+=c.known}return {complete,points,tagged,known}}
 const compareQuality=(a,b)=>b.quality.complete-a.quality.complete||b.quality.points-a.quality.points||b.quality.tagged-a.quality.tagged||b.quality.known-a.quality.known||Number(!!a.m.imported)-Number(!!b.m.imported)||String(a.m.id).localeCompare(String(b.m.id));
 // First index official references. A canonical identity can bridge a record with no official ID
 // only if it resolves unambiguously to one official fixture. Disagreeing references are not merged.
 A.build=(sessions,preferred=[])=>{
  const byId=new Set(),rows=[],official=new Map(),canonical=new Map(),officialKey=new Map(),badOfficial=new Set();let invalid=0;
  for(const m of sessions||[]){if(!m?.finished)continue;if(typeof m.id!=='string'||!m.names||!sides.every(t=>typeof m.names[t]==='string'&&Array.isArray(m.rosters?.[t]))||!['4x4','6x6'].includes(m.format)||!Array.isArray(m.sets)||!m.sets.length||!m.sets.every(s=>s&&sides.includes(s.initialServe)&&Array.isArray(s.events)&&s.events.every(e=>e&&sides.includes(e.winner))&&(!s.ops||Array.isArray(s.ops)&&s.ops.every(o=>o&&typeof o==='object'&&(o.type!=='line'||Array.isArray(o.line)))))){invalid++;continue}if(byId.has(m.id))continue;byId.add(m.id);const id=A.identity(m),r={m,id,date:id?.date||dateOf(m),quality:quality(m),teams:Object.fromEntries(sides.map(t=>[t,teamRef(m,t,id)]))};rows.push(r);if(id?.official){const key=officialSignature(id);if(!official.has(key))official.set(key,[]);official.get(key).push(r);if(!officialKey.has(id.official.key))officialKey.set(id.official.key,new Set());officialKey.get(id.official.key).add(key);if(!canonical.has(id.canonicalKey))canonical.set(id.canonicalKey,new Set());canonical.get(id.canonicalKey).add(key)}}
  // Contradictory official participants or official IDs for identical canonical data: exclude from
  // automatic aggregates until reviewed; still display all original observations.
  for(const keys of officialKey.values())if(keys.size>1)for(const k of keys)badOfficial.add(k);
  for(const keys of canonical.values())if(keys.size>1)for(const k of keys)badOfficial.add(k);
  const groups=new Map();
  for(const r of rows){const i=r.id;let key,state='identified';if(!i){key='legacy:'+r.m.id;state='unidentified'}else if(i.official){key='official:'+officialSignature(i);if(badOfficial.has(officialSignature(i)))state='conflict'}else{const hits=canonical.get(i.canonicalKey);if(hits?.size===1){const k=[...hits][0];key='official:'+k;if(badOfficial.has(k))state='conflict'}else if(hits?.size>1){key='ambiguous:'+i.canonicalKey;state='conflict'}else key='canonical:'+i.canonicalKey}
   if(!groups.has(key))groups.set(key,{key,state,rows:[]});const v=groups.get(key);v.rows.push(r);if(state==='conflict')v.state=state;
  }
  const pref=new Set(Array.isArray(preferred)?preferred:[]),out=[...groups.values()];for(const v of out){v.rows.sort(compareQuality);v.reference=v.rows.find(r=>pref.has(r.m.id))||v.rows[0];v.date=v.reference.date;v.name=v.reference.id?v.reference.id.home.name+' · '+v.reference.id.away.name:v.reference.m.names.A+' · '+v.reference.m.names.B;v.competition=v.reference.m.competition||'Amistoso'}
  out.sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name,'es')||a.key.localeCompare(b.key));return {groups:out,records:rows.length,invalid,identified:out.filter(v=>v.state==='identified').length,unidentified:out.filter(v=>v.state==='unidentified').length,conflicts:out.filter(v=>v.state==='conflict').length,multiple:out.filter(v=>v.rows.length>1).length}
 };
 A.prefer=(pref,group,id)=>{if(!group.rows.some(r=>r.m.id===id))throw Error('Registro no encontrado.');const ids=new Set(group.rows.map(r=>r.m.id));return [...new Set([...(Array.isArray(pref)?pref:[]).filter(x=>!ids.has(x)),id])]};
 const counters=()=>({values:Object.fromEntries(Object.keys(S.labels).map(k=>[k,0])),positive:0,negative:0,sanctions:0,balance:0});
 function count(c,e){if(!Object.hasOwn(c.values,e.action))return;c.values[e.action]++;if(S.good.includes(e.action))c.positive++;else if(S.bad.includes(e.action))c.negative++;else if(S.penalties.includes(e.action))c.sanctions++;c.balance=c.positive-c.negative}
 const rb=size=>Array.from({length:size},()=>[0,0]);
 const stat=size=>({counts:counters(),players:{},score:{for:0,against:0},sets:{won:0,lost:0,incomplete:0},points:0,tagged:0,known:0,serve:[0,0],receive:[0,0],rot:rb(size),unknown:[0,0],changes:0,timeouts:0,setScores:[]});
 // Count each terminal action once, and any linked action separately (coverage counts rallies).
 // R-position is the actual setter's court position, independently for each side.
 A.summary=(row,t)=>{
  const m=row.m||row, size=m.format==='4x4'?4:6,o=stat(size);for(const d of m.rosters?.[t]||[])if(n(d))o.players[d]={...counters(),appearances:1};
  for(const s of m.sets){const sum=S.summary(s,m.format);o.score.for+=sum.score[t];o.score.against+=sum.score[opp(t)];o.sets[sum.winner===t?'won':sum.winner?'lost':'incomplete']++;o.setScores.push({number:s.number,for:sum.score[t],against:sum.score[opp(t)],partial:!sum.winner});
   const cov=S.coverage([s]);o.points+=cov.total;o.tagged+=cov.tagged;o.known+=cov.known;
   // Linear pass, with operations indexed by rally; same order as coachstats.court.
   // This avoids repeatedly scanning every operation for each point in a long history.
   const ops=new Map();for(const op of s.ops||[]){if(op.team!==t)continue;if(!ops.has(op.at))ops.set(op.at,[]);ops.get(op.at).push(op)}
   let line=Array(size).fill(null),setter=null,serve=s.initialServe;
   const apply=i=>{for(const op of ops.get(i)||[]){if(op.type==='line'){line=[...op.line];if(Object.hasOwn(op,'setter'))setter=op.setter;if(!line.includes(setter))setter=null}else if(op.type==='change'){o.changes++;if(op.out&&op.in){const k=line.indexOf(op.out);if(k>=0){line[k]=op.in;if(setter===op.out)setter=op.in}}}else if(op.type==='timeout')o.timeouts++}};
   apply(0);for(let i=0;i<s.events.length;i++){const e=s.events[i],z=n(setter)?line.indexOf(setter)+1:0;const rotation=z&&z<=size?o.rot[z-1]:o.unknown;rotation[e.winner===t?0:1]++;
    if(!S.penalties.includes(e.action)){const p=serve===t?o.serve:o.receive;p[1]++;if(e.winner===t)p[0]++}
    if(e.winner===t&&serve!==t)line=line.slice(1).concat(line[0]);serve=e.winner;apply(i+1);
    for(const ev of [e,e.linked].filter(Boolean)){if(ev.actor!==t||!ev.action)continue;count(o.counts,ev);if(n(ev.player)){o.players[ev.player]??={...counters(),appearances:1};count(o.players[ev.player],ev)}}
   }
  }return o
 };
 A.catalog=book=>{const out=new Map();for(const group of book.groups)for(const row of group.rows)for(const t of sides){const r=row.teams[t];if(r&&!out.has(r.key))out.set(r.key,r)}return [...out.values()].sort((a,b)=>a.name.localeCompare(b.name,'es')||b.season.localeCompare(a.season)||a.competition.localeCompare(b.competition,'es'))};
 const addCounts=(a,b)=>{for(const k of Object.keys(a.values))a.values[k]+=b.values[k];for(const k of ['positive','negative','sanctions','balance'])a[k]+=b[k]};
 const addPair=(a,b)=>{a[0]+=b[0];a[1]+=b[1]};
 A.team=(book,key,{includeUnidentified=false}={})=>{
  const info=A.catalog(book).find(r=>r.key===key);if(!info)return null;const result={info,...stat(info.format==='4x4'?4:6),matches:[],excluded:0,unidentified:0,conflicts:0};
  for(const group of book.groups){const involved=group.rows.some(r=>sides.some(t=>r.teams[t]?.key===key));if(!involved)continue;
   if(group.state==='conflict'){result.conflicts++;continue}if(group.state==='unidentified'&&!includeUnidentified){result.excluded++;continue}
   // One, and only one, complete observation per identified encounter. Do not mix sides.
   const row=group.reference,t=sides.find(t=>row.teams[t]?.key===key);if(!t){result.excluded++;continue}const b=A.summary(row,t);if(group.state==='unidentified')result.unidentified++;
   result.matches.push({group,row,t,summary:b,rival:row.m.names[opp(t)]});result.score.for+=b.score.for;result.score.against+=b.score.against;for(const k of ['won','lost','incomplete'])result.sets[k]+=b.sets[k];for(const k of ['points','tagged','known','changes','timeouts'])result[k]+=b[k];addCounts(result.counts,b.counts);for(const k of ['serve','receive','unknown'])addPair(result[k],b[k]);b.rot.forEach((v,i)=>addPair(result.rot[i],v));for(const [d,c] of Object.entries(b.players)){result.players[d]??={...counters(),appearances:0};addCounts(result.players[d],c);result.players[d].appearances+=c.appearances}
  }return result
 };
 A.sideFor=(row,name)=>sides.find(t=>norm(row.m.names[t])===norm(name));
 A.compare=(group,idA,idB,name)=>{const a=group.rows.find(r=>r.m.id===idA),b=group.rows.find(r=>r.m.id===idB);if(!a||!b||a===b)return null;const ta=A.sideFor(a,name),tb=A.sideFor(b,name);if(!ta||!tb)return null;return {a,b,ta,tb,x:A.summary(a,ta),y:A.summary(b,tb),name}};
 A.percent=(a,b)=>b?Math.round(a*100/b):null;
 if(typeof module!=='undefined'&&module.exports)module.exports=A;else g.RotaAnalysis=A;
})(globalThis);
