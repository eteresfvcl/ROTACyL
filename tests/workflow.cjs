const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const elements=new Map(),storage=new Map();let seq=0,modalHTML='';
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},textContent:'',value:'',open:false,close(){},focus(){},scrollIntoView(){},checkValidity(){return true},querySelector(){return el()}});
const context=vm.createContext({console,document:{querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},documentElement:el(),addEventListener(){},querySelectorAll(){return[]},body:el()},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},navigator:{},location:{protocol:'file:'},FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true,assert});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8').replace(/render\(\);\s*$/,''),context);
vm.runInContext(`
let html='',count=0;
render=()=>{};closeModal=()=>{};toast=()=>{};showModal=s=>{html=s};
function payload(t='A',set=1){return {app:'ROTACyL',v:1,format:'6x6',side:t,set,name:'Equipo '+t,roster:[1,2,3,4,5,6,7,8],liberos:[8],captain:1,line:[1,2,3,4,5,6],color:'#079ac8',libColor:'#151515'}}
function init(){match=E.newMatch({competition:'Copa de España',format:'6x6',nameA:'LOCAL',nameB:'VISITANTE',quick:true,serve:'A',left:'A'});undo=[]}
function t(name,fn){fn();count++;console.log('PASS',name)}
function scan(t,p){scanDialog(t);$('#qrText').value=E.encode(p);$('#readText').onclick()}
t('QR real handler updates meta and draft and removes stale pending',()=>{init();match.manualPending={A:quickPending('A')};scan('A',payload());assert.equal(match.meta.nameA,'Equipo A');assert.equal(quickPending('A').roster.length,8);assert.equal(match.manualPending.A,undefined)});
t('Edit QR rotation preserves other data & undo',()=>{let d=quickPending('A');d.line=[2,1,3,4,5,6];quickSavePending('A',d);assert.equal(match.draft.A.line[0],2);assert.equal(match.draft.A.captain,1);assert.equal(match.draft.A.liberos[0],8);assert.equal(undo.length,2);undoAction();assert.equal(match.draft.A.line[0],1)});
t('Green assigned & disabled yellow libero',()=>{quickZone('A',2);assert(html.includes('Z1'));assert(html.includes('LÍBERO'));assert(html.includes('disabled'))});
t('Manual edit after set one uses previous team name',()=>{scan('B',payload('B'));E.start(match,'A','A');for(let i=0;i<25;i++)E.point(match,'A');E.closeSet(match);let d=quickPending('A');d.line=[1,2,3,4,5,6];quickSavePending('A',d);assert.equal(match.draft.A.name,'Equipo A')});
t('Partial preparation reset when changing competition',()=>{init();let d=quickPending('A');d.roster=[1,2,3,4,5,6];quickSavePending('A',d);assert(hasPreparation(match));act(()=>applyCompetition(match,'Copa de España 2026 · Alevín femenino A'));assert(!hasPreparation(match));assert.equal(match.meta.format,'4x4');assert.equal(quickPending('A').line.length,4);assert.equal(match.meta.lastSetPoints,15)});
t('Storage full rolls back score and undo history',()=>{init();scan('A',payload());scan('B',payload('B'));E.start(match,'A','A');persist();const n=undo.length,save=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};assert.equal(act(()=>E.point(match,'A')),false);assert.equal(match.set.score.A,0);assert.equal(undo.length,n);assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:recovery')).match.set.score.A,0);localStorage.setItem=save});
t('Storage full rolls back manual lineup and preserves QR',()=>{init();scan('A',payload());let d=quickPending('A');d.line=[2,1,3,4,5,6];const save=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};quickSavePending('A',d);assert.equal(match.draft.A.line[0],1);localStorage.setItem=save});
t('New pre-set shows interval after closing a set',()=>{init();scan('A',payload());scan('B',payload('B'));E.start(match,'A','A');for(let i=0;i<25;i++)E.point(match,'A');E.closeSet(match);quickPreSet();assert(app.innerHTML.includes('id="intervalClock"'));assert(app.innerHTML.includes('Convocados fijados'))});
t('Competition teams present in selection, plus manual fallback',()=>{init();applyCompetition(match,'Copa de España 2026 · Alevín femenino A');const field=manualTeamField(match,'A',null,null);assert(field.includes('VCV CERVANTES'));assert(field.includes('Otro equipo'))});
console.log('TOTAL',count);
`,context);
