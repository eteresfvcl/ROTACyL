const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const elements=new Map(),storage=new Map();let seq=0,modalHTML='';
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},textContent:'',value:'',open:false,readyState:2,videoWidth:640,videoHeight:480,play:async()=>{},close(){},focus(){},scrollIntoView(){},checkValidity(){return true},querySelector(){return el()},querySelectorAll(){return[]}});
let decoded=null,cameraError=null,stopped=0;
const context=vm.createContext({console,document:{createElement(){return {getContext(){return {drawImage(){},getImageData(){return {data:[],width:640,height:480}}}}}},querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},documentElement:el(),addEventListener(){},querySelectorAll(){return[]},body:el()},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},navigator:{mediaDevices:{async getUserMedia(){if(cameraError)throw cameraError;return {getTracks:()=>[{stop(){stopped++}}]}}}},jsQR:()=>decoded===null?null:{data:decoded},setDecoded:v=>decoded=v,setCameraError:v=>cameraError=v,stoppedCount:()=>stopped,location:{protocol:'file:'},FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true,assert});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../coachstats.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8').replace(/render\(\);\s*$/,''),context);
vm.runInContext(`
(async()=>{let html='',count=0;
render=()=>{};closeModal=()=>{stopCamera();dialog.open=false};toast=()=>{};showModal=s=>{stopCamera();dialog.open=true;html=s};
function payload(t='A',set=1){return {app:'ROTACyL',v:1,format:'6x6',side:t,set,name:'Equipo '+t,roster:[1,2,3,4,5,6,7,8],liberos:[8],captain:1,line:[1,2,3,4,5,6],color:'#079ac8',libColor:'#151515'}}
function init(){match=E.newMatch({competition:'Copa de España',format:'6x6',nameA:'LOCAL',nameB:'VISITANTE',quick:true,serve:'A',left:'A'});undo=[]}
async function t(name,fn){await fn();count++;console.log('PASS',name)}
async function scan(t,p){scanDialog(t);setDecoded(E.encode(p));await $('#camera').onclick()}
await t('Names appear in serve and field selectors; their values stay A/B',async()=>{init();match.meta.nameA='CV Norte';match.meta.nameB='CV Sur';match.preServe='B';match.preLeft='A';quickPreSet();assert(app.innerHTML.includes('<select id="quickServe"><option value="A" >CV Norte</option><option value="B" selected>CV Sur</option>'));assert(app.innerHTML.includes('<select id="quickLeft"><option value="A" selected>CV Norte</option>'));match.meta.nameA='Club & Norte';quickPreSet();assert(app.innerHTML.includes('Club &amp; Norte'));assert.equal(match.preServe,'B');match.meta.quick=false;preSet();assert(app.innerHTML.includes('<select id="startServe">'));assert(app.innerHTML.includes('Club &amp; Norte'));assert(app.innerHTML.includes('value="B" selected>CV Sur'));});
await t('Team colors follow saved and pending roster colors including light and dark shirts',async()=>{init();match.manualPending={A:{color:'#ffffff'},B:{color:'#000000'}};assert.equal(teamColor(match,'A'),'#ffffff');assert.equal(teamColor(match,'B'),'#000000');assert.equal(teamStyle(match,'A'),'--team:#ffffff;--text:#101e27;--team-fill:#ffffff');assert.equal(teamStyle(match,'B'),'--team:#000000;--text:#ffffff;--team-fill:#000000');quickPreSet();assert(app.innerHTML.includes('team-color-group" style="--team:#ffffff;--text:#101e27'));assert(app.innerHTML.includes('team-color-group" style="--team:#000000;--text:#ffffff'));match.manualPending.A.color='invalid';assert.equal(teamColor(match,'A'),'#079ac8');});
await t('Referee preparation and team dialogs use the shared court and team context',async()=>{init();manualLineup('A');assert(html.includes('class="team-context"'));assert($('#manualZones').innerHTML.includes('formation coach-court ref-formation'));assert(!$('#manualZones').innerHTML.includes('mini-formation'));quickTeamName('A');assert(html.includes('class="team-context"'));scanDialog('B');assert(html.includes('class="team-context"'));assert(html.includes('--team:#c62c39'));});
await t('QR real handler updates meta and draft and removes stale pending',async()=>{init();match.manualPending={A:quickPending('A')};await scan('A',payload());assert.equal(match.meta.nameA,'Equipo A');assert.equal(quickPending('A').roster.length,8);assert.equal(match.manualPending.A,undefined)});
await t('Optional QR surnames imported without overwriting a manually checked name',async()=>{const old=match,history=undo;init();await scan('A',{...payload(),surnames:{1:'García',2:'López'}});assert.equal(match.meta.surnames.A[1],'García');E.setSurnames(match,'A',match.draft.A.roster,{1:'Revisado',2:'López'});await scan('A',{...payload(),surnames:{1:'Otro',3:'Pérez'}});assert.equal(match.meta.surnames.A[1],'Revisado');assert.equal(match.meta.surnames.A[3],'Pérez');match=old;undo=history;persist()});
await t('Edit QR rotation preserves other data & undo',async()=>{let d=quickPending('A');d.line=[2,1,3,4,5,6];quickSavePending('A',d);assert.equal(match.draft.A.line[0],2);assert.equal(match.draft.A.captain,1);assert.equal(match.draft.A.liberos[0],8);assert.equal(undo.length,2);undoAction();assert.equal(match.draft.A.line[0],1)});
await t('Green assigned & disabled yellow libero',async()=>{quickZone('A',2);assert(html.includes('Z1'));assert(html.includes('LÍBERO'));assert(html.includes('disabled'))});
await t('Manual edit after set one uses previous team name',async()=>{await scan('B',payload('B'));E.start(match,'A','A');for(let i=0;i<25;i++)E.point(match,'A');E.closeSet(match);let d=quickPending('A');d.line=[1,2,3,4,5,6];quickSavePending('A',d);assert.equal(match.draft.A.name,'Equipo A')});
await t('Partial preparation reset when changing competition',async()=>{init();let d=quickPending('A');d.roster=[1,2,3,4,5,6];quickSavePending('A',d);assert(hasPreparation(match));act(()=>applyCompetition(match,'Copa de España 2026 · Alevín femenino A'));assert(!hasPreparation(match));assert.equal(match.meta.format,'4x4');assert.equal(quickPending('A').line.length,4);assert.equal(match.meta.lastSetPoints,15)});
await t('Storage full rolls back score and undo history',async()=>{init();await scan('A',payload());await scan('B',payload('B'));E.start(match,'A','A');persist();const n=undo.length,save=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};assert.equal(act(()=>E.point(match,'A')),false);assert.equal(match.set.score.A,0);assert.equal(undo.length,n);assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:recovery')).match.set.score.A,0);localStorage.setItem=save});
await t('Storage full rolls back manual lineup and preserves QR',async()=>{init();await scan('A',payload());let d=quickPending('A');d.line=[2,1,3,4,5,6];const save=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};quickSavePending('A',d);assert.equal(match.draft.A.line[0],1);localStorage.setItem=save});
await t('New pre-set shows interval after closing a set',async()=>{init();await scan('A',payload());await scan('B',payload('B'));E.start(match,'A','A');for(let i=0;i<25;i++)E.point(match,'A');E.closeSet(match);quickPreSet();assert(app.innerHTML.includes('id="intervalClock"'));assert(app.innerHTML.includes('Convocados fijados'))});
await t('Competition teams present in selection, plus manual fallback',async()=>{init();applyCompetition(match,'Copa de España 2026 · Alevín femenino A');const field=manualTeamField(match,'A',null,null);assert(field.includes('VCV CERVANTES'));assert(field.includes('Otro equipo'))});
await t('Scanner only has camera activation; no file or code inputs',async()=>{init();scanDialog('A');assert(html.includes('id="video"'));assert(html.includes('id="camera"'));assert(!/qrText|qrFile|readText|scanRetry/.test(html));});
await t('Permission denial allows camera retry',async()=>{setCameraError(Object.assign(new Error('denied'),{name:'NotAllowedError'}));await $('#camera').onclick();assert.equal($('#camera').disabled,false);assert.equal($('#camera').textContent,'Volver a escanear');assert.match($('#scanErrorDetail').textContent,/permiso/);setCameraError(null);setDecoded(E.encode(payload()));const old=stoppedCount();await $('#camera').onclick();assert.equal(match.draft.A.name,'Equipo A');assert(stoppedCount()>old)});
await t('Wrong-team QR is rejected and camera can retry',async()=>{init();await scan('A',payload('B'));assert.equal(match.draft.A,null);assert.equal($('#scanErrorTitle').textContent,'Equipo incorrecto');assert.equal($('#camera').disabled,false)});
await t('Coach set advance copies previous lineup and restores each set independently',async()=>{
 coach={...coachDraft(null),name:'Equipo prueba',called:[1,2,3,4,5,6,7,8],liberos:[8],captain:1,line:[1,2,3,4,5,6]};
 delete coach.setLines;coachLine();assert(app.innerHTML.includes('id="nextCoachSet"'));assert.equal($('#nextCoachSet').textContent,'Preparar set 2 →');
 $('#nextCoachSet').onclick();assert.equal(coach.set,2);assert.equal(coach.line.join(','),'1,2,3,4,5,6');
 $('#rotateCoachForward').onclick();assert.equal(coach.line.join(','),'2,3,4,5,6,1');assert.equal(coach.setLines[1].join(','),'1,2,3,4,5,6');
 $('#coachSet').onchange({target:{value:'1'}});assert.equal(coach.line.join(','),'1,2,3,4,5,6');
 $('#coachSet').onchange({target:{value:'2'}});assert.equal(coach.line.join(','),'2,3,4,5,6,1');
 $('#rotateCoachBack').onclick();assert.equal(coach.line.join(','),'1,2,3,4,5,6');assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:coach')).set,2);
});
await t('Coach QR uses current rotation and set, retains roster and libero',async()=>{
 let result;generateQR=p=>{result=E.decode(E.encode(p))};$('#rotateCoachForward').onclick();$('#genQR').onclick();
 assert.equal(result.set,2);assert.equal(result.line.join(','),'2,3,4,5,6,1');assert.equal(result.roster.length,8);assert.equal(result.liberos[0],8);assert.equal(result.captain,1);
});
await t('Coach 4x4 rotation in both directions and full cycle',async()=>{
 coach={...coachDraft({format:'4x4',roster:[1,2,3,4]}),line:[1,2,3,4]};coachLine();$('#rotateCoachForward').onclick();assert.equal(coach.line.join(','),'2,3,4,1');$('#rotateCoachBack').onclick();assert.equal(coach.line.join(','),'1,2,3,4');
 for(let i=0;i<4;i++)$('#rotateCoachForward').onclick();assert.equal(coach.line.join(','),'1,2,3,4');$('#nextCoachSet').onclick();assert.equal(coach.set,2);assert.equal(coach.line.join(','),'1,2,3,4');
});
await t('Incomplete rotation cannot rotate, no set beyond 5, stale dorsals filtered',async()=>{
 coach.line=[1,2,3,null];coachLine();assert.equal($('#rotateCoachForward').disabled,true);assert.equal(rotateCoachLine(coach,true),false);
 coach.setLines={1:[1,2,3,4]};coach.called=[1,2,3];assert(coachSetLine(coach,1));assert.equal(coach.line[3],null);
 assert(coachSetLine(coach,5));coachLine();assert.equal($('#nextCoachSet').disabled,true);assert.equal(coachSetLine(coach,6),false);
 $('#coachFormat').onchange({target:{value:'6x6'}});assert.equal(Object.keys(coach.setLines).length,0);assert.equal(coach.line.length,6);
});
await t('Infantil: referee rejects legacy QR, both role editors omit libero; coach draft and QR strip saved role',async()=>{
 init();match.meta.competition='CRE Infantil Femenino Liga Oro';
 await scan('A',payload());assert.equal(match.draft.A,null);assert.equal($('#scanErrorTitle').textContent,'Líberos no permitidos');
 await scan('A',{...payload(),liberos:[]});assert(match.draft.A);quickSettings('A');assert(!html.includes('id="qLib1"'));assert(!html.includes('id="qLibColor"'));manualLineup('A');assert(!$('#manualRoles').innerHTML.includes('id="manualLib1"'));assert(!html.includes('id="manualLibColor"'));
 coach={...coachDraft({roster:[1,2,3,4,5,6,7,8],liberos:[8],captain:1}),competition:'CRE Infantil Femenino Liga Oro',name:'Infantil',line:[1,2,3,4,5,6]};
 coachLine();assert(!$('#coachRoles').innerHTML.includes('id="lib1"'));assert(!app.innerHTML.includes('id="libColor"'));assert.equal(coach.liberos.length,0);assert($('#coachFormation').innerHTML.includes('value="8"'));
 let result;generateQR=p=>{result=E.decode(E.encode(p))};$('#genQR').onclick();assert.equal(result.liberos.length,0);assert(result.roster.includes(8));
});
await t('Delete one archived match retains ongoing match and other records',async()=>{
 init();const current=match;const a={...E.clone(match),finished:true,created:101},b={...E.clone(match),finished:true,created:102};archived=[a,b];store('archive',archived);
 assert(deleteArchivedMatch(101));assert.equal(archived.length,1);assert.equal(archived[0].created,102);assert.equal(match,current);assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:archive')).length,1);
});
await t('Delete currently displayed final clears the report but keeps backup',async()=>{
 match=E.clone(archived[0]);match.finished=true;undo=[E.clone(match)];persist();store('previousMatch',{version:1,match,undo:[]});
 assert(deleteArchivedMatch(102));assert.equal(match,null);assert.equal(undo.length,0);assert.equal(archived.length,0);assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:recovery')).match,null);assert(load('previousMatch',null));
});
await t('Deletion cancellation and storage failure preserve archive',async()=>{
 init();const a={...E.clone(match),finished:true,created:103};archived=[a];match=E.clone(a);persist();store('archive',archived);const confirmOriginal=confirm;confirm=()=>false;
 assert.equal(deleteArchivedMatch(103),false);assert.equal(archived.length,1);confirm=confirmOriginal;
 const save=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.endsWith('archive'))throw Error('quota');save(k,v)};
 assert.equal(deleteArchivedMatch(103),false);assert.equal(archived.length,1);assert.equal(match.created,103);localStorage.setItem=save;
 match.finished=false;assert.equal(deleteArchivedMatch(103),false);assert.equal(archived.length,1);
});
await t('Referee new encounter identity and recovery',async()=>{
 match=null;prepareRefEncounter();const comp='CRE Alevín Masculino',names=E.competitionTeams[comp];
 $('#refNewComp').value=comp;$('#refNewComp').onchange();$('#refNewLocalSelect').value=names[0];$('#refNewLocalSelect').onchange();$('#refNewAwaySelect').value=names[1];$('#refNewAwaySelect').onchange();
 $('#refNewDate').value='2027-01-16';$('#refNewRound').value='J08';$('#refNewStart').onclick();
 assert(match);assert.equal(match.meta.matchIdentity.key,E.matchIdentity({competition:comp,format:'4x4',date:'2027-01-16',round:'8',home:names[0],away:names[1]}).key);
 assert.equal(JSON.parse(localStorage.getItem('rotacyl:v1:recovery')).match.meta.matchIdentity.key,match.meta.matchIdentity.key);
});
console.log('TOTAL',count);
})().catch(e=>{console.error(e);throw e});
`,context);
