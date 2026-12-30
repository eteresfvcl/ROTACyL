const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),sw=read('sw.js'),app=read('app.js'),index=read('index.html');
const cache=sw.match(/const CACHE='([^']+)'/)[1];
assert.equal(app.match(/caches\.open\('([^']+)'\)/)[1],cache);
const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
const check=JSON.parse(app.match(/const assets=(\[[^\]]+\])/)[1].replace(/'/g,'"'));
assert.deepEqual(check,assets);
for(const a of assets)assert(fs.existsSync(path.join(root,a.split('?')[0])),a);
console.log('PASS offline checker matches service worker and real assets');
for(const a of ['style.css?v=1.96','app.js?v=1.96','backup.js?v=1.96','storage.js?v=1.96','history-db.js?v=1.96','journal.js?v=1.96','migration.js?v=1.96','bootstrap.js?v=1.96','crests.js?v=1.96','coachstats.js?v=1.96','matchshare.js?v=1.96','analysis.js?v=1.96','academy-bank.js?v=1.96','academy.js?v=1.96','academy-ui.js?v=1.96','analytics.js?v=1.96','coachreport.js?v=1.96','report.js?v=19']){assert(index.includes(a));assert(assets.includes(a))}
assert(index.includes('versión 1.96'));console.log('PASS consistent release versions');
assert(app.includes('href="guia-rotacyl.pdf?v=1.96"'));assert(assets.includes('guia-rotacyl.pdf'));assert(assets.includes('guia-rotacyl.pdf?v=1.96'));assert(fs.readFileSync(path.join(root,'guia-rotacyl.pdf')).subarray(0,5).toString()==='%PDF-');console.log('PASS guide linked and cached');
