/* native browser test: local CI server, no user data or real network */
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
require('../engine.js');const E=globalThis.RotaEngine,S=require('../coachstats.js');
const BASE='http://127.0.0.1:8765/',prefix='rotacyl:v1:';
const team={id:'ci-team',name:'Equipo de prueba',roster:[1,2,3,4,5,6,7],liberos:[7],color:'#079ac8',libColor:'#151515'};
function match(created,finished=false){const m=E.newMatch({competition:'Amistoso',format:'6x6',serve:'A',left:'A'});m.created=created;for(const side of ['A','B'])E.accept(m,{app:'ROTACyL',v:1,side,set:1,name:'Equipo '+side,roster:[1,2,3,4,5,6,7],line:[1,2,3,4,5,6],liberos:[7],captain:1,color:'#079ac8',libColor:'#151515'});E.start(m,'A','A');E.point(m,'A');if(finished)E.finishMatch(m);return m}
const stat=S.newSession({nameA:'Equipo de prueba',nameB:'Rival de prueba',serve:'A',number:1,target:25,rosterA:team.roster});stat.id='ci-session';
const fixture={teams:[team],coachStatsV1:{sessions:[stat],activeId:null},archive:[match(5,true)],lastEmail:'test@example.invalid'};
async function smoke(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext(),p=await c.newPage();p.on('pageerror',e=>console.error(name,'page error',e.message));
  await p.goto(BASE+'browser-smoke.html');await p.locator('#run').click();
  await p.waitForFunction(()=>document.querySelector('#run')&&!document.querySelector('#run').disabled,{},{timeout:20000});
  const result=await p.locator('#result').innerText();assert(result.includes('Todas las pruebas del navegador superadas.'),name+': '+result);console.log(name+' PASS native IndexedDB smoke');
 }finally{await b.close()}
}
async function appTest(){
 const b=await chromium.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.addInitScript(({fixture,prefix})=>{if(!localStorage.getItem('rotacyl-ci-fixture')){for(const [k,v] of Object.entries(fixture))localStorage.setItem(prefix+k,JSON.stringify(v));localStorage.setItem('rotacyl-ci-fixture','1')}},{fixture,prefix});
  await p.goto(BASE);await p.locator('#backupSettings').click();await p.locator('#enableStorage').click();await p.locator('#storageConsent').check();await p.locator('#storageActivate').click();
  await p.waitForFunction(()=>globalThis.RotaDataCtl?.mode==='expanded'&&!!document.querySelector('#backupSettings'),{},{timeout:20000});
  assert.equal(await p.evaluate(()=>localStorage.getItem('rotacyl:v1:teams')),null);
  assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:teams'))[0].name),team.name);
  await p.locator('#backupSettings').click();assert((await p.locator('#modal').innerText()).includes('Almacenamiento ampliado activo'));await p.locator('#modalClose').click();
  // Coach opens the original session, records a point, verifies durable save.
  await p.locator('#coachEntry').click();await p.locator('#coachStatsHomeEntry').click();await p.locator('[data-stats-open="ci-session"]').click();
  await p.locator('[data-stats-point="A"]').click();await p.waitForFunction(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:coachStatsV1')).sessions[0].sets[0].events.length===1);
  await p.evaluate(()=>RotaDataStorage.flush());await p.reload();
  await p.waitForFunction(()=>globalThis.RotaDataCtl?.mode==='expanded'&&!!document.querySelector('[data-stats-point="A"]'));
  assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:coachStatsV1')).sessions[0].sets[0].events.length),1);
  console.log('PASS actual coach point, reload, retained history');
  // Open the existing archived referee report, then create an active
  // synthetic fixture with the actual referee engine and click the UI.
  await p.locator('#home').click();await p.locator('#refEntry').click();await p.locator('[data-archive="0"]').click();await p.locator('#refBack').click();
  await p.evaluate(m=>{replaceMatch(m);navigate('live')},match(12,false));
  const controls=await p.locator('[data-point]').count();if(!controls)throw Error('Missing referee point controls');
  await p.locator('[data-point="A"]').click();await p.waitForFunction(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:recovery')).match.set.score.A===2);
  await p.evaluate(()=>RotaDataStorage.flush());await p.reload();await p.waitForFunction(()=>globalThis.RotaDataCtl?.mode==='expanded'&&!!document.querySelector('[data-point="A"]'));
  assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:recovery')).match.set.score.A),2);
  console.log('PASS actual referee point, reload, retained archive');
  await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await p.reload();await p.waitForFunction(()=>globalThis.RotaDataCtl?.mode==='expanded'&&!!document.querySelector('[data-point="A"]'),{},{timeout:15000});
  assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:recovery')).match.set.score.A),2);
  assert.deepEqual(errors,[]);console.log('PASS actual offline restart and no browser errors');
 }finally{await b.close()}
}
(async()=>{await smoke(chromium,'Chromium');await smoke(webkit,'WebKit');await appTest()})().catch(e=>{console.error(e);process.exitCode=1});
