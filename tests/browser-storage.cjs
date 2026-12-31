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
  await p.goto(BASE);await p.locator('#backupSettings').waitFor();
  await p.evaluate(()=>{let s=RotaAcademy.start(RotaAcademy.empty(),{mode:'exam',topic:'rotation'});for(let i=0;i<8;i++)s=RotaAcademy.answer(s,i,0);RotaDataStorage.setItem('rotacyl:v1:academyV1',JSON.stringify(RotaAcademy.finish(s)))});
  await p.locator('#backupSettings').click();await p.locator('#enableStorage').click();await p.locator('#storageConsent').check();await p.locator('#storageActivate').click();
  await p.waitForFunction(()=>globalThis.RotaDataCtl?.mode==='expanded'&&!!document.querySelector('#backupSettings'),{},{timeout:20000});
  assert.equal(await p.evaluate(()=>localStorage.getItem('rotacyl:v1:teams')),null);assert.equal(await p.evaluate(()=>RotaAcademy.progress(JSON.parse(RotaDataStorage.getItem('rotacyl:v1:academyV1'))).medals.rotation),'gold');assert.equal(await p.evaluate(()=>localStorage.getItem('rotacyl:v1:academyV1')),null);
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
// Debug-only screenshots use synthetic data and are emitted in chunks for CI visual review.
async function visual(p,label){if(process.env.ROTACYL_SCREENSHOTS!=='1')return;const b=(await p.screenshot({type:'jpeg',quality:70})).toString('base64');for(let i=0;i<b.length;i+=4000)console.log('ROTA_VISUAL '+label+' '+String(i/4000).padStart(3,'0')+' '+b.slice(i,i+4000))}
async function preparationTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  assert.equal(await p.locator('#tossGame').count(),0);
  await p.evaluate(()=>{coach=coachDraft({name:'Equipo de prueba',format:'6x6',roster:[1,2,3,4,5,6,7],captain:1,liberos:[7]});coach.competition='CRE Cadete Femenino Liga Oro';coach.line=[1,2,3,4,5,6];saveCoach();navigate('line')});
  assert.equal(await p.locator('#coachSetter option').count(),7);
  assert((await p.locator('#coachRoles').textContent()).includes('Capitana'));
  assert((await p.locator('#coachSetterField').innerText()).includes('Colocadora'));
  await p.locator('#coachSetter').selectOption('1');assert.equal(await p.locator('.coach-setter-diamond').count(),1);
  await p.locator('.tactical-roles summary').click();await p.locator('[data-tactical-role="coach"][data-dorsal="3"]').selectOption('C');
  assert.equal(await p.locator('.coach-setter-diamond').count(),2);assert.equal(await p.locator('#coachSetter').inputValue(),'1');
  await p.locator('[data-tactical-role="coach"][data-dorsal="2"]').selectOption('U');assert((await p.evaluate(()=>coach.roles[2]))==='U');
  await p.locator('[data-tactical-role="coach"][data-dorsal="4"]').selectOption('M');await p.locator('[data-tactical-role="coach"][data-dorsal="4"]').selectOption('');assert.equal(await p.evaluate(()=>coach.roles[4]),undefined);

  await p.locator('#rotateCoachForward').click();assert.equal(await p.locator('#coachSetter').inputValue(),'1');
  await p.locator('#nextCoachSet').click();assert.equal(await p.locator('#coachSetter').inputValue(),'1');
  await p.locator('#coachSet').selectOption('1');assert.equal(await p.locator('#coachSetter').inputValue(),'1');
  await p.locator('#coachStatsEntry').click();assert.equal(await p.locator('#coachTrackTarget').count(),0);assert.equal(await p.locator('#coachTrackSetter').count(),0);
  await p.locator('#coachTrackServe').selectOption('A');await p.locator('#coachTrackStart').click();
  await p.locator('#statsCourt').waitFor();assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').setter),1);assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').roles[3]),'C');assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').roles[2]),'U');
  assert.equal(await p.evaluate(()=>RotaCoachStats.current(statsActive()).target),25);assert((await p.locator('#statsCourt').innerText()).includes('R6'));
  assert.deepEqual(errors,[]);console.log('PASS '+name+' initial setter, women’s labels, remembered rotation, automatic target, no home coin');
 }finally{await b.close()}
}
async function liberoTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  await p.evaluate(()=>{coach=coachDraft({name:'Equipo Infantil',format:'6x6',roster:[1,2,3,4,5,6,7],captain:1,liberos:[7]});coach.competition='CRE Infantil Femenino Liga Oro';coach.line=[1,2,3,4,5,6];saveCoach();navigate('line')});
  assert.equal(await p.locator('#lib1, #lib2, #libColor').count(),0);
  assert.equal(await p.locator('[data-zone="1"] option[value="7"]').count(),1);
  await p.locator('#coachStatsEntry').click();await p.locator('#coachTrackServe').selectOption('A');await p.locator('#coachTrackStart').click();
  await p.locator('#statsCourt').click();assert.equal(await p.locator('#statsLibsA').count(),0);
  assert.equal(await p.locator('#statsZoneA1 option[value="7"]').count(),1);
  await p.locator('#modalClose').click();
  await p.evaluate(()=>{const m=E.newMatch({competition:'CRE Infantil Masculino',format:'6x6',quick:true,nameA:'LOCAL',nameB:'VISITANTE',serve:'A',left:'A'});m.manualPending={A:{app:'ROTACyL',v:1,side:'A',format:'6x6',set:1,name:'LOCAL',roster:[1,2,3,4,5,6,7],captain:1,liberos:[7],line:[1,2,3,4,5,6],color:'#079ac8',libColor:'#151515'}};replaceMatch(m);navigate('live');quickSettings('A')});
  assert.equal(await p.locator('#qLib1,#qLib2,#qLibColor').count(),0);
  await p.locator('#qSave').click();
  assert.equal(await p.evaluate(()=>match.draft.A.liberos.length),0);
  await p.evaluate(()=>manualLineup('A'));assert.equal(await p.locator('#manualLib1,#manualLib2,#manualLibColor').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS '+name+' Infantil no libero controls in initial lineup, tracking, referee quick and manual; prior roster retained');
 }finally{await b.close()}
}
async function modesTest(){
 const b=await chromium.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  for(const format of ['6x6','4x4']){
   const size=format==='4x4'?4:6;
   // Create a valid new match with the actual UI's default tracking mode.
   await p.evaluate(({format,size})=>{const roster=Array.from({length:size+1},(_,i)=>i+1),m=RotaCoachStats.newSession({nameA:'Equipo de prueba',nameB:'Rival de prueba',format,number:1,serve:'B',target:25,rosterA:roster,trackingMode:'simple'});RotaCoachStats.setLine(m,'A',roster.slice(0,size));const next=E.clone(statsBook);next.sessions.push(m);next.activeId=m.id;statsSave(next);navigate('statslive')},{format,size});
   assert.equal(await p.locator('.stats-preview-player').count(),size);
   const court=await p.locator('.stats-court-preview').evaluate(el=>({width:el.clientWidth,height:el.clientHeight,shared:el.matches('.formation.coach-court'),mini:el.classList.contains('mini-formation'),net:!!el.querySelector('.net')}));
   assert(court.shared&&court.net&&court.mini===(format==='4x4')&&court.height>=court.width/1.5,format+' corporate court geometry '+JSON.stringify(court));
   if(format==='6x6'){const alignment=await p.locator('.stats-court-preview').evaluate(el=>({line:el.getBoundingClientRect().top+el.clientHeight/3+3.333,front:el.querySelector('.stats-preview-z4 .stats-preview-player').getBoundingClientRect().bottom}));assert(alignment.front<=alignment.line+2,'Front row crosses the attack line '+JSON.stringify(alignment))}
   assert.equal(await p.locator('[data-stats-action]').count(),0);
   assert((await p.locator('#statsCourt').innerText()).includes('Giro 1'));
   await p.locator('#statsCourt').click();await p.locator('#statsSetterA').selectOption('1');await p.locator('[data-save-court="A"]').click();
   assert((await p.locator('#statsCourt').innerText()).includes('R1'));assert.equal(await p.locator('.stats-preview-setter').count(),1);
   assert.equal(await p.locator('.stats-preview-serving').count(),0);
   const diamond=await p.locator('.stats-preview-setter').evaluate(el=>({shape:getComputedStyle(el,'::before').transform,outline:getComputedStyle(el,'::before').outlineStyle,number:el.textContent}));
   assert.notEqual(diamond.shape,'none');assert.equal(diamond.outline,'none');assert.equal(diamond.number,'1');
   await p.locator('[data-stats-timeout="A"]').click();assert.equal(await p.locator('#clock').innerText(),'00:30');await p.waitForFunction(()=>document.querySelector('#clock')?.textContent==='00:29');await p.locator('#timeEnd').click();
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').timeouts),1);
   await p.locator('[data-stats-point="A"]').click();
   assert((await p.locator('#statsCourt').innerText()).includes('R'+size));
   assert.equal(await p.locator('.stats-preview-serving').innerText(),'2');assert.equal(await p.locator('.stats-preview-setter').innerText(),'1');assert.equal(await p.locator('.stats-preview-serving.stats-preview-setter').count(),0);
   // The setter can also be the server: these visual cues must coexist.
   await p.locator('#statsCourt').click();await p.locator('#statsSetterA').selectOption('2');await p.locator('[data-save-court="A"]').click();
   assert.equal(await p.locator('.stats-preview-serving.stats-preview-setter').innerText(),'2');assert.equal(await p.locator('.stats-preview-setter').count(),2);
   assert.equal(await p.locator('.stats-preview-serving.stats-preview-setter').evaluate(el=>getComputedStyle(el,'::before').outlineColor),'rgb(250, 204, 21)');
   await p.locator('#statsCourt').click();await p.locator('#statsSetterA').selectOption('1');await p.locator('[data-save-court="A"]').click();
assert.equal(await p.evaluate(()=>RotaCoachStats.current(statsActive()).pending),false);
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').line[0]),2);
   // Direct substitution in the pitch: two taps, actual player and score, then undo.
   await p.locator('[data-stats-court-dorsal="2"]').click();
   await p.locator('[data-stats-sub-in="'+(size+1)+'"]').click();
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').line[0]),size+1);
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').changes),1);
   assert.equal(await p.evaluate(()=>RotaCoachStats.summary(RotaCoachStats.current(statsActive()),statsActive().format).score.A),1);
   await p.locator('#statsUndo').click();
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').line[0]),2);
   assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').changes),0);
   // Generic change: outgoing + incoming, no dropdowns.
   await p.locator('[data-stats-change="A"]').click();await p.locator('[data-stats-sub-out="2"]').click();
   await p.locator('[data-stats-sub-in="'+(size+1)+'"]').click();assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').changes),1);
   await p.locator('#statsUndo').click();assert.equal(await p.evaluate(()=>RotaCoachStats.court(statsActive(),'A').changes),0);
   await p.locator('#statsMode').click();assert.equal(await p.getByRole('button',{name:/Experto/}).isEnabled(),false);
   await p.locator('[data-tracking-mode="advanced"]').click();await p.locator('[data-stats-action="attack"]').waitFor();
   assert.deepEqual(await p.locator('.stats-quicknav button').allTextContents(),['Deshacer','Informe','Más']);
   assert.equal(await p.locator('#statsOpenSummary').isVisible(),true);await p.locator('[data-stats-point="A"]').click();await p.locator('[data-stats-action="attack"]').click();
   assert.equal(await p.locator('#statsOnCourt [data-stats-dorsal]').count(),size);
   assert.equal(await p.locator('#statsRestDorsals').isVisible(),false);
   assert.equal(await p.locator('#statsOnCourt [data-stats-dorsal="'+(size+1)+'"]').count(),0);
   await p.locator('#statsRestToggle').click();assert.equal(await p.locator('#statsRestDorsals [data-stats-dorsal="'+(size+1)+'"]').isVisible(),true);
   await p.locator('#statsRestToggle').click();assert.equal(await p.locator('#statsRestDorsals').isVisible(),false);
   await p.locator('[data-stats-dorsal="1"]').click();
   await p.locator('[data-stats-point="B"]').click();await p.locator('#statsOther').click();await p.locator('[data-stats-extra="redCard"]').click();
   await p.locator('#statsRestToggle').click();await p.locator('#statsRestDorsals [data-stats-dorsal="'+(size+1)+'"]').click();
   assert.equal(await p.evaluate(n=>RotaCoachStats.counts(statsActive().sets,'A',n).sanctions,size+1),1);
   await p.reload();await p.locator('#statsMode').waitFor();assert((await p.locator('#statsMode').innerText()).includes('Avanzado'));
   await p.locator('#statsMode').click();await p.locator('[data-tracking-mode="simple"]').click();
   assert.equal(await p.locator('.stats-preview-player').count(),size);
   assert.equal(await p.evaluate(()=>RotaCoachStats.summary(RotaCoachStats.current(statsActive()),statsActive().format).score.A),2);
   assert.equal(await p.evaluate(()=>RotaCoachStats.counts(statsActive().sets,'A',1).positive),1);
   if(format==='6x6')await visual(p,'simple-390');
   await p.setViewportSize({width:320,height:640});
   const fit=await p.evaluate(()=>{const el=document.querySelector('.stats-compact');return {bottom:el.getBoundingClientRect().bottom,width:document.documentElement.scrollWidth,height:innerHeight}});
   assert(fit.bottom<=fit.height+1&&fit.width<=320,format+' simple screen overflow '+JSON.stringify(fit));
   const smallCourt=await p.locator('.stats-court-preview').evaluate(el=>({w:el.clientWidth,h:el.clientHeight,player:el.querySelector('.stats-preview-player').clientWidth}));
   assert(smallCourt.h>=smallCourt.w/1.6&&smallCourt.player>=38,format+' small court proportions '+JSON.stringify(smallCourt));
   await p.locator('#statsMode').click();await p.locator('[data-tracking-mode="advanced"]').click();
   const fit2=await p.evaluate(()=>{const el=document.querySelector('.stats-compact');return {bottom:el.getBoundingClientRect().bottom,width:document.documentElement.scrollWidth,height:innerHeight}});
   if(format==='6x6')await visual(p,'advanced-320');
   assert(fit2.bottom<=fit2.height+1&&fit2.width<=320,format+' advanced screen overflow '+JSON.stringify(fit2));
   await p.setViewportSize({width:390,height:844});
   console.log('PASS '+format+' mode selector, disabled expert, automatic rotation, direct substitutions and undo, unified toolbar, attribution + bench sanction retained, 320×640 no overflow');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
async function identityTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  const comp='CRE Infantil Masculino',teams=E.competitionTeams[comp],date='2027-01-16';
  await p.goto(BASE);await p.locator('#coachEntry').click();await p.locator('#newCoachMatch').click();
  await p.locator('#newCoachCompetition').selectOption(comp);
  await p.locator('#newCoachNameSelect').selectOption(teams[1]);await p.locator('#newRivalNameSelect').selectOption(teams[0]);
  await p.locator('#newCoachOwnSide').selectOption('B');await p.locator('#newCoachEncounterDate').fill(date);await p.locator('#newCoachEncounterRound').fill('8');
  assert((await p.locator('#newCoachEncounterCode').innerText()).includes('20270116'));
  await p.locator('#newCoachPrepare').click();await p.locator('#coachStatsEntry').waitFor();
  const key=await p.evaluate(()=>coach.matchIdentity.key);assert.equal(await p.evaluate(()=>coach.side),'B');
  await p.locator('#coachStatsEntry').click();await p.locator('#coachTrackServe').selectOption('A');await p.locator('#coachTrackStart').click();
  await p.locator('#statsCourt').waitFor();assert.equal(await p.evaluate(()=>statsActive().matchIdentity.key),key);
  await p.locator('#home').click();await p.locator('#refEntry').click();await p.locator('#quickMatch').click();
  await p.locator('#refNewComp').selectOption(comp);await p.locator('#refNewLocalSelect').selectOption(teams[0]);await p.locator('#refNewAwaySelect').selectOption(teams[1]);await p.locator('#refNewDate').fill(date);await p.locator('#refNewRound').fill('J08');
  await p.locator('#refNewStart').click();await p.waitForFunction(()=>match?.meta?.matchIdentity);
  assert.equal(await p.evaluate(()=>match.meta.matchIdentity.key),key);
  assert.deepEqual(errors,[]);console.log('PASS '+name+' shared identity from real coach and referee forms');
 }finally{await b.close()}
}
async function matchShareTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  await p.evaluate(()=>{const m=RotaCoachStats.newSession({nameA:'Club Norte',nameB:'Club Sur',competition:'Amistoso',format:'4x4',number:1,serve:'A',target:25,rosterA:[1,2,3,4],trackingMode:'advanced'});RotaCoachStats.setLine(m,'A',[1,2,3,4],1);RotaCoachStats.point(m,'A');RotaCoachStats.choose(m,'ace');RotaCoachStats.identify(m,1);RotaCoachStats.finish(m);m.privateSurnames={1:'Apellido privado'};statsSave({sessions:[m],activeId:m.id});navigate('coachreport')});
  await p.locator('#crShareMatch').click();assert((await p.locator('#modal').innerText()).includes('no está cifrado'));
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#sharedDownload').click()]);const raw=require('fs').readFileSync(await dl.path(),'utf8');assert(!raw.includes('Apellido privado'));const record=JSON.parse(raw).record;
  await p.locator('#modalClose').click();
  const c2=await b.newContext({viewport:{width:390,height:844}}),q=await c2.newPage();q.on('pageerror',e=>errors.push(e.message));q.on('dialog',d=>d.accept());
  await q.goto(BASE);await q.locator('#coachEntry').click();await q.locator('#coachStatsHomeEntry').click();
  await q.evaluate(()=>{const active=RotaCoachStats.newSession({nameA:'Actual',nameB:'Otro',format:'6x6',number:1,serve:'B',target:25});statsSave({sessions:[active],activeId:active.id})});
  const current=await q.evaluate(()=>statsBook.activeId);
  const input=q.locator('#statsImportFile'),file={name:'partido.json',mimeType:'application/json',buffer:Buffer.from(raw)};
  await input.setInputFiles(file);await q.locator('#sharedImportConfirm').waitFor();await q.locator('#modalClose').click();assert.equal(await q.evaluate(()=>statsBook.sessions.length),1);
  await input.setInputFiles(file);await q.locator('#sharedImportConfirm').click();assert.equal(await q.evaluate(()=>statsBook.sessions.length),2);assert.equal(await q.evaluate(()=>statsBook.activeId),current);
  assert((await q.locator('[data-stats-open="'+record.id+'"]').innerText()).includes('Recibido'));
  await input.setInputFiles(file);await q.waitForFunction(()=>document.querySelector('#toast').textContent.includes('ya está guardado'));assert.equal(await q.evaluate(()=>statsBook.sessions.length),2);
  const corrupt={...file,buffer:Buffer.from('no es json')};await input.setInputFiles(corrupt);await q.waitForFunction(()=>document.querySelector('#toast').textContent.includes('no contiene'));assert.equal(await q.evaluate(()=>statsBook.sessions.length),2);
  await q.locator('[data-stats-open="'+record.id+'"]').click();await q.locator('#crShareMatch').waitFor();assert((await q.locator('.cr-heading').innerText()).includes('Registro recibido'));assert.equal(await q.evaluate(()=>RotaCoachStats.summary(statsActive().sets[0],statsActive().format).score.A),1);
  await q.reload();await q.locator('#crShareMatch').waitFor();assert.equal(await q.evaluate(()=>statsBook.sessions.length),2);assert.deepEqual(errors,[]);await c2.close();
  console.log('PASS '+name+' completed match download, privacy, import preview/cancel, duplicate, corrupt file, active preservation and reload');
 }finally{await b.close()}
}
async function analysisVisual(p,label){if(process.env.ROTACYL_SCREENSHOTS!=='1')return;const b=(await p.screenshot({type:'jpeg',quality:65,fullPage:true})).toString('base64');for(let i=0;i<b.length;i+=4000)console.log('ROTA_VISUAL '+label+' '+String(i/4000).padStart(3,'0')+' '+b.slice(i,i+4000))}
// Use a disposable HTTP origin so loss of access is real, rather than relying
// on WebKit's setOffline emulation (which may reject navigation before the SW).
async function analysisTest(engine,name){
 const http=require('node:http');
 const server=http.createServer((req,res)=>{const upstream=http.request(new URL(req.url,BASE),{method:req.method,headers:{...req.headers,host:'127.0.0.1:8765'}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});upstream.on('error',()=>{res.writeHead(502);res.end()});req.pipe(upstream)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port+'/';
 const shutdown=()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(origin);await p.locator('#coachEntry').waitFor();
  await p.evaluate(()=>{const identity=E.matchIdentity({competition:'Amistoso',date:'2027-01-16',round:'1',format:'4x4',home:'Club Norte',away:'Club Sur'});const make=(id,reversed,legacy)=>{const m=RotaCoachStats.newSession({nameA:reversed?'Club Sur':'Club Norte',nameB:reversed?'Club Norte':'Club Sur',competition:'Amistoso',format:'4x4',number:1,serve:'A',target:25,rosterA:[1,2,3,4],rosterB:[1,2,3,4],trackingMode:'advanced',matchIdentity:legacy?null:identity});m.id=id;m.created=Date.parse('2027-01-16T12:00:00Z');m.imported=reversed;RotaCoachStats.setLine(m,'A',[1,2,3,4],1);RotaCoachStats.setLine(m,'B',[1,2,3,4],2);RotaCoachStats.point(m,'A');RotaCoachStats.choose(m,'ace');RotaCoachStats.identify(m,1);if(reversed)RotaCoachStats.point(m,'A');RotaCoachStats.finish(m);return m};statsSave({sessions:[make('ana-own',false,false),make('ana-received',true,false),make('ana-legacy',false,true)],activeId:'ana-own'})});
  await p.locator('#coachEntry').click();await p.locator('#coachAnalysisEntry').click();
  const north=await p.evaluate(()=>RotaAnalysis.catalog(RotaAnalysis.build(statsBook.sessions)).find(x=>x.name==='Club Norte').key);
  await p.locator('#analysisTeam').selectOption(north);
  assert((await p.locator('.analysis-block').first().innerText()).includes('1 registros sin identificar'));
  assert.equal(await p.locator('.analysis-rot-cell').count(),4);
  await p.locator('#analysisLegacy').check();assert((await p.locator('.analysis-block').first().innerText()).includes('1 registros sin identificar incluidos'));
  await p.locator('#analysisLegacy').uncheck();if(name==='Chromium')await analysisVisual(p,'analysis-teams');
  await p.locator('#analysisMatchesTab').click();await p.locator('#analysisFilter').selectOption('multiple');assert.equal(await p.locator('[data-analysis-group]').count(),1);
  await p.locator('[data-analysis-group]').click();await p.locator('#analysisCompareTeam').selectOption('Club Norte');
  assert((await p.locator('.analysis-shell').innerText()).includes('Marcador por set'));
  await p.locator('[data-analysis-prefer="ana-own"]').click();
  assert.equal(await p.evaluate(()=>statsBook.analysisPreferred[0]),'ana-own');
  assert.equal(await p.locator('[data-analysis-prefer="ana-own"]').isDisabled(),true);
  await p.locator('#analysisCompareA').selectOption('ana-own');assert((await p.locator('.analysis-shell').innerText()).includes('Comparativa por dorsal'));
  await p.setViewportSize({width:320,height:640});
  const assertWidth=async()=>{const geometry=await p.evaluate(()=>({w:document.documentElement.scrollWidth,v:innerWidth,offenders:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),r:Math.round(e.getBoundingClientRect().right),w:e.scrollWidth,c:e.clientWidth})).filter(x=>x.r>innerWidth+1).slice(0,15)}));assert(geometry.w<=320,JSON.stringify(geometry))};
  await analysisVisual(p,'analysis-compare-'+name.toLowerCase());await assertWidth();
  await p.locator('[data-analysis-report="ana-own"]').click();await p.locator('#crShareMatch').waitFor();await p.goBack();await p.locator('#analysisMatchesTab').waitFor();
  await p.locator('#analysisTeamsTab').click();await p.locator('#analysisTeam').selectOption(north);await analysisVisual(p,'analysis-teams-'+name.toLowerCase());await assertWidth();
  assert.equal(await p.evaluate(()=>RotaAnalysis.team(RotaAnalysis.build(statsBook.sessions,statsBook.analysisPreferred),analysisTeamKey).matches[0].row.m.id),'ana-own');
  await p.evaluate(async()=>await navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert(await p.evaluate(async()=>!!await (await caches.open('rotacyl-pilot-2.02')).match('./')));
  await shutdown();await assert.rejects(fetch(origin));await p.reload();await p.locator('#analysisTeam').waitFor();assert.equal(await p.evaluate(()=>statsBook.analysisPreferred[0]),'ana-own');assert.equal(await p.evaluate(()=>statsBook.sessions.length),3);
  assert.deepEqual(errors,[]);console.log('PASS '+name+' analysis, duplicate encounter, reverse sides, legacy opt-in, reference selection, report/back, 320px and offline');
 }finally{if(server.listening)await shutdown();await b.close()}
}

async function academyTest(engine,name){
 const http=require('node:http'),server=http.createServer((req,res)=>{const u=http.request(new URL(req.url,BASE),{method:req.method,headers:{...req.headers,host:'127.0.0.1:8765'}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});u.on('error',()=>{res.writeHead(502);res.end()});req.pipe(u)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port+'/';
 const shutdown=()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:320,height:640}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(origin);await p.locator('#refEntry').click();await p.locator('#refRules').click();
  await p.locator('#academyDocSearch').fill('libero');assert(await p.locator('.academy-doc').count()>0);await p.goBack();await p.locator('#refCases').click();await p.locator('#caseSource').selectOption('mini');assert.equal(await p.locator('.academy-review').count(),8);await p.locator('#caseSource').selectOption('fvcl');assert.equal(await p.locator('.academy-review').count(),8);await p.goBack();
  await p.locator('#refAcademy').click();assert.equal(await p.locator('[data-academy-exam]').count(),9);
  const width=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320),'academy horizontal overflow');await width();
  await p.locator('[data-academy-exam="rotation"]').click();await width();
  for(let i=0;i<3;i++){await p.locator('[data-answer="0"]').click();assert.equal(await p.locator('.academy-feedback').count(),0)}
  await p.reload();await p.locator('[data-answer="0"]').waitFor();assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:academyV1')).active.answers.length),3);
  for(let i=3;i<8;i++)await p.locator('[data-answer="0"]').click();
  await p.locator('#academyComplete').click();assert((await p.locator('.academy-score').innerText()).includes('8 / 8'));
  assert.equal(await p.evaluate(()=>RotaAcademy.progress(JSON.parse(RotaDataStorage.getItem('rotacyl:v1:academyV1'))).medals.rotation),'gold');await width();
  await p.locator('#academyFinishHome').click();await p.locator('#academyDaily').click();await p.locator('[data-answer="0"]').click();await p.locator('.academy-feedback').waitFor();await p.locator('#academyPause').click();await p.locator('#academyResume').click();assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:academyV1')).active.answers.length),1);
  await p.locator('#academyPause').click();await p.locator('#academyDiscard').click();await p.locator('#academyDaily').waitFor();
  assert.equal(await p.evaluate(()=>RotaBackup.snapshot(RotaDataStorage).academyV1.attempts.length),1);
  // A real match fixture: the quick regulation dialog must not mutate score, rotation or undo.
  await p.evaluate(m=>{replaceMatch(m);navigate('live')},match(123,false));const before=await p.evaluate(()=>JSON.stringify({match,undo}));
  await p.locator('#refMore').click();await p.locator('#refRuleLookup').click();await p.locator('#academyDocSearch').fill('red');await p.locator('#modalClose').click();assert.equal(await p.evaluate(()=>JSON.stringify({match,undo})),before);assert.deepEqual(errors,[]);
  await p.evaluate(()=>navigate('academy'));await p.evaluate(async()=>await navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await shutdown();await assert.rejects(fetch(origin));await p.reload();await p.locator('#academyDaily').waitFor();assert(await p.evaluate(async()=>!!await (await caches.open('rotacyl-pilot-2.02')).match('docs/normativa/fvcl-especificas-2026-27.pdf')));
  assert.equal(await p.evaluate(()=>RotaAcademy.progress(JSON.parse(RotaDataStorage.getItem('rotacyl:v1:academyV1'))).medals.rotation),'gold');await width();
  await analysisVisual(p,'academy-'+name.toLowerCase());
  console.log('PASS '+name+' academy library, 320px, cases, medal exam, reload, daily feedback, pause, backup, live rules and offline');
 }finally{if(server.listening)await shutdown();await b.close()}
}

async function analyticsTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:320,height:640},serviceWorkers:'block'}),p=await c.newPage(),sent=[],errors=[];
  p.on('pageerror',e=>errors.push(e.message));const fs=require('node:fs'),path=require('node:path');
  await c.route('https://eteresfvcl.github.io/ROTACyL/**',async route=>{
   const pathname=new URL(route.request().url()).pathname.slice('/ROTACyL/'.length)||'index.html';
   const file=path.join(__dirname,'..',pathname);if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404});
   const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
   return route.fulfill({path:file,contentType:types[path.extname(file)]||'application/octet-stream'})
  });
  await c.route('https://gateway.umami.is/api/send',async route=>{
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST, OPTIONS'};
   if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
   sent.push(route.request().postDataJSON());return route.fulfill({status:200,headers,contentType:'application/json',body:'{}'})
  });
  await p.goto('https://eteresfvcl.github.io/ROTACyL/');await p.locator('#analyticsNo').waitFor();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320));
  await p.locator('#refEntry').click();await p.locator('#refAcademy').click();assert.equal(sent.length,0);
  await p.locator('#home').click();await p.locator('#analyticsNo').click();assert.equal(await p.locator('#analyticsYes').count(),0);
  await p.locator('#backupSettings').click();await p.getByText('Estadísticas de uso (opcional)',{exact:true}).click();
  await p.locator('#analyticsEnable').click();await p.waitForFunction(()=>RotaAnalytics.permitted());
  await p.locator('#modalClose').click();await p.locator('#refEntry').click();await p.locator('#refAcademy').click();
  for(let i=0;i<20&&!sent.some(x=>x.payload.url==='/ROTACyL/formacion');i++)await new Promise(r=>setTimeout(r,100));
  assert(sent.some(x=>x.payload.url==='/ROTACyL/formacion'));assert(sent.every(x=>x.payload.referrer===''&&!x.payload.id));
  await p.locator('#home').click();await p.locator('#backupSettings').click();await p.getByText('Estadísticas de uso (opcional)',{exact:true}).click();await p.locator('#analyticsDisable').click();
  assert.equal(await p.evaluate(()=>RotaAnalytics.permitted()),false);await p.locator('#modalClose').click();const count=sent.length;await p.locator('#coachEntry').click();await p.reload();await p.locator('#home').waitFor();await p.locator('#home').click();assert.equal(sent.length,count);
  assert.deepEqual(errors,[]);console.log('PASS '+name+' privacy choice mobile, no tracking before consent, controlled payload and revoke; mock endpoint only');
 }finally{await b.close()}
}

async function surnameTest(engine,name){
 const b=await engine.launch({headless:true});try{
  const c=await b.newContext({viewport:{width:360,height:740}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  await p.evaluate(()=>{coach=coachDraft({name:'Equipo de prueba',format:'4x4',roster:[1,2,3,4,5],captain:1});coach.competition='Amistoso';coach.line=[1,2,3,4];saveCoach();navigate('line')});
  await p.locator('.coach-roster-panel > summary').click();await p.locator('#privateSurnames summary').click();
  await p.locator('[data-private-surname="1"]').fill('García López');await p.locator('[data-private-surname="2"]').fill('Pérez');assert((await p.locator('#privateSurnames summary').innerText()).includes('2/5'));
  assert.equal(await p.locator('[data-private-surname="1"]').inputValue(),'GARCÍA LÓPEZ');assert.equal(await p.evaluate(()=>JSON.parse(RotaDataStorage.getItem('rotacyl:v1:coach')).privateSurnames[1]),'GARCÍA LÓPEZ');
  await p.locator('#genQR').click();
  const decode=()=>p.evaluate(()=>{const cv=document.querySelector('#qrPlace canvas'),im=cv.getContext('2d').getImageData(0,0,cv.width,cv.height);return E.decode(jsQR(im.data,im.width,im.height).data)});
  assert.equal(await p.locator('#qrSurnames').isChecked(),false);assert.equal((await decode()).surnames,undefined);
  await p.locator('#qrSurnames').check();const packet=await decode();assert.equal(packet.surnames[1],'GARCÍA LÓPEZ');
  await p.locator('#qrSurnames').uncheck();assert.equal((await decode()).surnames,undefined);
  await p.locator('#modalClose').click();await p.locator('#genQR').click();assert.equal(await p.locator('#qrSurnames').isChecked(),false);await p.locator('#modalClose').click();
  await p.evaluate(packet=>{const m=E.newMatch({competition:'Amistoso',format:'4x4',quick:true,serve:'A',left:'A',nameA:'LOCAL',nameB:'VISITANTE'});E.accept(m,packet);E.accept(m,{...packet,side:'B',name:'Rival de prueba',surnames:{1:'Rival'}});replaceMatch(m);navigate('live')},packet);
  await p.locator('#quickTeamDetails').click();const field=p.locator('[data-surname-team="A"][data-surname-number="1"]');assert.equal(await field.inputValue(),'GARCÍA LÓPEZ');await field.fill('Apellido corregido');
  await p.locator('#saveSurnames').click();assert.equal(await p.evaluate(()=>match.meta.surnames.A[1]),'APELLIDO CORREGIDO');
  const beforeReview=await p.evaluate(()=>JSON.stringify(match));await p.locator('#quickReview').click();assert.match(await p.locator('#modal').innerText(),/Revisión previa/);assert.equal(await p.locator('#reviewStart').isEnabled(),true);assert.equal(await p.evaluate(()=>JSON.stringify(match)),beforeReview);await p.locator('#reviewStart').click();await p.locator('[data-point="A"]').click();await p.locator('#refMore').click();await p.locator('#teamDetails').click();await p.locator('[data-surname-team="A"][data-surname-number="1"]').fill('Revisión final');await p.locator('#saveSurnames').click();await p.locator('#undo').click();
  assert.equal(await p.evaluate(()=>match.meta.surnames.A[1]),'REVISIÓN FINAL');assert.equal(await p.evaluate(()=>match.set.score.A),0);
  await p.locator('#incident').click();await p.locator('#incidentNote').fill('Lesión durante el calentamiento: muñeca.');assert.equal(await p.locator('#incidentNote').inputValue(),'LESIÓN DURANTE EL CALENTAMIENTO: MUÑECA.');await p.locator('#saveIncident').click();assert.equal(await p.evaluate(()=>match.set.events.at(-1).note),'LESIÓN DURANTE EL CALENTAMIENTO: MUÑECA.');
  await p.evaluate(()=>editOfficials());await p.locator('#edit_ref1').fill('Álvaro Núñez');await p.locator('#edit_email').fill('arbitro.prueba@example.com');assert.equal(await p.locator('#edit_ref1').inputValue(),'ÁLVARO NÚÑEZ');assert.equal(await p.locator('#edit_email').inputValue(),'arbitro.prueba@example.com');await p.locator('#saveOfficials').click();assert.equal(await p.evaluate(()=>match.meta.ref1),'ÁLVARO NÚÑEZ');assert.equal(await p.evaluate(()=>match.meta.email),'arbitro.prueba@example.com');
  assert.deepEqual(errors,[]);console.log('PASS '+name+' surname editing, local storage, real QR opt-in and opt-out, referee and undo');
 }finally{await b.close()}
}

(async()=>{await smoke(chromium,'Chromium');await smoke(webkit,'WebKit');await appTest();await preparationTest(chromium,'Chromium');await preparationTest(webkit,'WebKit');await liberoTest(chromium,'Chromium');await liberoTest(webkit,'WebKit');await identityTest(chromium,'Chromium');await identityTest(webkit,'WebKit');await matchShareTest(chromium,'Chromium');await matchShareTest(webkit,'WebKit');await analysisTest(chromium,'Chromium');await analysisTest(webkit,'WebKit');await modesTest();await academyTest(chromium,'Chromium');await academyTest(webkit,'WebKit');await analyticsTest(chromium,'Chromium');await analyticsTest(webkit,'WebKit');await surnameTest(chromium,'Chromium');await surnameTest(webkit,'WebKit');await require('./scoresheet-browser.cjs').run(chromium,'Chromium');await require('./scoresheet-browser.cjs').run(webkit,'WebKit')})().catch(e=>{console.error(e);process.exitCode=1});
