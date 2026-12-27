/* ROTACyL · Edición navideña temporal. No cambia datos ni la lógica de juego. */
(function(root){
 'use strict';
 // 27/12/2026 00:00 – 07/01/2027 00:00, hora peninsular española (CET).
 const START=Date.UTC(2026,11,26,23),END=Date.UTC(2027,0,6,23);
 const active=(now=Date.now())=>Number(now)>=START&&Number(now)<END;
 const paths=now=>active(now)?{
  small:'favicon-32-navidad.png',large:'icon-512-navidad.png',medium:'icon-192-navidad.png',
  touch:'apple-touch-icon-navidad.png',manifest:'manifest-navidad.webmanifest',any:'icon-navidad.svg',anyType:'image/svg+xml',anySizes:'any'
 }:{
  small:'favicon-32-v150.png',large:'icon-512-v150.png',medium:'icon-192-v150.png',
  touch:'apple-touch-icon-v150.png',manifest:'manifest.webmanifest?v=1.50',any:'icon.svg?v=1.50',anyType:'image/svg+xml',anySizes:'any'
 };
 // The decorative effect is brief, never blocks interaction, and only runs on Inicio.
 let snowLayer=null,snowTimer=null;
 function stopSnow(){if(snowTimer!==null){root.clearTimeout(snowTimer);snowTimer=null}if(snowLayer){snowLayer.remove();snowLayer=null}}
 function playSnow(now=Date.now()){
  const d=root.document;
  if(!active(now)||!d?.body||d.body.dataset.role!=='home'||d.hidden||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){stopSnow();return false}
  if(snowLayer)return false;
  const layer=d.createElement('div');layer.className='rota-snow';layer.setAttribute('aria-hidden','true');
  const count=26;
  for(let i=0;i<count;i++){
   const flake=d.createElement('span');flake.className='rota-snowflake';flake.textContent=['❄','❅','❆'][i%3];
   flake.style.setProperty('--snow-x',(2+Math.random()*96).toFixed(2)+'%');
   flake.style.setProperty('--snow-drift',Math.round((Math.random()-.5)*140)+'px');
   flake.style.setProperty('--snow-spin',Math.round((Math.random()-.5)*540)+'deg');
   flake.style.setProperty('--snow-size',Math.round(13+Math.random()*15)+'px');
   flake.style.setProperty('--snow-duration',(2.8+Math.random()*1.3).toFixed(2)+'s');
   flake.style.setProperty('--snow-delay',(Math.random()*.85).toFixed(2)+'s');
   layer.appendChild(flake);
  }
  d.body.appendChild(layer);snowLayer=layer;snowTimer=root.setTimeout(stopSnow,5100);return true;
 }
 function refresh(now=Date.now()){
  const d=root.document;if(!d)return;const p=paths(now);
  function set(el,key,value){if(el&&el.getAttribute(key)!==value)el.setAttribute(key,value)}
  set(d.getElementById('rotaManifest'),'href',p.manifest);
  set(d.getElementById('rotaFavicon'),'href',p.small);
  const any=d.getElementById('rotaIconAny');set(any,'type',p.anyType);set(any,'sizes',p.anySizes);set(any,'href',p.any);
  set(d.getElementById('rotaTouchIcon'),'href',p.touch);
  for(const img of d.querySelectorAll('[data-rota-icon]')){
   const hero=img.getAttribute('data-rota-icon')==='512';set(img,'src',hero?p.large:p.medium);
   if(hero){if(active(now)){set(img,'role','button');set(img,'tabindex','0');set(img,'aria-label','Reproducir la nevada navideña')}else{img.removeAttribute('role');img.removeAttribute('tabindex');img.removeAttribute('aria-label')}}
  }
  if(!active(now)||d.body?.dataset.role!=='home')stopSnow();
 }
 const api={active,paths,refresh,playSnow,stopSnow};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.RotaSeason=api;
 if(root.document){
  refresh();
  root.document.addEventListener('DOMContentLoaded',()=>{refresh();playSnow()});
  root.document.addEventListener('visibilitychange',()=>{refresh();if(root.document.hidden)stopSnow();else playSnow()});
  root.addEventListener('focus',()=>refresh());
  root.addEventListener('pageshow',e=>{refresh();if(e.persisted)playSnow()});
  root.document.addEventListener('click',e=>{if(e.target.closest?.('[data-rota-icon="512"], #home'))playSnow()});
  root.document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-rota-icon="512"][role="button"]')){e.preventDefault();playSnow()}});
  function tick(){refresh();const now=Date.now(),next=now<START?START:now<END?END:Infinity;root.setTimeout(tick,Math.min(60000,Math.max(1,next-now)))}
  tick();
 }
})(typeof globalThis!=='undefined'?globalThis:this);
