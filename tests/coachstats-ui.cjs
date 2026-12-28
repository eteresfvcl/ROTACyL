const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),elements=new Map(),events={},memory=new Map();
const el=()=>({querySelectorAll(sel){const attr=sel.slice(1,-1),camel=attr.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());const list=[...this.innerHTML.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(m=>{const b=el();b.dataset={[camel]:m[1]};return b});this.scoped??={};this.scoped[sel]=list;return list},style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},prepend(){},close(){this.open=false},showModal(){this.open=true},open:false,hidden:false,textContent:'',value:'',innerHTML:''});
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
for(const f of ['engine.js','crests.js','coachstats.js','coachreport.js','report.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
const run=s=>vm.runInContext(s,ctx);
const screen=p=>assert.equal(run('page'),p);
const open=()=>run('dialog.open');

run("render=()=>{};teams=[{id:'saved',name:'Club Norte',format:'6x6',color:'#04799e',roster:[3,5],liberos:[]}];navigate('stats');coachStatsHome();statsSetup()");
assert(open());assert(run("modal.innerHTML.includes('Nuevo seguimiento')&&!modal.innerHTML.includes('stMode')&&!modal.innerHTML.includes('Complejo')"));
for(const [k,v] of Object.entries({NameA:'Club Norte',NameB:'Club Sur',ColorA:'#04799e',ColorB:'#a62c35',Format:'6x6',Number:'1',Serve:'A'}))get('#st'+k).value=v;
assert(run("modal.innerHTML.includes('stA-rosterGrid')&&modal.innerHTML.includes('stB-rosterGrid')&&!modal.innerHTML.includes('id=\"stRosterA\"')"));
const pick=(prefix,n)=>{const e=get('#'+prefix+'rosterGrid').scoped['[data-roster-number]'].find(b=>Number(b.dataset.rosterNumber)===n);assert(e);e.onclick()};
get('#stSaved').value='saved';run("$('#stSaved').onchange({target:$('#stSaved')})");assert(get('#stA-rosterChosen').innerHTML.includes('data-remove-number="3"'));pick('stA-',7);pick('stA-',5);pick('stA-',5);get('#stB-rosterRange').value='61';get('#stB-rosterRange').onchange();pick('stB-',99);get('#stB-rosterRange').value='1';get('#stB-rosterRange').onchange();pick('stB-',9);assert.equal(get('#stRosterSummaryA').textContent,'Club Norte · 3 dorsales');assert.equal(get('#stRosterSummaryB').textContent,'Club Sur · 2 dorsales');
run("$('#stStart').onclick()");screen('statslive');assert.equal(run('statsActive().sets[0].target'),25);run('statsActive().sets[0].target=3');assert.equal(run('statsActive().rosters.A.join(",")'),'3,5,7');assert.equal(run('statsActive().rosters.B.join(",")'),'9,99');console.log('PASS roster picker preloads saved team, independent touch selection and range 61–99');assert.equal(run('statsActive().mode'),'simple');assert(!open());run("coachStatsLive()");assert(run("app.innerHTML.includes('Club Norte')"));
const click=(s,k,v)=>{const b=dataButtons.get(s).find(x=>x.dataset[k]===v);assert(b,s+' '+v);b.onclick()};
assert(run("app.innerHTML.includes('Sencillo')&&app.innerHTML.includes('stats-simple-court')&&!app.innerHTML.includes('data-stats-action')"));click('[data-stats-point]','statsPoint','A');assert.equal(run('RotaCoachStats.current(statsActive()).pending'),false);assert.equal(run('RotaCoachStats.summary(RotaCoachStats.current(statsActive()),statsActive().format).score.A'),1);run("$('#statsUndo').onclick()");assert.equal(run('RotaCoachStats.current(statsActive()).events.length'),0);
run("$('#statsMode').onclick()");assert(run("modal.innerHTML.includes('Experto')&&modal.innerHTML.includes('En desarrollo')&&modal.innerHTML.includes('disabled')"));click('[data-tracking-mode]','trackingMode','advanced');flush();assert(run("app.innerHTML.includes('Avanzado')&&app.innerHTML.includes('data-stats-action')"));assert.equal(run('statsBook.preferredMode'),'advanced');
console.log('PASS simple default, direct score, undo, top selector, advanced and expert disabled');

click('[data-stats-point]','statsPoint','A');assert(run("app.innerHTML.includes('Punto Club Norte')"));click('[data-stats-action]','statsAction','ace');click('[data-stats-dorsal]','statsDorsal','3');flush();assert.equal(run("RotaCoachStats.counts(statsActive().sets,'A',3).values.ace"),1);
click('[data-stats-point]','statsPoint','B');click('[data-stats-action]','statsAction','attack');get('#statsDorsal').value='14';run("$('#statsDorsalSave').onclick()");flush();assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B',14).positive"),1);
const persisted=JSON.parse(memory.get('rotacyl:v1:coachStatsV1'));assert.equal(persisted.sessions[0].sets[0].events.length,2);
run("$('#statsOpenSummary').onclick()");click('[data-stats-tab]','statsTab','players');click('[data-stats-side]','statsSide','B');assert(run("modal.innerHTML.includes('Dorsal 14')"));
run("closeModal()");flush();run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.counts(statsActive().sets,'B',14).positive"),0);
click('[data-stats-point]','statsPoint','A');click('[data-stats-point]','statsPoint','A');run("$('#statsNext').onclick()");assert(open());get('#statsNextServe').value='B';run("$('#statsStartNext').onclick()");flush();
assert.equal(run("RotaCoachStats.current(statsActive()).number"),2);assert.equal(run("RotaCoachStats.current(statsActive()).target"),25);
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
run("statsActive().mode='complex';coachStatsLive();$('#statsCourt').onclick()");assert(run("modal.innerHTML.includes('statsZoneA1')&&!modal.innerHTML.includes('statsZoneB1')&&modal.innerHTML.includes('courtA-rosterGrid')"));pick('courtA-',8);click('[data-stats-roster]','statsRoster','A');assert.equal(run('statsActive().rosters.A.join(",")'),'3,5,7,8');run('closeModal()');flush();
const beforePts=run('RotaCoachStats.current(statsActive()).events.length');click('[data-stats-point]','statsPoint','B');click('[data-stats-action]','statsAction','ace');get('#statsDorsal').value='14';run("$('#statsDorsalSave').onclick()");flush();click('[data-stats-action]','statsAction','receiveError');assert(!open());assert.equal(run('RotaCoachStats.current(statsActive()).events.length'),beforePts+1);assert.equal(run('RotaCoachStats.current(statsActive()).events.at(-1).linked'),null);assert.equal(run('statsActive().mode'),'complex');
click('[data-stats-timeout]','statsTimeout','A');assert.equal(run("RotaCoachStats.court(statsActive(),'A').timeouts"),1);assert(run("modal.innerHTML.includes('00:30')"));run("$('#timeEnd').onclick()");flush();run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.court(statsActive(),'A').timeouts"),0);
click('[data-stats-change]','statsChange','B');run("$('#statsSubCount').onclick()");flush();assert.equal(run("RotaCoachStats.court(statsActive(),'B').changes"),1);
run("$('#statsUndo').onclick()");assert.equal(run("RotaCoachStats.court(statsActive(),'B').changes"),0);console.log('PASS complex mode hidden in setup and menu, existing match safe, own court only, timeout and change undo');
// Unified route: one optional-rival draft, independent QR and tracking, archived QR-only matches.
run("navigate('coach');coachHome();$('#newCoachMatch').onclick()");assert(run("modal.innerHTML.includes('Nuevo partido')&&modal.innerHTML.includes('newOwn-rosterGrid')&&modal.innerHTML.includes('newRival-rosterGrid')"));
get('#newCoachSaved').value='saved';run("$('#newCoachSaved').onchange({target:$('#newCoachSaved')})");get('#newCoachName').value='Club Norte';get('#newCoachFormat').value='6x6';get('#newRivalName').value='Club Este';[1,2,4,6].forEach(n=>pick('newOwn-',n));pick('newRival-',11);pick('newRival-',12);run("$('#newCoachPrepare').onclick()");screen('line');assert.equal(run('coach.called.join(",")'),'1,2,3,4,5,6');assert.equal(run('coach.rival.roster.join(",")'),'11,12');assert.equal(run('coach.rival.name'),'Club Este');
run("coach.line=[1,2,3,4,5,6];coach.captain=1;saveCoach();coachLine()");assert(run("app.innerHTML.includes('Generar código QR')&&app.innerHTML.includes('Iniciar seguimiento del set')&&app.innerHTML.includes('Rival · Club Este')"));get('#coachSetter').value='2';run("$('#coachSetter').onchange({target:$('#coachSetter')})");assert.equal(run('coach.setter'),2);assert(run("$('#coachFormation').innerHTML.includes('coach-setter-diamond')"));const id=run('coach.id');const count=run('statsBook.sessions.length');
run("$('#coachStatsEntry').onclick()");assert(open());assert(!run("modal.innerHTML.includes('Dorsales propios')"));get('#coachTrackServe').value='A';run("$('#coachTrackStart').onclick()");screen('statslive');assert.equal(run('statsActive().coachId'),id);assert.equal(run('statsBook.sessions.length'),count+1);assert.equal(run('statsActive().rosters.A.join(",")'),'1,2,3,4,5,6');assert.equal(run('statsActive().rosters.B.join(",")'),'11,12');assert.equal(run("RotaCoachStats.court(statsActive(),'A').line.join(',')"),'1,2,3,4,5,6');assert.equal(run('statsActive().names.B'),'Club Este');assert.equal(run("RotaCoachStats.court(statsActive(),'A').setter"),2);assert.equal(run('statsActive().sets[0].target'),25);
run("coachStatsLive();$('#statsMore').onclick();$('#statsRival').onclick()");get('#editRivalName').value='Club Este B';get('#editRivalColor').value='#a62c35';pick('rivalEdit-',13);run("$('#editRivalSave').onclick()");flush();assert.equal(run('statsActive().names.B'),'Club Este B');assert.equal(run('statsActive().rosters.B.join(",")'),'11,12,13');assert.equal(run('coach.rival.name'),'Club Este B');
run("$('#statsMore').onclick();$('#statsLine').onclick();coachLine();$('#coachStatsEntry').onclick()");screen('statslive');assert.equal(run('statsBook.sessions.length'),count+1);assert.equal(run('statsActive().coachId'),id);
console.log('PASS unified draft reuses own and rival convocados, lineup and tracking without QR or duplicate session');
// A QR-only draft can be prepared and archived without creating a stats session.
run("navigate('coach');coachHome();$('#newCoachMatch').onclick()");get('#newCoachName').value='QR solamente';get('#newCoachFormat').value='4x4';get('#newRivalName').value='';[1,2,3,4].forEach(n=>pick('newOwn-',n));run("$('#newCoachPrepare').onclick();coach.line=[1,2,3,4];coach.captain=1;saveCoach();coachLine();$('#nextCoachSet').onclick()");assert.equal(run('coach.set'),2);assert.equal(run('statsBook.sessions.length'),count+1);assert(run('coachDrafts.some(x=>x.id==='+JSON.stringify(id)+')'));const qrOnly=run('coach.id');
run("navigate('stats');coachStatsHome()");assert(run("app.innerHTML.includes('QR solamente')&&app.innerHTML.includes('Club Este B')"));click('[data-coach-open]','coachOpen',id);screen('statslive');assert.equal(run('coach.id'),id);assert(run('coachDrafts.some(x=>x.id==='+JSON.stringify(qrOnly)+')'));console.log('PASS QR-only match, switching and archived drafts preserved');
// Color synchronization includes legacy sessions, stored drafts and live match displays.
run("coachStatsLive();$('#statsMore').onclick();$('#statsColors').onclick()");
get('#statsColorA').value='#000000';get('#statsColorB').value='#ffffff';
run("$('#statsColorsSave').onclick()");flush();
assert.equal(run('statsActive().colors.A'),'#000000');assert.equal(run('coach.color'),'#000000');assert.equal(run('statsActive().colors.B'),'#ffffff');assert.equal(run('coach.rival.color'),'#ffffff');
assert(run("app.innerHTML.includes('--team:#000000;--text:#ffffff')&&app.innerHTML.includes('--team:#ffffff;--text:#101e27')"));
assert.equal(JSON.parse(memory.get('rotacyl:v1:coach')).color,'#000000');
assert.equal(JSON.parse(memory.get('rotacyl:v1:coachStatsV1')).sessions.find(x=>x.coachId===id).colors.B,'#ffffff');
run("$('#statsMore').onclick();$('#statsLine').onclick();coachLine()");
get('#color').value='#ff0000';run("$('#color').oninput({target:$('#color')})");
assert.equal(run('linkedStats(coach).colors.A'),'#ff0000');assert.equal(run('coach.color'),'#ff0000');
run("$('#coachStatsEntry').onclick();coachStatsLive()");
assert(run("app.innerHTML.includes('--team:#ff0000;--text:#ffffff')"));
run("$('#statsOpenSummary').onclick()");click('[data-stats-tab]','statsTab','teams');
assert(run("modal.innerHTML.includes('stats-team-head')&&modal.innerHTML.includes('--team:#ff0000')&&modal.innerHTML.includes('--team:#ffffff')"));
click('[data-stats-tab]','statsTab','rotations');assert(run("modal.innerHTML.includes('stats-bar-own')&&modal.innerHTML.includes('stats-bar-rival')&&modal.innerHTML.includes('A favor · Club Norte')&&modal.innerHTML.includes('En contra · Club Este B')"));run('closeModal()');flush();
run("$('#statsCourt').onclick()");assert(run("modal.innerHTML.includes('stats-court')&&modal.innerHTML.includes('stats-zone-filled')&&modal.innerHTML.includes('--team:#ff0000')"));run('closeModal()');flush();
console.log('PASS color updates from both tracking and alignment, persisted and used by scores, comparison and court');
run("const oldColors=JSON.stringify(statsActive().colors);const oldDraft=JSON.stringify(coach);const writer=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.endsWith('coachStatsV1'))throw Error('quota');writer(k,v)};assert(!saveMatchColors(statsActive(),coach,'#222222','#eeeeee'));localStorage.setItem=writer;assert.equal(JSON.stringify(statsActive().colors),oldColors);assert.equal(JSON.stringify(coach),oldDraft)");
assert.equal(JSON.parse(memory.get('rotacyl:v1:coach')).color,'#ff0000');
console.log('PASS color synchronization rolls back draft on stats storage failure');
run("const oldSession=statsBook.sessions.find(x=>!x.coachId);saveMatchColors(oldSession,null,'#123456','#654321');assert.equal(statsBook.sessions.find(x=>x.id===oldSession.id).colors.A,'#123456');assert.equal(coach.color,'#ff0000')");
console.log('PASS legacy session colors can change without altering current draft');

run("coachStatsLive();$('#statsMore').onclick();$('#statsReport').onclick()");screen('coachreport');run('coachReport()');assert(run("app.innerHTML.includes('Informe del entrenador')&&app.innerHTML.includes('crPDF')&&app.innerHTML.includes('Sets registrados')"));
click('[data-cr-tab]','crTab','set');assert(run("app.innerHTML.includes('Evolución del marcador')&&app.innerHTML.includes('Balance por posición de colocador')"));
click('[data-cr-tab]','crTab','players');assert(run("app.innerHTML.includes('Acciones por dorsal')"));run("$('#crBack').onclick()");screen('statslive');
run("coachStatsLive();$('#statsMore').onclick();$('#statsFinish').onclick()");screen('coachreport');assert.equal(run('statsActive().finished'),true);run('coachReport()');assert(run("app.innerHTML.includes('Seguimiento finalizado')"));run("$('#crBack').onclick()");screen('stats');run('coachStatsHome()');click('[data-coach-open]','coachOpen',id);screen('coachreport');
console.log('PASS coach report navigation, tab interaction, finish and reopen saved final report');

run("statsActive().names={A:'Río Duero Soria',B:'AULE'};statsTab='teams';navigate('statslive');coachStatsLive()");assert(run("(app.innerHTML.match(/class=\"club-crest club-crest-(left|right)\"/g)||[]).length===4"));run("$('#statsOpenSummary').onclick()");assert(run("modal.innerHTML.includes('club-crest-inline')"));run("closeModal()");flush();run("openCoachReport();coachReport()");assert(run("app.innerHTML.includes('club-crest-left')&&app.innerHTML.includes('club-crest-right')"));console.log('PASS official club crests in coach score, statistics and report');
// Native competition filters in all new-match entry points, saved teams, manual and optional rival.
run("navigate('coach');coachHome();$('#newCoachMatch').onclick()");
const comp='CRE Alevín Masculino',official=run('E.competitionTeams['+JSON.stringify(comp)+']');
get('#newCoachCompetition').value=comp;get('#newCoachCompetition').onchange();
assert.equal(get('#newCoachFormat').value,'4x4');assert(get('#newCoachFormat').disabled);
assert(!get('#newCoachNameSelectField').hidden);assert(get('#newCoachNameFreeField').hidden);
for(const n of official){assert(get('#newCoachNameSelect').innerHTML.includes(n));assert(get('#newRivalNameSelect').innerHTML.includes(n))}
get('#newCoachNameSelect').value=official[0];get('#newCoachNameSelect').onchange();
get('#newRivalNameSelect').value=official[1];get('#newRivalNameSelect').onchange();
assert.equal(get('#newCoachName').value,official[0]);assert.equal(get('#newRivalName').value,official[1]);
[1,2,3,4].forEach(n=>pick('newOwn-',n));
run("$('#newCoachPrepare').onclick()");screen('line');assert.equal(run('coach.competition'),comp);assert.equal(run('coach.format'),'4x4');assert.equal(run('coach.rival.name'),official[1]);
run("coachLine();$('#coachStatsEntry').onclick()");get('#coachTrackServe').value='A';run("$('#coachTrackStart').onclick()");screen('statslive');assert.equal(run('statsActive().competition'),comp);assert.equal(run('RotaCoachReport.data(statsActive()).competition'),comp);
run("editCoachRival(coach)");assert(get('#editRivalNameSelect').innerHTML.includes(official[1]));get('#editRivalNameSelect').value='__manual__';get('#editRivalNameSelect').onchange();assert(!get('#editRivalNameFreeField').hidden);get('#editRivalName').value='Rival amistoso';get('#editRivalSave').onclick();flush();assert.equal(run('statsActive().names.B'),'Rival amistoso');
run("navigate('stats');coachStatsHome();$('#statsNew').onclick()");get('#newCoachCompetition').value=comp;get('#newCoachCompetition').onchange();get('#newCoachNameSelect').value='__manual__';get('#newCoachNameSelect').onchange();get('#newCoachName').value='Equipo externo';get('#newCoachPrepare').onclick();screen('line');assert.equal(run('coach.name'),'Equipo externo');assert.equal(run('coach.rival.name'),'');assert.equal(run('coach.competition'),comp);
run("navigate('coach');coachHome();$('#newCoachMatch').onclick()");assert(get('#newCoachNameSelectField').hidden);assert(!get('#newCoachNameFreeField').hidden);assert(!get('#newCoachFormat').disabled);
console.log('PASS native competition filters, 4x4 profile, manual team, optional opponent and competition persisted to tracking and report');
get('#newCoachCompetition').value=comp;get('#newCoachCompetition').onchange();
get('#newCoachNameSelect').value=official[1];get('#newCoachNameSelect').onchange();
get('#newRivalNameSelect').value=official[0];get('#newRivalNameSelect').onchange();
get('#newCoachOwnSide').value='B';get('#newCoachEncounterDate').value='2027-01-16';get('#newCoachEncounterRound').value='8';
get('#newCoachPrepare').onclick();screen('line');
assert.equal(run('coach.side'),'B');assert.equal(run('coach.matchIdentity.home.name'),official[0]);assert.equal(run('coach.matchIdentity.away.name'),official[1]);
const sharedKey=run('coach.matchIdentity.key');
run("coachLine();$('#coachStatsEntry').onclick()");get('#coachTrackServe').value='A';run("$('#coachTrackStart').onclick()");screen('statslive');assert.equal(run('statsActive().matchIdentity.key'),sharedKey);
console.log('PASS visiting coach has canonical local/visitor identity and tracking keeps identity');
