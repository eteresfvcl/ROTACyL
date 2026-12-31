const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const els=new Map(),storage=new Map(),buttons=new Map();
const el=()=>({style:{setProperty(){}},addEventListener(){},classList:{toggle(){},add(){},remove(){}},textContent:'',value:'',open:false,hidden:false,innerHTML:'',focus(){},scrollIntoView(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false}});
const get=s=>{if(!els.has(s))els.set(s,el());return els.get(s)};
function queryAll(s){const attr=s.match(/^\[(data-[\w-]+)\]$/)?.[1];if(!attr)return [];const key=attr.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());const html=get('#app').innerHTML+' '+get('#modal').innerHTML;const list=[...html.matchAll(new RegExp(attr+'="([^"]*)"','g'))].map(m=>({dataset:{[key]:m[1]}}));buttons.set(key,list);return list}
const ctx=vm.createContext({console,assert,Date,TextEncoder,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{querySelector:get,querySelectorAll:queryAll,documentElement:el(),body:el(),addEventListener(){},getElementById:get},window:{addEventListener(){},scrollTo(){}},navigator:{},location:{protocol:'file:'},FVCL_LOGO:'',setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true,buttons});
for(const f of ['engine.js','coachstats.js','crests.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(f==='app.js'?/render\(\);\s*$/:/$^/,''),ctx);
vm.runInContext(`
render=()=>{if(match?.set&&!match.finished)live()};
navigate=p=>{page=p;render()};
showModal=html=>{dialog.open=true;modal.innerHTML=html};
closeModal=()=>{dialog.open=false;modal.innerHTML=''};
toast=()=>{};
function setupCompact(format='6x6'){
 const n=format==='4x4'?4:6;
 match=E.newMatch({competition:'Copa de España',format,serve:'A',left:'A',maxSets:3,setPoints:25,lastSetPoints:15,quick:true});
 for(const t of ['A','B'])E.accept(match,{app:'ROTACyL',v:1,format,side:t,set:1,name:t==='A'?'Club Vóley & Norte':'Río Duero Soria',roster:Array.from({length:n+2},(_,i)=>i+1),liberos:format==='6x6'?[n+2]:[],captain:1,line:Array.from({length:n},(_,i)=>i+1),color:t==='A'?'#102b4e':'#c62c39',libColor:'#ffffff'});
 E.start(match,'A','A');undo=[];page='live';live();
}
function clickData(k,v){const b=buttons.get(k).find(b=>b.dataset[k]===v);assert(b,k+' '+v);b.onclick()}
const html=()=>app.innerHTML;
setupCompact();assert.equal((html().match(/class="club-crest club-crest-right"/g)||[]).length,2);assert(!html().includes('class="club-crest club-crest-left"'));console.log('PASS known club crest in score and point action; unknown club no false badge');
assert.equal(contrast('#ffffff'),'#101e27');assert.equal(contrast('#000000'),'#ffffff');
for(const c of ['#ff0000','#e53935','#ff3333','#b00020','#c62c39']){const p=readablePalette(c);assert.equal(p.text,'#ffffff',c);assert.equal(p.base,c);assert(contrastRatio(p.fill,p.text)>=4.6,c)}
for(let r=0;r<=255;r+=17)for(let g=0;g<=255;g+=17)for(let b=0;b<=255;b+=17){const c='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');const p=readablePalette(c);assert(contrastRatio(p.fill,p.text)>=4.59,c+' '+JSON.stringify(p))}
console.log('PASS contrast across 4096 colors; white text on red');
setupCompact();
assert(html().includes('ref-compact'));assert(html().includes('--team:#102b4e;--text:#ffffff'));assert(html().includes('--team:#c62c39;--text:#ffffff'));assert(html().includes('Punto · Club Vóley &amp; Norte'));assert(html().includes('Punto · Río Duero Soria'));assert.equal(teamName(match,'A'),'Club Vóley & Norte');assert.match(teamOptions(match,'B'),/value="B" selected>Río Duero Soria/);assert.match(teamOptions(match,'B'),/value="A" >Club Vóley &amp; Norte/);
assert.match(E.describe({type:'point',team:'A',server:'B'},t=>teamName(match,t)),/Club Vóley & Norte · punto · saque Río Duero Soria/);
scoreEdit();assert(modal.innerHTML.includes('Club Vóley &amp; Norte'));assert(modal.innerHTML.includes('Río Duero Soria'));closeModal();
assert(html().includes('data-point="A"'));assert(html().includes('data-sub="B"'));assert(html().includes('data-time="A"'));assert(html().includes('id="undo"'));assert(html().includes('id="refMore"'));assert(!html().includes('id="manualEdit"'));
clickData('point','B');assert.equal(match.set.score.B,1);assert.equal(match.set.serve,'B');assert.equal(match.set.B.line.join(','),'2,3,4,5,6,1');assert.equal(lastRefAction(),'Punto · Río Duero Soria · rotación · 0–1');
$('#undo').onclick();assert.equal(match.set.score.B,0);assert.equal(match.set.serve,'A');assert.equal(match.set.B.line.join(','),'1,2,3,4,5,6');
console.log('PASS punto y cambio de saque/rotación desde el panel, deshacer completo');
clickData('sub','A');assert(modal.innerHTML.includes('confirmSub'));assert(modal.innerHTML.includes('class="team-context"'));$('#out').value='2';$('#into').value='7';$('#confirmSub').onclick();assert.equal(match.set.A.subs,1);assert.match(lastRefAction(),/Cambio · Club Vóley & Norte · 2 → 7/);$('#undo').onclick();assert.equal(match.set.A.subs,0);assert.equal(match.set.A.line[1],2);
clickData('time','A');assert.equal(match.set.A.tos,1);assert(modal.innerHTML.includes('00:30'));closeModal();assert.match(lastRefAction(),/Tiempo muerto · Club Vóley & Norte/);$('#undo').onclick();assert.equal(match.set.A.tos,0);
console.log('PASS cambio y tiempo muerto desde los botones, deshacer de contador y dorsal');
$('#sanTeam').value='A';$('#sanTarget').value='player';$('#sanKind').value='penalty';$('#sanctions').onclick();assert(modal.innerHTML.includes('sanTarget'));assert(modal.innerHTML.includes('Club Vóley &amp; Norte'));assert(modal.innerHTML.includes('Río Duero Soria'));closeModal();
act(()=>E.sanction(match,{team:'A',kind:'penalty',target:'player',dorsal:2}));assert.equal(match.set.score.B,1);assert.match(lastRefAction(),/Castigo/);$('#undo').onclick();assert.equal(match.set.score.B,0);assert.equal(E.sanctions(match).length,0);
act(()=>E.sanction(match,{team:'A',kind:'expulsion',target:'player',dorsal:2}));assert(html().includes('data-pending="A:2"'));assert(html().includes('marcador bloqueado'));assert.match(html(),/data-point="B" disabled/);$('#undo').onclick();assert.equal(E.pending(match).length,0);assert(!html().includes('data-pending="A:2"'));
console.log('PASS sanciones, penalización atómica, bloqueo por expulsión y deshacer');
$('#incident').onclick();assert(modal.innerHTML.includes('incidentType'));assert(modal.innerHTML.includes('Club Vóley &amp; Norte'));assert(modal.innerHTML.includes('Río Duero Soria'));$('#incidentType').value='Lesión';$('#incidentTeam').value='A';$('#incidentNote').value='Prueba';$('#saveIncident').onclick();assert.match(lastRefAction(),/Lesión/);$('#undo').onclick();assert.equal(match.set.events.length,0);
$('#refMore').onclick();for(const id of ['manualEdit','history','swapFields','teamDetails','editOfficials','full','backupMatch','finishCup'])assert(modal.innerHTML.includes('id="'+id+'"'),id);
$('#swapFields').onclick();assert.equal(match.set.left,'B');assert.match(lastRefAction(),/Cambio de campos/);$('#undo').onclick();assert.equal(match.set.left,'A');
console.log('PASS incidencias, Más conserva herramientas y cambio de campo deshacible');
act(()=>E.correctScore(match,{A:24,B:8,serve:'A',left:'A',reason:'Prueba'}));assert.match(lastRefAction(),/Corrección de marcador/);clickData('point','A');assert.equal(match.set.winner,'A');assert(html().includes('id="nextSet"'));assert(!html().includes('data-point="A"'));$('#undo').onclick();assert.equal(match.set.winner,null);assert(html().includes('data-point="A"'));clickData('point','A');$('#nextSet').onclick();assert.equal(match.number,2);assert.equal(match.set,null);undoAction();assert.equal(match.set.winner,'A');
console.log('PASS punto de set, retorno a juego, transición y deshacer de cierre de set');
setupCompact('4x4');assert(html().includes('mini-court'));assert.equal(buttons.get('player').length,8);assert(html().includes('Tiempo</span><b>0/2'));assert(html().includes('Cambio</span><b>0/4'));
for(let z=1;z<=4;z++)$('#manualZ'+z).value=String(z);$('#manualCap').value='1';$('#manualSubs').value='0';$('#manualTos').value='0';$('#manualReason').value='Prueba';teamManualEdit('A');assert(modal.innerHTML.includes('formation coach-court ref-formation mini-formation'));assert(modal.innerHTML.includes('class="team-context"'));assert.equal($('#saveTeamCorrection').disabled,false);$('#saveTeamCorrection').onclick();assert.match(lastRefAction(),/Corrección equipo · Club Vóley & Norte/);
console.log('PASS minivóley: cuatro jugadores por equipo y límites reales');
setupCompact();teamManualEdit('B');assert(modal.innerHTML.includes('formation coach-court ref-formation'));assert(!modal.innerHTML.includes('mini-formation'));assert(modal.innerHTML.includes('--team:#c62c39'));closeModal();console.log('PASS manual referee formation uses shared corporate court and team color in both formats');
setupCompact();match.meta.competition='Amistoso';clickData('point','A');$('#refMore').onclick();assert(modal.innerHTML.includes('Finalizar partido'));const originalConfirm=confirm;confirm=()=>false;$('#finishCup').onclick();assert(!match.finished);assert.equal(match.set.score.A,1);confirm=()=>true;$('#finishCup').onclick();assert(match.finished);assert(match.completed[0].partial);assert.equal(match.sets.A,0);assert.equal(match.completed[0].score.A,1);assert.equal(page,'report');confirm=originalConfirm;
console.log('PASS finalización general: cancelar conserva el partido; confirmar conserva tanteo parcial y abre informe');
`,ctx);
