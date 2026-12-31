/* ROTACyL · one-page A3 landscape draft. Original FVCL layout.
 * The compact form is never a certificate. Anything that cannot fit is flagged;
 * the independent detailed export remains available with the complete records.
 */
(function(g){
 'use strict';
 const D=typeof module==='object'&&module.exports?require('./scoresheet.js'):g.RotaScoresheet;
 const S=['A','B'],other=t=>t==='A'?'B':'A',blank='—',rom=['I','II','III','IV','V','VI'];
 const ink='#153957',grid='#738593',pale='#edf4f7',slate='#dce9ef',blue='#087b9f',gray='#e9ecef',amber='#835321',white='#ffffff';
 const nat=n=>Number.isSafeInteger(n)&&n>=0, scoreOk=s=>Array.isArray(s)&&s.length===2&&s.every(nat), score=(s,t='A')=>scoreOk(s)?(t==='A'?s:s.slice().reverse()).join(':'):blank;
 const tm=n=>Number.isFinite(n)&&n>0?new Date(n).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):blank;
 const mins=n=>nat(n)?Math.floor(n/60)+"'":blank;
 const total=(a,fn)=>a.length&&a.every(s=>nat(fn(s)))?a.reduce((n,s)=>n+fn(s),0):blank;
 const display=v=>v==null||v===blank?'':String(v);
 const codes={warning:'W',penalty:'P',expulsion:'E',disqualification:'D',delayWarning:'W',delayPenalty:'P'};
 const impro=e=>/improcedente/i.test(e.kind);
 const actor=e=>e.target==='player'?e.dorsal:e.person||({coach:'C',assistant:'AC',delegate:'D',staff:'Of.',team:'Eq.'}[e.target]||'Eq.');
 D.sheetPlan=d=>{
  const warnings=[],note=x=>{if(!warnings.includes(x))warnings.push(x)};
  const sets=d.sets.filter(s=>Number.isInteger(s.number)&&s.number>=1&&s.number<=5);
  if(sets.length!==d.sets.length||new Set(sets.map(s=>s.number)).size!==sets.length)note('Numeración de sets: revisar el informe detallado.');
  const candidates=sets.filter(s=>s.fieldChanges.length&&s.number===d.decidingNumber);
  let split=null;
  if(candidates.length===1){const s=candidates[0],change=s.fieldChanges[0];if(s.trusted&&s.fieldChanges.length===1&&S.includes(s.initialLeft)&&change.left===other(s.initialLeft)&&scoreOk(change.score)&&Number.isInteger(change.index))split={number:s.number,team:s.initialLeft,change};}
  const sanctions=[],requests=[],observations=[];
  for(const s of sets){
   if(!s.trusted)note('Set '+s.number+': turnos y orden de cambios no fiables.');
   if(s.partial||!s.winner)note('Set '+s.number+': cierre no acreditado.');
   for(const issue of s.issues)if(!observations.includes('S'+s.number+': '+issue))observations.push('S'+s.number+': '+issue);
   const max=s.number===d.decidingNumber?30:48;
   for(const t of S){
    const idx=t==='A'?0:1;
    if(!scoreOk(s.score)||s.score[idx]>max)note('Set '+s.number+': tanteo fuera de la cuadrícula.');
    if(s.timeouts[t].length>2)note('Set '+s.number+': tiempos adicionales.');
    for(let i=1;i<=d.size;i++){
     if(s.changes[t].filter(c=>c.slot===i).length>2)note('Set '+s.number+': sustituciones adicionales.');
     const count=s.turns[t].filter(c=>c.slot===i).length+(s.initialServe!==t&&i===1?1:0);
     if(count>8)note('Set '+s.number+': rondas de saque adicionales.');
    }
    for(const c of s.changes[t])if(c.kind==='exceptional'||c.slot==null){
     note('Set '+s.number+': cambios especiales o sin columna.');
     observations.push('S'+s.number+' '+t+' '+c.out+'→'+c.in+' ('+score(c.score,t)+') '+(c.kind==='exceptional'?'Excepcional':'Revisar')+(c.reason?' · '+c.reason:''));
    }
   }
   for(const e of s.sanctions){sanctions.push({...e,set:s.number});if(!codes[e.kind])note('Sanción sin código convencional: revisar.');if(e.detail||e.person||String(e.kind||'').startsWith('delay'))observations.push('S'+s.number+' '+(e.team||'')+' '+e.kind+' '+[e.person,e.detail].filter(Boolean).join(' · '));}
   for(const e of s.incidents){if(impro(e)&&S.includes(e.team))requests.push({...e,set:s.number});else observations.push('S'+s.number+' '+(e.team||'')+' '+e.kind+' '+e.note);if(impro(e)&&e.note)observations.push('S'+s.number+' '+e.kind+' · '+e.note)}
   for(const e of s.review)observations.push('S'+s.number+' '+e.kind+' · '+e.detail);
   for(const e of s.fieldChanges)if(!split||s.number!==split.number||e.index!==split.change.index){note('Cambio de campo fuera del bloque convencional: revisar.');observations.push('S'+s.number+' cambio de campo '+score(e.score)+' · Izquierda '+(e.left||blank))}
  }
  for(const t of S){if(d.teams[t].roster.filter(r=>!r.libero).length>15||d.teams[t].roster.filter(r=>r.libero).length>2)note('Equipo '+t+': plantilla supera las casillas de esta hoja.');}
  if(sanctions.length>12)note('Sanciones adicionales fuera de la cuadrícula.');
  if(S.some(t=>requests.filter(e=>e.team===t).length>2))note('Solicitudes improcedentes adicionales.');
  if(observations.length>(split?4:5))note('Observaciones adicionales en el informe detallado.');
  if(d.issues.length)note('El encuentro tiene datos que requieren revisión.');
  return {sets,split,sanctions,requests,observations,warnings};
 };
 D.sheet=(d,logo=null)=>{
  const plan=D.sheetPlan(d),W=1190,H=842,M=15,G=5,FULL=W-2*M,scale=3;
  const canvas=g.document.createElement('canvas');canvas.width=W*scale;canvas.height=H*scale;const c=canvas.getContext('2d');c.scale(scale,scale);
  let shortened=false;
  const font='"Segoe UI", Arial, "Liberation Sans", sans-serif';
  function rect(x,y,w,h,fill=null,stroke=grid,sw=.45){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.strokeRect(x,y,w,h)}}
  function line(x,y,X,Y,col=grid,sw=.45){c.strokeStyle=col;c.lineWidth=sw;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  function text(v,x,y,w,h,size=8,bold=false,align='left',col=ink){
   if(!display(v))return;let s=display(v);const set=()=>{c.font=(bold?'bold ':'')+size+'px '+font};set();
   while(c.measureText(s).width>w-4&&size>5.5){size-=.2;set()}
   if(c.measureText(s).width>w-4){shortened=true;while(s.length&&c.measureText(s+'…').width>w-4)s=s.slice(0,-1);s+='…'}
   c.fillStyle=col;c.textBaseline='middle';c.textAlign=align;c.fillText(s,align==='center'?x+w/2:align==='right'?x+w-2:x+2,y+h/2);c.textAlign='left'
  }
  function cell(v,x,y,w,h,fill=null,bold=false,size=8,align='center',col=ink){rect(x,y,w,h,fill);text(v,x,y,w,h,size,bold,align,col)}
  function strip(v,x,y,w,h=14){rect(x,y,w,h,ink,ink);text(v,x+2,y,w-4,h,8.5,true,'left',white)}
  function field(l,v,x,y,w,h=21){rect(x,y,w,h);text(l,x+1,y,w,h/2,6.1,true,'left',blue);text(v,x+1,y+h/2-1,w,h/2+1,8.5)}
  function cross(x,y,w,h){line(x,y,x+w,y+h,'#9ba8b0',.7);line(x+w,y,x,y+h,'#9ba8b0',.7)}
  function circle(x,y,w,h){c.strokeStyle=blue;c.lineWidth=.85;c.beginPath();c.ellipse(x+w*.5,y+h*.5,Math.min(w*.44,6),4.4,0,0,Math.PI*2);c.stroke()}
  rect(0,0,W,H,white,null);
  if(logo?.width&&logo?.height){const lw=Math.min(103,32*logo.width/logo.height);c.drawImage(logo,M,12,lw,lw*logo.height/logo.width)}
  else text('FVCL',M,12,105,30,18,true,'center',blue);
  text('ACTA DE PARTIDO',M+112,11,220,24,17,true);text('ROTACyL · '+d.size+' × '+d.size+'   |   BORRADOR NO OFICIAL',M+112,33,337,14,8,true,'left',amber);
  const info=d.info;let x=M+450;
  for(const [l,v,w] of [['COMPETICIÓN',info.competition,286],['FECHA',info.date,90],['HORA PREVISTA',info.scheduled,75],['N.º PARTIDO / JORNADA',[info.reference,info.round].map(display).filter(Boolean).join(' / '),FULL-450-286-90-75]]){field(l,v,x,11,w);x+=w}
  x=M+450;for(const [l,v,w] of [['LOCALIDAD',info.locality,230],['INSTALACIÓN',info.venue,250],['CATEGORÍA / DIVISIÓN',[info.category,info.division].map(display).filter(Boolean).join(' / '),FULL-450-480]]){field(l,v,x,32,w);x+=w}
  field('EQUIPO A',d.teams.A.name,M,56,FULL/2);field('EQUIPO B',d.teams.B.name,M+FULL/2,56,FULL/2);
  function panel(s,t,x,y,w,h,pre=null,deciding=false){
   const idx=t==='A'?0:1,received=s?.initialServe===other(t),points=s?(pre?pre.score[idx]:s.score[idx]):null;
   rect(x,y,w,h);cell(t&&s?t+' · '+d.teams[t].name:'',x,y,w-29,13,pale,true,8,'left');cell(s&&S.includes(s.initialServe)?received?'R':'S':'',x+w-29,y,29,13,pale,true,8.8);
   const pw=42,sw=(w-pw)/6,gy=y+24;
   for(let k=0;k<6;k++){
    const xx=x+k*sw,unused=k>=d.size;
    cell(rom[k],xx,y+13,sw,11,pale,true,7.8);cell(s&&!unused?s.initial[t][k]:'',xx,gy,sw,12,unused?gray:null,true,9);
    const ch=s&&!unused&&s.trusted?s.changes[t].filter(a=>a.slot===k+1&&(!pre||a.index<=pre.index)):[];
    for(let j=0;j<4;j++){const a=ch[Math.floor(j/2)],v=a?(j%2===0?a.in+(a.kind==='exceptional'?'*':''):score(a.score,t)):'';const yy=gy+12+j*9.5;cell(v,xx,yy,sw,9.5,unused?gray:null,false,7.5);if(a&&j===2&&a.in===s.initial[t][k])circle(xx,yy,sw,9.5)}
    const turns=s&&!unused&&s.trusted?s.turns[t].filter(a=>a.slot===k+1):[],entries=s?.trusted&&received&&k===0?[{v:'X'}]:[];
    const final=s?.turns?.[t]?.at(-1);
    for(const a of turns){if(pre&&a.startIndex>pre.index)continue;const incomplete=!!pre&&a.endIndex>pre.index;entries.push({v:incomplete?'…':a.ownEnd+(a.played===0?'*':''),turn:a,complete:!incomplete})}
    const ry=gy+50,rr=(y+h-ry)/4;
    for(let i=0;i<8;i++){const a=entries[i],px=xx+Math.floor(i/4)*sw/2,py=ry+(i%4)*rr;cell(a?.v,px,py,sw/2,rr,unused?gray:null,false,7.5);if(a?.turn&&a.turn===final&&a.complete&&!pre&&!s.partial)circle(px,py,sw/2,rr)}
    if(unused)cross(xx,gy,sw,y+h-gy);
   }
   const px=x+w-pw,ph=(h-24-27)/(deciding?10:12),rows=deciding?10:12,count=deciding?30:48,cols=count/rows;
   cell('PUNTOS',px,y+13,pw,11,pale,true,6.7);
   for(let i=0;i<count;i++){const xx=px+Math.floor(i/rows)*pw/cols,yy=gy+i%rows*ph,got=nat(points)&&i+1<=points;cell(i+1,xx,yy,pw/cols,ph,got?slate:null,i+1===points,5.7);if(got)line(xx+1,yy+ph-1,xx+pw/cols-1,yy+1,blue,.45)}
   const ty=y+h-27;cell('T. MUERTOS',px,ty,pw,9,pale,true,5.9);const ts=s?s.timeouts[t].filter(a=>!pre||a.index<=pre.index):[];
   for(let i=0;i<2;i++)cell(ts[i]?score(ts[i].score,t):'',px,ty+9+i*9,pw,9,null,true,7);
   if(s&&!s.trusted){rect(x,y+h-20,w-pw,20,pale);text('REVISAR TURNOS Y CAMBIOS',x,y+h-20,w-pw,20,7.5,true,'center',amber)}
  }
  function setBlock(num,x,y,w,h=151){
   const s=plan.sets.find(a=>a.number===num),order=s&&S.includes(s.initialLeft)?[s.initialLeft,other(s.initialLeft)]:S;
   strip('SET '+num+(s?' · Inicio '+display(tm(s.start))+' / Fin '+display(tm(s.end))+' · '+mins(s.duration)+(s.partial?' · INCOMPLETO':''):' · NO DISPUTADO'),x,y,w);
   if(s)text('A:B '+score(s.score),x+w-83,y,81,14,9,true,'right',white);
   const lab=44,yy=y+14,hh=h-14,tw=(w-lab)/2;
   cell('EQUIPO',x,yy,lab,13,pale,true,7);cell('ORDEN',x,yy+13,lab,11,pale,true,7);cell('Titulares',x,yy+24,lab,12,pale,true,7);
   ['Cambio','Tanteo','Retorno','Tanteo'].forEach((a,i)=>cell(a,x,yy+36+i*9.5,lab,9.5,pale,false,6.4));
   const ry=yy+74,rr=(yy+hh-ry)/4;for(let i=0;i<4;i++)cell((i+1)+'° / '+(i+5)+'°',x,ry+i*rr,lab,rr,pale,false,6.6);
   panel(s,order[0],x+lab,yy,tw,hh,plan.split?.number===num?plan.split.change:null,num===d.decidingNumber);
   panel(s,order[1],x+lab+tw,yy,tw,hh,null,num===d.decidingNumber);
  }
  const Y=82,SH=151,SW=(FULL-G)/2;
  for(let i=0;i<4;i++)setBlock(i+1,M+(i%2)*(SW+G),Y+Math.floor(i/2)*(SH+G),SW);
  const y3=Y+2*(SH+G),rw=335,lx=M+FULL-rw,leftw=FULL-rw-G,fifth=(leftw-G)*.65,cw=leftw-G-fifth,cx=M+fifth+G;
  setBlock(5,M,y3,fifth);
  strip('CAMBIO DE CAMPO'+(plan.split?' · SET '+plan.split.number:' · SET DECISIVO'),cx,y3,cw);
  if(plan.split)text('A:B '+score(plan.split.change.score),cx+cw-67,y3,65,14,8,true,'right',white);
  panel(plan.split?plan.sets.find(s=>s.number===plan.split.number):null,plan.split?.team,cx,y3+14,cw,SH-14,null,true);
  // Roster and approvals; blank fields are genuinely blank, not inferred.
  let y=y3;strip('PLANTILLAS · DORSALES Y APELLIDOS',lx,y,rw);y+=14;const hw=rw/2;
  for(const [j,t] of S.entries())cell(t+' · '+d.teams[t].name,lx+j*hw,y,hw,14,pale,true,8,'left');y+=14;
  for(const [j,t] of S.entries()){
   const rs=d.teams[t].roster.filter(r=>!r.libero);
   for(let i=0;i<15;i++){const a=rs[i],xx=lx+j*hw,Y2=y+i*10.2;cell(a?.n,xx,Y2,20,10.2,null,false,7.3);cell(a?.name,xx+20,Y2,hw-38,10.2,null,false,7.5,'left');cell(a?.captain?'C':'',xx+hw-18,Y2,18,10.2,null,true,7.2)}
  }y+=153;
  strip('LÍBEROS'+(d.size===4?' · NO PROCEDE':''),lx,y,rw,13);y+=13;
  for(let i=0;i<2;i++){for(const [j,t] of S.entries()){const a=d.teams[t].roster.filter(r=>r.libero)[i],xx=lx+j*hw;cell(a?.n,xx,y,20,11,d.size===4?gray:null,false,7.5);cell(a?.name,xx+20,y,hw-20,11,d.size===4?gray:null,false,7.5,'left');if(d.size===4)cross(xx,y,hw,11)}y+=11}
  strip('OFICIALES DE EQUIPO',lx,y,rw,13);y+=13;
  for(const [k,l] of [['coach','C'],['assistant','AC'],['delegate','D'],['trainer','T'],['doctor','M']]){for(const [j,t] of S.entries()){const xx=lx+j*hw;cell(l,xx,y,19,12,pale,true,7);cell(d.teams[t].staff[k],xx+19,y,hw-19,12,null,false,7.5,'left')}y+=12}
  y+=G;strip('FIRMAS · CAPITANES Y ENTRENADORES',lx,y,rw,13);y+=13;
  for(const l of ['Capitán/a','Entrenador/a']){for(const [j,t] of S.entries()){const xx=lx+j*hw;rect(xx,y,hw,35);text(l+' '+t,xx+1,y,hw-2,9,6.5,true)}y+=35}
  const by=y3+SH+G,sancw=219,resultw=233,mw=leftw-sancw-resultw-2*G,mx=M+sancw+G,qx=mx+mw+G;
  strip('SANCIONES',M,by,sancw);let sy=by+14;const widths=[27,27,27,27,25,24,sancw-157];
  function sr(vals,yy,header=false){let xx=M;vals.forEach((v,i)=>{cell(v,xx,yy,widths[i],13,header?pale:null,header,7.2);xx+=widths[i]})}
  sr(['W','P','E','D','Eq.','Set','A:B'],sy,true);sy+=13;
  for(let i=0;i<12;i++){const e=plan.sanctions[i],r=['','','','',e?.team,e?.set,e?score(e.score):''];if(e){const k=['W','P','E','D'].indexOf(codes[e.kind]);if(k>=0)r[k]=(actor(e)??'?')+(String(e.kind||'').startsWith('delay')?'*':'')}sr(r,sy);sy+=13}
  strip('SOLICITUD IMPROCEDENTE',M,sy,sancw,13);sy+=13;
  for(const t of S){cell('Equipo '+t,M,sy,60,14,pale,true,7,'left');cell(plan.requests.filter(e=>e.team===t).slice(0,2).map(e=>'S'+e.set+' '+score(e.score)).join(' / '),M+60,sy,sancw-60,14,null,false,7,'left');sy+=14}
  strip('OBSERVACIONES Y REVISIÓN',mx,by,mw);rect(mx,by+14,mw,112);
  const notes=['S = saque inicial · R = recepción · X = turno no servido.','* Derecho a saque sin jugada; cambios excepcionales/demoras marcados.'];
  if(plan.split)notes.push('Cambio: '+plan.split.team+' a la derecha; bloque final acumula sus datos. … = turno abierto.');
  const remaining=Math.max(0,7-notes.length);notes.push(...plan.observations.slice(0,remaining));
  if(plan.observations.length>remaining&&!plan.warnings.includes('Observaciones adicionales en el informe detallado.'))plan.warnings.push('Observaciones adicionales en el informe detallado.');
  for(let i=0;i<notes.length;i++)text(notes[i],mx+2,by+15+i*12,mw-4,12,7.1);
  text(d.missing.length+' campos pendientes de completar / verificar. Firmas sin recoger.',mx+2,by+101,mw-4,12,7.2,true,'left',amber);
  let ty=by+126;strip('APROBACIÓN · EQUIPO ARBITRAL',mx,ty,mw);ty+=14;const aw=[70,mw-153,39,44];
  for(let i=0;i<6;i++){let xx=mx;const vals=i?[(d.officials[i-1]||[])[0]?.replace(' (si procede)',''),(d.officials[i-1]||[])[1],'','']:['Cargo','Nombre','Licencia','Firma'];vals.forEach((v,j)=>{cell(v,xx,ty+i*18,aw[j],18,i?null:pale,!i,7,j<2?'left':'center');xx+=aw[j]})}
  strip('RESULTADO FINAL · A / B',qx,by,resultw);let ry=by+14;const ww=[19,19,19,22,resultw-158,22,19,19,19];
  function rr(vals,yy,head=false){let xx=qx;vals.forEach((v,j)=>{cell(v,xx,yy,ww[j],19,head?pale:null,head,7.5);xx+=ww[j]})}
  rr(['T','S','G','P','SET / MIN','P','G','S','T'],ry,true);ry+=19;
  for(let i=1;i<=5;i++){const s=plan.sets.find(a=>a.number===i);rr(s?[s.reported.A.tos,s.reported.A.subs,s.winner?Number(s.winner==='A'):'',s.score[0],i+' / '+mins(s.duration),s.score[1],s.winner?Number(s.winner==='B'):'',s.reported.B.subs,s.reported.B.tos]:['','','','',i,'','','',''],ry);ry+=19}
  rr([total(d.sets,s=>s.reported.A.tos),total(d.sets,s=>s.reported.A.subs),d.count.A,total(d.sets,s=>s.score[0]),'TOTAL '+mins(d.play),total(d.sets,s=>s.score[1]),d.count.B,total(d.sets,s=>s.reported.B.subs),total(d.sets,s=>s.reported.B.tos)],ry,true);ry+=19;
  field('INICIO / FIN',display(tm(d.start))+' / '+display(tm(d.end)),qx,ry,resultw/2);field('DURACIÓN TOTAL',mins(d.total),qx+resultw/2,ry,resultw/2);ry+=21;
  rect(qx,ry,resultw,29,pale);text('GANADOR',qx+2,ry,resultw-4,10,7,true,'left',blue);text(d.winner?d.teams[d.winner].name:'Pendiente de confirmar',qx+2,ry+10,resultw-45,19,8.5,true);text(d.count.A+':'+d.count.B,qx+resultw-43,ry,41,29,13,true,'center');ry+=29;
  text('T = tiempos · S = cambios · G = sets · P = puntos',qx,ry+1,resultw,12,6.2);
  line(M,H-20,W-M,H-20,blue,1);
  if(plan.warnings.length||shortened){text('REVISAR · Consultar el informe detallado: esta hoja no contiene todos los datos o hay incidencias.',M,H-43,FULL,19,9,true,'left',amber)}
  text('ROTACyL · Dirección Técnica FVCL | Borrador sin validez oficial · A3 horizontal · 1/1',M,H-19,FULL,12,7);
  return canvas;
 };
 if(typeof module==='object'&&module.exports)module.exports=D;
})(globalThis);
