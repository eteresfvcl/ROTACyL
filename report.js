/* Exportación local de informe, sin dependencias externas. */
(function(g){
const E=RotaEngine,W=1240,H=1754,margin=70;
const date=t=>new Date(t).toLocaleString('es-ES');
const duration=(start,end)=>E.formatDuration(E.elapsed(start,end))+' (min:s)';
function createImage(){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=FVCL_LOGO})}
function content(m,full){let r=[];const heading=x=>r.push({type:'h',text:x}),line=x=>r.push({type:'p',text:x});
 heading(m.meta.competition);line('Fecha: '+(m.meta.matchDate?m.meta.matchDate.split('-').reverse().join('/'):date(m.created)));line('Hora de inicio: '+(m.meta.startTime||'—'));line('Instalación deportiva: '+(m.meta.venue||'—'));line('Localidad: '+(m.meta.locality||'—'));line('Equipo A: '+m.teams.A.name);line('Equipo B: '+m.teams.B.name);heading('Resultado final: '+m.sets.A+' – '+m.sets.B);if(m.manualFinish)line('Finalización manual por el árbitro. Los sets incompletos no computan como ganados.');line('Parciales (A–B): '+m.completed.map(s=>s.score.A+'–'+s.score.B).join(' · '));line('Duración del encuentro: '+E.formatDuration(E.matchDuration(m))+' (min:s, incluye intervalos)');heading('Equipo arbitral');line('Primer/a árbitro/a: '+(m.meta.ref1||'—'));line('Segundo/a árbitro/a: '+(m.meta.ref2||'—'));line('Anotador/a: '+(m.meta.scorer||'—'));
 for(let t of ['A','B']){let p=m.teams[t];heading('Equipo '+t+' · '+p.name);line('Convocados: '+p.roster.join(', '));for(const n of p.roster){const surname=m.meta.surnames?.[t]?.[n];if(surname)line('Dorsal '+n+' · '+surname)}line('Capitán/a: '+p.captain+' · Líberos: '+(p.liberos.join(', ')||'—'));const staff=E.staff(p.staff);for(const [k,label] of Object.entries(E.staffLabels))line(label+': '+(staff[k]||'—'))}
 for(let s of m.completed){heading('Set '+s.number+(s.partial?' (incompleto)':'')+' · '+s.score.A+'–'+s.score.B+' · '+duration(s.start,s.end));line('Saque inicial: '+s.initialServe+' · Campo izquierdo inicial: '+s.initialLeft);
 for(let t of ['A','B']){line('Equipo '+t+' · Rotación inicial: '+s[t].initial.join(' / '));line('Sustituciones ordinarias: '+s[t].subs+'/'+E.subLimit(m,t)+' · Excepcionales registradas: '+s.events.filter(e=>e.type==='exceptional'&&e.team===t).length+' · Tiempos muertos: '+s[t].tos+'/'+E.timeLimit(m));line('Rotación final: '+s[t].line.join(' / '));}
 const events=s.events.filter(e=>full||e.type!=='point'||e.change||e.source==='sanction');if(events.length){line(full?'Historial del set (tanteo A–B):':'Acciones destacadas (tanteo A–B):');for(let e of events)line(new Date(e.time).toLocaleTimeString('es-ES')+' · '+e.score.join('–')+' · '+E.describe(e))}
 }
 return r;
}
function wrap(ctx,text,width){let lines=[],l='';for(let word of String(text).split(/\s+/)){let n=l?l+' '+word:word;if(ctx.measureText(n).width>width&&l){lines.push(l);l=word}else l=n;while(ctx.measureText(l).width>width&&l.length>1){let i=1;while(i<l.length&&ctx.measureText(l.slice(0,i+1)).width<=width)i++;lines.push(l.slice(0,i));l=l.slice(i)}}if(l)lines.push(l);return lines}
async function pages(m,full){let im=await createImage(),pages=[],canvas,ctx,y,page=0;
 function newPage(){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#079ac8';ctx.fillRect(0,0,W,16);let iw=610,ih=iw*im.height/im.width;ctx.drawImage(im,margin,38,iw,ih);ctx.font='bold 54px Arial';ctx.fillStyle='#10212a';ctx.textAlign='right';ctx.fillText('ROTACyL',W-margin,106);ctx.textAlign='left';ctx.font='24px Arial';ctx.fillStyle='#647582';ctx.fillText('Informe de control del partido',margin,220);ctx.strokeStyle='#dbe5e9';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(margin,239);ctx.lineTo(W-margin,239);ctx.stroke();y=282;pages.push(canvas);page++;ctx.fillStyle='#647582';ctx.font='21px Arial';ctx.fillText('Dirección Técnica · FVCL | No sustituye al acta oficial.',margin,H-42);ctx.textAlign='right';ctx.fillText(String(page),W-margin,H-42);ctx.textAlign='left'}
 newPage();
 for(let row of content(m,full)){
 let head=row.type==='h',font=head?'bold 32px Arial':'26px Arial',step=head?43:36;ctx.font=font;let wrapped=wrap(ctx,row.text,W-margin*2);if(y+wrapped.length*step+15>H-100)newPage();ctx.font=font;ctx.fillStyle=head?'#087ca0':'#172a35';if(head)y+=10;for(let l of wrapped){if(y>H-100){newPage();ctx.font=font;ctx.fillStyle=head?'#087ca0':'#172a35'}ctx.fillText(l,margin,y);y+=step}y+=head?7:2}
 return pages;
}
const bytes=s=>new TextEncoder().encode(s);const dataUrl=c=>Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),x=>x.charCodeAt(0));
function makePDF(pages){let chunks=[],offsets=[0],pos=0;function add(b){if(typeof b==='string')b=bytes(b);chunks.push(b);pos+=b.length}function obj(id,...body){offsets[id]=pos;add(id+' 0 obj\n');for(let b of body)add(b);add('\nendobj\n')}
 add('%PDF-1.4\n% ROTACyL\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids [ '+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+' ] >>');
 pages.forEach((canvas,i)=>{let p=3+i*3,im=p+1,c=p+2,jpg=dataUrl(canvas);obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+c+' 0 R >>');obj(im,'<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');let z=Math.min(595/canvas.width,842/canvas.height),pw=canvas.width*z,ph=canvas.height*z;let body='q\n'+pw.toFixed(3)+' 0 0 '+ph.toFixed(3)+' '+((595-pw)/2).toFixed(3)+' '+((842-ph)/2).toFixed(3)+' cm\n/Im0 Do\nQ\n';obj(c,'<< /Length '+bytes(body).length+' >>\nstream\n'+body+'endstream')});
 let xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'})}
/* Resumen de un vistazo. Las mismas cifras se usan en pantalla, PDF, PNG y correo. */
function summaryData(m){
 const sides=['A','B'],winner=m.sets.A===m.sets.B?null:m.sets.A>m.sets.B?'A':'B',metrics=['points','subs','exceptional','timeouts','warnings','other'];
 const totals=Object.fromEntries(metrics.map(k=>[k,{A:0,B:0}]));
 const rows=m.completed.map(s=>{
  const events=s.events||[],r={number:s.number,duration:E.setDuration(s),winner:s.partial?null:s.winner|| (s.score.A>s.score.B?'A':'B')};
  for(const k of metrics)r[k]={};
  for(const t of sides){
   const sanctions=events.filter(e=>e.type==='sanction'&&e.team===t);
   r.points[t]=s.score[t]||0;r.subs[t]=s[t].subs||0;r.exceptional[t]=events.filter(e=>e.type==='exceptional'&&e.team===t).length;
   r.timeouts[t]=s[t].tos||0;r.warnings[t]=sanctions.filter(e=>e.kind==='warning'||e.kind==='delayWarning').length;r.other[t]=sanctions.length-r.warnings[t];
   for(const k of metrics)totals[k][t]+=r[k][t];
  }
  return r;
 });
 totals.duration=rows.length&&rows.every(r=>r.duration!==null)?rows.reduce((sum,r)=>sum+r.duration,0):null;
 return {matchDuration:E.matchDuration(m),competition:m.meta.competition||'Partido',date:m.meta.matchDate?m.meta.matchDate.split('-').reverse().join('/'):new Date(m.created).toLocaleDateString('es-ES'),startTime:m.meta.startTime||'—',venue:m.meta.venue||'—',locality:m.meta.locality||'—',teams:{A:m.teams.A.name,B:m.teams.B.name},colors:{A:m.teams.A.color,B:m.teams.B.color},sets:{...m.sets},winner,rows,totals,officials:[['1.º árbitro/a',m.meta.ref1||'—'],['2.º árbitro/a',m.meta.ref2||'—'],['Anotador/a',m.meta.scorer||'—']]};
}
const changeValue=(r,t)=>String(r.subs[t])+(r.exceptional[t]?'+'+r.exceptional[t]:'');
const valuesFor=r=>[r.number??'TOTAL',r.points.A+'–'+r.points.B,E.formatDuration(r.duration),changeValue(r,'A')+'–'+changeValue(r,'B'),r.timeouts.A+'–'+r.timeouts.B,r.warnings.A+'–'+r.warnings.B,r.other.A+'–'+r.other.B];
function summaryText(m){
 const d=summaryData(m),fmt=r=>valuesFor(r).join(' | ');
 return [d.competition,'Fecha: '+d.date,'Hora de inicio: '+d.startTime,'Instalación deportiva: '+d.venue,'Localidad: '+d.locality,d.teams.A+' (A) '+d.sets.A+'–'+d.sets.B+' '+d.teams.B+' (B)','Ganador: '+(d.teams[d.winner]||'Sin ganador por sets'),'Duración del encuentro (incluye intervalos): '+E.formatDuration(d.matchDuration)+' min:s','Set | Puntos A–B | Duración (min:s) | Cambios A–B | Tiempos A–B | Amonestaciones A–B | Otras sanciones A–B',...d.rows.map(fmt),fmt(d.totals),'La duración TOTAL de los sets no incluye los intervalos entre sets. Cambios = ordinarios + excepcionales. Amonestaciones: conducta y demora. Otras: castigos, expulsiones y descalificaciones.',...d.officials.map(([name,value])=>name+': '+value)].join('\n');
}
async function summaryCanvas(m){
 const d=summaryData(m),logo=await createImage(),cv=document.createElement('canvas'),sw=1080,rowHeight=64,tableY=620,headerH=76,tableBottom=tableY+headerH+rowHeight*(d.rows.length+1),footY=tableBottom+20,refsY=footY+110,sh=refsY+252;
 cv.width=sw;cv.height=sh;const ctx=cv.getContext('2d'),ink='#102938',muted='#526875',cyan='#04799e',line='#dbe6eb',left=30,right=1050,inner=1020;
 function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
 function rule(x,y,w,stroke=line){rect(x,y,w,2,stroke)}
 function font(size,weight='normal'){ctx.font=weight+' '+size+'px Arial'}
 function txt(value,x,y,size,color=ink,weight='normal',align='left'){font(size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(value),x,y)}
 function fit(value,x,y,w,h,size=34,weight='normal',color=ink,align='left',maxLines=2,minSize=18){
  value=String(value??'—');let lines=[],f=size;
  for(;f>=minSize;f--){font(f,weight);lines=wrap(ctx,value,w);if(lines.length<=maxLines&&lines.length*f*1.14<=h)break}
  if(f<minSize){f=minSize;font(f,weight);lines=wrap(ctx,value,w)}
  // Full text still available in accessible summary and detailed report. Fit unusually long names to the card.
  if(lines.length>maxLines){lines=lines.slice(0,maxLines);let q=lines.at(-1);while(q&&ctx.measureText(q+'…').width>w)q=q.slice(0,-1);lines[lines.length-1]=q+'…'}
  const step=f*1.14,top=y+(h-lines.length*step)/2+step/2;
  lines.forEach((v,i)=>txt(v,x,top+i*step,f,color,weight,align));
 }
 function teamColor(t){const c=d.colors[t];return /^#[0-9a-f]{6}$/i.test(c||'')?c:cyan}
 rect(0,0,sw,sh,'#ffffff');rect(0,0,sw,13,'#079ac8');
 const logoW=390,logoH=logoW*logo.height/logo.width;ctx.drawImage(logo,left,29,logoW,logoH);
 txt('ROTACyL',right,55,49,ink,'bold','right');txt('RESUMEN FINAL',right,101,28,cyan,'bold','right');
 txt(d.date,right,136,25,muted,'normal','right');
 rule(left,155,inner);
 fit(d.competition,left,162,inner,64,33,'bold',ink,'left',2,23);
 // Scoreboard: names, teams, wins and winner. Team colours mark identity without relying on colour for text contrast.
 fit('Hora de inicio: '+d.startTime,left,229,inner,32,25,'normal',muted,'left',1,19);fit('Instalación: '+d.venue,left,262,inner,44,25,'normal',muted,'left',2,18);fit('Localidad: '+d.locality,left,308,inner,42,25,'normal',muted,'left',2,18);const cardY=359,cardH=168,half=(inner-12)/2;for(const [i,t] of ['A','B'].entries()){
  const x=left+i*(half+12);rect(x,cardY,half,cardH,'#edf5f8');rect(x,cardY,half,8,teamColor(t));rect(x+15,cardY+19,40,40,ink);txt(t,x+35,cardY+39,27,'#fff','bold','center');
  fit(d.teams[t],x+66,cardY+16,half-82,66,34,'bold',ink,'left',2,20);
  txt(d.sets[t],x+half/2,cardY+119,82,ink,'bold','center');
 }
 const winY=539;rect(left,winY,inner,61,'#def3e9');rect(left,winY,8,61,'#268254');
 txt('GANADOR',left+22,winY+30,29,'#19683e','bold');fit(d.teams[d.winner]||'Sin ganador por sets',left+184,winY+5,inner-207,51,33,'bold','#154f34','left',2,20);
 // Columns all use A–B order. The totals row sums points and each action category.
 const widths=[82,151,123,164,154,156,190],heads=['SET','PUNTOS','DUR.','CAMBIOS','T. MUERTOS','AMONEST.','OTRAS SANC.'];
 let pos=[left];for(const w of widths)pos.push(pos.at(-1)+w);
 rect(left,tableY,inner,headerH,ink);
 heads.forEach((label,i)=>{const cx=(pos[i]+pos[i+1])/2;fit(label,cx,tableY+6,widths[i]-8,35,25,'bold','#ffffff','center',1,20);if(i>0)txt(i===2?'min:s':'A – B',cx,tableY+55,22,'#bbdbe5','normal','center')});
 const allRows=[...d.rows,d.totals];
 for(let i=0;i<allRows.length;i++){
  const r=allRows[i],total=i===d.rows.length,y=tableY+headerH+i*rowHeight;
  rect(left,y,inner,rowHeight,total?'#dceef5':i%2===0?'#f7fafb':'#ffffff');rule(left,y+rowHeight-2,inner);
  const values=valuesFor(r);
  values.forEach((value,j)=>{
   const cx=(pos[j]+pos[j+1])/2;
   if(j===0){txt(total?'TOTAL':r.number,cx,y+rowHeight/2,total?21:33,total?cyan:ink,'bold','center');return}
   if(j===1&&!total){const a=String(r.points.A),b=String(r.points.B);txt(a,cx-15,y+rowHeight/2,34,r.winner==='A'?cyan:ink,r.winner==='A'?'bold':'normal','right');txt('–',cx,y+rowHeight/2,27,muted,'normal','center');txt(b,cx+15,y+rowHeight/2,34,r.winner==='B'?cyan:ink,r.winner==='B'?'bold':'normal','left');return}
   fit(value,cx,y+4,widths[j]-14,rowHeight-8,total?33:34,total?'bold':'normal',total?cyan:ink,'center',1,21);
  });
 }
 // Brief legend: exceptional changes stay separate; yellow cards and delay warnings count as warnings.
 fit('Partido con intervalos: '+E.formatDuration(d.matchDuration)+' (min:s) · Total de sets, sin intervalos.',left,footY,inner,31,25,'bold',ink,'left',1,19);
 fit('Cambios: ordinarios + excepcionales, si los hay.',left,footY+33,inner,27,24,'normal',muted,'left',1,19);
 fit('Amonest.: conducta o demora. Otras: castigos, expulsiones y descalificaciones.',left,footY+60,inner,41,23,'normal',muted,'left',2,19);
 rule(left,refsY-9,inner);txt('EQUIPO ARBITRAL',left,refsY+18,28,cyan,'bold');
 d.officials.forEach(([label,value],i)=>{const y=refsY+40+i*58;txt(label,left,y+29,28,muted,'bold');fit(value,left+228,y,inner-228,58,32,'normal',ink,'left',2,19);if(i<2)rule(left,y+57,inner)});
 txt('Dirección Técnica · FVCL | No sustituye al acta oficial.',left,sh-17,21,muted);
 return cv;
}
const pngCanvas=cv=>new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('No se pudo generar la imagen.')),'image/png'));
g.RotaReport={summaryData,summaryText,summaryCanvas,summaryPDF:async m=>makePDF([await summaryCanvas(m)]),pdf:async m=>makePDF(await pages(m,true)),png:async m=>pngCanvas(await summaryCanvas(m))};
})(globalThis);
