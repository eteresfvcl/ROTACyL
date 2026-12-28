const assert=require('node:assert/strict');
const S=require('../storage'),H=require('../history-db'),M=require('../migration');
const clone=x=>JSON.parse(JSON.stringify(x));
const prefix='rotacyl:v1:',initial={teams:[{id:'one'}],coachStatsV1:{activeId:'m1',sessions:[{id:'m1',points:0}]},recovery:{match:{created:123},undo:[]}};
function storage(){const map=new Map(Object.entries(initial).map(([k,v])=>[prefix+k,JSON.stringify(v)]));map.set('other-site','untouched');return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}}
function repo(){let rows=[];return H.repository({read:async()=>clone(rows),write:async(next,revision)=>{const d=H.delta(rows,next,revision),m=new Map(rows.map(r=>[r.key,r]));d.remove.forEach(k=>m.delete(k));d.put.forEach(r=>m.set(r.key,clone(r)));rows=[...m.values()];return d.revision}})}
const backup={snapshot:s=>Object.fromEntries(Object.keys(initial).filter(k=>s.getItem(prefix+k)!==null).map(k=>[k,JSON.parse(s.getItem(prefix+k))]))},lease={assert(){},release(){}};
(async()=>{
 let store=storage(),target=repo(),params={storage:store,repo:target,backup,lease},prepared=await M.stage(params);assert(S.same(backup.snapshot(store),initial));assert.equal(M.marker(store),null);
 // If a former tab saves an action after staging, activation must fail.
 store.setItem(prefix+'teams','[{"id":"other"}]');await assert.rejects(M.activate({...params,prepared}),/han cambiado/);assert(M.marker(store)===null);assert.equal(JSON.parse(store.getItem(prefix+'teams'))[0].id,'other');
 // A failure to write the marker must not erase the old data.
 store=storage();target=repo();params={storage:store,repo:target,backup,lease};prepared=await M.stage(params);const old=store.setItem;store.setItem=()=>{throw Error('quota')};await assert.rejects(M.activate({...params,prepared}),/quota/);assert(S.same(backup.snapshot(store),initial));store.setItem=old;await M.activate({...params,prepared});assert(M.marker(store));assert(S.same(backup.snapshot(store),initial));
 // Partial legacy cleanup: forced interruption after removing a key.
 const remove=store.removeItem;let count=0;store.removeItem=k=>{if(++count===2)throw Error('interruption');remove(k)};await assert.rejects(M.cleanLegacy(params),/interruption/);assert(S.same((await target.read()).data,initial));store.removeItem=remove;
 const opened=await M.openActivated({...params,schedule:()=>{}});assert(S.same(opened.snapshot(),initial));assert.equal(store.getItem(prefix+'recovery'),null);assert.equal(store.getItem('other-site'),'untouched');
 console.log('PASS source preserved, changed source blocks activation, marker failure, interrupted cleanup resumes and unrelated data untouched');
 // If the active database is missing, never pretend a fresh empty app.
 const missing=repo();await assert.rejects(M.openActivated({...params,repo:missing}),/No se encuentra/);
 // Old tab writes after migration: do not discard it.
 store.setItem(prefix+'teams','[{"id":"from-old-tab"}]');await assert.rejects(M.cleanLegacy(params),/Hay cambios/);assert(store.getItem(prefix+'teams').includes('from-old-tab'));
 console.log('PASS missing active database and legacy writes are explicit recovery states');
})().catch(err=>{console.error(err);process.exitCode=1});
