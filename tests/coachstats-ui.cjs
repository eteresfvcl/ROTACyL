const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),elements=new Map(),events={},memory=new Map();
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},prepend(){},close(){this.open=false},showModal(){this.open=true},open:false,hidden:false,textContent:'',value:'',innerHTML:''});
const get=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};
const base='file:///index.html';
let entries=[null],urls=[base],position=0,pending=null,exited=false,hashOnly=false;
const location={protocol:'file:',get href(){return urls[position]},get hash(){return this.href.includes('#')?'#'+this.href.split('#')[1]:''}};
const history={get state(){return hashOnly?null:entries[position]},pushState(state,_,hash){entries=entries.slice(0,position+1);urls=urls.slice(0,position+1);entries.push(state);urls.push(base+hash);position++},replaceState(state,_,hash){entries[position]=state;urls[position]=base+hash},back(){this.go(-1)},go(n){pending=position+n}};
function flush(){assert.notEqual(pending,null);const next=pending;pending=null;if(next<0||next>=entries.length){exited=true;return}const old=location.href;position=next;if(!hashOnly)events.popstate({state:history.state});if(old!==location.href)events.hashchange({oldURL:old,newURL:location.href})}
function back(){history.back();flush()}
const dataButtons=new Map();
const queryAll=sel=>{const attr=sel.slice(1,-1),camel=attr.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());const html=get('#app').innerHTML+' '+get('#modal').innerHTML;const list=[...html.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(m=>{const b=el();b.dataset={[camel]:m[1]};return b});dataButtons.set(sel,list);return list};
const ctx=vm.createContext({console,assert,Date,TextEncoder,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{querySelector:get,querySelectorAll:queryAll,documentElement:el(),body:el(),addEventListener(){},getElementById:get},window:{addEventListener:(name,fn)=>events[name]=fn,scrollTo(){}},navigator:{},history,location,FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true});
for(const f of ['engine.js','coachstats.js','report.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
const run=s=>vm.runInContext(s,ctx);
const screen=p=>assert.equal(run('page'),p);
const open=()=>run('dialog.open');

run("render=()=>{};navigate('stats');coachStatsHome();$('#statsNew').onclick()");
assert(open());assert(run("modal.innerHTML.includes('Nuevo seguimiento')&&!modal.innerHTML.includes('stMode')&&!modal.innerHTML.includes('Complejo')"));
for(const [k,v] of Object.entries({NameA:'Club Norte',NameB:'Club Sur',ColorA:'#04799e',ColorB:'#a62c35',RosterA:'3, 5, 7',RosterB:'',Format:'6x6',Number:'1',Target:'3',Serve:'A'}))get('#st'+k).value=v;
run("$('#stStart').onclick()");screen('statslive');assert.equal(run('statsActive().mode'),'simple');assert(!open());run("coachStatsLive()");assert(run("app.innerHTML.includes('Club Norte')"));
const click=(s,k,v)=>{const b=dataButtons.get(s).find(x=>x.dataset[k]===v);assert(b,s+' '+v);b.onclick()};
click('[data-stats-point]','statsPoint','A');assert(run("app.innerHTML.includes('Punto Club Norte')"));click('[data-stats-action]','statsAction','ace');click('[data-stats-dorsal]','statsDorsal','3');flush();assert.equal(run("RotaCoachStats.counts(statsActive().sets,'A',3).values.ace"),1);
click('[data-stats-point]','statsPoint','B');click('[data-stats-action]','statsAction','attack');get('#statsDorsal').value='14';run("$('#statsDorsalSave').onclick()");flush();assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B',14).positive"),1);
const persisted=JSON.parse(memory.get('rotacyl:v1:coachStatsV1'));assert.equal(persisted.sessions[0].sets[0].events.length,2);
run("$('#statsOpenSummary').onclick()");click('[data-stats-tab]','statsTab','players');click('[data-stats-side]','statsSide','B');assert(run("modal.innerHTML.includes('Dorsal 14')"));
run("closeModal()");flush();run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B',14).positive"),0);
click('[data-stats-point]','statsPoint','A');click('[data-stats-point]','statsPoint','A');run("$('#statsNext').onclick()");assert(open());get('#statsNextServe').value='B';get('#statsNextTarget').value='15';run("$('#statsStartNext').onclick()");flush();
assert.equal(run("RotaCoachStats.current(statsActive()).number"),2);assert.equal(run("RotaCoachStats.current(statsActive()).target"),15);
back();screen('stats');assert(!exited);assert.equal(run("statsBook.sessions.length"),1);
console.log('PASS coach stats UI: setup, player action, storage, undo, next set and browser back');
run("navigate('statslive');coachStatsLive();const beforeStats=JSON.stringify(statsActive());const savedWriter=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};statsChange(x=>RotaCoachStats.point(x,'A'));assert.equal(JSON.stringify(statsActive()),beforeStats);localStorage.setItem=savedWriter");
assert(!memory.has('rotacyl:v1:recovery'));assert(!memory.has('rotacyl:v1:match'));
console.log('PASS coach stats storage failure rolls back; referee storage untouched');
click('[data-stats-point]','statsPoint','A');assert(run("app.innerHTML.includes('Error de colocación')&&app.innerHTML.includes('Error de defensa')&&!app.innerHTML.includes('Tarjeta roja')"));
run("$('#statsOther').onclick()");click('[data-stats-extra]','statsExtra','redCard');assert(run("modal.innerHTML.includes('Responsable · Club Sur')&&modal.innerHTML.includes('Cuerpo técnico')"));
run("$('#statsStaff').onclick()");flush();assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B','staff').sanctions"),1);assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B').negative"),0);
run("$('#statsOpenSummary').onclick()");click('[data-stats-tab]','statsTab','players');click('[data-stats-side]','statsSide','B');assert(run("modal.innerHTML.includes('Rojas')&&modal.innerHTML.includes('Cuerpo técnico')&&modal.innerHTML.includes('>CT<')"));
run("closeModal()");flush();run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B','staff').sanctions"),0);console.log('PASS expanded catalogue, sanction staff UI, separate statistics and undo');
run("$('#statsMore').onclick()");assert(run("!modal.innerHTML.includes('statsSwitchMode')&&!modal.innerHTML.includes('complejo')"));run('closeModal()');flush();
// A previously saved complex match stays intact, but uses the simple interface only.
run("statsActive().mode='complex';coachStatsLive();$('#statsCourt').onclick()");assert(run("modal.innerHTML.includes('statsZoneA1')&&!modal.innerHTML.includes('statsZoneB1')"));run('closeModal()');flush();
const beforePts=run('RotaCoachStats.current(statsActive()).events.length');click('[data-stats-point]','statsPoint','B');click('[data-stats-action]','statsAction','ace');get('#statsDorsal').value='14';run("$('#statsDorsalSave').onclick()");flush();click('[data-stats-action]','statsAction','receiveError');assert(!open());assert.equal(run('RotaCoachStats.current(statsActive()).events.length'),beforePts+1);assert.equal(run('RotaCoachStats.current(statsActive()).events.at(-1).linked'),null);assert.equal(run('statsActive().mode'),'complex');
click('[data-stats-timeout]','statsTimeout','A');assert.equal(run("RotaCoachStats.court(statsActive(),'A').timeouts"),1);run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.court(statsActive(),'A').timeouts"),0);
click('[data-stats-change]','statsChange','B');run("$('#statsSubCount').onclick()");flush();assert.equal(run("RotaCoachStats.court(statsActive(),'B').changes"),1);
run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.court(statsActive(),'B').changes"),0);console.log('PASS complex mode hidden in setup and menu, existing match safe, own court only, timeout and change undo');
