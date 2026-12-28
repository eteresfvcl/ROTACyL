const assert=require('node:assert/strict');
const S=require('../storage.js'),H=require('../history-db.js');
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={teams:[{id:'one'}],coach:{id:'draft1',name:'A'},coachDraftsV1:[{id:'draft2'}],coachStatsV1:{activeId:'stats2',sessions:[{id:'stats1',coachId:'draft1'},{id:'stats2',coachId:'draft2'}]},archive:[{created:10,finished:true}],recovery:{match:{created:11},undo:[{created:11}]},previousMatch:{match:{created:9},undo:[]},refRecoveredV1:[{match:{created:12},undo:[]}],lastEmail:'test@example.invalid'};
function memory(initial=[]){let rows=clone(initial);return {read:async()=>clone(rows),write:async(next,expected)=>{const plan=H.delta(rows,next,expected),m=new Map(rows.map(r=>[r.key,r]));for(const k of plan.remove)m.delete(k);for(const r of plan.put)m.set(r.key,clone(r));rows=[...m.values()];return plan.revision}}}
(async()=>{
 const rows=H.encode(initial,1);assert.equal(rows.length,7);assert(S.same(H.decode(rows).data,initial));assert.deepEqual(H.decode([]),{revision:0,data:{}});assert.throws(()=>H.decode(rows.filter(x=>x.key=== '@meta')),/ausente/);
 const modified=clone(initial);modified.coachStatsV1.sessions[1].score=1;const changed=H.delta(rows,modified,1);assert.equal(changed.put.length,2);assert.equal(changed.remove.length,0);assert.equal(changed.revision,2);assert.equal(changed.put[0].kind,'coachSessions');assert.throws(()=>H.delta(rows,modified,0),/otra pestaña/);
 const point=clone(initial);point.recovery.match.points=1;const pointPatch=H.keyPatch({data:initial,revision:1},point,'recovery');assert.equal(pointPatch.put.length,1);assert.deepEqual(pointPatch,H.delta(rows,point,1));
 const removal=clone(initial);removal.teams=[];const removed=H.delta(rows,removal,1);assert.deepEqual(removed.remove,['teams:"one"']);
 console.log('PASS individual records, reversible encoding, targeted updates/deletes and revision check');
 const target=memory();const repo=H.repository(target);const result=await repo.copyFrom(()=>initial);assert(result.verified&&result.sourcePreserved);assert(S.same((await repo.read()).data,initial));assert.equal((await repo.copyFrom(()=>initial)).revision,1);
 await assert.rejects(repo.copyFrom(()=>modified),/copia diferente/);assert(S.same((await repo.read()).data,initial));
 const before=await repo.read();await repo.save(modified,before.revision);await assert.rejects(repo.save(initial,before.revision),/otra pestaña/);assert(S.same((await repo.read()).data,modified));
 const corrupt=memory(rows.filter(r=>r.key!==H.recordKey('coachSessions','stats1')));await assert.rejects(H.repository(corrupt).read(),/ausente/);
 const faulty=memory(rows);faulty.write=async()=>{throw Error('quota')};await assert.rejects(H.repository(faulty).save(modified,1),/quota/);assert(S.same((await H.repository(faulty).read()).data,initial));
 const source=clone(initial),newTarget=memory();let n=0;await assert.rejects(H.repository(newTarget).copyFrom(()=>++n===1?source:modified),/han cambiado/);assert.deepEqual(source,initial);
 console.log('PASS initial copy, repeated migration, no overwriting, concurrent edits, corruption and quota failure');
 // 500 sessions: one point in one match must update that record and metadata, not 500 matches.
 const huge={coachStatsV1:{activeId:'s499',sessions:Array.from({length:500},(_,i)=>({id:'s'+i,events:Array.from({length:100},(_,j)=>({number:j,winner:'A'}))}))}};
 const many=H.encode(huge,1);const after=clone(huge);after.coachStatsV1.sessions[499].events.push({number:101,winner:'B'});const d=H.delta(many,after,1);assert.equal(d.put.length,2);const fast=H.recordPatch({data:huge,revision:1},'coachSessions','s499',after.coachStatsV1.sessions[499]);assert.deepEqual(fast,d);console.log('PASS 500 archived sessions: only changed session + metadata written, targeted patch matches full diff');
})().catch(err=>{console.error(err);process.exitCode=1});
