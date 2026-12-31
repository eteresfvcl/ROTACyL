const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),sw=read('sw.js'),app=read('app.js'),index=read('index.html');
const cache=sw.match(/const CACHE='([^']+)'/)[1];
assert.equal(app.match(/caches\.open\('([^']+)'\)/)[1],cache);
const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
const check=JSON.parse(app.match(/const assets=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
assert.deepEqual(check,assets);
for(const a of assets)assert(fs.existsSync(path.join(root,a.split('?')[0])),a);
console.log('PASS offline checker matches service worker and real assets');
for(const a of ['style.css?v=1.98','app.js?v=1.98','backup.js?v=1.98','storage.js?v=1.98','history-db.js?v=1.98','journal.js?v=1.98','migration.js?v=1.98','bootstrap.js?v=1.98','crests.js?v=1.98','coachstats.js?v=1.98','matchshare.js?v=1.98','analysis.js?v=1.98','academy-bank.js?v=1.98','academy.js?v=1.98','academy-ui.js?v=1.98','analytics.js?v=1.98','coachreport.js?v=1.98','report.js?v=19']){assert(index.includes(a));assert(assets.includes(a))}
assert(index.includes('versión 1.98'));console.log('PASS consistent release versions');
assert(app.includes('href="guia-rotacyl.pdf?v=1.98"'));assert(assets.includes('guia-rotacyl.pdf'));assert(assets.includes('guia-rotacyl.pdf?v=1.98'));assert(fs.readFileSync(path.join(root,'guia-rotacyl.pdf')).subarray(0,5).toString()==='%PDF-');console.log('PASS guide linked and cached');
