/* ROTACyL · Informe técnico visual. Solo lee los registros del entrenador. */
(function(g){
 'use strict';
 const E=typeof module!=='undefined'&&module.exports?require('./engine.js'):g.RotaEngine;
 const S=typeof module!=='undefined'&&module.exports?require('./coachstats.js'):g.RotaCoachStats;
 const crest=(n,s,comp)=>g.RotaCrests?.html(n,comp,s)||'';
 const teams=['A','B'],opp=t=>t==='A'?'B':'A',sum=(a,b)=>a+b,fmt=n=>n>0?'+'+n:String(n);
 const rows=[['Saque punto','ace'],['Ataque punto','attack'],['Bloqueo punto','block'],['Errores técnicos','negative']];
 function timeline(s){
  const points=[{A:0,B:0}],runs={A:null,B:null};let run=null;
  for(const e of s.events){
   const prev=points.at(-1),t=e.winner;
   if(!run||run.team!==t)run={team:t,n:0,from:{...prev},to:null};
   const next={...prev,[t]:prev[t]+1};points.push(next);run.n++;run.to={...next};
   if(!runs[t]||run.n>runs[t].n)runs[t]={...run};
  }
  const groups=new Map();
  for(const op of s.ops||[]){
   if(!['timeout','change'].includes(op.type)||!teams.includes(op.team)||!Number.isInteger(op.at)||op.at<0||op.at>=points.length)continue;
   const key=op.at+':'+op.team+':'+op.type;
   if(!groups.has(key))groups.set(key,{at:op.at,team:op.team,type:op.type,score:{...points[op.at]},count:0,players:[]});
   const v=groups.get(key);v.count++;if(op.type==='change'&&op.out&&op.in)v.players.push([op.out,op.in])
  }
  const interventions=[...groups.values()].sort((a,b)=>a.at-b.at);
  return {points,runs,interventions};
 }
 function data(m){
  const sets=m.sets.map(s=>{const d=S.summary(s,m.format),coverage=S.coverage([s]),rotation=S.rotationBreakdown(m,s),{points,runs,interventions}=timeline(s);
   return {number:s.number,score:d.score,winner:d.winner,partial:!d.winner,rotation,rot:rotation.rows.map(([a,b],i)=>({number:i+1,a,b,balance:a-b,total:a+b})),coverage,points,runs,interventions,changes:Object.fromEntries(teams.map(t=>[t,S.court(m,t,s).changes])),timeouts:Object.fromEntries(teams.map(t=>[t,S.court(m,t,s).timeouts]))}
  });
  const coverage=S.coverage(m.sets),counts=Object.fromEntries(teams.map(t=>[t,S.counts(m.sets,t)])),wins=S.setWins(m);
  const comparison=rows.map(([label,key])=>({label,key,...Object.fromEntries(teams.map(t=>[t,key==='negative'?counts[t].negative:counts[t].values[key]]))}));
  const players=Object.fromEntries(teams.map(t=>[t,m.rosters[t].map(n=>({n,...S.counts(m.sets,t,n)}))]));
  const unattributed=Object.fromEntries(teams.map(t=>[t,S.counts(m.sets,t,null)])),staff=Object.fromEntries(teams.map(t=>[t,S.counts(m.sets,t,'staff').sanctions]));
  const last=sets.at(-1)?.number||0,missing=Array.from({length:last},(_,i)=>i+1).filter(n=>!sets.some(s=>s.number===n));
  const totals=Object.fromEntries(teams.map(t=>[t,sets.map(s=>s.score[t]).reduce(sum,0)]));
  const linked=m.sets.some(s=>s.events.some(e=>e.linked));
  return {names:m.names,colors:m.colors,competition:m.competition||'',format:m.format,created:m.created,finished:m.finished,wins,sets,coverage,comparison,counts,players,unattributed,staff,totals,missing,linked}
 }
 const score=v=>v.A+'–'+v.B;
 const percent=c=>c.total?Math.round(100*c.tagged/c.total):null;
 const complete=s=>s.winner?'Completado':'Incompleto';
 const note=d=>[d.missing.length?'Sets sin seguimiento: '+d.missing.join(', ')+'.':'',d.sets.some(s=>s.partial)?'Los sets incompletos no cuentan como ganados.':'',d.linked?'Incluye acciones encadenadas anteriores.':''].filter(Boolean).join(' ');
 // The line colour must also work on white paper; dashed rival distinguishes identical colours.
 function chartColor(hex){const rgb=/^#[0-9a-f]{6}$/i.test(hex)?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):[16,43,78];
  const lum=v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
  let a=rgb;while(.2126*lum(a[0])+.7152*lum(a[1])+.0722*lum(a[2])>.25)a=a.map(x=>Math.floor(x*.9));
  return '#'+a.map(x=>x.toString(16).padStart(2,'0')).join('')
 }
 function graph(s,w=320,h=160){
  const has=!!s.interventions?.length,big=w>500,left=has?(big?135:70):34,right=16,top=10,bottom=has?(big?108:74):25,maxScore=Math.max(1,s.score.A,s.score.B),step=Math.max(1,Math.ceil(maxScore/4/5)*5),limit=Math.max(step,Math.ceil(maxScore/step)*step);
  const x=i=>left+(w-left-right)*i/Math.max(1,s.points.length-1),y=n=>h-bottom-(h-top-bottom)*n/limit;
  const lanes=has?[{team:'A',type:'timeout',label:'TM propio'},{team:'A',type:'change',label:'C propio'},{team:'B',type:'timeout',label:'TM rival'},{team:'B',type:'change',label:'C rival'}].map((l,i)=>({...l,y:h-bottom+(big?16:10)+i*(big?21:13)})):[];
  const markers=(s.interventions||[]).map(v=>({...v,x:x(v.at),y:lanes.find(l=>l.team===v.team&&l.type===v.type).y}));
  return {w,h,left,right,top,bottom,limit,lanes,markers,ticks:Array.from({length:Math.floor(limit/step)+1},(_,i)=>({n:i*step,y:y(i*step)})),lines:Object.fromEntries(teams.map(t=>[t,s.points.map((p,i)=>[x(i),y(p[t])])]))}
 }
 const palette=(color,p)=>p(color);
 const htmlEsc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const interventionTitle=(v,d)=>d.names[v.team]+' · '+(v.type==='timeout'?'Tiempo muerto':'Cambio')+(v.count>1?' ×'+v.count:'')+' · '+score(v.score);
 function chartHTML(s,d){
  const has=!!s.interventions?.length,a=graph(s,320,has?218:160),line=t=>a.lines[t].map(p=>p.join(',')).join(' ');
  const guides=[...new Set(a.markers.map(v=>v.x))];
  const marker=v=>{const c=chartColor(d.colors[v.team]),shape=v.type==='timeout'?'<rect x="'+(v.x-3.5)+'" y="'+(v.y-3.5)+'" width="7" height="7" rx="1" fill="'+c+'"/>':'<circle cx="'+v.x+'" cy="'+v.y+'" r="3.5" fill="'+c+'"/>';
   return '<g class="cr-event-mark"><title>'+htmlEsc(interventionTitle(v,d))+'</title>'+shape+(v.count>1?'<circle cx="'+v.x+'" cy="'+v.y+'" r="5" fill="none" stroke="'+c+'" stroke-width=".8"/>':'')+'</g>'};
  return '<svg class="cr-chart" viewBox="0 0 '+a.w+' '+a.h+'" role="img" aria-label="Evolución del marcador del set '+s.number+', resultado '+score(s.score)+(has?', con tiempos muertos y cambios':'')+'">'+
   a.ticks.map(t=>'<line x1="'+a.left+'" y1="'+t.y+'" x2="'+(a.w-a.right)+'" y2="'+t.y+'" stroke="#dbe4ec"/><text x="'+(a.left-7)+'" y="'+(t.y+4)+'" text-anchor="end">'+t.n+'</text>').join('')+
   (guides.length<=30?guides.map(x=>'<line x1="'+x+'" y1="'+a.top+'" x2="'+x+'" y2="'+(a.h-a.bottom)+'" stroke="#94a7ba" stroke-width=".7" stroke-dasharray="2 3" opacity=".55"/>').join(''):'')+
   teams.map(t=>'<polyline points="'+line(t)+'" fill="none" stroke="'+chartColor(d.colors[t])+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" '+(t==='B'?'stroke-dasharray="5 3"':'')+'/>').join('')+
   a.lanes.map(l=>'<line x1="'+a.left+'" y1="'+l.y+'" x2="'+(a.w-a.right)+'" y2="'+l.y+'" stroke="#dbe4ec"/><text x="'+(a.left-6)+'" y="'+(l.y+3)+'" text-anchor="end" style="font-size:9px;fill:'+chartColor(d.colors[l.team])+'">'+l.label+'</text>').join('')+
   a.markers.map(marker).join('')+'<text x="'+a.left+'" y="'+(a.h-6)+'">0</text><text x="'+(a.w-a.right)+'" y="'+(a.h-6)+'" text-anchor="end">'+(s.points.length-1)+' puntos</text></svg>'
 }
 function interventionHTML(s,d,p){
  if(!s.interventions?.length)return '<p class="cr-note">No hay tiempos muertos ni cambios registrados en este set.</p>';
  const total=s.interventions.reduce((n,v)=>n+v.count,0);
  return '<p class="cr-note cr-event-key"><span>■ TM: tiempo muerto</span><span>● C: cambio</span></p><details class="cr-events"><summary>Ver tanteos de las intervenciones · '+total+'</summary><div class="cr-event-list">'+s.interventions.map(v=>'<div class="cr-event-item"><span class="cr-event-icon" style="'+teamStyle(d,v.team,p)+'">'+(v.type==='timeout'?'TM':'C')+'</span><span><b>'+htmlEsc(d.names[v.team])+'</b><small>'+(v.type==='timeout'?'Tiempo muerto':'Cambio')+(v.count>1?' ×'+v.count:'')+(v.players.length?' · '+v.players.map(([o,i])=>o+' → '+i).join(', '):'')+'</small></span><strong>'+score(v.score)+'</strong></div>').join('')+'</div><p class="cr-note">Tanteo propio–rival. Las marcas permiten observar la evolución posterior, no atribuir causalidad.</p></details>'
 }
 const teamStyle=(d,t,p)=>{const a=palette(d.colors[t],p);return '--cr-color:'+a.fill+';--cr-ink:'+a.text+';--cr-line:'+chartColor(d.colors[t])};
 function barHTML(label,a,b,d,p){const max=Math.max(1,a,b);return '<div class="cr-comparison"><div class="cr-bar-label"><b>'+a+'</b><span>'+htmlEsc(label)+'</span><b>'+b+'</b></div><div class="cr-bars"><div><i style="width:'+100*a/max+'%;'+teamStyle(d,'A',p)+'"></i></div><div><i class="cr-striped" style="width:'+100*b/max+'%;'+teamStyle(d,'B',p)+'"></i></div></div></div>'}
 function legend(d,p,context=false){return '<div class="cr-legend">'+teams.map(t=>'<span class="cr-legend-team">'+crest(d.names[t],t==='A'?'left':'right',d.competition)+'<i class="'+(t==='B'?'cr-striped':'')+'" style="'+teamStyle(d,t,p)+'"></i><b>'+htmlEsc((context?(t==='A'?'Propio · ':'Rival · '):'')+d.names[t])+'</b></span>').join('')+'</div>'}
 function summaryHTML(d,p){
  const c=d.coverage,coverage=percent(c);
  const compare=c.tagged?d.comparison.map(r=>barHTML(r.label,r.A,r.B,d,p)).join(''):'<p class="cr-empty">Aún no hay acciones identificadas. Los tanteos siguen disponibles.</p>';
  const main='<div class="cr-scorecards">'+teams.map(t=>'<div class="cr-scorecard" style="'+teamStyle(d,t,p)+'">'+crest(d.names[t],t==='A'?'left':'right',d.competition)+'<b>'+htmlEsc(d.names[t])+'</b><strong>'+d.wins[t]+'</strong><span>'+d.totals[t]+' puntos anotados</span></div>').join('')+'</div>';
  const sets='<div class="cr-setcards" style="--cr-sets:'+Math.max(1,d.sets.length)+'">'+d.sets.map(s=>'<button class="cr-setcard '+(s.winner==='A'?'cr-positive':s.winner==='B'?'cr-negative':'')+'" data-cr-set="'+s.number+'" aria-label="Ver set '+s.number+', '+score(s.score)+(s.partial?', incompleto':'')+'"><small>Set '+s.number+'</small><b>'+score(s.score)+'</b><span>'+(!s.winner?'Parcial':s.winner==='A'?'Ganado':'Perdido')+'</span></button>').join('')+'</div>';
  const best=d.comparison.slice(0,3).sort((a,b)=>(b.A-b.B)-(a.A-a.B))[0];
  const insight=c.tagged&&best.A>best.B?'<div class="cr-insight"><strong>Diferencia registrada</strong><span>'+htmlEsc(best.label)+': '+fmt(best.A-best.B)+' respecto al rival.</span></div>':'';
  return main+sets+(note(d)?'<p class="cr-note">'+htmlEsc(note(d))+'</p>':'')+'<section class="cr-block"><h2>¿Dónde marcamos la diferencia?</h2>'+legend(d,p)+compare+insight+'<div class="cr-coverage"><span>Acciones identificadas</span><strong>'+(coverage===null?'—':coverage+'%')+'</strong><div><i style="width:'+(coverage??0)+'%"></i></div><small>'+c.tagged+' de '+c.total+' puntos · '+c.known+' con dorsal</small></div></section>'
 }
 const rotationNote=(s,d)=>s.rotation.positional?'R = zona de '+E.personWord(d.competition,'setter')+' principal. '+(s.rotation.unknown.some(Boolean)?'Sin posición registrada: '+s.rotation.unknown.join('–')+'. ':'')+'Balance: puntos a favor menos en contra.':'G = giros desde el inicio. No se conoce la posición de '+E.personWord(d.competition,'setter')+'. Balance: puntos a favor menos en contra.';
 function setHTML(s,d,p){
  const candidates=s.rot.filter(r=>r.total).sort((a,b)=>a.balance-b.balance),worst=candidates[0],run=s.runs.A;
  const tiles=(d.format==='4x4'?[4,3,1,2]:[4,3,2,5,6,1]).map(n=>{const r=s.rot[n-1];return '<div class="cr-rotation-tile '+(!r.total?'':r.balance>0?'cr-positive':r.balance<0?'cr-negative':'')+'"><small>'+(s.rotation.positional?'R':'G')+n+'</small><b>'+(!r.total?'—':fmt(r.balance))+'</b><span>'+r.a+'–'+r.b+'</span></div>'}).join('');
  return '<section class="cr-block"><h2>Evolución del marcador</h2>'+legend(d,p,true)+chartHTML(s,d)+interventionHTML(s,d,p)+(run&&run.n>=3?'<div class="cr-insight"><strong>Mejor racha propia · '+run.n+' puntos</strong><span>Del '+score(run.from)+' al '+score(run.to)+'.</span></div>':'')+'</section><section class="cr-block"><h2>'+(s.rotation.positional?'Balance por posición de '+E.personWord(d.competition,'setter'):'Balance por giro')+'</h2><div class="cr-rotations'+(d.format==='4x4'?' cr-mini':'')+'">'+tiles+'</div><p class="cr-note">'+htmlEsc(rotationNote(s,d))+'</p>'+(worst&&worst.balance<0?'<div class="cr-insight cr-review"><strong>'+(s.rotation.positional?'Rotación':'Giro')+' a revisar · '+(s.rotation.positional?'R':'G')+worst.number+'</strong><span>Balance '+fmt(worst.balance)+' ('+worst.a+'–'+worst.b+').</span></div>':'')+'</section><section class="cr-block"><h2>Gestión del set</h2>'+barHTML('Cambios',s.changes.A,s.changes.B,d,p)+barHTML('Tiempos muertos',s.timeouts.A,s.timeouts.B,d,p)+'<p class="cr-note">'+s.coverage.tagged+' de '+s.coverage.total+' puntos con acción final · '+complete(s)+'</p></section>'
 }
 function playerHTML(d,t,p){
  const rows=d.players[t],ordered=rows.filter(v=>v.positive+v.negative+v.sanctions).sort((a,b)=>b.balance-a.balance||a.n-b.n),unknown=d.unattributed[t];
  return '<section class="cr-block"><h2>Acciones por dorsal</h2><p class="cr-note">Toca un dorsal para ver sus acciones. ± = aciertos menos errores técnicos registrados; rojas aparte. No mide eficacia ni rendimiento total.</p>'+(ordered.length?ordered.map(v=>'<details class="cr-player"><summary><span class="cr-player-number" style="'+teamStyle(d,t,p)+'">'+v.n+'</span><span><b>'+v.positive+' aciertos · '+v.negative+' errores</b><small>'+v.sanctions+' rojas</small></span><strong class="'+(v.balance<0?'cr-negative-text':'cr-positive-text')+'">'+fmt(v.balance)+'</strong></summary><div class="cr-player-bars">'+[['Ataque',v.values.attack],['Bloqueo',v.values.block],['Saque',v.values.ace],['Errores',v.negative]].map(([l,n])=>'<div><span>'+l+'</span><i><em style="width:'+100*n/Math.max(1,v.positive,v.negative)+'%;'+teamStyle(d,t,p)+'" class="'+(l==='Errores'?'cr-error':'')+'"></em></i><b>'+n+'</b></div>').join('')+'</div></details>').join(''):'<p class="cr-empty">Todavía no hay acciones asociadas a dorsales de este equipo.</p>')+'<p class="cr-note">'+(rows.length-ordered.length)+' '+E.personWord(d.competition,'called')+' sin acción identificada · '+(unknown.positive+unknown.negative+unknown.sanctions)+' acciones sin dorsal'+(d.staff[t]?' · Rojas al cuerpo técnico: '+d.staff[t]:'')+'</p></section>'
 }
 async function pdf(m,palette){
  const d=data(m),W=1000,H=1414,M=50,I=W-M*2,ink='#102b4e',muted='#52687c',blue='#04799e',line='#dbe4ec',pages=[];
  const image=src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src});
  const [logo,icon,crestA,crestB]=await Promise.all([image(FVCL_LOGO),image('icon-192-v150.png'),g.RotaCrests?.load(d.names.A,d.competition),g.RotaCrests?.load(d.names.B,d.competition)]);const crests={A:crestA,B:crestB};
  let ctx,cv;const font=(size,bold=false)=>{ctx.font=(bold?'bold ':'')+size+'px "Segoe UI", system-ui, -apple-system, Arial, sans-serif'};
  const rect=(x,y,w,h,fill,stroke=null,r=12)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}};
  const text=(v,x,y,size=23,color=ink,bold=false,align='left')=>{font(size,bold);ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(v),x,y)};
  const fit=(v,x,y,w,size=23,color=ink,bold=false,align='left')=>{font(size,bold);let s=String(v);while(ctx.measureText(s).width>w&&size>15)font(--size,bold);while(ctx.measureText(s).width>w&&s.length>1)s=s.slice(0,-2)+'…';text(s,x,y,size,color,bold,align)};
  const para=(v,x,y,w,size=20,color=muted,bold=false)=>{font(size,bold);let buf='',lines=[];for(const word of String(v).split(/\s+/)){const n=buf?buf+' '+word:word;if(buf&&ctx.measureText(n).width>w){lines.push(buf);buf=word}else buf=n}if(buf)lines.push(buf);lines.forEach((l,i)=>fit(l,x,y+i*(size+7),w,size,color,bold));return y+lines.length*(size+7)};
  const title=(v,y)=>text(v,M,y,29,ink,true);
  const stroke=(x1,y1,x2,y2,c=line,w=2,dash=[])=>{ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])};
  const team=(t)=>palette(d.colors[t]);
  const start=(heading,sub,side)=>{cv=document.createElement('canvas');cv.width=W;cv.height=H;ctx=cv.getContext('2d');pages.push(cv);ctx.fillStyle='#f4f7fa';ctx.fillRect(0,0,W,H);ctx.fillStyle=blue;ctx.fillRect(0,0,W,10);if(icon)ctx.drawImage(icon,M,33,66,66);text('ROTACyL',M+80,68,34,ink,true);if(logo){const w=240,h=w*logo.height/logo.width;ctx.drawImage(logo,W-M-w,65-h/2,w,h)}text(heading,M,145,35,ink,true);if(side)g.RotaCrests?.watermark(ctx,crests[side],W-M-154,120,154,92,'right',{opacity:.28,multiply:true});fit(sub,M,188,I,21,muted);stroke(M,215,W-M,215);text('Dirección Técnica · FVCL | Seguimiento técnico, no acta oficial.',M,H-34,18,muted);text(pages.length,W-M,H-34,18,muted,false,'right')};
  function coloredBar(x,y,w,h,t){if(w<=0)return;const a=team(t);rect(x,y,w,h,a.fill,'#102b4e33',Math.min(3,w/2));if(t==='B'){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();for(let i=-h;i<w;i+=12)stroke(x+i,y+h,x+i+h,y,a.text,1.3);ctx.restore()}}
  const pair=(label,a,b,y)=>{const max=Math.max(1,a,b),half=(I-16)/2;let aw=half*a/max,bw=half*b/max;
   text(a,M+6,y,26,ink,true);text(label,W/2,y,23,ink,true,'center');text(b,W-M-6,y,26,ink,true,'right');
   rect(M,y+19,half,13,'#e5eaf0');rect(M+half+16,y+19,half,13,'#e5eaf0');coloredBar(M+half-aw,y+19,aw,13,'A');coloredBar(M+half+16,y+19,bw,13,'B')
  };
  const labels=(y,context=false)=>teams.forEach((t,i)=>{const x=M+i*(I/2+8),a=team(t);rect(x,y,22,22,a.fill,'#102b4e66',3);if(t==='B')stroke(x,y+21,x+21,y,a.text,2);g.RotaCrests?.watermark(ctx,crests[t],x,y-8,I/2-8,38,t==='A'?'left':'right',{opacity:.20,multiply:true});fit((context?(t==='A'?'Propio · ':'Rival · '):'')+d.names[t],x+30,y+11,I/2-48,20,ink,true)});
  start('Informe del entrenador',new Date(d.created).toLocaleDateString('es-ES')+' · '+(d.finished?'Seguimiento finalizado':'Seguimiento en curso')+(d.competition?' · '+d.competition:' · Sets registrados'));
  const scw=(I-20)/2;
  teams.forEach((t,i)=>{const x=M+i*(scw+20),a=team(t);rect(x,235,scw,164,a.fill,'#102b4e22');g.RotaCrests?.watermark(ctx,crests[t],x,235,scw,164,t==='A'?'left':'right',{opacity:.23,radius:12,multiply:a.text!=='#ffffff'&&a.text!=='#fff'});fit(d.names[t],x+scw/2,263,scw-25,25,a.text,true,'center');text(d.wins[t],x+scw/2,322,70,a.text,true,'center');text(d.totals[t]+' puntos anotados',x+scw/2,376,20,a.text,false,'center')});
  const sw=(I-(d.sets.length-1)*10)/Math.max(1,d.sets.length);
  d.sets.forEach((s,i)=>{const x=M+i*(sw+10);rect(x,418,sw,94,s.winner==='A'?'#e7f5ed':s.winner==='B'?'#fae8e9':'#fff',line);text('Set '+s.number,x+sw/2,438,18,muted,false,'center');text(score(s.score),x+sw/2,467,28,ink,true,'center');text(s.partial?'Parcial':s.winner==='A'?'Ganado':'Perdido',x+sw/2,492,17,muted,false,'center')});
  let y=532;if(note(d))y=para(note(d),M,y,I,20)+15;
  title('¿Dónde marcamos la diferencia?',y+15);labels(y+43);y+=100;
  if(d.coverage.tagged){d.comparison.forEach((r,i)=>pair(r.label,r.A,r.B,y+i*72));y+=d.comparison.length*72}else{para('No hay acciones identificadas. Los tanteos siguen disponibles.',M,y,I);y+=65}
  rect(M,y+8,I,122,'#fff',line);text('Acciones identificadas',M+24,y+36,23,ink,true);text((percent(d.coverage)??'—')+(d.coverage.total?'%':''),W-M-24,y+37,30,blue,true,'right');rect(M+24,y+58,I-48,14,'#e5eaf0');if(d.coverage.total&&d.coverage.tagged)rect(M+24,y+58,(I-48)*d.coverage.tagged/d.coverage.total,14,blue);text(d.coverage.tagged+' de '+d.coverage.total+' puntos · '+d.coverage.known+' con dorsal',M+24,y+96,20,muted);
  y+=160;const best=d.comparison.slice(0,3).sort((a,b)=>(b.A-b.B)-(a.A-a.B))[0];if(d.coverage.tagged&&best.A>best.B){rect(M,y-8,I,62,'#e5f3fa');text('Diferencia registrada: '+best.label+' '+fmt(best.A-best.B)+' respecto al rival.',M+18,y+23,22,ink,true);y+=80}para('Los valores corresponden a acciones registradas, no a intentos totales. No expresan porcentajes de eficacia técnica.',M,y,I,20);
  for(const s of d.sets){
   start('Set '+s.number+' · '+score(s.score),d.names.A+' – '+d.names.B+' · '+complete(s));
   title('Evolución del marcador',250);labels(280,true);
   const has=!!s.interventions.length,plot=graph(s,850,290),ox=M+20,oy=320;
   plot.ticks.forEach(t=>{stroke(ox+plot.left,oy+t.y,ox+plot.w-plot.right,oy+t.y);text(t.n,ox+plot.left-7,oy+t.y,17,muted,false,'right')});
   const guides=[...new Set(plot.markers.map(v=>v.x))];if(guides.length<=30)for(const x of guides)stroke(ox+x,oy+plot.top,ox+x,oy+plot.h-plot.bottom,'#c7d2dc',1,[3,4]);
   for(const t of teams){const pts=plot.lines[t];ctx.beginPath();ctx.strokeStyle=chartColor(d.colors[t]);ctx.lineWidth=4;ctx.setLineDash(t==='B'?[9,5]:[]);pts.forEach(([x,y],i)=>i?ctx.lineTo(ox+x,oy+y):ctx.moveTo(ox+x,oy+y));ctx.stroke();ctx.setLineDash([])}
   for(const l of plot.lanes){stroke(ox+plot.left,oy+l.y,ox+plot.w-plot.right,oy+l.y,line,1);text(l.label,ox+plot.left-10,oy+l.y,16,chartColor(d.colors[l.team]),true,'right')}
   for(const v of plot.markers){const x=ox+v.x,y=oy+v.y,c=chartColor(d.colors[v.team]);if(v.type==='timeout')rect(x-5,y-5,10,10,c,null,1);else{ctx.beginPath();ctx.fillStyle=c;ctx.arc(x,y,5,0,Math.PI*2);ctx.fill()}if(v.count>1){ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.arc(x,y,7.5,0,Math.PI*2);ctx.stroke()}}
   text('0',ox+plot.left,oy+plot.h-6,17,muted);text((s.points.length-1)+' puntos',ox+plot.w-plot.right,oy+plot.h-6,17,muted,false,'right');
   const run=s.runs.A;if(run&&run.n>=3){rect(M,619,I,60,'#e5f3fa');text('Mejor racha propia: '+run.n+' puntos · del '+score(run.from)+' al '+score(run.to),M+18,650,23,ink,true)}
   title(s.rotation.positional?'Posición de '+E.personWord(d.competition,'setter'):'Balance por giro',714);const nums=d.format==='4x4'?[4,3,1,2]:[4,3,2,5,6,1],cols=nums.length/2,tw=(I-42)/cols;
   rect(M,754,I,222,'#102b4e');rect(M+5,759,I-10,104,'#04799e',null,7);
   nums.forEach((n,i)=>{const r=s.rot[n-1],x=M+14+(i%cols)*(tw+7),y=766+Math.floor(i/cols)*104;rect(x,y,tw,92,r.total?(r.balance>0?'#d7f2df':r.balance<0?'#fbdcde':'#fff'):'#e5eaf0');text((s.rotation.positional?'R':'G')+n,x+tw/2,y+18,18,muted,false,'center');text(r.total?fmt(r.balance):'—',x+tw/2,y+47,32,r.balance<0?'#a62c35':ink,true,'center');text(r.a+'–'+r.b,x+tw/2,y+76,18,muted,false,'center')});
   para(rotationNote(s,d),M,1005,I,19);
   title('Intervenciones y tanteos',1084);
   const eventRows=teams.flatMap(t=>['timeout','change'].map(type=>{const r=s.interventions.filter(v=>v.team===t&&v.type===type);return {t,type,total:r.reduce((n,v)=>n+v.count,0),values:r.map(v=>score(v.score)+(v.count>1?' ×'+v.count:''))}}));
   font(18);for(const r of eventRows)r.overflow=ctx.measureText(r.values.join(' · ')).width>I-230;const long=eventRows.some(r=>r.overflow);
   eventRows.forEach((r,i)=>{const yy=1120+i*33,c=chartColor(d.colors[r.t]);text((r.t==='A'?'Propio':'Rival')+' · '+(r.type==='timeout'?'TM':'Cambios')+' ('+r.total+')',M,yy,18,c,true);fit(r.overflow?'Ver detalle en la página siguiente':r.values.join(' · ')||'—',M+230,yy,I-230,18,ink)});
   text('TM = tiempo muerto · C = cambio · Tanteos propio–rival.',M,1264,18,muted);text(s.coverage.tagged+' de '+s.coverage.total+' puntos con acción final · Las marcas no prueban causalidad.',M,1293,18,muted);
   if(long)for(let i=0;i<s.interventions.length;i+=23){start('Set '+s.number+' · Intervenciones',d.names.A+' – '+d.names.B+' · Tanteos propio–rival');s.interventions.slice(i,i+23).forEach((v,j)=>{const yy=248+j*45;rect(M,yy,I,40,j%2?'#f4f7fa':'#fff');text(score(v.score),M+14,yy+20,21,ink,true);fit(d.names[v.team],M+130,yy+20,365,20,chartColor(d.colors[v.team]),true);fit((v.type==='timeout'?'Tiempo muerto':'Cambio')+(v.count>1?' ×'+v.count:''),M+510,yy+20,I-510-14,20,ink)});text('Las marcas muestran el orden del registro, no una relación causal.',M,1310,18,muted)}

  }
  for(const t of teams){
   const list=d.players[t].filter(v=>v.positive+v.negative+v.sanctions).sort((a,b)=>a.n-b.n),unknown=d.unattributed[t];
   for(let i=0;i<Math.max(1,list.length);i+=14){
    start('Rendimiento individual',d.names[t]+' · Todos los sets registrados',t);const a=team(t);
    const heads=['Dorsal','Ataque','Bloqueo','Saque','Errores','Rojas','Balance ±'],xs=[88,200,312,424,536,648,830],maxBalance=Math.max(1,...list.map(v=>Math.abs(v.balance)));
    rect(M,244,I,56,a.fill,'#102b4e33');heads.forEach((h,k)=>text(h,xs[k],272,20,a.text,true,'center'));
    const chunk=list.slice(i,i+14);
    chunk.forEach((v,j)=>{const yy=308+j*55;rect(M,yy,I,52,j%2?'#f4f7fa':'#fff');[v.n,v.values.attack,v.values.block,v.values.ace,v.negative,v.sanctions].forEach((n,k)=>text(n,xs[k],yy+26,24,ink,k===0,'center'));text(fmt(v.balance),830,yy+15,22,v.balance<0?'#a62c35':'#176647',true,'center');rect(762,yy+29,136,9,'#e2e8ee');stroke(830,yy+27,830,yy+40,'#52687c',1);const w=66*Math.abs(v.balance)/maxBalance;if(w>0)rect(v.balance<0?830-w:830,yy+29,w,9,v.balance<0?'#a62c35':'#176647',null,2)});
    const notesY=Math.max(385,322+chunk.length*55);
    if(!list.length)text('Sin acciones asociadas a dorsales.',M,341,24,muted);
    para((d.players[t].length-list.length)+' '+E.personWord(d.competition,'called')+' sin acción identificada · '+(unknown.positive+unknown.negative+unknown.sanctions)+' acciones sin dorsal · '+d.staff[t]+' rojas al cuerpo técnico.',M,notesY,I,20);
    para('± = aciertos menos errores técnicos registrados. Las rojas se muestran aparte. No expresa eficacia ni rendimiento total.',M,notesY+78,I,20);
   }
  }
  return g.RotaReport.pdfFromCanvases(pages)
 }
 const R={data,graph,chartColor,percent,note,fmt,score,summaryHTML,setHTML,playerHTML,pdf};
 if(typeof module!=='undefined'&&module.exports)module.exports=R;else g.RotaCoachReport=R
})(globalThis);
