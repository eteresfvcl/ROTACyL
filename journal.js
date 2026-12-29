/* ROTACyL 1.83 — durable journal prototype for immediate match actions.
 * Not enabled in production. Requires an exclusive browser tab lease.
 * A synchronous write is acknowledged only AFTER the pending diff is
 * persisted in localStorage. The async database write can then be replayed.
 */
(function(g){
 'use strict';
 const H=g.RotaHistoryDB||(typeof require==='function'?require('./history-db.js'):null);
 const S=g.RotaStoragePreview||(typeof require==='function'?require('./storage.js'):null);
 const PREFIX='rotacyl:v1:',JOURNAL='rotacyl:v2:pending',LOCK='rotacyl-v183-writer';
 const keys=new Set(['teams','coach','coachDraftsV1','coachStatsV1','archive','recovery','match','undo','previousMatch','refRecoveredV1','lastCompetition','lastEmail','academyV1']);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const check=(v,m)=>{if(!v)throw Error(m)};
 const rowsOf=state=>state.revision?H.encode(state.data,state.revision):[];
 function patchRows(rows,patch){const map=new Map(rows.map(r=>[r.key,r]));for(const key of patch.remove)map.delete(key);for(const row of patch.put)map.set(row.key,clone(row));return [...map.values()]}
 function matches(rows,patch){const map=new Map(rows.map(r=>[r.key,r]));return patch.remove.every(k=>!map.has(k))&&patch.put.every(r=>map.has(r.key)&&S.same(map.get(r.key),r))}
 function parse(storage){
  const raw=storage.getItem(JOURNAL);if(raw===null)return [];
  let e;try{e=JSON.parse(raw)}catch{throw Error('Diario de recuperación dañado; no se ha borrado')}
  check(e?.schema===1&&Array.isArray(e.entries),'Diario incompatible');
  for(const [i,p] of e.entries.entries()){
   check(Number.isSafeInteger(p?.revision)&&p.revision>=1&&Array.isArray(p.put)&&Array.isArray(p.remove),'Diario incompatible');
   check(p.put.some(r=>r.key==='@meta'&&r.revision===p.revision),'Falta revisión del diario');
   if(i)check(p.revision===e.entries[i-1].revision+1,'Secuencia de recuperación no válida');
  }
  return e.entries;
 }
 function saveQueue(storage,entries){if(entries.length)storage.setItem(JOURNAL,JSON.stringify({schema:1,entries}));else storage.removeItem(JOURNAL)}
 async function apply(repo,entry){
  if(typeof repo.applyPatch==='function')return repo.applyPatch(entry);
  const current=await repo.read(),rows=rowsOf(current);
  if(current.revision===entry.revision){
   check(matches(rows,entry),'Coincidencia incompatible al recuperar una acción');
   return current; // previous commit survived, journal cleanup did not
  }
  check(current.revision===entry.revision-1,'Conflicto de revisión; no se ha descartado el diario');
  const next=H.decode(patchRows(rows,entry));
  check(next.revision===entry.revision,'Revisión de recuperación no válida');
  const committed=await repo.save(next.data,current.revision);
  check(committed.revision===next.revision&&S.same(committed.data,next.data),'No se pudo verificar el guardado');
  return committed;
 }
 // Hold the lock for the life of a writable tab. If Web Locks is absent,
 // do not enable migration on that browser until an alternative is tested.
 async function acquire(locks=g.navigator?.locks){
  check(locks&&typeof locks.request==='function','No se puede garantizar el acceso exclusivo en este navegador');
  let active=false,release,settle,fail;
  const ready=new Promise((res,rej)=>{settle=res;fail=rej});
  let end;try{end=locks.request(LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock){fail(Error('ROTACyL ya está abierta en otra pestaña'));return}
   active=true;settle({assert(){check(active,'Acceso de escritura cerrado')},release(){if(active){active=false;release()}},done:()=>end});
   await new Promise(resolve=>{release=resolve});
  })}catch(e){fail(e)}
  Promise.resolve(end).catch(e=>{active=false;fail(e)});
  return ready;
 }
 async function start({storage,repo,lease,onError=()=>{},schedule=fn=>queueMicrotask(fn)}){
  lease.assert();let queue=parse(storage);
  // Recovery is completed before exposing any writable view.
  while(queue.length){lease.assert();await apply(repo,queue[0]);const tail=queue.slice(1);saveQueue(storage,tail);queue=tail}
  let state=await repo.read(),running=null,failed=null,closed=false,bulk=false,conflict=null;
  function verify(){check(!closed,'Almacenamiento cerrado');check(!conflict,conflict||'');lease.assert()}
  function flush(){
   verify();if(running)return running;
   running=(async()=>{
    failed=null;
    try{while(queue.length){verify();const head=queue[0];await apply(repo,head);verify();const tail=queue.slice(1);saveQueue(storage,tail);queue=tail}}
    catch(e){failed=e;onError(e);throw e}
   })().finally(()=>{running=null});
   return running;
  }
  function change(key,raw){
   verify();check(!bulk,'Operación de almacenamiento en curso.');check(!failed,'Guardado pendiente. Reintenta antes de continuar.');
   const next={...state.data};
   if(raw===null){if(!own(next,key))return;delete next[key]}else{const value=JSON.parse(String(raw));if(own(next,key)&&S.same(next[key],value))return;next[key]=value}
   const diff=state.revision?H.keyPatch(state,next,key):H.delta(rowsOf(state),next,state.revision),pending=[...queue,diff];
   // Failure (quota, blocked storage) throws synchronously. The app can
   // use its existing rollback paths: the view has not changed yet.
   saveQueue(storage,pending);queue=pending;state={revision:diff.revision,data:next};
   schedule(()=>{if(!closed)try{flush().catch(()=>{})}catch{}});
  }
  const owns=k=>typeof k==='string'&&k.startsWith(PREFIX)&&keys.has(k.slice(PREFIX.length));
  return {
   getItem(k){verify();if(!owns(k))return storage.getItem(k);const id=k.slice(PREFIX.length);return own(state.data,id)?JSON.stringify(state.data[id]):null},
   setItem(k,v){if(!owns(k)){verify();return storage.setItem(k,v)}change(k.slice(PREFIX.length),v)},
   removeItem(k){if(!owns(k)){verify();return storage.removeItem(k)}change(k.slice(PREFIX.length),null)},
   updateCoachSession(id,transform){
    verify();check(!bulk&&!failed,'Guardado pendiente. Reintenta antes de continuar.');
    const book=state.data.coachStatsV1,session=book?.sessions.find(x=>x.id===id);check(session,'Partido no encontrado');
    const changed=clone(session);transform(changed);if(S.same(session,changed))return clone(session);
    const diff=H.recordPatch(state,'coachSessions',id,changed),pending=[...queue,diff];
    saveQueue(storage,pending);queue=pending;
    state={revision:diff.revision,data:{...state.data,coachStatsV1:{...book,sessions:book.sessions.map(s=>s.id===id?changed:s)}}};
    schedule(()=>{if(!closed)try{flush().catch(()=>{})}catch{}});return clone(changed);
   },
   snapshot(){verify();return clone(state.data)},
   pending(){return queue.length},
   block(message){conflict=message;failed=Error(message);onError(failed)},
   flush,
   // Large imports/deletes should bypass the local journal entirely.
   // Keep the UI locked until the asynchronous transaction finishes.
   async replaceSnapshot(before,after){
    verify();check(!bulk,'Operación de almacenamiento en curso.');bulk=true;
    try{
     await flush();check(S.same(state.data,before),'Los datos han cambiado. Repite la comprobación.');
     const committed=await repo.save(clone(after),state.revision);
     state=committed;return clone(state.data);
    }finally{bulk=false}
   },
   async close(){verify();await flush();closed=true;lease.release()}
  };
 }
 const api={start,acquire,parse,apply,JOURNAL};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.RotaJournal=api;
})(globalThis);
