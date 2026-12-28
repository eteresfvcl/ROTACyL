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
for(const f of ['engine.js','crests.js','coachstats.js','coachreport.js','report.js','backup.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
const run=s=>vm.runInContext(s,ctx);
const screen=p=>assert.equal(run('page'),p);
const open=()=>run('dialog.open');


(async()=>{
 run("navigate('home');home();$('#backupSettings').onclick()");assert(open());assert(run("modal.innerHTML.includes('Copias y privacidad')"));
 run("$('#backupCreate').onclick()");get('#backupProtected').checked=true;get('#backupPass').value='12345678';get('#backupPassAgain').value='different';
 await run("$('#backupPrepare').onclick()");assert.match(get('#backupCreateMessage').textContent,/repítela/);
 get('#backupProtected').checked=false;get('#backupProtected').onchange();assert.equal(get('#backupPassFields').hidden,true);
 await run("$('#backupPrepare').onclick()");assert(run("modal.innerHTML.includes('Copia preparada')&&modal.innerHTML.includes('Descargar archivo')&&modal.innerHTML.includes('adjúntala')"));
 run("$('#backupBack').onclick()");assert(run("modal.innerHTML.includes('Recuperar copia de seguridad')"));
 const data={teams:[{id:'one',name:'Equipo de prueba',roster:[1,2,3,4,5,6],liberos:[],color:'#079ac8',libColor:'#151515'}]};
 const file=new File([JSON.stringify({app:'ROTACyL',type:'full-backup',version:1,created:new Date().toISOString(),data})],'test.json',{type:'application/json'});
 ctx.testFile=file;await run("backupRead(testFile)");assert(run("modal.innerHTML.includes('Comprobar copia')"));
 await run("$('#backupPreview').onclick()");assert(run("modal.innerHTML.includes('1 registro nuevo')"));run("$('#backupApply').onclick()");assert.equal(run('teams[0].name'),'Equipo de prueba');assert.equal(JSON.parse(memory.get('rotacyl:v1:teams'))[0].name,'Equipo de prueba');console.log('PASS backup home, password mismatch, download fallback, preview and restore UI');
})().catch(e=>{console.error(e);process.exitCode=1});
