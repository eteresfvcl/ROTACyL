const assert=require('node:assert/strict'),E=require('../engine.js'),C=require('../crests.js');
let count=0;for(const [,competitions] of E.competitionGroups.slice(0,7))for(const comp of competitions)for(const name of E.competitionTeams[comp]){assert.match(C.src(name,comp),/^data:image\/jpeg;base64,/);count++}
assert.equal(count,166);assert.equal(C.resolve('  sporting río duero  a ','CRE Alevín Masculino'),C.resolve('Sporting Río Duero A','CRE Alevín Masculino'));assert.equal(C.resolve('RÍO DUERO SORIA'),C.resolve('Río Duero Soria'));assert.equal(C.resolve('Equipo ajeno'),null);assert.equal(C.html('Equipo ajeno'),'');assert.equal(C.resolve('Opticalia Cuanda Voleibol Carbajosa'),'9970316');assert(C.html('AULE',null,'left').includes('aria-hidden="true"'));assert(C.names().includes('VCV Maria Molina'));
console.log('PASS 166 equipos, nombres exactos normalizados, clubes, variantes y ausencia segura de imagen');
// Report watermarks mask only an isolated bitmap, clip to the card, and restore
// the report's drawing state. Missing images must leave the report untouched.
const calls=[],stops=[];
const mask={addColorStop:(...v)=>stops.push(v)};
const bufferCtx={drawImage(){calls.push('prepare')},createRadialGradient(){return mask},fillRect(){assert.equal(this.globalCompositeOperation,'destination-in')}};
const art={getContext:()=>bufferCtx};let made=0;
global.document={createElement(type){assert.equal(type,'canvas');made++;return art}};
const record={save(){calls.push('save')},restore(){calls.push('restore')},beginPath(){},rect(){},clip(){calls.push('clip')},translate(x,y){calls.push([x,y])},rotate(v){calls.push(v)},drawImage(img){assert.equal(img,art);calls.push('draw')}};
const logo={width:60,height:60};
C.watermark(record,null,10,20,200,45);assert.equal(calls.length,0);
C.watermark(record,logo,10,20,200,45,'left',{multiply:true});
C.watermark(record,logo,10,20,200,45,'right');
assert.equal(made,1);assert.equal(stops.at(-1)[1],'rgba(0,0,0,0)');
assert.equal(calls.filter(x=>x==='clip').length,2);assert.equal(calls.filter(x=>x==='restore').length,2);
assert(calls.includes(-12*Math.PI/180)&&calls.includes(12*Math.PI/180));
console.log('PASS report watermark feather, outward rotation, clip, safe drawing state and missing crest');
