/* ROTACyL 1.83 — transactional historical storage, pre-production.
 * One record per match/team/session; order and active state are metadata.
 * Does not replace or delete LocalStorage data in 1.82.
 */
(function(g){
 'use strict';
 const P=g.RotaStoragePreview||(typeof require==='function'?require('./storage.js'):null);
 const DB='rotacyl-history-v183',STORE='records',META='@meta',VERSION=1;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const check=(v,m)=>{if(!v)throw Error(m)};
 const identities={teams:r=>r.id,coachDrafts:r=>r.id,refArchives:r=>r.created,refRecoveries:r=>r.match.created,coachSessions:r=>r.id,academyAttempts:r=>r.id};
 const recordKey=(kind,id)=>kind+':'+JSON.stringify(id);
 function encode(data,revision){
  check(Number.isSafeInteger(revision)&&revision>=1,'Revisión no válida');
  const partition=P.split(data),rows=[],order={};
  for(const [kind,items] of Object.entries(partition.history)){
   check(own(identities,kind),'Colección no válida');
   order[kind]=items.map(item=>{const id=identities[kind](item),key=recordKey(kind,id);rows.push({key,kind,id,value:clone(item)});return key});
  }
  rows.push({key:META,schema:1,revision,active:clone(partition.active),order});
  return rows;
 }
 function decode(rows){
  check(Array.isArray(rows),'Base de datos no válida');
  if(!rows.length)return {revision:0,data:{}};
  const index=new Map(rows.map(r=>[r.key,r]));
  check(index.size===rows.length,'Registros duplicados');
  const meta=index.get(META);
  check(meta?.schema===1&&Number.isSafeInteger(meta.revision)&&meta.revision>=1&&meta.active&&meta.order,'Metadatos no válidos');
  index.delete(META);const history={};
  for(const [kind,keys] of Object.entries(meta.order)){
   check(own(identities,kind)&&Array.isArray(keys),'Colección incompatible');
   history[kind]=keys.map(key=>{
    const row=index.get(key);
    check(row?.kind===kind&&recordKey(kind,row.id)===key&&identities[kind](row.value)===row.id,'Registro ausente o incompatible: '+kind);
    index.delete(key);return clone(row.value);
   });
  }
  check(!index.size,'La base contiene registros sin referencia');
  return {revision:meta.revision,data:P.join({active:meta.active,history})};
 }
 // Revision conflicts are never resolved by replacing a newer snapshot.
 function delta(current,next,expectedRevision){
  const before=decode(current);check(before.revision===expectedRevision,'Datos modificados en otra pestaña. Recarga antes de continuar.');
  check(expectedRevision<Number.MAX_SAFE_INTEGER,'Revisión agotada');
  const after=encode(next,expectedRevision+1);
  const a=new Map(current.map(r=>[r.key,r])),b=new Map(after.map(r=>[r.key,r]));
  const remove=[...a.keys()].filter(k=>!b.has(k));
  const put=after.filter(r=>!a.has(r.key)||!P.same(a.get(r.key),r));
  return {remove,put,revision:expectedRevision+1};
 }
 // Build a patch for an existing single record without cloning/comparing
 // hundreds of unchanged matches. The record's stable ID may not change.
 const listKinds={teams:'teams',coachDraftsV1:'coachDrafts',archive:'refArchives',refRecoveredV1:'refRecoveries',coachStatsV1:'coachSessions',academyV1:'academyAttempts'};
 function shallowPartition(data){
  const active={...data},history={};
  for(const [k,kind] of Object.entries(listKinds)){
   if(!own(active,k))continue;
   if(k==='academyV1'){const {attempts,...meta}=active[k];history[kind]=attempts;active[k]=meta}
   else if(k==='coachStatsV1'){const {sessions,...meta}=active[k];history[kind]=sessions;active[k]=meta}
   else{history[kind]=active[k];delete active[k]}
  }
  return {active,history};
 }
 function metadata(part,revision){
  const order={};
  for(const [kind,rows] of Object.entries(part.history)){
   check(Array.isArray(rows),'Historial incompatible');const ids=new Set();
   order[kind]=rows.map(r=>{const id=identities[kind](r);check((typeof id==='string'&&id.length>0)||Number.isSafeInteger(id),'Identificador no válido');const k=recordKey(kind,id);check(!ids.has(k),'Identificadores duplicados');ids.add(k);return k});
  }
  return {key:META,schema:1,revision,active:clone(part.active),order};
 }
 function recordPatch(state,kind,id,value){
  check(own(identities,kind),'Colección no válida');
  const key=recordKey(kind,id),part=shallowPartition(state.data),items=part.history[kind];
  check(Array.isArray(items)&&items.some(r=>identities[kind](r)===id),'Registro no encontrado');
  check(identities[kind](value)===id,'No se puede modificar el identificador');
  const revision=state.revision+1;
  return {revision,remove:[],put:[{key,kind,id,value:clone(value)},metadata(part,revision)]};
 }
 // An ordinary update compares only its affected collection. A referee
 // point changes metadata alone, regardless of the number of old matches.
 function keyPatch(state,next,key){
  const revision=state.revision+1,part=shallowPartition(next),kind=listKinds[key],remove=[],put=[];
  if(kind){
   const old=shallowPartition(state.data).history[kind]||[],rows=part.history[kind]||[];
   const prev=new Map(old.map(r=>[recordKey(kind,identities[kind](r)),r])),present=new Set();
   for(const r of rows){const id=identities[kind](r),k=recordKey(kind,id);present.add(k);if(!prev.has(k)||!P.same(prev.get(k),r))put.push({key:k,kind,id,value:clone(r)})}
   for(const k of prev.keys())if(!present.has(k))remove.push(k);
  }
  put.push(metadata(part,revision));return {revision,remove,put};
 }
 // Native patch application reads only metadata and affected records,
 // not all the historical documents. Idempotent replay after interruption.
 function applyPatch(db,patch){return new Promise((resolve,reject)=>{
  let tx,store,req,problem;
  try{tx=db.transaction(STORE,'readwrite');store=tx.objectStore(STORE);req=store.get(META)}catch(e){reject(e);return}
  tx.oncomplete=()=>resolve(patch.revision);tx.onabort=()=>reject(problem||tx.error||Error('Transacción cancelada'));tx.onerror=()=>reject(problem||tx.error||Error('Error de transacción'));
  const abort=e=>{problem=e;try{tx.abort()}catch{reject(e)}};
  req.onsuccess=()=>{try{
   const previous=req.result,revision=previous?.revision||0;
   check(patch.revision===revision+1||patch.revision===revision,'Datos modificados en otra pestaña. No se ha descartado el diario.');
   const next=patch.put.find(r=>r.key===META);check(next?.schema===1&&next.revision===patch.revision,'Metadatos incompatibles');
   const collect=m=>new Set(Object.entries(m?.order||{}).flatMap(([kind,ks])=>{check(own(identities,kind)&&Array.isArray(ks)&&ks.every(k=>typeof k==='string'&&k.startsWith(kind+':')),'Orden incompatible');return ks}));
   const oldKeys=collect(previous),newKeys=collect(next),puts=new Map(patch.put.map(r=>[r.key,r]));
   check(puts.size===patch.put.length,'Registros duplicados');
   for(const r of patch.put)if(r.key!==META)check(own(identities,r.kind)&&recordKey(r.kind,r.id)===r.key&&identities[r.kind](r.value)===r.id&&newKeys.has(r.key),'Registro incompatible');
   check(patch.remove.every(k=>k!==META&&!newKeys.has(k)),'No se puede eliminar un registro referenciado');
   if(revision===patch.revision){
    check(P.same(previous,next),'Coincidencia incompatible al recuperar una acción');
    for(const row of patch.put.filter(x=>x.key!==META)){const read=store.get(row.key);read.onsuccess=()=>{if(!P.same(read.result,row))abort(Error('Coincidencia incompatible al recuperar una acción'))}}
    for(const k of patch.remove){const read=store.get(k);read.onsuccess=()=>{if(read.result!==undefined)abort(Error('Coincidencia incompatible al recuperar una acción'))}}
    return;
   }
   for(const k of newKeys)if(!oldKeys.has(k))check(puts.has(k),'Falta un registro nuevo');
   for(const k of oldKeys)if(!newKeys.has(k))check(patch.remove.includes(k),'Falta eliminar un registro');
   for(const k of patch.remove)store.delete(k);
   for(const row of patch.put)store.put(row);
  }catch(e){abort(e)}};
 })}
 function open(factory=g.indexedDB){return new Promise((resolve,reject)=>{
  if(!factory)return reject(Error('IndexedDB no disponible'));
  let req;try{req=factory.open(DB,VERSION)}catch(e){reject(e);return}
  let blocked=false;
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'key'})};
  req.onerror=()=>reject(req.error||Error('Error de apertura'));
  req.onblocked=()=>{blocked=true;reject(Error('Cierra otras pestañas antes de continuar'))};
  req.onsuccess=()=>{if(blocked){req.result.close();return}const db=req.result;db.onversionchange=()=>db.close();resolve(db)};
 })}
 function readRows(db){return new Promise((resolve,reject)=>{
  let tx,req,result;try{tx=db.transaction(STORE,'readonly');req=tx.objectStore(STORE).getAll()}catch(e){reject(e);return}
  req.onsuccess=()=>{result=req.result};req.onerror=()=>reject(req.error||Error('Error de lectura'));
  tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error||Error('Lectura cancelada'));tx.onerror=()=>reject(tx.error||Error('Error de lectura'));
 })}
 // All writes are scheduled directly inside the read callback. No await /
 // timer is used within an active IndexedDB transaction (important on iOS).
 function applyRows(db,next,expectedRevision){return new Promise((resolve,reject)=>{
  let tx,store,req,plan,problem;
  try{tx=db.transaction(STORE,'readwrite');store=tx.objectStore(STORE);req=store.getAll()}catch(e){reject(e);return}
  tx.oncomplete=()=>resolve(plan.revision);
  tx.onabort=()=>reject(problem||tx.error||Error('Transacción cancelada; no se han aplicado cambios'));
  tx.onerror=()=>reject(problem||tx.error||Error('No se pudo guardar la transacción'));
  req.onerror=()=>{problem=req.error};
  req.onsuccess=()=>{try{plan=delta(req.result,next,expectedRevision);for(const key of plan.remove)store.delete(key);for(const row of plan.put)store.put(row)}catch(e){problem=e;try{tx.abort()}catch{reject(e)}}};
 })}
 const backend=db=>({read:()=>readRows(db),write:(next,expected)=>applyRows(db,next,expected),applyPatch:p=>applyPatch(db,p),close:()=>db.close()});
 function repository(target,validate=x=>x){
  return {
   async applyPatch(patch){if(typeof target.applyPatch==='function')return {revision:await target.applyPatch(patch)};const current=decode(await target.read()),rows=current.revision?encode(current.data,current.revision):[],map=new Map(rows.map(r=>[r.key,r]));if(current.revision===patch.revision){check(patch.remove.every(k=>!map.has(k))&&patch.put.every(r=>map.has(r.key)&&P.same(map.get(r.key),r)),'Coincidencia incompatible al recuperar una acción');return {revision:current.revision}}check(current.revision===patch.revision-1,'Datos modificados en otra pestaña. No se ha descartado el diario.');for(const k of patch.remove)map.delete(k);for(const r of patch.put)map.set(r.key,clone(r));const next=decode([...map.values()]);validate(next.data);return {revision:await target.write(next.data,current.revision)}},
   async read(){const state=decode(await target.read());validate(state.data);return state},
   async save(data,revision){const safe=clone(data);validate(safe);const next=await target.write(safe,revision);check(next===revision+1,'Revisión de destino inesperada');return {revision:next,data:safe}},
   async copyFrom(source){
    // No implicit overwrite of a newer IndexedDB. A repeated identical
    // migration is permitted; a divergent destination requires review.
    const original=clone(await source());validate(original);const expected=await P.digest(original);
    const existing=await this.read();let staged=existing;
    if(existing.revision===0)staged=await this.save(original,0);
    else check(P.same(existing.data,original),'Ya existe una copia diferente. No se ha sobrescrito.');
    const verified=await this.read();
    check(verified.revision===staged.revision&&await P.digest(verified.data)===expected,'La copia no coincide con los datos originales.');
    check(await P.digest(await source())===expected,'Los datos han cambiado durante la copia; repite la comprobación.');
    return {revision:verified.revision,verified:true,hash:expected,sourcePreserved:true};
   }
  };
 }
 async function connect(factory=g.indexedDB,validate=x=>x){const db=await open(factory);const target=backend(db);return {...repository(target,validate),close:target.close}}
 const api={encode,decode,delta,recordPatch,keyPatch,repository,connect,recordKey};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.RotaHistoryDB=api;
})(globalThis);
