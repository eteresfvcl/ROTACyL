/* ROTACyL · provisional scoresheet. Local, read-only projection of the referee journal.
   Not an official form or a certification. Never invent missing service rounds. */
(function(g){
 'use strict';
 const E=typeof module==='object'&&module.exports?require('./engine.js'):g.RotaEngine;
 const D={}, sides=['A','B'], other=t=>t==='A'?'B':'A', team=t=>sides.includes(t), nat=n=>Number.isSafeInteger(n)&&n>=0, dorsal=n=>Number.isInteger(n)&&n>=1&&n<=99;
 const roman=['I','II','III','IV','V','VI'], blank='—', scoreOk=v=>Array.isArray(v)&&v.length===2&&v.every(nat), scoreText=v=>scoreOk(v)?v.join('–'):blank;
 const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 const lineOk=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(dorsal)&&new Set(a).size===n;
 const time=v=>Number.isFinite(v)&&v>0?new Date(v).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):blank;
 const duration=v=>Number.isFinite(v)&&v>=0?(Math.floor(v/60)+' min '+String(v%60).padStart(2,'0')+' s'):blank;
 const str=v=>typeof v==='string'&&v.trim()?v.trim():blank;
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const displayScore=(v,t)=>!scoreOk(v)?blank:t==='A'?scoreText(v):v.slice().reverse().join('–');
 D.replay=(s,size)=>{
  const issues=[],warn=x=>{if(!issues.includes(x))issues.push(x)},fail=x=>{warn(x);trusted=false};
  let trusted=true,score=[0,0],serve=s.initialServe,left=s.initialLeft;
  let line={},offset={A:0,B:0},turns={A:[],B:[]},changes={A:[],B:[]},timeouts={A:[],B:[]},fieldChanges=[],sanctions=[],incidents=[],review=[],current=null;
  for(const t of sides){
   if(!lineOk(s[t]?.initial,size))fail('Falta una alineación inicial válida.');
   line[t]=lineOk(s[t]?.initial,size)?[...s[t].initial]:Array(size).fill(null);
  }
  if(!team(serve))fail('No consta el saque inicial.');
  if(!team(left))warn('No consta el campo inicial.');
  if(!Array.isArray(s.events))fail('No consta el historial de acciones.');
  const slot=(t,idx=0)=>(offset[t]+idx)%size+1;
  let eventIndex=-1;
  function open(t){current={team:t,slot:slot(t),servers:[line[t][0]],played:0,start:[...score],end:null,ownEnd:null,startIndex:eventIndex,endIndex:null};turns[t].push(current)}
  function close(reason){if(current){current.end=[...score];current.ownEnd=score[current.team==='A'?0:1];current.reason=reason;current.endIndex=eventIndex;current=null}}
  if(trusted)open(serve);
  let ended=false;
  for(const e of Array.isArray(s.events)?s.events:[]){
   eventIndex++;
   if(!e||!scoreOk(e.score)){fail('Hay acciones sin tanteo válido.');continue}
   const eventScore=[...e.score],t=e.team,at=e.time;
   if(e.type==='point'){
    if(ended)fail('Hay puntos después del cierre registrado.');
    if(trusted){
     const idx=t==='A'?0:1,expected=[...score];expected[idx]++;
     if(!team(t)||!equal(expected,eventScore))fail('El historial de puntos no coincide con los tanteos registrados.');
     else {
      const rotates=serve!==t;if(current&&e.source!=='sanction')current.played++;
      if(typeof e.rotation==='boolean'&&e.rotation!==rotates)fail('La rotación de un punto no coincide con el saque.');
      if(rotates){close('Pérdida de saque');line[t]=E.rotate(line[t]);offset[t]=(offset[t]+1)%size;serve=t;score=eventScore;open(t)}else score=eventScore;
      if(dorsal(e.server)&&e.server!==line[t][0])fail('Un dorsal al saque no coincide con la formación reconstruida.');
     }
    }
    if(e.change){left=team(left)?other(left):null;fieldChanges.push({score:eventScore,left,type:'Cambio de campo registrado',time:at,index:eventIndex})}
   }else if(e.type==='sub'||e.type==='exceptional'){
    if(!team(t)){fail('Cambio sin equipo identificado.');continue}
    const idx=line[t].indexOf(e.out),column=trusted&&idx>=0?slot(t,idx):null;
    changes[t].push({slot:column,out:e.out,in:e.into,score:eventScore,kind:e.type,reason:e.reason||'',time:at,index:eventIndex});
    if(trusted){if(!equal(score,eventScore)||idx<0||!dorsal(e.into)||line[t].includes(e.into))fail('Un cambio no coincide con la formación o el tanteo.');else{line[t][idx]=e.into;if(current&&t===serve&&idx===0)current.servers.push(e.into)}}
   }else if(e.type==='timeout'){
    if(team(t))timeouts[t].push({score:eventScore,time:at,index:eventIndex});else warn('Tiempo muerto sin equipo identificado.');
   }else if(e.type==='sanction'){
    sanctions.push({team:team(t)?t:null,kind:e.kind,target:e.target,dorsal:e.dorsal,person:e.person||'',detail:e.detail||'',score:eventScore,time:at});
   }else if(e.type==='incident'){
    incidents.push({team:team(t)?t:null,kind:e.kind||'Incidencia',note:e.note||'',score:eventScore,time:at});
   }else if(e.type==='swapFields'){
    left=team(t)?t:null;fieldChanges.push({score:eventScore,left,type:'Cambio manual de campo',time:at,index:eventIndex});
   }else if(e.type==='correctScore'||e.type==='correctTeam'||e.type==='incomplete'){
    fail(e.type==='incomplete'?'Equipo incompleto: puntos administrativos, sin turnos ficticios.':'Corrección manual: revisar turnos y orden de las sustituciones.');
    review.push({score:eventScore,team:team(t)?t:null,kind:e.type,detail:e.reason||''});
    if(e.type==='correctScore'){serve=e.after?.serve;left=e.after?.left}
   }else if(e.type==='end'){
    ended=true;
   }else if(e.type!=='captain'){
    fail('Acción no reconocida: revisar historial.');
   }
   if(e.type!=='point'&&!['correctScore','correctTeam','incomplete'].includes(e.type)&&trusted&&!equal(score,eventScore))fail('Tanteo de una acción no coincide con el historial.');
   score=eventScore;
  }
  const final=[s.score?.A,s.score?.B];
  if(!equal(score,final))fail('El tanteo final no coincide con el historial.');
  if(trusted){
   eventIndex++;close(s.partial?'Registro interrumpido':'Fin del set');
   for(const t of sides){
    if(!equal(line[t],s[t]?.line))fail('La formación final no coincide con el historial.');
    if(s[t]?.subs!==changes[t].filter(c=>c.kind==='sub').length||s[t]?.tos!==timeouts[t].length)fail('Los recuentos de cambios o tiempos no coinciden con el historial.');
   }
  }
  if(s.partial)warn('Set incompleto: no se acredita un ganador.');
  if(!s.partial&&!s.winner)warn('No consta el ganador del set.');
  if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.end<s.start)warn('Horario real del set incompleto.');
  if(!trusted){turns={A:[],B:[]};for(const t of sides)for(const c of changes[t])c.slot=null}
  return {number:s.number,partial:!!s.partial,winner:s.partial?null:team(s.winner)?s.winner:null,score:final,start:s.start,end:s.end,duration:E.setDuration(s),initialServe:team(s.initialServe)?s.initialServe:null,initialLeft:team(s.initialLeft)?s.initialLeft:null,initial:Object.fromEntries(sides.map(t=>[t,lineOk(s[t]?.initial,size)?[...s[t].initial]:Array(size).fill(null)])),reported:Object.fromEntries(sides.map(t=>[t,{subs:nat(s[t]?.subs)?s[t].subs:null,tos:nat(s[t]?.tos)?s[t].tos:null}])),trusted,turns,changes,timeouts,sanctions,incidents,fieldChanges,review,issues};
 };
 // The review is advisory. Start eligibility is checked by the existing engine on a clone.
 D.preflight=(m,serve,left)=>{
  if(!m)return {rows:[],canStart:false};
  const rows=[],meta=m?.meta||{},add=(label,value,ok,required=false)=>rows.push({label,value,ok:!!ok,required});
  const names=sides.map(t=>E.refRoster(m,t)?.name||meta['name'+t]||'—');
  const named=names.every(n=>n&&n!=='—')&&names[0]!==names[1];
  add('Competición y equipos',meta.competition?meta.competition+' · '+names.join(' / '):'Selecciona competición',meta.competition&&named,true);
  for(const t of sides){
   const p=E.refRoster(m,t),n=p?.roster?.length||0,filled=Object.keys(E.surnames(meta.surnames?.[t],p?.roster||[])).length;
   add('Convocatoria '+t,n+' dorsales',n>=(meta.format==='4x4'?4:6),true);
   add('Apellidos '+t,filled+'/'+n,!!n&&filled===n);
   add('Cuerpo técnico '+t,p?.staff?.coach||'Pendiente',!!p?.staff?.coach);
  }
  let valid=false;try{const clone=E.clone(m);E.start(clone,serve,left);valid=true}catch{}
  add('Alineaciones y capitán/a','Equipo A y B',!!m?.draft?.A&&!!m?.draft?.B&&valid,true);
  add('Saque y campo inicial',team(serve)&&team(left)?'Saque '+serve+' · Izquierda '+left:'Pendiente',team(serve)&&team(left),true);
  add('Datos del encuentro',[meta.matchDate,meta.locality,meta.venue,meta.startTime].filter(Boolean).join(' · ')||'Pendiente',!!(meta.matchDate&&meta.locality&&meta.venue&&meta.startTime));
  add('Equipo arbitral',meta.ref1||'Pendiente',!!meta.ref1);
  return {rows,canStart:valid&&!m?.set&&!m?.finished&&(!meta.quick||!!meta.competition)};
 };
 D.project=m=>{
  if(!m?.finished||!m?.teams?.A||!m?.teams?.B||!Array.isArray(m.completed))throw Error('No hay un partido finalizado para preparar el borrador.');
  const meta=m.meta||{},size=meta.format==='4x4'?4:6,sets=m.completed.map(s=>D.replay(s,size)),issues=[],missing=[],add=x=>{if(!missing.includes(x))missing.push(x)};
  const identity=meta.matchIdentity||{},cat=norm(meta.competition).match(/\b(benjamin|alevin|infantil|cadete|juvenil|junior|senior)\b/)?.[1],info={competition:str(meta.competition),date:str(meta.matchDate),scheduled:str(meta.startTime),locality:str(meta.locality),venue:str(meta.venue),round:str(identity.round||meta.encounter?.round),reference:str(identity.official?.id||meta.encounter?.officialRef),code:str(identity.code),category:({benjamin:'Benjamín',alevin:'Alevín',infantil:'Infantil',cadete:'Cadete',juvenil:'Juvenil',junior:'Júnior',senior:'Sénior'})[cat]||blank,division:({f:'Femenina',m:'Masculina'})[E.competitionGender(meta.competition)]||blank};
  for(const [k,name] of Object.entries({competition:'Competición',date:'Fecha',scheduled:'Hora prevista',venue:'Instalación',locality:'Localidad',round:'Jornada/fase',reference:'N.º / referencia oficial (verificar impreso)',category:'Categoría',division:'División'}))if(info[k]===blank)add(name);
  if(!sets.length)issues.push('No constan sets registrados.');
  const count={A:0,B:0};
  for(const s of sets)if(s.winner)count[s.winner]++;
  if(!equal([count.A,count.B],[m.sets?.A,m.sets?.B]))issues.push('Los sets ganados no coinciden con el historial.');
  if(m.manualFinish)issues.push('Finalización manual: confirmar resultado y motivo.');
  const teams=Object.fromEntries(sides.map(t=>{
   const p=m.teams[t],lib=Array.isArray(p.liberos)?p.liberos:[],roster=(Array.isArray(p.roster)?p.roster:[]).filter(dorsal).map(n=>({n,name:str(meta.surnames?.[t]?.[n]),captain:n===p.captain,libero:lib.includes(n)}));
   if(!roster.length||roster.some(r=>r.name===blank))add('Apellidos de participantes · equipo '+t);
   if(!dorsal(p.captain))add('Capitán/a · equipo '+t);
   return [t,{name:str(p.name),roster,staff:E.staff(p.staff)}];
  }));
  const officials=[['1.º árbitro/a',str(meta.ref1)],['2.º árbitro/a',str(meta.ref2)],['Anotador/a',str(meta.scorer)],['Asistente',blank],['Jueces de línea (si procede)',blank]];
  for(const [k,v] of officials.slice(0,3))if(v===blank)add(k+' (si procede)');
  add('Licencias, oficiales adicionales y firmas (si procede)');
  if(size===6&&Object.values(teams).some(t=>t.roster.some(r=>r.libero)))add('Control específico de reemplazos de líberos, si se exige');
  if(sets.some(s=>!s.trusted||s.issues.length))issues.push('Hay sets con datos que requieren revisión; consulta sus avisos.');
  const leader=count.A===count.B?null:count.A>count.B?'A':'B',winner=leader&&!m.manualFinish&&equal([count.A,count.B],[m.sets?.A,m.sets?.B])&&E.resultComplete({...m,number:count.A+count.B},leader)?leader:null;
  if(!winner)issues.push('Ganador reglamentario no acreditado por el borrador.');
  const play=sets.length&&sets.every(s=>Number.isFinite(s.duration))?sets.reduce((n,s)=>n+s.duration,0):null;
  const total=sets.length?E.elapsed(sets[0].start,sets.at(-1).end):null;
  return {size,info,teams,officials,sets,missing,issues,count,winner,play,total,start:sets[0]?.start,end:sets.at(-1)?.end,decidingNumber:E.cup(m)?3:size===6?5:null};
 };
 const row=(...values)=>values.map(v=>v==null?blank:String(v));
 const sum=(arr,fn)=>arr.length&&arr.every(x=>Number.isFinite(fn(x)))?arr.reduce((n,x)=>n+fn(x),0):blank;
 const tName=(d,t)=>team(t)?t+' · '+d.teams[t].name:blank;
 const table=(title,headers,rows,weights=null)=>({title,headers,rows,weights});
 // Shared semantic tables for the mobile preview and printable PDF.
 D.sections=d=>{
  const resultRows=d.sets.map(s=>row(s.number,s.partial?'Incompleto':s.winner||'Revisar',scoreText(s.score),duration(s.duration),s.reported.A.subs,s.reported.B.subs,s.reported.A.tos,s.reported.B.tos));
  const sets=[{title:'Resumen y comprobación',tables:[
   table('Datos del encuentro',['Campo','Valor'],[['Competición',d.info.competition],['Fecha / hora prevista',d.info.date+' · '+d.info.scheduled],['Localidad / instalación',d.info.locality+' · '+d.info.venue],['Jornada / referencia',d.info.round+' · '+d.info.reference],['Código ROTACyL',d.info.code],['Modalidad / división / categoría',d.size+'×'+d.size+' · '+d.info.division+' · '+d.info.category],['Equipo A',d.teams.A.name],['Equipo B',d.teams.B.name],['Hora real de inicio / fin',time(d.start)+' · '+time(d.end)]],[3,7]),
   table('Resultado · S = cambios ordinarios · T = tiempos muertos',['Set','Ganador','A–B','Duración','S A','S B','T A','T B'],resultRows.concat([row('Total',d.count.A+'–'+d.count.B,scoreText([sum(d.sets,s=>s.score[0]),sum(d.sets,s=>s.score[1])]),duration(d.play),sum(d.sets,s=>s.reported.A.subs),sum(d.sets,s=>s.reported.B.subs),sum(d.sets,s=>s.reported.A.tos),sum(d.sets,s=>s.reported.B.tos))]),[1,2,2,3,1,1,1,1]),
   table('Cierre',['Campo','Valor'],[['Ganador registrado',d.winner?tName(d,d.winner):'Pendiente de confirmar'],['Duración total con intervalos',duration(d.total)]],[4,6]),
   table('Revisión antes de firmar',['Comprobación','Detalle'],[...d.issues.map(x=>['Revisar',x]),...d.missing.map(x=>['Completar / verificar',x]),['Firmas','No recogidas por ROTACyL. No sustituye al acta oficial.']],[3,7])
  ]}];
  const role=r=>r?[r.captain?'Cap.':'',r.libero?'L':''].filter(Boolean).join(' · ')||blank:blank;
  const rosterRows=Array.from({length:Math.max(d.teams.A.roster.length,d.teams.B.roster.length)},(_,i)=>{const a=d.teams.A.roster[i],b=d.teams.B.roster[i];return row(a?.n,a?.name,role(a),b?.n,b?.name,role(b))});
  sets.push({title:'Equipos y equipo arbitral',tables:[
   table('Plantillas · A: '+d.teams.A.name+' · B: '+d.teams.B.name,['N.º A','Nombre / apellidos A','Rol A','N.º B','Nombre / apellidos B','Rol B'],rosterRows,[1,4,1.3,1,4,1.3]),
   table('Oficiales de equipo',['Cargo','A','B'],Object.entries(E.staffLabels).map(([k,label])=>row(label,str(d.teams.A.staff[k]),str(d.teams.B.staff[k]))).concat([['Otros (si procede)',blank,blank]]),[3,4,4]),
   table('Equipo arbitral y aprobación',['Cargo','Nombre registrado','Licencia / firma'],d.officials.map(([k,v])=>row(k,v,'________________')),[3,4,3]),
   table('Conformidad',['Equipo','Capitán/a','Entrenador/a'],sides.map(t=>[t,'________________','________________']))]});
  for(const s of d.sets){
   const tables=[table('Estado del set',['Campo','Valor'],[['Tanteo A–B / estado',scoreText(s.score)+' · '+(s.partial?'Incompleto':s.winner?'Ganador '+s.winner:'Revisar')],['Inicio / fin / duración',time(s.start)+' · '+time(s.end)+' · '+duration(s.duration)],['Saque inicial / izquierda',tName(d,s.initialServe)+' / '+tName(d,s.initialLeft)],['Verificación de historial',s.trusted?'Secuencia coherente según los datos registrados':'Turnos no reconstruibles con seguridad'],...(s.trusted&&sides.some(t=>s.turns[t].some(c=>c.played===0))?[['* Turno','Derecho de saque sin jugada de saque registrada.']]:[]),...s.issues.map(x=>['Revisar',x])],[3,7])];
   // Keep six columns for both formats; V/VI are crossed out in minivoley.
   const order=sides.includes(s.initialLeft)?[s.initialLeft,other(s.initialLeft)]:sides;
   for(const t of order){
    const slots=Array.from({length:6},(_,i)=>i>=d.size?'×':s.initial[t][i]??blank);
    const perSlot=(kind,i)=>i>=d.size?'×':!s.trusted?'Revisar':kind==='sub'?s.changes[t].filter(c=>c.slot===i+1).map(c=>c.out+'→'+c.in+' ('+displayScore(c.score,t)+')'+(c.kind==='exceptional'?' E':'')).join(' · ')||blank:s.turns[t].filter(c=>c.slot===i+1).map(c=>String(c.ownEnd)+(c.played===0?'*':'')).join(' · ')||blank;
    tables.push(table('Equipo '+t+' · '+d.teams[t].name,['Orden',...roman],[row('Titulares',...slots),row('Cambios (tanteo propio–rival)',...roman.map((_,i)=>perSlot('sub',i))),row('Turnos · puntos propios al cierre',...roman.map((_,i)=>perSlot('turn',i)))],[2.25,1,1,1,1,1,1]));
    const extra=s.changes[t].filter(c=>!s.trusted||c.kind==='exceptional');if(extra.length)tables.push(table('Sustituciones para revisión · '+t,['Orden','Sale','Entra','Tanteo propio–rival','Tipo / motivo'],extra.map(c=>row(c.slot?roman[c.slot-1]:'Revisar',c.out,c.in,displayScore(c.score,t),c.kind==='exceptional'?'Excepcional · '+c.reason:'Ordinaria')),[1,1,1,2,4]));
   }
   const allTimeouts=sides.flatMap(t=>s.timeouts[t].map(x=>[t,displayScore(x.score,t),time(x.time)]));tables.push(table('Tiempos muertos registrados',['Equipo','Tanteo propio–rival','Hora'],allTimeouts,[1,2,2]));
   if(s.fieldChanges.length)tables.push(table('Cambio de campo',['Tanteo A–B','Izquierda después','Registro'],s.fieldChanges.map(e=>row(scoreText(e.score),tName(d,e.left),e.type))));
   if(s.sanctions.length)tables.push(table('Sanciones',['Equipo','Tanteo A–B','Sanción','Destinatario / detalle'],s.sanctions.map(e=>row(e.team,scoreText(e.score),E.sanctionLabels[e.kind]||e.kind,[e.target,e.dorsal,e.person,e.detail].filter(Boolean).join(' · '))),[1,2,3,4]));
   if(s.incidents.length)tables.push(table('Incidencias y solicitudes improcedentes',['Equipo','Tanteo A–B','Tipo','Observación'],s.incidents.map(e=>row(e.team||'General',scoreText(e.score),e.kind,e.note)),[1,2,3,4]));
   if(s.review.length)tables.push(table('Correcciones / cierre administrativo',['Equipo','Tanteo A–B','Tipo','Motivo'],s.review.map(e=>row(e.team,scoreText(e.score),({correctScore:'Marcador',correctTeam:'Formación',incomplete:'Equipo incompleto'})[e.kind],e.detail)),[1,2,3,4]));
   sets.push({title:'Set '+s.number+(s.partial?' · incompleto':''),tables});
  }
  return sets;
 };
 const esc=x=>String(x??blank).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 D.html=d=>D.sections(d).map((sect,i)=>'<details class="acta-section" '+(i===0?'open':'')+'><summary>'+esc(sect.title)+'</summary>'+sect.tables.map(t=>'<h3>'+esc(t.title)+'</h3>'+(t.rows.length?'<div class="acta-table-scroll"><table class="acta-table"><thead><tr>'+t.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map(v=>'<td'+(v==='×'?' class="acta-unused" aria-label="No aplica"':'')+'>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="small">No constan registros.</p>')).join('')+'</details>').join('');
 // Local PDF using the existing canvas PDF writer. Repeat title/headers on overflow.
 D.canvases=(d,logo=null)=>{
  const W=1240,H=1754,M=58,inner=W-2*M,bottom=H-75,pages=[];
  const font='"Segoe UI", Arial, "Liberation Sans", sans-serif',ink='#153a5d',muted='#556b7e',bg='#eef5f9',lineColor='#d0dce5';
  let cv,ctx,y,page=0,section='';
  function text(v,x,yy,size=25,bold=false,color=ink){ctx.font=(bold?'bold ':'')+size+'px '+font;ctx.fillStyle=color;ctx.fillText(String(v),x,yy)}
  function wrap(v,max,sz=24,bold=false){ctx.font=(bold?'bold ':'')+sz+'px '+font;const ls=[];for(const para of String(v??blank).split('\n')){let buf='';for(const w of para.split(/\s+/)){const next=buf?buf+' '+w:w;if(ctx.measureText(next).width<=max){buf=next;continue}if(buf)ls.push(buf);buf=w;while(ctx.measureText(buf).width>max&&buf.length>1){let i=1;while(i<buf.length&&ctx.measureText(buf.slice(0,i+1)).width<=max)i++;ls.push(buf.slice(0,i));buf=buf.slice(i)}}ls.push(buf||'')}return ls.length?ls:['']}
  function newPage(){if(pages.length>=15)throw Error('El borrador supera 15 páginas. Revisa el partido y utiliza el informe detallado para verificar el historial. No se ha generado un PDF parcial.');cv=g.document.createElement('canvas');cv.width=W;cv.height=H;ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#079ac8';ctx.fillRect(0,0,W,13);page++;pages.push(cv);if(logo?.width&&logo?.height){const h=59,w=Math.min(250,h*logo.width/logo.height);ctx.drawImage(logo,W-M-w,22,w,w*logo.height/logo.width)}text('ROTACyL · FVCL',M,52,34,true);text('BORRADOR DE ACTA · NO OFICIAL',M,87,25,true,'#946200');text(section,M,123,27,true);text('Dirección Técnica · FVCL | Pendiente de revisión y firma',M,H-43,21,false,muted);ctx.textAlign='right';text(page,W-M,H-43,21,false,muted);ctx.textAlign='left';y=151}
  function heading(v){const ls=wrap(v,inner,25,true);for(const l of ls){if(y+34>bottom)newPage();text(l,M,y+25,25,true);y+=29}y+=5}
  function renderTable(t){
   const weights=t.weights||t.headers.map(()=>1),total=weights.reduce((a,b)=>a+b,0),widths=weights.map(w=>w/total*inner),fontSize=t.headers.length>6?20:22,step=fontSize+6,pad=6;
   const cellLines=(r,bold=false)=>r.map((v,i)=>wrap(v,widths[i]-2*pad,fontSize,bold));
   const hlines=cellLines(t.headers,true),hh=Math.max(...hlines.map(l=>l.length))*step+2*pad;
   function draw(lines,h,header=false,raw=null){let x=M;for(let i=0;i<widths.length;i++){ctx.fillStyle=header?bg:raw?.[i]==='×'?'#eef0f2':'#fff';ctx.fillRect(x,y,widths[i],h);ctx.strokeStyle=lineColor;ctx.strokeRect(x,y,widths[i],h);
    if(raw?.[i]==='×'){ctx.strokeStyle='#9aa8b2';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+widths[i],y+h);ctx.moveTo(x+widths[i],y);ctx.lineTo(x,y+h);ctx.stroke()}else lines[i].forEach((l,j)=>text(l,x+pad,y+pad+fontSize+j*step,fontSize,header));x+=widths[i]}y+=h}
   if(y+hh+75>bottom)newPage();heading(t.title);if(y+hh+step+2*pad>bottom)newPage();draw(hlines,hh,true);
   const rows=t.rows.length?t.rows:[['No constan registros.',...t.headers.slice(1).map(()=>blank)]];
   for(const r of rows){const lines=cellLines(r),max=Math.max(...lines.map(a=>a.length));let pos=0;while(pos<max){if(y+step+2*pad>bottom){newPage();heading(t.title+' · continuación');draw(hlines,hh,true)}const count=Math.min(max-pos,Math.max(1,Math.floor((bottom-y-2*pad)/step)));draw(lines.map(l=>l.slice(pos,pos+count)),count*step+2*pad,false,r);pos+=count}}
   y+=10;
  }
  for(const block of D.sections(d)){section=block.title;newPage();for(const t of block.tables)renderTable(t)}
  return pages;
 };
 D.pdf=async(d,detail=false)=>{let logo=null;if(g.FVCL_LOGO&&g.Image)try{logo=await new Promise((resolve,reject)=>{const im=new g.Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=g.FVCL_LOGO})}catch{}return detail?g.RotaReport.pdfFromCanvases(D.canvases(d,logo)):g.RotaReport.pdfFromCanvases([D.sheet(d,logo)],{width:1190.55,height:841.89})};
 if(typeof module==='object'&&module.exports)module.exports=D;else g.RotaScoresheet=D;
})(globalThis);
