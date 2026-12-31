/* Standalone local smoke; used in CI by browser-storage.cjs via exported function. */
const assert=require('node:assert/strict'),E=require('../engine'),fs=require('node:fs'),path=require('node:path');
const formats=[4,6],BASE='http://127.0.0.1:8765/';
function fixture(size){
 const format=size===4?'4x4':'6x6',m=E.newMatch({competition:'Amistoso',format,serve:'A',left:'B',matchDate:'2026-12-31',startTime:'12:00',venue:'Pista de demostración',locality:'Localidad de ejemplo',ref1:'Árbitro de ejemplo',scorer:'Anotación de ejemplo'});
 const roster=Array.from({length:size+2},(_,i)=>i+1);
 for(let n=1;n<=3;n++){
  for(const t of ['A','B'])E.accept(m,{app:'ROTACyL',v:1,format,side:t,set:n,name:'Equipo de ejemplo '+t,roster,line:roster.slice(0,size),liberos:[],captain:1,color:t==='A'?'#079ac8':'#a62c35',libColor:'#151515',staff:{coach:'Técnico de ejemplo '+t}});
  E.start(m,n===2?'B':'A',n===2?'A':'B');m.set.start=Date.parse('2026-12-31T12:00:00')+(n-1)*23*60000;
  for(let i=0;i<8;i++){E.point(m,'A');E.point(m,'B')}
  E.time(m,'B');E.sub(m,'A',1,size+1);E.point(m,'A');E.point(m,'B');E.incident(m,'Solicitud improcedente','B','Ejemplo ficticio');
  for(let i=0;i<16;i++)E.point(m,'A');m.set.end=m.set.start+20*60000;for(let i=0;i<m.set.events.length;i++)m.set.events[i].time=m.set.start+Math.floor(i*(m.set.end-m.set.start)/Math.max(1,m.set.events.length-1));E.closeSet(m);
 }
 m.created=m.completed[0].start;m.ended=m.completed.at(-1).end;
 m.meta.surnames={A:{},B:{}};for(const t of ['A','B'])for(const n of roster)m.meta.surnames[t][n]='Participante '+t+n;
 return m;
}
async function run(engine,name,options={}){
 const b=await engine.launch({headless:true,...options});try{
  const c=await b.newContext({viewport:{width:360,height:740},acceptDownloads:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(BASE);await p.locator('#coachEntry').waitFor();
  for(const size of formats){
   const m=fixture(size);
   await p.evaluate(m=>{match=m;navigate('report')},m);
   await p.locator('#actaDraft').click();await p.locator('#actaPreview').waitFor();
   assert((await p.locator('#modal').innerText()).includes('Documento no oficial'));
   assert(await p.locator('.acta-section').count()===5);
   assert.equal(await p.locator('.acta-unused').count(),size===4?36:0);
   await p.locator('.acta-section').nth(2).locator('summary').click();
   assert(await p.locator('#actaPreview').evaluate(el=>el.getBoundingClientRect().width<=window.innerWidth));
   const downloadPromise=p.waitForEvent('download');await p.locator('#actaPDF').click();const dl=await downloadPromise;const tmp=await dl.path();const bytes=fs.readFileSync(tmp);assert(bytes.subarray(0,5).toString()==='%PDF-');assert(bytes.length>10000);assert.match(bytes.toString('latin1'),/\/Count 1\b/);assert.match(bytes.toString('latin1'),/\/MediaBox \[0 0 1190.55 841.89\]/); 
   if(process.env.ROTACYL_SAMPLE_DIR){const target=path.resolve(process.env.ROTACYL_SAMPLE_DIR,'ROTACyL_borrador_acta_'+size+'x'+size+'_simulacion.pdf');await dl.saveAs(target);console.log('Sample '+target)}
   await p.locator('#modalClose').click();assert.equal(await p.evaluate(()=>match.finished),true);
   assert.deepEqual(await p.evaluate(()=>match.completed.map(s=>s.score)),m.completed.map(s=>s.score));
  }
  assert.deepEqual(errors,[]);console.log('PASS '+name+' actual PDF downloads, draft review, mobile and V/VI crosses, referee records unchanged');
 }finally{await b.close()}
}
module.exports={run,fixture};
if(require.main===module)run(require('playwright').chromium,'Chromium local',{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}).catch(e=>{console.error(e);process.exit(1)});
