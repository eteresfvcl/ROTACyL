/* ROTACyL · copias integrales locales. Ningún envío automático. */
(function(g){
 'use strict';
 const B={},prefix='rotacyl:v1:',keys=['teams','coach','coachDraftsV1','coachStatsV1','archive','recovery','match','undo','previousMatch','refRecoveredV1','lastCompetition','lastEmail','academyV1'],statusKey='backupStatusV1',MAX=20_000_000,ITER=600000;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),str=x=>typeof x==='string',int=x=>Number.isSafeInteger(x)&&x>=0,arr=Array.isArray,clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fail=m=>{throw Error(m)},check=(x,m='Copia de ROTACyL no válida o incompatible.')=>{if(!x)fail(m)};
 const id=x=>obj(x)&&str(x.id)&&x.id.length>0&&x.id.length<=150,team=x=>x==='A'||x==='B',pair=x=>obj(x)&&own(x,'A')&&own(x,'B'),digits=x=>arr(x)&&x.every(n=>Number.isInteger(n)&&n>=1&&n<=99),line=x=>arr(x)&&x.every(n=>n===null||Number.isInteger(n)&&n>=1&&n<=99),color=x=>str(x)&&/^#[0-9a-f]{6}$/i.test(x);
 const teamRecord=x=>id(x)&&str(x.name)&&digits(x.roster)&&digits(x.liberos)&&color(x.color)&&color(x.libColor);
 const roles=x=>obj(x)&&Object.entries(x).every(([n,r])=>/^([1-9]|[1-9][0-9])$/.test(n)&&['C','O','M','R','U'].includes(r));
 const draft=x=>id(x)&&str(x.name)&&digits(x.roster)&&digits(x.called)&&digits(x.liberos)&&line(x.line)&&int(x.set)&&x.set>=1&&x.set<=5&&(!x.setLines||obj(x.setLines)&&Object.values(x.setLines).every(line))&&(!own(x,'setter')||x.setter===null||Number.isInteger(x.setter)&&x.called.includes(x.setter))&&(!own(x,'roles')||roles(x.roles))&&(!own(x,'setRoles')||obj(x.setRoles)&&Object.entries(x.setRoles).every(([k,v])=>/^[1-5]$/.test(k)&&roles(v)))&&(!x.setSetters||obj(x.setSetters)&&Object.entries(x.setSetters).every(([k,v])=>/^[1-5]$/.test(k)&&(v===null||Number.isInteger(v)&&v>=1&&v<=99)))&&color(x.color)&&color(x.libColor)&&(!x.rival||obj(x.rival)&&str(x.rival.name)&&digits(x.rival.roster)&&color(x.rival.color));
 const refTeam=x=>x===null||obj(x)&&str(x.name)&&digits(x.roster)&&digits(x.liberos)&&line(x.line)&&color(x.color)&&color(x.libColor);
 const refSide=x=>obj(x)&&line(x.line)&&line(x.initial)&&int(x.subs)&&int(x.tos)&&obj(x.pairs)&&Object.keys(x.pairs).every(n=>/^\d{1,2}$/.test(n))&&Object.values(x.pairs).every(n=>Number.isInteger(n)&&n>=1&&n<=99)&&digits(x.returned);
 const score=x=>pair(x)&&int(x.A)&&int(x.B);
 const refSet=x=>obj(x)&&int(x.number)&&score(x.score)&&team(x.serve)&&team(x.left)&&refSide(x.A)&&refSide(x.B)&&arr(x.events)&&x.events.every(e=>obj(e)&&str(e.type)&&arr(e.score)&&e.score.length===2&&e.score.every(int));
 const ref=x=>obj(x)&&int(x.created)&&obj(x.meta)&&str(x.meta.competition)&&int(x.number)&&score(x.sets)&&pair(x.teams)&&pair(x.draft)&&[x.teams.A,x.teams.B,x.draft.A,x.draft.B].every(refTeam)&&arr(x.completed)&&x.completed.every(refSet)&&(x.set===null||refSet(x.set))&&typeof x.finished==='boolean';
 const bundle=x=>obj(x)&&x.version===1&&(x.match===null||ref(x.match))&&arr(x.undo)&&x.undo.every(ref);
 const actions=['attack','block','ace','serveError','receiveError','setError','attackError','blockError','defenseError','netError','positionError','otherError','redCard'];
 const player=n=>n===null||n==='staff'||Number.isInteger(n)&&n>=1&&n<=99;
 const action=e=>obj(e)&&(e.action===null||actions.includes(e.action))&&(e.actor===null||team(e.actor))&&player(e.player);
 const op=o=>obj(o)&&team(o.team)&&int(o.at)&&(['line','change','timeout'].includes(o.type))&&(o.type!=='line'||line(o.line)&&(!own(o,'setter')||o.setter===null||o.line.includes(o.setter))&&(!own(o,'roles')||roles(o.roles)&&Object.keys(o.roles).every(n=>o.line.includes(Number(n)))&&(o.setter==null||o.roles[o.setter]==='C')))&&(o.type!=='change'||player(o.out)&&player(o.in));
 const statsSet=x=>obj(x)&&int(x.number)&&team(x.initialServe)&&int(x.target)&&x.target>0&&x.target<=99&&arr(x.events)&&x.events.every(e=>action(e)&&team(e.winner)&&team(e.server)&&(!e.linked||action(e.linked)))&&(!x.ops||arr(x.ops)&&x.ops.every(op));
 const stats=x=>id(x)&&int(x.created)&&pair(x.names)&&str(x.names.A)&&str(x.names.B)&&pair(x.colors)&&color(x.colors.A)&&color(x.colors.B)&&pair(x.rosters)&&digits(x.rosters.A)&&digits(x.rosters.B)&&arr(x.sets)&&x.sets.length>0&&x.sets.every(statsSet)&&typeof x.finished==='boolean';
 const list=(a,f)=>arr(a)&&a.every(f);
 // Bound the tree before validation and reject dangerous property names; no arbitrary storage keys.
 function safeTree(x,depth=0){check(depth<45);if(str(x)){check(!/<\/?[a-z!][^>]*>/i.test(x),'La copia contiene texto con etiquetas no admitidas.');return}if(x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return;check(obj(x)||arr(x));for(const k of Object.keys(x)){check(!['__proto__','constructor','prototype'].includes(k));safeTree(x[k],depth+1)}}
 function validate(data){check(obj(data));safeTree(data);check(Object.keys(data).every(k=>keys.includes(k)));for(const k of Object.keys(data)){const x=data[k];let ok=false;switch(k){
 case 'academyV1':try{ok=!!(g.RotaAcademy||(typeof require==='function'?require('./academy.js'):null)).validate(x)}catch{ok=false}break;
 case 'teams':ok=list(x,teamRecord);break;
 case 'coach':ok=x===null||draft(x);break;
 case 'coachDraftsV1':ok=list(x,draft);break;
 case 'coachStatsV1':ok=obj(x)&&list(x.sessions,stats)&&(x.activeId===null||str(x.activeId));break;
 case 'archive':ok=list(x,ref);break;
 case 'recovery':case 'previousMatch':ok=bundle(x);break;
 case 'refRecoveredV1':ok=list(x,b=>bundle(b)&&b.match!==null);break;
 case 'match':ok=x===null||ref(x);break;
 case 'undo':ok=list(x,ref);break;
 default:ok=str(x)||x===null;
 }check(ok,'Datos incompatibles en «'+k+'». No se ha modificado nada.')}return data}
 B.snapshot=s=>{const d={};for(const k of keys){const raw=s.getItem(prefix+k);if(raw!==null){try{d[k]=JSON.parse(raw)}catch{fail('Hay datos locales dañados. No se puede crear una copia completa.')}}}return validate(d)};
 B.bytes=s=>keys.reduce((n,k)=>{const x=s.getItem(prefix+k);return n+(x===null?0:2*(prefix.length+k.length+x.length))},0);
 B.completed=d=>[...new Set([...(d.archive||[]),d.recovery?.match,d.match,d.previousMatch?.match,...(d.refRecoveredV1||[]).map(b=>b.match)].filter(m=>m?.finished).map(m=>'r:'+m.created).concat((d.coachStatsV1?.sessions||[]).filter(m=>m.finished).map(m=>'c:'+m.id)))];
 B.status=s=>{try{return JSON.parse(s.getItem(prefix+statusKey))||{}}catch{return {}}};
 B.mark=(s,completed,method)=>s.setItem(prefix+statusKey,JSON.stringify({...B.status(s),date:new Date().toISOString(),completed,method}));
 B.setReminder=(s,enabled)=>s.setItem(prefix+statusKey,JSON.stringify({...B.status(s),reminder:!!enabled}));
 B.reminder=s=>{try{const status=B.status(s);if(status.reminder===false)return false;const d=B.snapshot(s),seen=new Set(status.completed||[]);return B.completed(d).filter(x=>!seen.has(x)).length>=5}catch{return false}};
 const envelope=d=>({app:'ROTACyL',type:'full-backup',version:1,created:new Date().toISOString(),data:validate(d)});
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
 const b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
 const un64=s=>{check(str(s)&&s.length<=MAX&&/^[A-Za-z0-9+/]*={0,2}$/.test(s));return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
 const crypt=()=>{check(g.crypto?.subtle,'La protección con contraseña requiere un navegador seguro y compatible.');return g.crypto};
 async function derive(pass,salt,iterations){const c=crypt(),material=await c.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return c.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
 B.export=async(d,pass='')=>{const raw=JSON.stringify(envelope(d));check(raw.length<=MAX,'Copia demasiado grande.');if(!pass)return raw;check(pass.length>=8,'Utiliza una contraseña de al menos 8 caracteres.');const c=crypt(),salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12)),k=await derive(pass,salt,ITER),cipher=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(raw)));const out=JSON.stringify({app:'ROTACyL',type:'encrypted-full-backup',version:1,kdf:'PBKDF2-SHA256',iterations:ITER,salt:b64(salt),iv:b64(iv),cipher:b64(cipher)});check(out.length<=MAX,'Copia demasiado grande.');return out};
 B.parse=text=>{check(str(text)&&text.length<=MAX,'Archivo no válido o demasiado grande.');let e;try{e=JSON.parse(text)}catch{fail('El archivo no contiene una copia de ROTACyL válida.')}check(obj(e)&&e.app==='ROTACyL'&&e.version===1&&['full-backup','encrypted-full-backup'].includes(e.type),'Copia integral no válida. Las copias de árbitro se importan desde Árbitro/a y los partidos de entrenador desde Mis partidos.');return e};
 B.decode=async(e,pass='')=>{if(e.type==='encrypted-full-backup'){check(pass,'Introduce la contraseña de la copia.');check(e.kdf==='PBKDF2-SHA256'&&e.iterations===ITER);const salt=un64(e.salt),iv=un64(e.iv),cipher=un64(e.cipher);check(salt.length===16&&iv.length===12&&cipher.length>=16);let raw;try{const c=crypt(),k=await derive(pass,salt,e.iterations);raw=dec.decode(await c.subtle.decrypt({name:'AES-GCM',iv},k,cipher))}catch{fail('Contraseña incorrecta o copia dañada. No se ha modificado nada.')}e=B.parse(raw)}check(e.type==='full-backup'&&str(e.created));return validate(e.data)};
 const current=d=>d.recovery?.match?d.recovery:d.match?{version:1,match:d.match,undo:d.undo||[]}:null;
 B.merge=(local,incoming)=>{validate(local);validate(incoming);const d=clone(local),counts={added:0,duplicates:0,conflicts:0};
 function add(index,x,key,accept){const k=key(x);if(index.has(k)){counts[eq(index.get(k),x)?'duplicates':'conflicts']++;return}index.set(k,x);accept(clone(x));counts.added++}
 function combine(k,identity){const a=d[k]||[],index=new Map(a.map(x=>[identity(x),x]));for(const x of incoming[k]||[])add(index,x,identity,y=>a.push(y));if(a.length||own(d,k))d[k]=a}
 combine('teams',x=>x.id);
 if(own(incoming,'academyV1')){const A=g.RotaAcademy||(typeof require==='function'?require('./academy.js'):null);const merged=A.merge(d.academyV1||A.empty(),incoming.academyV1);d.academyV1=merged.data;for(const k of ['added','duplicates','conflicts'])counts[k]+=merged[k]}
 const drafts=d.coachDraftsV1||[],di=new Map([...(d.coach?[d.coach]:[]),...drafts].map(x=>[x.id,x]));
 for(const x of [incoming.coach,...(incoming.coachDraftsV1||[])].filter(Boolean))add(di,x,y=>y.id,y=>{if(!d.coach)d.coach=y;else drafts.push(y)});if(drafts.length||own(d,'coachDraftsV1'))d.coachDraftsV1=drafts;
 const book=d.coachStatsV1||{sessions:[],activeId:null},si=new Map(book.sessions.map(x=>[x.id,x]));
 for(const x of incoming.coachStatsV1?.sessions||[])add(si,x,y=>y.id,y=>book.sessions.push(y));
 if(!['simple','advanced'].includes(book.preferredMode)&&['simple','advanced'].includes(incoming.coachStatsV1?.preferredMode))book.preferredMode=incoming.coachStatsV1.preferredMode;
 if(!Array.isArray(book.analysisPreferred)&&Array.isArray(incoming.coachStatsV1?.analysisPreferred))book.analysisPreferred=[...new Set(incoming.coachStatsV1.analysisPreferred.filter(id=>typeof id==='string'&&si.has(id)))];
 if(!book.activeId&&incoming.coachStatsV1?.activeId&&si.has(incoming.coachStatsV1.activeId))book.activeId=incoming.coachStatsV1.activeId;
 if(book.sessions.length||own(d,'coachStatsV1'))d.coachStatsV1=book;
 // Keep the open match and its undo history. Imported open/previous matches stay recoverable separately.
 const archive=d.archive||[],recovered=d.refRecoveredV1||[],active=current(d),ri=new Map();
 for(const x of [...archive,...recovered.map(b=>b.match),d.previousMatch?.match,active?.match].filter(Boolean))ri.set(x.created,x);
 const addBundle=b=>{if(!b?.match)return;add(ri,b.match,x=>x.created,()=>{if(!current(d)){d.recovery=clone(b);delete d.match;delete d.undo}else recovered.push(clone(b))})};
 addBundle(current(incoming));addBundle(incoming.previousMatch);for(const b of incoming.refRecoveredV1||[])addBundle(b);
 for(const x of incoming.archive||[]){const existing=ri.get(x.created);if(existing&&eq(existing,x)&&x.finished&&!archive.some(a=>a.created===x.created)){archive.push(clone(x));counts.duplicates++;continue}add(ri,x,y=>y.created,y=>archive.push(y))}
 if(archive.length||own(d,'archive'))d.archive=archive;if(recovered.length||own(d,'refRecoveredV1'))d.refRecoveredV1=recovered;
 for(const k of ['lastCompetition','lastEmail'])if(!own(d,k)&&own(incoming,k))d[k]=incoming[k];
 return {data:validate(d),...counts}};
 // Synchronous commit; precompute all changes, release space first, restore previous values on failure.
 B.write=(s,before,after)=>{validate(before);validate(after);const changed=keys.filter(k=>!eq(before[k],after[k]));for(const k of keys){const raw=s.getItem(prefix+k);check(eq(raw===null?undefined:JSON.parse(raw),before[k]),'Los datos han cambiado. Vuelve a abrir la copia antes de importar.')}
 const records=changed.map(k=>({k:prefix+k,old:s.getItem(prefix+k),next:own(after,k)?JSON.stringify(after[k]):null})).sort((a,b)=>((a.next?.length||0)-(a.old?.length||0))-((b.next?.length||0)-(b.old?.length||0)));
 const apply=(k,v)=>v===null?s.removeItem(k):s.setItem(k,v),done=[];
 try{for(const r of records){apply(r.k,r.next);done.push(r)}}catch{try{for(const r of done.reverse())apply(r.k,r.old)}catch{fail('No se pudo completar la recuperación del almacenamiento. Conserva el archivo y no borres datos.')}fail('No hay espacio suficiente o el almacenamiento está bloqueado. Se han conservado los datos anteriores.')}};
 B.activate=(d,created)=>{validate(d);const out=clone(d),items=out.refRecoveredV1||[],i=items.findIndex(b=>b.match.created===created);check(i>=0,'Partido no encontrado.');const [b]=items.splice(i,1),old=current(out);if(old&&old.match.created!==created&&!items.some(x=>x.match.created===old.match.created))items.push(old);out.recovery=b;delete out.match;delete out.undo;return validate(out)};
 B.clear=s=>{const before=B.snapshot(s);B.write(s,before,{});s.removeItem(prefix+statusKey)};
 g.RotaBackup=B;if(typeof module!=='undefined')module.exports=B;
})(globalThis);
