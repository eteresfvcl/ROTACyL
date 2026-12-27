const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),elements=new Map(),events={},memory=new Map();
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},prepend(){},close(){this.open=false},showModal(){this.open=true},open:false,hidden:false,textContent:'',innerHTML:''});
const get=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};
const ctx=vm.createContext({console,assert,Date,TextEncoder,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{querySelector:get,documentElement:el(),body:el(),addEventListener(){},getElementById:get},window:{addEventListener:(name,fn)=>events[name]=fn,scrollTo(){}},navigator:{},history:{state:null,pushState(state){this.state=state},go(){throw Error('No debe salir de ROTACyL')}},location:{protocol:'file:',href:'file:///index.html'},FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true});
for(const f of ['engine.js','report.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
vm.runInContext(`
qrCanvas=()=>({style:{},setAttribute(){}});render=()=>{};
home();$('#shareApp').onclick();
assert.equal(dialog.open,true);assert.equal(modal.innerHTML.includes('shareAppQR'),true);assert.equal(modal.innerHTML.includes('Cerrar'),false);$('#modalClose').onclick();assert.equal(dialog.open,false);
console.log('PASS QR de inicio solo tiene el cierre general');
match=E.newMatch({competition:'Copa de España',format:'6x6',serve:'A',left:'A',maxSets:3,setPoints:25,lastSetPoints:15});
for(let i=1;i<=2;i++){for(let t of ['A','B'])E.accept(match,{app:'ROTACyL',v:1,format:'6x6',side:t,set:i,name:'Equipo '+t,roster:[1,2,3,4,5,6],liberos:[],captain:1,line:[1,2,3,4,5,6],color:t==='A'?'#102b4e':'#c62c39',libColor:'#ffffff'});E.start(match,'A','A');for(let n=0;n<25;n++)E.point(match,'A');E.closeSet(match)}
assert.equal(match.finished,true);
RotaReport.summaryCanvas=()=>new Promise(()=>{});
page='report';report();assert(app.innerHTML.indexOf('id="refBack"')<app.innerHTML.indexOf('id="summaryViewport"'));assert(app.innerHTML.includes('Volver a partidos'));const saved=JSON.stringify(match);
$('#mail').onclick();assert.equal(modal.innerHTML.includes('Cerrar'),false);closeModal();
$('#refBack').onclick();assert.equal(page,'ref');assert.equal(JSON.stringify(match),saved);
console.log('PASS botón Volver a partidos visible antes del resumen, conserva el resultado');
page='report';report();showModal('<h2>Opciones</h2>');`,ctx);
events.popstate();assert.equal(vm.runInContext('page',ctx),'report');assert.equal(vm.runInContext('dialog.open',ctx),false);
events.popstate();assert.equal(vm.runInContext('page',ctx),'ref');assert.equal(vm.runInContext('JSON.stringify(match)===saved',ctx),true);
console.log('PASS atrás cierra primero el diálogo; retroceso desde informe vuelve a partidos sin salir ni modificarlo');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
assert(css.includes('--court-defense:#102b4e'));assert(css.includes('--court-attack:#04799e'));assert(css.includes('--court-lines:#b7e3ef'));assert(css.includes('.court.mini-court,.matchlive .court.mini-court{background:var(--court-defense)}'));assert(css.includes('.coach-court.mini-formation{background:var(--court-defense)}'));assert(css.includes('.court .player.serving,.matchlive .player.serving{outline:3px solid #facc15'));
console.log('PASS estilos institucionales y variantes minivóley/saque presentes');
