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
 function refresh(now=Date.now()){
  const d=root.document;if(!d)return;const p=paths(now);
  function set(el,key,value){if(el&&el.getAttribute(key)!==value)el.setAttribute(key,value)}
  set(d.getElementById('rotaManifest'),'href',p.manifest);
  set(d.getElementById('rotaFavicon'),'href',p.small);
  const any=d.getElementById('rotaIconAny');set(any,'type',p.anyType);set(any,'sizes',p.anySizes);set(any,'href',p.any);
  set(d.getElementById('rotaTouchIcon'),'href',p.touch);
  for(const img of d.querySelectorAll('[data-rota-icon]'))set(img,'src',img.getAttribute('data-rota-icon')==='192'?p.medium:p.large);
 }
 const api={active,paths,refresh};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.RotaSeason=api;
 if(root.document){
  refresh();
  root.document.addEventListener('DOMContentLoaded',()=>refresh());
  root.document.addEventListener('visibilitychange',()=>refresh());
  root.addEventListener('focus',()=>refresh());
  root.addEventListener('pageshow',()=>refresh());
  function tick(){refresh();const now=Date.now(),next=now<START?START:now<END?END:Infinity;root.setTimeout(tick,Math.min(60000,Math.max(1,next-now)))}
  tick();
 }
})(typeof globalThis!=='undefined'?globalThis:this);
