const CACHE='rotacyl-pilot-19';
const ASSETS=['style.css?v=9','app.js?v=18','engine.js?v=13','report.js?v=10','./','index.html','style.css','app.js','style.css?v=2','app.js?v=2','style.css?v=3','app.js?v=3','style.css?v=4','app.js?v=4','style.css?v=5','app.js?v=5','style.css?v=6','app.js?v=6','report.js?v=6','style.css?v=7','app.js?v=7','report.js?v=7','app.js?v=9','engine.js?v=7','app.js?v=8','engine.js?v=6','engine.js?v=5','engine.js?v=4','report.js?v=4','engine.js','report.js','logo.js','vendor/qr.js','vendor/jsQR.js','icon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});



