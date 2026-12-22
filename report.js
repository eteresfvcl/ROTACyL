/* Exportación local de informe, sin dependencias externas. */
(function(g){
const E=RotaEngine,W=1240,H=1754,margin=70;
const date=t=>new Date(t).toLocaleString('es-ES');
const duration=(start,end)=>{let n=Math.max(0,Math.floor(((end||Date.now())-start)/1000));return Math.floor(n/60)+' min '+n%60+' s'};
function createImage(){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=FVCL_LOGO})}
function content(m,full){let r=[];const heading=x=>r.push({type:'h',text:x}),line=x=>r.push({type:'p',text:x});
 heading(m.meta.competition);line('Fecha: '+date(m.created));line('Equipo A: '+m.teams.A.name);line('Equipo B: '+m.teams.B.name);heading('Resultado final: '+m.sets.A+' – '+m.sets.B);line('Parciales (A–B): '+m.completed.map(s=>s.score.A+'–'+s.score.B).join(' · '));line('Duración del encuentro: '+duration(m.created,m.ended));heading('Equipo arbitral');line('Primer/a árbitro/a: '+(m.meta.ref1||'—'));line('Segundo/a árbitro/a: '+(m.meta.ref2||'—'));line('Anotador/a: '+(m.meta.scorer||'—'));
 for(let t of ['A','B']){let p=m.teams[t];heading('Equipo '+t+' · '+p.name);line('Convocados: '+p.roster.join(', '));line('Capitán/a: '+p.captain+' · Líberos: '+(p.liberos.join(', ')||'—'))}
 for(let s of m.completed){heading('Set '+s.number+' · '+s.score.A+'–'+s.score.B+' · '+duration(s.start,s.end));line('Saque inicial: '+s.initialServe+' · Campo izquierdo inicial: '+s.initialLeft);
 for(let t of ['A','B']){line('Equipo '+t+' · Rotación inicial Z1–Z6: '+s[t].initial.join(' / '));line('Sustituciones ordinarias: '+s[t].subs+'/8 · Excepcionales registradas: '+s.events.filter(e=>e.type==='exceptional'&&e.team===t).length+' · Tiempos muertos: '+s[t].tos+'/2');line('Rotación final Z1–Z6: '+s[t].line.join(' / '));}
 const events=s.events.filter(e=>full||e.type!=='point'||e.change||e.source==='sanction');if(events.length){line(full?'Historial del set (tanteo A–B):':'Acciones destacadas (tanteo A–B):');for(let e of events)line(e.score.join('–')+' · '+E.describe(e))}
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
 pages.forEach((canvas,i)=>{let p=3+i*3,im=p+1,c=p+2,jpg=dataUrl(canvas);obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+c+' 0 R >>');obj(im,'<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');let body='q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';obj(c,'<< /Length '+bytes(body).length+' >>\nstream\n'+body+'endstream')});
 let xref=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'})}
g.RotaReport={pdf:async m=>makePDF(await pages(m,true)),png:async m=>{let p=await pages(m,false),out=document.createElement('canvas');let scale=Math.min(1,14000/(p.length*H));out.width=Math.round(W*scale);out.height=Math.round(p.length*H*scale);let c=out.getContext('2d');p.forEach((cv,i)=>c.drawImage(cv,0,i*H*scale,out.width,H*scale));return new Promise((res,rej)=>out.toBlob(b=>b?res(b):rej(Error('No se pudo generar la imagen.')),'image/png'))}};
})(globalThis);

