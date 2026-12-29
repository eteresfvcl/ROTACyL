/* ROTACyL 1.83 — migration coordinator, pending browser validation.
 * A verified IndexedDB snapshot is staged before the user's old storage
 * can be removed. The marker is written before cleanup, never after it.
 */
(function(g){
 'use strict';
 const S=g.RotaStoragePreview||(typeof require==='function'?require('./storage.js'):null);
 const J=g.RotaJournal||(typeof require==='function'?require('./journal.js'):null);
 const MARKER='rotacyl:v2:activation',PREFIX='rotacyl:v1:';
 const keys=['teams','coach','coachDraftsV1','coachStatsV1','archive','recovery','match','undo','previousMatch','refRecoveredV1','lastCompetition','lastEmail','academyV1'];
 const known=new Set(keys),check=(v,m)=>{if(!v)throw Error(m)};
 const capture=s=>Object.fromEntries(keys.map(k=>[k,s.getItem(PREFIX+k)]));
 const compare=(s,raw)=>keys.every(k=>s.getItem(PREFIX+k)===raw[k]);
 const rawHashes=async raw=>Object.fromEntries(await Promise.all(keys.map(async k=>[k,raw[k]===null?null:await S.digest(raw[k])])));
 function marker(storage){
  const raw=storage.getItem(MARKER);if(raw===null)return null;
  let m;try{m=JSON.parse(raw)}catch{throw Error('Marcador de almacenamiento dañado. No se han borrado datos.')}
  check(m?.schema===1&&Number.isSafeInteger(m.revision)&&m.revision>=1&&typeof m.hash==='string'&&m.rawHashes&&keys.filter(k=>k!=='academyV1').every(k=>Object.hasOwn(m.rawHashes,k))&&Object.keys(m.rawHashes).every(k=>known.has(k)&& (m.rawHashes[k]===null||typeof m.rawHashes[k]==='string')),'Marcador de almacenamiento incompatible');
  return m;
 }
 async function stage({storage,repo,backup,lease}){
  lease.assert();check(!marker(storage),'El almacenamiento ya está activado');
  const raw=capture(storage),data=backup.snapshot(storage),hashes=await rawHashes(raw);
  check(compare(storage,raw),'Los datos han cambiado durante la preparación.');
  const result=await repo.copyFrom(()=>backup.snapshot(storage));
  check(result.verified&&await S.digest(data)===result.hash&&compare(storage,raw),'Los datos han cambiado durante la copia; no se ha activado.');
  // The token is in memory only. Activation will verify it again.
  return {schema:1,revision:result.revision,hash:result.hash,rawHashes:hashes,raw};
 }
 async function activate({storage,repo,lease,prepared}){
  lease.assert();check(!marker(storage),'El almacenamiento ya está activado');
  check(prepared?.schema===1&&compare(storage,prepared.raw),'Los datos de origen han cambiado; no se ha activado.');
  const saved=await repo.read();
  check(saved.revision===prepared.revision&&await S.digest(saved.data)===prepared.hash&&compare(storage,prepared.raw),'No coincide la copia verificada; no se ha activado.');
  const m={schema:1,revision:prepared.revision,hash:prepared.hash,rawHashes:prepared.rawHashes,activatedAt:new Date().toISOString()};
  storage.setItem(MARKER,JSON.stringify(m));
  // LocalStorage has not been deleted at all; interruption here is safe.
  return m;
 }
 async function cleanLegacy({storage,repo,lease}){
  lease.assert();const m=marker(storage);check(m,'No se ha completado la activación');
  const saved=await repo.read();check(saved.revision>=m.revision,'No está disponible la copia verificada. Se conservan los datos antiguos.');
  if(saved.revision===m.revision)check(await S.digest(saved.data)===m.hash,'No coincide la copia verificada. Se conservan los datos antiguos.');
  const raw=capture(storage),hashes=await rawHashes(raw);
  // Missing values are safe after a partially completed cleanup. A value
  // changed by a pre-1.83 tab is NOT discarded, even if other keys match.
  for(const k of keys)check(raw[k]===null||hashes[k]===m.rawHashes[k],'Hay cambios en los datos antiguos. No se ha eliminado ningún dato de esta revisión.');
  check(compare(storage,raw),'Los datos antiguos han cambiado; no se han eliminado.');
  let count=0;for(const k of keys){if(raw[k]!==null){check(storage.getItem(PREFIX+k)===raw[k],'Los datos antiguos han cambiado; se conservan los restantes.');storage.removeItem(PREFIX+k);count++}}
  return count;
 }
 // Only call once the UI has explicitly completed activation. On errors
 // do not fall back to an apparently empty localStorage; show recovery.
 async function openActivated({storage,repo,lease,onError,schedule}){
  lease.assert();const m=marker(storage);check(m,'Almacenamiento no activado');
  const current=await repo.read();check(current.revision>=m.revision,'No se encuentra la base activa. No se ha borrado ningún dato.');
  if(current.revision===m.revision)check(await S.digest(current.data)===m.hash,'La base no coincide con la copia activada.');
  // The activation marker itself never depends on successful legacy cleanup.
  await cleanLegacy({storage,repo,lease});
  return J.start({storage,repo,lease,onError,schedule});
 }
 const api={stage,activate,cleanLegacy,openActivated,marker,MARKER};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.RotaMigration=api;
})(globalThis);
