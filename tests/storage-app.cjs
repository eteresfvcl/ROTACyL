const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),elements=new Map(),events={},memory=new Map();
const el=()=>({dataset:{},querySelectorAll(sel){const attr=sel.slice(1,-1),camel=attr.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());const list=[...this.innerHTML.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(m=>{const b=el();b.dataset={[camel]:m[1]};return b});this.scoped??={};this.scoped[sel]=list;return list},style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},prepend(){},close(){this.open=false},showModal(){this.open=true},open:false,hidden:false,textContent:'',value:'',innerHTML:''});
const get=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};
const base='file:///index.html';
let entries=[null],urls=[base],position=0,pending=null,exited=false,hashOnly=false;
const location={protocol:'file:',get href(){return urls[position]},get hash(){return this.href.includes('#')?'#'+this.href.split('#')[1]:''}};
const history={get state(){return hashOnly?null:entries[position]},pushState(state,_,hash){entries=entries.slice(0,position+1);urls=urls.slice(0,position+1);entries.push(state);urls.push(base+hash);position++},replaceState(state,_,hash){entries[position]=state;urls[position]=base+hash},back(){this.go(-1)},go(n){pending=position+n}};
function flush(){assert.notEqual(pending,null);const next=pending;pending=null;if(next<0||next>=entries.length){exited=true;return}const old=location.href;position=next;if(!hashOnly)events.popstate({state:history.state});if(old!==location.href)events.hashchange({oldURL:old,newURL:location.href})}
function back(){history.back();flush()}
const dataButtons=new Map();
const queryAll=sel=>{const attr=sel.slice(1,-1),camel=attr.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());const html=get('#app').innerHTML+' '+get('#modal').innerHTML;const list=[...html.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(m=>{const b=el();b.dataset={[camel]:m[1]};return b});dataButtons.set(sel,list);return list};
const ctx=vm.createContext({console,assert,Date,TextEncoder,TextDecoder,Blob,File,crypto:globalThis.crypto,btoa,atob,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{querySelector:get,querySelectorAll:queryAll,documentElement:el(),body:el(),addEventListener(){},getElementById:get},window:{addEventListener:(name,fn)=>events[name]=fn,scrollTo(){}},navigator:{},history,location,FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true});

const H=require('../history-db'),J=require('../journal'),P=require('../storage'),clone=x=>JSON.parse(JSON.stringify(x));
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
function backend(data){let rows=H.encode(data,1);return {read:async()=>clone(rows),write:async(next,expected)=>{const d=H.delta(rows,next,expected),m=new Map(rows.map(r=>[r.key,r]));d.remove.forEach(k=>m.delete(k));d.put.forEach(r=>m.set(r.key,clone(r)));rows=[...m.values()];return d.revision}}}
(async()=>{
 // Valid source fixtures produced by the actual game engines.
 const Ectx=vm.createContext({console,Date});vm.runInContext(fs.readFileSync(path.join(root,'engine.js'),'utf8'),Ectx);
 const E=Ectx.RotaEngine,S=require('../coachstats'),B=require('../backup');
 const match=E.newMatch({competition:'Amistoso',format:'6x6',serve:'A',left:'A'});for(const side of ['A','B'])E.accept(match,{app:'ROTACyL',v:1,side,set:1,name:'Equipo '+side,roster:[1,2,3,4,5,6,7],line:[1,2,3,4,5,6],liberos:[7],captain:1,color:'#079ac8',libColor:'#151515'});E.start(match,'A','A');
 const stat=S.newSession({nameA:'Equipo A',nameB:'Equipo B',serve:'A',number:1,target:25,rosterA:[1,2,3,4,5,6]});stat.id='one';
 const seed={recovery:{version:1,match,undo:[]},coachStatsV1:{sessions:[stat],activeId:'one'}};
 const target=backend(seed),repo=H.repository(target),lease={assert(){},release(){}};
 const adapter=await J.start({storage,repo,lease,schedule:()=>{}});ctx.RotaDataStorage=adapter;ctx.RotaDataCtl={mode:'expanded',available:true};
 for(const f of ['engine.js','crests.js','coachstats.js','coachreport.js','report.js','backup.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
 const run=s=>vm.runInContext(s,ctx);run('render=()=>{};coachStatsLive=()=>{}');
 assert(run("act(()=>E.point(match,'A'))"));assert.equal(run('match.set.score.A'),1);assert(run("statsChange(m=>RotaCoachStats.point(m,'A'))"));assert.equal(run('statsActive().sets[0].events.length'),1);assert.equal(adapter.pending(),2);
 const pending=J.parse(storage);assert.equal(pending[0].put.length,1);assert.equal(pending[1].put.length,2);
 await adapter.flush();let actual=(await repo.read()).data;assert.equal(actual.recovery.match.set.score.A,1);assert.equal(actual.coachStatsV1.sessions[0].sets[0].events.length,1);
 const backup=B.snapshot(adapter);assert(P.same(backup,actual));assert(P.same(await B.decode(B.parse(await B.export(backup,'testpassword')),'testpassword'),actual));
 // Native bulk adapter path from UI: restore a different team in one transaction.
 const add={teams:[{id:'one-team',name:'Equipo guardado',roster:[1,2,3,4,5,6],liberos:[],color:'#079ac8',libColor:'#151515'}]};
 const file=new File([JSON.stringify({app:'ROTACyL',type:'full-backup',version:1,created:new Date().toISOString(),data:add})],'test.json',{type:'application/json'});
 ctx.testFile=file;run('backupSettings()');await run('backupRead(testFile)');await run("$('#backupPreview').onclick()");run("$('#backupApply').onclick()");for(let i=0;i<20&&run('teams.length')===0;i++)await new Promise(r=>setTimeout(r,5));assert.equal(run('teams[0].name'),'Equipo guardado');assert.equal((await repo.read()).data.teams[0].name,'Equipo guardado');
 console.log('PASS expanded app adapter: referee point, coach point, encrypted copy and atomic import');
})().catch(e=>{console.error(e);process.exitCode=1});
