const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=require('../season.js'),root=path.join(__dirname,'..'),before=Date.parse('2026-12-26T22:59:59.999Z'),start=Date.parse('2026-12-26T23:00:00Z'),last=Date.parse('2027-01-06T22:59:59.999Z'),end=Date.parse('2027-01-06T23:00:00Z');
assert(!S.active(before));assert(S.active(start));assert(S.active(last));assert(!S.active(end));assert(!S.active(Date.parse('2027-12-27T23:00:00Z')));
console.log('PASS Navidad activa hasta el 6 de enero incluido; termina el 7 a las 00:00 CET');
const m=new Map();const el=attrs=>({getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]});const icon192=el({'data-rota-icon':'192'}),icon512=el({'data-rota-icon':'512'});
global.document={getElementById:id=>{if(!m.has(id))m.set(id,el({}));return m.get(id)},querySelectorAll:()=>[icon192,icon512]};
S.refresh(last);assert.equal(icon192.getAttribute('src'),'icon-192-navidad.png');assert.equal(icon512.getAttribute('src'),'icon-512-navidad.png');assert.equal(m.get('rotaManifest').getAttribute('href'),'manifest-navidad.webmanifest');assert.equal(m.get('rotaFavicon').getAttribute('href'),'favicon-32-navidad.png');assert.equal(m.get('rotaIconAny').getAttribute('href'),'icon-navidad.svg');assert.equal(m.get('rotaIconAny').getAttribute('type'),'image/svg+xml');assert.equal(m.get('rotaTouchIcon').getAttribute('href'),'apple-touch-icon-navidad.png');
S.refresh(end);assert.equal(icon192.getAttribute('src'),'icon-192-v150.png');assert.equal(icon512.getAttribute('src'),'icon-512-v150.png');assert.equal(m.get('rotaManifest').getAttribute('href'),'manifest.webmanifest?v=1.50');assert.equal(m.get('rotaFavicon').getAttribute('href'),'favicon-32-v150.png');assert.equal(m.get('rotaIconAny').getAttribute('type'),'image/svg+xml');assert.equal(m.get('rotaTouchIcon').getAttribute('href'),'apple-touch-icon-v150.png');
console.log('PASS restauración de iconos, favicon, manifest y Apple Touch sin recargar');
const regular=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'))),holiday=JSON.parse(fs.readFileSync(path.join(root,'manifest-navidad.webmanifest')));
for(const k of ['name','short_name','start_url','scope','display'])assert.equal(regular[k],holiday[k]);for(const x of holiday.icons)assert(fs.existsSync(path.join(root,x.src)),x.src);
console.log('PASS manifiesto navideño mantiene la identidad PWA y los iconos existen');

// Play only in Home, never during refereeing, and respect reduced motion.
const body={dataset:{role:'home'},children:[],appendChild(v){this.children.push(v)}};
const makeNode=()=>({children:[],style:{setProperty(){}},setAttribute(){},appendChild(v){this.children.push(v)},remove(){this.removed=true}});
global.document.body=body;global.document.hidden=false;global.document.createElement=makeNode;
let reduced=false;global.matchMedia=()=>({matches:reduced});
assert(S.playSnow(last));assert.equal(body.children.length,1);assert.equal(body.children[0].children.length,26);assert(!S.playSnow(last));assert.equal(body.children.length,1);
S.stopSnow();assert(body.children[0].removed);body.dataset.role='referee';assert(!S.playSnow(last));body.dataset.role='home';reduced=true;assert(!S.playSnow(last));reduced=false;
assert(S.playSnow(last));S.refresh(end);assert(body.children[1].removed);assert(!S.playSnow(end));assert.equal(icon512.getAttribute('role'),undefined);
console.log('PASS nieve solo en Inicio, sin duplicados, respeta movimiento reducido y se retira al finalizar Navidad');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');assert(css.includes('pointer-events:none'));assert(css.includes('prefers-reduced-motion:reduce'));assert(css.includes('body:not([data-role="home"]) .rota-snow'));
console.log('PASS copos decorativos no interceptan controles y no aparecen en partido');
