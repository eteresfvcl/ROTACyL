const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({console,Date,TextEncoder});
for(const f of ['engine.js','report.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const m={meta:{competition:'Copa de España',matchDate:'2026-12-27'},created:'2026-12-27T09:00:00Z',teams:{A:{name:'Equipo A',color:'#079ac8'},B:{name:'Equipo B',color:'#b83c49'}},sets:{A:2,B:1},completed:[
{number:1,score:{A:25,B:20},start:'2026-12-27T09:00:00Z',end:'2026-12-27T09:20:00Z',winner:'A',A:{subs:3,tos:1},B:{subs:2,tos:2},events:[{team:'B',type:'exceptional'},{team:'A',type:'sanction',kind:'warning'},{team:'B',type:'sanction',kind:'delayWarning'},{team:'B',type:'sanction',kind:'penalty'}]},
{number:2,score:{A:20,B:25},start:'2026-12-27T09:23:00Z',end:'2026-12-27T09:44:00Z',winner:'B',A:{subs:4,tos:2},B:{subs:1,tos:1},events:[]},
{number:3,score:{A:15,B:12},start:'2026-12-27T09:47:00Z',end:'2026-12-27T10:00:00Z',winner:'A',A:{subs:1,tos:0},B:{subs:0,tos:1},events:[]}
]};
for(const s of m.completed){s.start=Date.parse(s.start);s.end=Date.parse(s.end)}
const report=ctx.RotaReport,d=report.summaryData(m);
assert.equal(d.rows[0].duration,1200);assert.equal(d.totals.duration,3240);assert.equal(d.matchDuration,3600);assert.equal(d.totals.points.A,60);assert.equal(d.totals.points.B,57);assert.equal(d.totals.subs.A,8);assert.equal(d.totals.exceptional.B,1);assert.equal(d.totals.warnings.A,1);assert.equal(d.totals.warnings.B,1);assert.equal(d.totals.other.B,1);console.log('PASS duration, points, actions and totals');
const t=report.summaryText(m);assert(t.includes('Set 1 · 20 min 00 s'));assert(t.includes('Duración total con intervalos: 1 h 0 min 00 s'));assert(t.includes('Cambios excepcionales: 0 – 1'));assert(t.includes('Otras sanciones: 0 – 1'));assert.equal(t.match(/Cambios excepcionales/g).length,2);assert.equal(t.match(/Otras sanciones/g).length,2);console.log('PASS textual summary and optional fields');
m.completed[2].partial=true;m.completed[2].end=null;m.manualFinish=true;const partial=report.summaryData(m);assert.equal(partial.rows[2].winner,null);assert.equal(partial.rows[2].duration,null);assert.equal(partial.totals.duration,null);assert(report.summaryText(m).includes('Set 3 (incompleto) · —'));assert(report.summaryText(m).includes('Finalización manual'));console.log('PASS partial set and unknown duration');

m.meta.competition='Amistoso';m.sets={A:1,B:0};m.number=2;assert.equal(report.summaryData(m).winner,null);assert(report.summaryText(m).includes('Sin ganador reglamentario'));console.log('PASS manual finish without the required sets avoids declaring winner');
m.meta.format='4x4';m.sets={A:2,B:0};m.number=3;assert.equal(report.summaryData(m).winner,null);m.sets={A:2,B:1};assert.equal(report.summaryData(m).winner,'A');console.log('PASS 4x4 requires three completed sets for a winner after manual finish');
