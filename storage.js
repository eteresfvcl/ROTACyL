/* ROTACyL 1.83 — experimental, NOT linked from published app.
   Copy/verify only. LocalStorage remains authoritative. */
(function(g){
 'use strict';
 const DB='rotacyl-storage-v2', VERSION=1, STORE='snapshots', RECORD='migration-preview';
 const copy=x=>JSON.parse(JSON.stringify(x));
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const assert=(cond,message)=>{if(!cond)throw Error(message)};
 // Deliberately separate historical records from active state. A session in
 // the archive can still be active (coachStatsV1.activeId), so keep its ID.
 const lists={teams:'teams',coachDraftsV1:'coachDrafts',archive:'refArchives',refRecoveredV1:'refRecoveries'};
 const ident={teams:x=>x.id,coachDrafts:x=>x.id,refArchives:x=>x.created,refRecoveries:x=>x.match.created,coachSessions:x=>x.id,academyAttempts:x=>x.id};
 function split(snapshot){
  const active=copy(snapshot),history={};
  for(const [key,kind] of Object.entries(lists)){
   if(Object.prototype.hasOwnProperty.call(active,key)){history[kind]=active[key];delete active[key]}
  }
  if(active.academyV1){history.academyAttempts=active.academyV1.attempts;delete active.academyV1.attempts}
  if(active.coachStatsV1){history.coachSessions=active.coachStatsV1.sessions;delete active.coachStatsV1.sessions}
  for(const [kind,rows] of Object.entries(history)){
   assert(Array.isArray(rows),'Historial incompatible: '+kind);
   const ids=new Set();
   for(const row of rows){const id=ident[kind](row);assert((typeof id==='string'&&id.length>0)||Number.isSafeInteger(id),'Identificador no válido: '+kind);assert(!ids.has(id),'Identificadores duplicados: '+kind);ids.add(id)}
  }
  return {active,history};
 }
 function join(partition){
  const data=copy(partition.active);
  for(const [key,kind] of Object.entries(lists)){if(Object.prototype.hasOwnProperty.call(partition.history,kind))data[key]=copy(partition.history[kind])}
  if(Object.prototype.hasOwnProperty.call(partition.history,'academyAttempts')){assert(data.academyV1,'Faltan metadatos de formación');data.academyV1.attempts=copy(partition.history.academyAttempts)}
  if(Object.prototype.hasOwnProperty.call(partition.history,'coachSessions')){assert(data.coachStatsV1,'Faltan metadatos de seguimiento');data.coachStatsV1.sessions=copy(partition.history.coachSessions)}
  return data;
 }
 // Compare property order independent, but preserve list order.
 function canonical(x){
  if(Array.isArray(x))return x.map(canonical);
  if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));
  return x;
 }
 const same=(a,b)=>equal(a,b)||equal(canonical(a),canonical(b));
 async function digest(value){
  assert(g.crypto?.subtle,'No está disponible la comprobación de integridad');
  const bytes=new TextEncoder().encode(JSON.stringify(canonical(value)));
  const hash=await g.crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
 }
 function request(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('Error de IndexedDB'))})}
 function completion(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Transacción cancelada'));tx.onerror=()=>reject(tx.error||Error('Error de transacción'))})}
 function open(factory=g.indexedDB){return new Promise((resolve,reject)=>{
  if(!factory)return reject(Error('IndexedDB no está disponible'));
  let req;try{req=factory.open(DB,VERSION)}catch(e){reject(e);return}
  let blocked=false;
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
  req.onblocked=()=>{blocked=true;reject(Error('Cierra otras pestañas de ROTACyL para continuar'))};
  req.onerror=()=>reject(req.error||Error('No se pudo abrir IndexedDB'));
  req.onsuccess=()=>{if(blocked){req.result.close();return}const db=req.result;db.onversionchange=()=>db.close();resolve(db)};
 })}
 function backend(db){return {
  async put(value){const tx=db.transaction(STORE,'readwrite'),done=completion(tx);try{const write=request(tx.objectStore(STORE).put(value,RECORD));await Promise.all([write,done])}catch(e){try{tx.abort()}catch{}await done.catch(()=>{});throw e}},
  async get(){const tx=db.transaction(STORE,'readonly'),done=completion(tx);const [value]=await Promise.all([request(tx.objectStore(STORE).get(RECORD)),done]);return value}
 }}
 // Staging is intentionally non-destructive; no routing marker, no app data changes.
 // Inject snapshot/target to test error paths without a native browser.
 async function prepare(source,target){
  const initial=copy(await source());
  const partition=split(initial);assert(same(join(partition),initial),'La separación del historial no es reversible');
  const hash=await digest(initial);
  const record={schema:1,kind:'rotacyl-migration-preview',preparedAt:new Date().toISOString(),hash,partition};
  await target.put(record);
  const saved=await target.get();
  assert(saved?.schema===1&&saved.kind===record.kind&&saved.hash===hash,'No se ha podido verificar la copia');
  assert(await digest(join(saved.partition))===hash,'La copia no coincide con los datos originales');
  assert(await digest(await source())===hash,'Los datos han cambiado durante la copia; repite la comprobación');
  return {verified:true,hash,counts:Object.fromEntries(Object.entries(partition.history).map(([k,v])=>[k,v.length])),sourcePreserved:true};
 }
 async function stageLocal(storage=g.localStorage,backup=g.RotaBackup,factory=g.indexedDB){
  assert(backup?.snapshot,'Módulo de copias no disponible');
  const db=await open(factory);try{return await prepare(()=>backup.snapshot(storage),backend(db))}finally{db.close()}
 }
 const api={split,join,same,digest,prepare,stageLocal};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.RotaStoragePreview=api;
})(globalThis);
