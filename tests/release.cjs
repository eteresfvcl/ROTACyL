const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),sw=read('sw.js'),app=read('app.js'),index=read('index.html');
const cache=sw.match(/const CACHE='([^']+)'/)[1];
assert.equal(app.match(/caches\.open\('([^']+)'\)/)[1],cache);
const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
const check=JSON.parse(app.match(/const assets=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
assert.deepEqual(check,assets);
for(const a of assets)assert(fs.existsSync(path.join(root,a.split('?')[0])),a);
console.log('PASS offline checker matches service worker and real assets');
for(const a of ['engine.js?v=52','style.css?v=2.01','app.js?v=2.01','backup.js?v=2.01','storage.js?v=2.01','history-db.js?v=2.01','journal.js?v=2.01','migration.js?v=2.01','bootstrap.js?v=2.01','crests.js?v=2.01','coachstats.js?v=2.01','matchshare.js?v=2.01','analysis.js?v=2.01','academy-bank.js?v=2.01','academy.js?v=2.01','academy-ui.js?v=2.01','analytics.js?v=2.01','coachreport.js?v=2.01','report.js?v=20','scoresheet.js?v=2.01','scoresheet-sheet.js?v=2.01']){assert(index.includes(a));assert(assets.includes(a))}
assert(index.includes('versión 2.01'));console.log('PASS consistent release versions');
assert(app.includes('href="guia-rotacyl.pdf?v=2.01"'));assert(assets.includes('guia-rotacyl.pdf'));assert(assets.includes('guia-rotacyl.pdf?v=2.01'));assert(fs.readFileSync(path.join(root,'guia-rotacyl.pdf')).subarray(0,5).toString()==='%PDF-');console.log('PASS guide linked and cached');
