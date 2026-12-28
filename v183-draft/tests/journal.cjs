const assert=require('node:assert/strict');
const H=require('../history-db'),J=require('../journal'),S=require('../storage');
const clone=x=>JSON.parse(JSON.stringify(x));
function storage(){let data=new Map();return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}}
function lease(){let active=true;return {assert(){assert(active)},release(){active=false}}}
function backend(initial){let rows=H.encode(initial,1);const t={write:async(next,revision)=>{const plan=H.delta(rows,next,revision),m=new Map(rows.map(r=>[r.key,r]));for(const k of plan.remove)m.delete(k);for(const r of plan.put)m.set(r.key,clone(r));rows=[...m.values()];return plan.revision},read:async()=>clone(rows)};return t}
const key='rotacyl:v1:',initial={teams:[{id:'one'}],coachStatsV1:{activeId:'m1',sessions:[{id:'m1',points:0}]}};
(async()=>{
 let store=storage(),target=backend(initial),repo=H.repository(target),s=await J.start({storage:store,repo,lease:lease(),schedule:()=>{}});
 s.setItem(key+'coachStatsV1',JSON.stringify({activeId:'m1',sessions:[{id:'m1',points:1}]}));s.setItem(key+'teams',JSON.stringify([{id:'one'},{id:'two'}]));assert.equal(s.pending(),2);assert.equal(JSON.parse(s.getItem(key+'teams')).length,2);assert.deepEqual((await repo.read()).data,initial);assert(store.getItem(J.JOURNAL));
 // Reopen without flushing, simulating a browser/app killed immediately after a point.
 let reopened=await J.start({storage:store,repo,lease:lease(),schedule:()=>{}});assert.equal(reopened.pending(),0);assert.equal(JSON.parse(reopened.getItem(key+'coachStatsV1')).sessions[0].points,1);assert.equal(JSON.parse(reopened.getItem(key+'teams')).length,2);assert.equal(store.getItem(J.JOURNAL),null);
 console.log('PASS synchronous durable changes and crash replay with multiple pending operations');
 reopened.setItem(key+'teams',JSON.stringify([{id:'two'}]));const p=J.parse(store)[0];await J.apply(repo,p); // crash after DB commit but before the journal was removed
 reopened=await J.start({storage:store,repo,lease:lease(),schedule:()=>{}});assert.equal(JSON.parse(reopened.getItem(key+'teams')).length,1);assert.equal(store.getItem(J.JOURNAL),null);
 console.log('PASS crash after DB commit, replay is idempotent');
 const prev=reopened.snapshot(),old=store.setItem;store.setItem=()=>{throw Error('quota')};assert.throws(()=>reopened.setItem(key+'lastEmail','"new@example.invalid"'),/quota/);assert(S.same(reopened.snapshot(),prev));assert.equal(reopened.pending(),0);store.setItem=old;
 reopened.setItem(key+'lastEmail','"new@example.invalid"');const oldWrite=target.write;target.write=async()=>{throw Error('database quota')};await assert.rejects(reopened.flush(),/database quota/);assert(store.getItem(J.JOURNAL));assert.throws(()=>reopened.setItem(key+'lastEmail','"other@example.invalid"'),/pendiente/);target.write=oldWrite;await reopened.flush();assert.equal((await repo.read()).data.lastEmail,'new@example.invalid');assert.equal(store.getItem(J.JOURNAL),null);
 console.log('PASS journal quota leaves view unchanged, DB failure retains action, retry succeeds');
 // While an IndexedDB transaction is pending, capture a later point independently.
 reopened.setItem(key+'lastEmail','"a@example.invalid"');let unblock,start;const firstStarted=new Promise(r=>start=r),pause=new Promise(r=>unblock=r);let once=true;target.write=async(...args)=>{if(once){once=false;start();await pause}return oldWrite(...args)};const f=reopened.flush();await firstStarted;reopened.setItem(key+'lastEmail','"b@example.invalid"');unblock();await f;assert.equal((await repo.read()).data.lastEmail,'b@example.invalid');assert.equal(store.getItem(J.JOURNAL),null);
 console.log('PASS writes arriving while a transaction is running are not lost');
 // Bulk imports bypass the small localStorage journal, including many records.
 const original=reopened.snapshot(),big={...original,teams:Array.from({length:200},(_,i)=>({id:'team'+i,notes:'x'.repeat(1000)}))};
 const setter=store.setItem;store.setItem=()=>{throw Error('quota')};await reopened.replaceSnapshot(original,big);assert.equal(reopened.snapshot().teams.length,200);assert.equal(store.getItem(J.JOURNAL),null);store.setItem=setter;
 await assert.rejects(reopened.replaceSnapshot(original,{}),/han cambiado/);assert.equal(reopened.snapshot().teams.length,200);
 console.log('PASS large atomic restore bypasses local journal, stale preview rejected');
 reopened.updateCoachSession('m1',m=>{m.points++});assert.equal(reopened.snapshot().coachStatsV1.sessions[0].points,2);const direct=J.parse(store)[0];assert.equal(direct.put.length,2);assert.equal(direct.put[0].kind,'coachSessions');await reopened.flush();assert.equal((await repo.read()).data.coachStatsV1.sessions[0].points,2);
 console.log('PASS targeted point update uses only active session and metadata');

 // Foreign commit while a journal is pending: refuse to overwrite, preserve both.
 reopened.setItem(key+'lastEmail','"local@example.invalid"');let current=await repo.read();await repo.save({...current.data,lastEmail:'foreign@example.invalid'},current.revision);await assert.rejects(reopened.flush(),/Coincidencia incompatible/);assert.equal((await repo.read()).data.lastEmail,'foreign@example.invalid');assert(store.getItem(J.JOURNAL));
 console.log('PASS conflicting revision is blocked without discarding the journal');
})().catch(err=>{console.error(err);process.exitCode=1});
