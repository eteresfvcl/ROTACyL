const assert=require('node:assert/strict');
const S=require('../storage.js'),copy=x=>JSON.parse(JSON.stringify(x));
const initial={teams:[{id:'one'}],coach:{id:'draft1',name:'A'},coachDraftsV1:[{id:'draft2'}],coachStatsV1:{activeId:'stats2',sessions:[{id:'stats1',coachId:'draft1'},{id:'stats2',coachId:'draft2'}]},archive:[{created:10,finished:true}],recovery:{match:{created:11},undo:[{created:11}]},previousMatch:{match:{created:9},undo:[]},refRecoveredV1:[{match:{created:12},undo:[]}],lastEmail:'test@example.invalid'};
function target(){let data;return {put:async v=>{data=copy(v)},get:async()=>copy(data)}}
(async()=>{
 const partition=S.split(initial);assert.deepEqual(partition.active.recovery,initial.recovery);assert.equal(partition.active.coachStatsV1.activeId,'stats2');assert(!('sessions' in partition.active.coachStatsV1));assert(S.same(S.join(partition),initial));assert(S.same(S.join(S.split({})),{}));assert(S.same(S.join(S.split({coachStatsV1:{activeId:null,sessions:[]}})),{coachStatsV1:{activeId:null,sessions:[]}}));
 console.log('PASS reversible historical partition, legacy/empty data and active identifiers');
 const old=copy(initial),t=target(),result=await S.prepare(()=>initial,t);assert(result.verified&&result.sourcePreserved);assert.equal(result.counts.coachSessions,2);assert.deepEqual(initial,old);assert.equal((await t.get()).hash,result.hash);
 const t2=target();await assert.rejects(S.prepare(()=>initial,{...t2,put:async()=>{throw Error('quota')}}),/quota/);assert.deepEqual(initial,old);
 const t3=target();await assert.rejects(S.prepare(()=>initial,{put:t3.put,get:async()=>{const r=await t3.get();r.partition.history.coachSessions.pop();return r}}),/no coincide/);
 let calls=0;await assert.rejects(S.prepare(()=>{calls++;return calls===1?initial:{...initial,lastEmail:'changed'}},target()),/han cambiado/);
 assert.throws(()=>S.split({...initial,teams:[{id:'one'},{id:'one'}]}),/duplicados/);
 console.log('PASS preservation, successful staging, quota failure, corrupt readback, concurrent change and duplicate ID');
})().catch(err=>{console.error(err);process.exitCode=1});
