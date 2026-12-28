const CACHE='rotacyl-pilot-1.86';
const ASSETS=['./','index.html','style.css?v=1.86','app.js?v=1.86','backup.js?v=1.86','storage.js?v=1.86','history-db.js?v=1.86','journal.js?v=1.86','migration.js?v=1.86','bootstrap.js?v=1.86','engine.js?v=48','crests.js?v=1.86','coachstats.js?v=1.86','coachreport.js?v=1.86','report.js?v=18','guia-rotacyl.pdf','guia-rotacyl.pdf?v=1.86','logo.js','vendor/qr.js','vendor/jsQR.js','icon.svg','icon.svg?v=1.50','favicon-32-v150.png','icon-192-v150.png','icon-512-v150.png','icon-maskable-v150.png','apple-touch-icon-v150.png','manifest.webmanifest','manifest.webmanifest?v=1.50','season.js?v=1.86','favicon-32-navidad.png','icon-192-navidad.png','icon-512-navidad.png','icon-maskable-navidad.png','apple-touch-icon-navidad.png','manifest-navidad.webmanifest','icon-navidad.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rotacyl-pilot-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});




