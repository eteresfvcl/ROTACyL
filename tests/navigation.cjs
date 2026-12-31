const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),elements=new Map(),events={},memory=new Map();
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},prepend(){},close(){this.open=false},showModal(){this.open=true},open:false,hidden:false,textContent:'',innerHTML:''});
const get=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};
const base='file:///index.html';
let entries=[null],urls=[base],position=0,pending=null,exited=false,hashOnly=false;
const location={protocol:'file:',get href(){return urls[position]},get hash(){return this.href.includes('#')?'#'+this.href.split('#')[1]:''}};
const history={get state(){return hashOnly?null:entries[position]},pushState(state,_,hash){entries=entries.slice(0,position+1);urls=urls.slice(0,position+1);entries.push(state);urls.push(base+hash);position++},replaceState(state,_,hash){entries[position]=state;urls[position]=base+hash},back(){this.go(-1)},go(n){pending=position+n}};
function flush(){assert.notEqual(pending,null);const next=pending;pending=null;if(next<0||next>=entries.length){exited=true;return}const old=location.href;position=next;if(!hashOnly)events.popstate({state:history.state});if(old!==location.href)events.hashchange({oldURL:old,newURL:location.href})}
function back(){history.back();flush()}
const ctx=vm.createContext({console,assert,Date,TextEncoder,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},document:{querySelector:get,documentElement:el(),body:el(),addEventListener(){},getElementById:get},window:{addEventListener:(name,fn)=>events[name]=fn,scrollTo(){}},navigator:{},history,location,FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true});
for(const f of ['engine.js','coachstats.js','report.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
const run=s=>vm.runInContext(s,ctx);
const screen=p=>assert.equal(run('page'),p);
const open=()=>run('dialog.open');
run("qrCanvas=()=>({style:{},setAttribute(){}});render=()=>{};armHome();home();$('#shareApp').onclick()");
assert(open());assert(!run("modal.innerHTML.includes('Cerrar')"));back();assert(!open());screen('home');
console.log('PASS QR: único cierre, botón atrás cierra el diálogo y no la aplicación');
run("home();$('#fvclCompetitions').onclick()");
assert(open());
const html=run('modal.innerHTML');
const compUrls=[...html.matchAll(/https:\/\/fvcl\.es\/es\/tournament\/(\d+)\/summary/g)].map(m=>Number(m[1]));
assert.deepEqual(compUrls,[1340439,1343152,1340440,1340423,1340424,1340436,1340437,1340438,1340433,1340434,1343139,1340435,1340430,1340431,1343151,1340432,1340427,1340428,1340429,1340425,1340426]);
assert.equal((html.match(/<details class="fvcl-comp-group">/g)||[]).length,7);
assert.equal((html.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,22);
assert(!html.includes('Copa de España'));assert(!html.includes('Amistoso'));
back();assert(!open());screen('home');assert(!exited);
console.log('PASS competiciones FVCL: 21 URLs oficiales, 7 categorías, pestaña nueva y atrás seguro');

run("$('#shareApp').onclick();$('#modalClose').onclick()");flush();screen('home');assert(!open());
run("coach=coachDraft(null);navigate('line');navigate('coach');openTeam(null)");screen('team');back();screen('coach');back();screen('line');back();screen('home');assert(!open());assert(!exited);
console.log('PASS entrenador: editar equipo → mis equipos → alineación → inicio');
run("navigate('ref');match=E.newMatch({competition:'Copa de España',format:'6x6',serve:'A',left:'A',maxSets:3,setPoints:25,lastSetPoints:15,quick:true});persist();navigate('live');showModal('<h2>Datos</h2>')");screen('live');assert(open());back();screen('live');assert(!open());back();screen('ref');assert(!run('match.finished'));assert.equal(run("JSON.parse(localStorage.getItem('rotacyl:v1:recovery')).match.created"),run('match.created'));back();screen('home');assert(!exited);
console.log('PASS árbitro: diálogo → partido → control arbitral → inicio y partido guardado');
run(`navigate('ref');navigate('live');
for(let i=1;i<=2;i++){for(let t of ['A','B'])E.accept(match,{app:'ROTACyL',v:1,format:'6x6',side:t,set:i,name:'Equipo '+t,roster:[1,2,3,4,5,6],liberos:[],captain:1,line:[1,2,3,4,5,6],color:t==='A'?'#102b4e':'#c62c39',libColor:'#ffffff'});E.start(match,'A','A');for(let n=0;n<25;n++)E.point(match,'A');E.closeSet(match)}
assert.equal(match.finished,true);persist();navigate('report');RotaReport.summaryCanvas=()=>new Promise(()=>{});report();assert(app.innerHTML.indexOf('id="refBack"')<app.innerHTML.indexOf('id="summaryViewport"'));assert(app.innerHTML.includes('Volver a partidos'));const saved=JSON.stringify(match);
$('#mail').onclick();assert.equal(modal.innerHTML.includes('Cerrar'),false);closeModal();`);flush();screen('report');assert.equal(run('JSON.stringify(match)===saved'),true);
run("showModal('<h2>Opciones</h2>')");back();screen('report');assert(!open());back();screen('ref');assert.equal(run('JSON.stringify(match)===saved'),true);
run("navigate('report');report();$('#refBack').onclick()");screen('ref');assert.equal(run('JSON.stringify(match)===saved'),true);
console.log('PASS informe: atrás y Volver a partidos conservan el resultado sin reabrir el set');
run("navigate('report');report();showModal('<h2>Opciones</h2>');navigate('home')");screen('home');back();screen('report');assert(!open());assert.equal(run('JSON.stringify(match)===saved'),true);
console.log('PASS navegar desde un diálogo reemplaza solo su entrada, no la pantalla precedente');
// Returning to the root asks before leaving, without inserting a synthetic
// entry during popstate. A real user click on Continue re-arms Home.
entries=[{rotaNav:3,page:'home',root:true,depth:0},{rotaNav:3,page:'home',depth:1}];urls=[base+'#rotacyl/home/root',base+'#rotacyl/home'];position=1;pending=null;run("page='home'");back();assert(open());assert(run("modal.innerHTML.includes('¿Salir de ROTACyL?')"));screen('home');assert.equal(position,0);run("$('#stayRota').onclick()");assert(!open());assert.equal(position,1);back();assert(open());run("$('#modalClose').onclick()");assert(!open());screen('home');assert(!exited);assert.equal(position,1);
console.log('PASS Inicio pregunta sin insertar entradas desde popstate; cancelar re-arma en una interacción');
// Explicit close can be followed immediately by navigation, without a race.
run("navigate('ref');showModal('<h2>Datos</h2>');closeModal();navigate('report')");assert.equal(run('page'),'ref');flush();screen('report');assert(!open());
console.log('PASS transición después de cerrar un diálogo espera al popstate');
// Safari/WebViews may emit hashchange without popstate. Real fragments
// restore the previous screen without relying on a synthetic history.state.
run("navigate('home');navigate('ref');navigate('live');showModal('<h2>Datos</h2>')");assert(open());assert(location.hash.endsWith('/dialog'));
hashOnly=true;back();assert(!open());screen('report'); // finished match resolves live to report
back();screen('ref');back();screen('home');hashOnly=false;
console.log('PASS navegación con solo hashchange y sin history.state');
run("navigate('ref');navigate('report');$('#appBack').onclick()");flush();screen('ref');
console.log('PASS flecha de retorno dentro de la app');
// Reload a valid saved report; do not restore a previously open modal.
run("navigate('report');showModal('<h2>Opciones</h2>');closeModal({skipHistory:true});initNavigation()");screen('report');assert(!open());assert(!location.hash.endsWith('/dialog'));
console.log('PASS recarga recupera pantalla válida sin restaurar diálogos antiguos');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
assert(css.includes('--court-defense:#102b4e'));assert(css.includes('--court-attack:#04799e'));assert(css.includes('--court-lines:#b7e3ef'));assert(css.includes('.court.mini-court,.matchlive .court.mini-court{background:var(--court-defense)}'));assert(css.includes('.coach-court.mini-formation{background:var(--court-defense)}'));assert(css.includes('.court .player.serving,.matchlive .player.serving{outline:3px solid #facc15'));
console.log('PASS estilos institucionales y variantes minivóley/saque presentes');
