/* Exportación local de informe, sin dependencias externas. */
(function(g){
const E=RotaEngine,W=1240,H=1754,margin=70;
const FONT='"Segoe UI",system-ui,-apple-system,BlinkMacSystemFont,Roboto,"Helvetica Neue",Arial,sans-serif';
const date=t=>new Date(t).toLocaleString('es-ES');
const duration=(start,end)=>E.formatDuration(E.elapsed(start,end))+' (min:s)';
function createImage(src=FVCL_LOGO){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})}
const appLogo=()=>createImage('icon-192-v150.png');
function content(m,full){let r=[];const heading=x=>r.push({type:'h',text:x}),line=x=>r.push({type:'p',text:x});
 heading(m.meta.competition);line('Fecha: '+(m.meta.matchDate?m.meta.matchDate.split('-').reverse().join('/'):date(m.created)));line('Hora de inicio: '+(m.meta.startTime||'—'));line('Instalación deportiva: '+(m.meta.venue||'—'));line('Localidad: '+(m.meta.locality||'—'));line('Equipo A: '+m.teams.A.name);line('Equipo B: '+m.teams.B.name);heading('Resultado final: '+m.sets.A+' – '+m.sets.B);if(m.manualFinish)line('Finalización manual por el árbitro. Los sets incompletos no computan como ganados.');line('Parciales (A–B): '+m.completed.map(s=>s.score.A+'–'+s.score.B).join(' · '));line('Duración del encuentro: '+E.formatDuration(E.matchDuration(m))+' (min:s, incluye intervalos)');heading('Equipo arbitral');line('Primer/a árbitro/a: '+(m.meta.ref1||'—'));line('Segundo/a árbitro/a: '+(m.meta.ref2||'—'));line('Anotador/a: '+(m.meta.scorer||'—'));
 for(let t of ['A','B']){let p=m.teams[t];heading('Equipo '+t+' · '+p.name);line(E.personWord(m.meta.competition,'called',true)+': '+p.roster.join(', '));for(const n of p.roster){const surname=m.meta.surnames?.[t]?.[n];if(surname)line('Dorsal '+n+' · '+surname)}line(E.personWord(m.meta.competition,'captain',true)+': '+p.captain+' · '+E.personWord(m.meta.competition,'liberos',true)+': '+(p.liberos.join(', ')||'—'));const staff=E.staff(p.staff);for(const [k,label] of Object.entries(E.staffLabels))line(label+': '+(staff[k]||'—'))}
 for(let s of m.completed){heading('Set '+s.number+(s.partial?' (incompleto)':'')+' · '+s.score.A+'–'+s.score.B+' · '+duration(s.start,s.end));line('Saque inicial: '+s.initialServe+' · Campo izquierdo inicial: '+s.initialLeft);
 for(let t of ['A','B']){line('Equipo '+t+' · Rotación inicial: '+s[t].initial.join(' / '));line('Sustituciones ordinarias: '+s[t].subs+'/'+E.subLimit(m,t)+' · Excepcionales registradas: '+s.events.filter(e=>e.type==='exceptional'&&e.team===t).length+' · Tiempos muertos: '+s[t].tos+'/'+E.timeLimit(m));line('Rotación final: '+s[t].line.join(' / '));}
 const events=s.events.filter(e=>full||e.type!=='point'||e.change||e.source==='sanction');if(events.length){line(full?'Historial del set (tanteo A–B):':'Acciones destacadas (tanteo A–B):');for(let e of events)line(new Date(e.time).toLocaleTimeString('es-ES')+' · '+e.score.join('–')+' · '+E.describe(e,null,m.meta.competition))}
 }
 return r;
}
function wrap(ctx,text,width){let lines=[],l='';for(let word of String(text).split(/\s+/)){let n=l?l+' '+word:word;if(ctx.measureText(n).width>width&&l){lines.push(l);l=word}else l=n;while(ctx.measureText(l).width>width&&l.length>1){let i=1;while(i<l.length&&ctx.measureText(l.slice(0,i+1)).width<=width)i++;lines.push(l.slice(0,i));l=l.slice(i)}}if(l)lines.push(l);return lines}
async function pages(m,full){let [im,brand,crestA,crestB]=await Promise.all([createImage(),appLogo(),g.RotaCrests?.load(m.teams.A.name,m.meta.competition),g.RotaCrests?.load(m.teams.B.name,m.meta.competition)]),pages=[],canvas,ctx,y,page=0;
 function newPage(){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#079ac8';ctx.fillRect(0,0,W,16);let iw=370,ih=iw*im.height/im.width;ctx.drawImage(im,W-margin-iw,50,iw,ih);ctx.drawImage(brand,margin,38,102,102);ctx.font='bold 54px '+FONT;ctx.fillStyle='#102b4e';ctx.textAlign='left';ctx.fillText('ROTACyL',margin+122,106);ctx.textAlign='left';ctx.font='24px '+FONT;ctx.fillStyle='#52687c';ctx.fillText('Informe de control del partido',margin,220);g.RotaCrests?.watermark(ctx,crestA,W-margin-250,155,122,78,'left',{opacity:.28,multiply:true});g.RotaCrests?.watermark(ctx,crestB,W-margin-122,155,122,78,'right',{opacity:.28,multiply:true});ctx.strokeStyle='#dbe4ec';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(margin,239);ctx.lineTo(W-margin,239);ctx.stroke();y=282;pages.push(canvas);page++;ctx.fillStyle='#52687c';ctx.font='21px '+FONT;ctx.fillText('Dirección Técnica · FVCL | No sustituye al acta oficial.',margin,H-42);ctx.textAlign='right';ctx.fillText(String(page),W-margin,H-42);ctx.textAlign='left'}
 newPage();
 for(let row of content(m,full)){
 let head=row.type==='h',font=(head?'bold 32px ':'26px ')+FONT,step=head?43:36;ctx.font=font;let wrapped=wrap(ctx,row.text,W-margin*2);if(y+wrapped.length*step+15>H-100)newPage();ctx.font=font;ctx.fillStyle=head?'#04799e':'#102b4e';if(head)y+=10;for(let l of wrapped){if(y>H-100){newPage();ctx.font=font;ctx.fillStyle=head?'#04799e':'#102b4e'}ctx.fillText(l,margin,y);y+=step}y+=head?7:2}
 return pages;
}
const bytes=s=>new TextEncoder().encode(s);const dataUrl=c=>Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),x=>x.charCodeAt(0));
function makePDF(pages,options={}){const W=Number(options.width)||595,H=Number(options.height)||842;let chunks=[],offsets=[0],pos=0;function add(b){if(typeof b==='string')b=bytes(b);chunks.push(b);pos+=b.length}function obj(id,...body){offsets[id]=pos;add(id+' 0 obj\n');for(let b of body)add(b);add('\nendobj\n')}
 add('%PDF-1.4\n% ROTACyL\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids [ '+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+' ] >>');
 pages.forEach((canvas,i)=>{let p=3+i*3,im=p+1,c=p+2,jpg=dataUrl(canvas);obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+c+' 0 R >>');obj(im,'<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');let z=Math.min(W/canvas.width,H/canvas.height),pw=canvas.width*z,ph=canvas.height*z;let body='q\n'+pw.toFixed(3)+' 0 0 '+ph.toFixed(3)+' '+((W-pw)/2).toFixed(3)+' '+((H-ph)/2).toFixed(3)+' cm\n/Im0 Do\nQ\n';obj(c,'<< /Length '+bytes(body).length+' >>\nstream\n'+body+'endstream')});
 let xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'})}
/* Resumen de un vistazo. Las mismas cifras se usan en pantalla, PDF, PNG y correo. */
function summaryData(m){
 const sides=['A','B'],leader=m.sets.A===m.sets.B?null:m.sets.A>m.sets.B?'A':'B',winner=m.manualFinish&&leader&&!E.resultComplete({...m,number:m.sets.A+m.sets.B},leader)?null:leader,metrics=['points','subs','exceptional','timeouts','warnings','other'];
 const totals=Object.fromEntries(metrics.map(k=>[k,{A:0,B:0}]));
 const rows=m.completed.map(s=>{
  const events=s.events||[],r={number:s.number,partial:!!s.partial,duration:E.setDuration(s),winner:s.partial?null:s.winner|| (s.score.A===s.score.B?null:s.score.A>s.score.B?'A':'B')};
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
 return {manualFinish:!!m.manualFinish,matchDuration:E.matchDuration(m),competition:m.meta.competition||'Partido',date:m.meta.matchDate?m.meta.matchDate.split('-').reverse().join('/'):new Date(m.created).toLocaleDateString('es-ES'),startTime:m.meta.startTime||'—',venue:m.meta.venue||'—',locality:m.meta.locality||'—',teams:{A:m.teams.A.name,B:m.teams.B.name},colors:{A:m.teams.A.color,B:m.teams.B.color},sets:{...m.sets},winner,rows,totals,officials:[['1.º árbitro/a',m.meta.ref1||'—'],['2.º árbitro/a',m.meta.ref2||'—'],['Anotador/a',m.meta.scorer||'—']]};
}
const timeLabel=seconds=>Number.isFinite(seconds)&&seconds>=0?(seconds>=3600?Math.floor(seconds/3600)+' h ':'')+Math.floor(seconds%3600/60)+' min '+String(seconds%60).padStart(2,'0')+' s':'—';
const statsFor=(r,total=false)=>[
 ...(total?[['Puntos','points']]:[]),['Cambios','subs'],
 ...(r.exceptional.A||r.exceptional.B?[['Cambios excepcionales','exceptional']]:[]),
 ['Tiempos muertos','timeouts'],['Amonestaciones','warnings'],
 ...(r.other.A||r.other.B?[['Otras sanciones','other']]:[])
];
function summaryText(m){
 const d=summaryData(m),fmt=(r,total=false)=>[...(total?['TOTALES']:['Set '+r.number+(r.partial?' (incompleto)':'')+' · '+timeLabel(r.duration),'Puntos: '+r.points.A+' – '+r.points.B]),...statsFor(r,total).map(([label,key])=>label+': '+r[key].A+' – '+r[key].B)].join('\n');
 return [d.competition,d.date+' · '+d.startTime,d.venue,d.locality,d.teams.A+' (A) '+d.sets.A+'–'+d.sets.B+' '+d.teams.B+' (B)',d.winner?'Ganador por sets: '+d.teams[d.winner]:(d.manualFinish?'Sin ganador reglamentario':'Sin ganador por sets'),...(d.manualFinish?['Finalización manual']:[]),'Duración total con intervalos: '+timeLabel(d.matchDuration),...d.rows.map(r=>fmt(r)),fmt(d.totals,true),'Tiempo de juego (total de sets): '+timeLabel(d.totals.duration),...d.officials.map(([name,value])=>name+': '+value)].join('\n');
}
async function summaryCanvas(m,print=false){
 const d=summaryData(m),[logo,brand,crestA,crestB]=await Promise.all([createImage(),appLogo(),g.RotaCrests?.load(d.teams.A,d.competition),g.RotaCrests?.load(d.teams.B,d.competition)]);const crests={A:crestA,B:crestB};
 const cv=document.createElement('canvas'),sw=1080,left=34,inner=1012,gap=16;
 const ink='#102b4e',muted='#52687c',cyan='#04799e',line='#dbe4ec',green='#176b45';
 const cols=print&&d.rows.length>=2?2:1,roomy=print&&d.rows.length<=3;
 const blockW=cols===2?(inner-gap)/2:inner;
 const headH=print?(roomy?90:77):104,rh=print?(roomy?43:34):53;
 const cards=[...d.rows.map(r=>({r,total:false})),{r:d.totals,total:true}];
 const cardHeight=({r,total})=> headH+statsFor(r,total).length*rh+(print?13:18);
 const bands=[];for(let i=0;i<cards.length;i+=cols){let band=cards.slice(i,i+cols);bands.push({cards:band,h:Math.max(...band.map(cardHeight))})}
 const cardY=print?365:415,detailH=bands.reduce((a,b)=>a+b.h+gap,0),refsY=cardY+detailH+12;
 cv.width=sw;cv.height=print?Math.max(1528,refsY+148):refsY+190;
 const ctx=cv.getContext('2d');
 function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
 function rule(x,y,w){rect(x,y,w,2,line)}
 function font(size,weight='normal'){ctx.font=weight+' '+size+'px '+FONT}
 function txt(value,x,y,size,color=ink,weight='normal',align='left'){font(size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(value),x,y)}
 function fit(value,x,y,w,h,size=34,weight='normal',color=ink,align='left',maxLines=2,minSize=18){
  value=String(value??'—');let lines=[],f=size;
  for(;f>=minSize;f--){font(f,weight);lines=wrap(ctx,value,w);if(lines.length<=maxLines&&lines.length*f*1.14<=h)break}
  if(f<minSize){f=minSize;font(f,weight);lines=wrap(ctx,value,w)}
  if(lines.length>maxLines){lines=lines.slice(0,maxLines);let q=lines.at(-1);while(q&&ctx.measureText(q+'…').width>w)q=q.slice(0,-1);lines[lines.length-1]=q+'…'}
  const step=f*1.14,top=y+(h-lines.length*step)/2+step/2;
  lines.forEach((v,i)=>txt(v,x,top+i*step,f,color,weight,align));
 }
 const color=t=>/^#[0-9a-f]{6}$/i.test(d.colors[t]||'')?d.colors[t]:cyan;
 rect(0,0,sw,cv.height,'#fff');rect(0,0,sw,12,'#079ac8');
 ctx.drawImage(brand,left,24,76,76);txt('ROTACyL',left+92,49,42,ink,'bold');txt('INFORME FINAL',left+92,84,24,cyan,'bold');
 const logoW=285;ctx.drawImage(logo,sw-left-logoW,29,logoW,logoW*logo.height/logo.width);
 rule(left,113,inner);
 fit(d.competition,sw/2,120,inner,51,34,'bold',ink,'center',2,23);
 fit([d.date,d.startTime==='—'?null:d.startTime,d.locality==='—'?null:d.locality,d.venue==='—'?null:d.venue].filter(Boolean).join(' · '),sw/2,173,inner,43,26,'normal',muted,'center',2,19);
 const scoreY=222,scoreH=print?104:146,sideW=(inner-100)/2;
 for(const [i,t] of ['A','B'].entries()){
  const x=i===0?left:left+inner-sideW;rect(x,scoreY,sideW,scoreH,'#edf5f8');rect(x,scoreY,sideW,7,color(t));
  g.RotaCrests?.watermark(ctx,crests[t],x,scoreY+7,sideW,scoreH-7,i===0?'left':'right',{opacity:.29,multiply:true});
  fit(t+' · '+d.teams[t],x+sideW/2,scoreY+9,sideW-24,51,31,'bold',ink,'center',2,19);
  txt(d.sets[t],x+sideW/2,scoreY+(print?77:91),print?48:61,d.winner===t?green:ink,'bold','center');
  if(!print&&d.winner===t)txt('GANADOR POR SETS',x+sideW/2,scoreY+131,21,green,'bold','center');
 }
 txt('–',sw/2,scoreY+scoreH*.69,40,muted,'bold','center');
 fit((d.manualFinish?'Finalización manual · ':'')+'Duración total: '+timeLabel(d.matchDuration),sw/2,scoreY+scoreH+3,inner,cardY-scoreY-scoreH-4,print?23:29,'bold',ink,'center',2,19);
 function card({r,total},x,y,w,h){
  const small=print,ca=x+w*.15,cb=x+w*.85,cx=x+w/2;
  rect(x,y,w,h,'#f5f8fa');rect(x,y,w,headH,total?'#dceef5':'#eaf1f5');rect(x,y,5,headH,total?cyan:'#c9dce4');
  if(total){txt('TOTALES DEL PARTIDO',cx,y+(small?(roomy?28:23):32),small?25:34,cyan,'bold','center');fit('Tiempo de juego: '+timeLabel(r.duration),cx,y+(small?(roomy?48:40):56),w-14,small?30:38,small?21:28,'normal',muted,'center',1,17)}
  else{
   txt(r.points.A,ca,y+headH/2,small?47:66,r.winner==='A'?green:ink,'bold','center');txt(r.points.B,cb,y+headH/2,small?47:66,r.winner==='B'?green:ink,'bold','center');
   txt('SET '+r.number+(r.partial?' · INCOMPLETO':''),cx,y+(small?(roomy?27:23):30),small?25:35,ink,'bold','center');txt(timeLabel(r.duration),cx,y+(small?(roomy?62:53):72),small?23:30,muted,'normal','center');
  }
  statsFor(r,total).forEach(([label,key],i)=>{
   const ry=y+headH+i*rh;if(i%2===0)rect(x+5,ry,w-5,rh,'#fff');
   txt(r[key].A,ca,ry+rh/2,small?(roomy?30:26):37,ink,'bold','center');txt(r[key].B,cb,ry+rh/2,small?(roomy?30:26):37,ink,'bold','center');
   fit(label,cx,ry,w*.58,rh,small?(roomy?28:24):34,'normal',muted,'center',1,17);
  });
 }
 let y=cardY;for(const band of bands){band.cards.forEach((c,i)=>card(c,left+i*(blockW+gap),y,band.cards.length===1?inner:blockW,band.h));y+=band.h+gap}
 rule(left,refsY,inner);txt('EQUIPO ARBITRAL',left,refsY+24,print?23:29,cyan,'bold');
 d.officials.forEach(([label,value],i)=>{const yy=refsY+42+i*(print?27:38);txt(label,left,yy+(print?12:18),print?21:27,muted,'bold');fit(value,left+(print?220:260),yy,inner-(print?220:260),print?27:38,print?24:30,'normal',ink,'left',1,18)});
 txt('Dirección Técnica · FVCL | No sustituye al acta oficial.',left,cv.height-17,21,muted);
 return cv;
}
const pngCanvas=cv=>new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('No se pudo generar la imagen.')),'image/png'));
g.RotaReport={pdfFromCanvases:makePDF,summaryData,summaryText,summaryCanvas,summaryPDF:async m=>makePDF([await summaryCanvas(m,true)]),pdf:async m=>makePDF(await pages(m,true)),png:async m=>pngCanvas(await summaryCanvas(m))};
})(globalThis);

