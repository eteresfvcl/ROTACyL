const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const els=new Map(),jobs=new Map(),storage=new Map();let sequence=0,randomCalls=0,reduced=false,seed=0;
function element(){const classes=new Set(),props={},attrs={};return {style:{setProperty(k,v){props[k]=v},props},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle(k,v){v?classes.add(k):classes.delete(k)},contains:k=>classes.has(k)},attrs,setAttribute(k,v){attrs[k]=v},addEventListener(){},focus(){},scrollIntoView(){},textContent:'',value:'',open:false,hidden:false,innerHTML:'',disabled:false,showModal(){this.open=true},close(){this.open=false}}}
const get=s=>{if(!els.has(s))els.set(s,element());return els.get(s)};
const runTimers=()=>{for(const [id,fn] of [...jobs]){jobs.delete(id);fn()}};
const ctx=vm.createContext({console,assert,Date,TextEncoder,Uint32Array,crypto:{getRandomValues(a){randomCalls++;a[0]=seed;return a}},setSeed:n=>{seed=n},calls:()=>randomCalls,setReduced:v=>reduced=v,runTimers,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{querySelector:get,querySelectorAll(){return[]},documentElement:element(),body:element(),addEventListener(){},getElementById:get},window:{addEventListener(){},scrollTo(){},matchMedia:()=>({matches:reduced})},navigator:{},location:{protocol:'file:'},FVCL_LOGO:'data:image/png;base64,LOGO',setInterval(){},clearInterval:id=>jobs.delete(id),setTimeout:fn=>{jobs.set(++sequence,fn);return sequence},clearTimeout:id=>jobs.delete(id),confirm:()=>true});
for(const f of ['engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
vm.runInContext(`
showModal=html=>{clearInterval(timer);timer=null;dialog.open=true;modal.innerHTML=html;$('#flipCoin').disabled=false};
closeModal=()=>{clearInterval(timer);timer=null;dialog.open=false};
let count={FVCL:0,ROTACyL:0};for(let n=0;n<4096;n++)count[coinFace(n)]++;
assert.equal(count.FVCL,2048);assert.equal(count.ROTACyL,2048);
assert.equal(coinFace(0xffffffff),'ROTACyL');assert.equal(coinFace(0xfffffffe),'FVCL');
console.log('PASS coin outcome uses one unbiased random bit');
tossGame();assert(modal.innerHTML.includes('coin-front'));assert(modal.innerHTML.includes('data:image/png;base64,LOGO'));assert(modal.innerHTML.includes('icon-512-v150.png'));assert(!modal.innerHTML.includes('Piedra'));
setSeed(1);$('#flipCoin').onclick();assert($('#flipCoin').disabled);assert($('#tossCoin').classList.contains('coin-spinning'));assert.equal(calls(),1);$('#flipCoin').onclick();assert.equal(calls(),1);runTimers();
assert.equal($('#coinStatus').textContent,'Resultado: ROTACyL');assert.equal($('#tossCoin').attrs['data-face'],'ROTACyL');assert.equal($('#tossCoin').style.props['--coin-angle'],'180deg');assert(!$('#flipCoin').disabled);
setSeed(0);$('#flipCoin').onclick();runTimers();assert.equal($('#coinStatus').textContent,'Resultado: FVCL');assert.equal($('#tossCoin').style.props['--coin-angle'],'0deg');assert.equal(calls(),2);
console.log('PASS coin both faces, matching animation/result and no duplicate toss');
setReduced(true);setSeed(1);$('#flipCoin').onclick();assert(!$('#flipCoin').disabled);assert.equal($('#coinStatus').textContent,'Resultado: ROTACyL');assert(!$('#tossCoin').classList.contains('coin-spinning'));
console.log('PASS reduced motion reveals result instantly');
setReduced(false);setSeed(0);$('#flipCoin').onclick();closeModal();runTimers();assert.equal($('#coinStatus').textContent,'Lanzando la moneda…');assert(!dialog.open);
console.log('PASS closing during animation cancels safely');
let m=E.newMatch({competition:'Amistoso',format:'6x6',serve:'A',left:'A'});assert(refereeTossButton(m).includes('preCoin'));m.number=2;assert.equal(refereeTossButton(m),'');m.number=5;m.sets={A:2,B:2};assert(refereeTossButton(m).includes('preCoin'));
console.log('PASS pre-set toss access only when a draw is needed');
`,ctx);
