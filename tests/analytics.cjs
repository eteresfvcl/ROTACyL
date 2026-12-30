const assert=require('node:assert/strict');
const {create,KEY,WEBSITE,ENDPOINT}=require('../analytics.js');
let t=1700000000000,stored=new Map(),calls=[],handlers={},docHandlers={},timer;
const env={Date:{now:()=>t},location:{protocol:'https:',hostname:'eteresfvcl.github.io',pathname:'/ROTACyL/',hash:'#rotacyl/live/SECRET',search:'?email=private@example.invalid'},navigator:{onLine:true},document:{visibilityState:'visible',addEventListener:(k,fn)=>docHandlers[k]=fn,referrer:'https://example.invalid/?name=secret'},localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)},AbortController,fetch:(url,opts)=>{calls.push({url,opts,body:JSON.parse(opts.body)});return Promise.resolve({ok:true})},addEventListener:(k,fn)=>handlers[k]=fn,setInterval:fn=>{timer=fn;return 1}};
const a=create(env);a.start();const advance=async n=>{t+=n*1000;timer();await Promise.resolve();await Promise.resolve();await Promise.resolve()};
(async()=>{
 a.route('home');a.event('qr_alineacion_generado');assert.equal(calls.length,0);
 a.setPreference(false);a.route('ref');assert.equal(calls.length,0);
 a.setPreference(true);await advance(0);assert.equal(calls.length,1);assert.equal(calls[0].body.payload.url,'/ROTACyL/arbitro');
 a.route('ref');a.route('ref');assert.equal(calls.length,1);
 a.route('live');await advance(0);assert.equal(calls.length,2);
 a.event('partido_arbitro_creado');a.event('SECRET');await advance(0);assert.equal(calls.length,3);
 for(let i=0;i<10;i++)await advance(30);
 assert.equal(calls.at(-1).body.payload.name,'tiempo_visible');assert.equal(calls.at(-1).body.payload.data.segundos,300);
 env.document.visibilityState='hidden';docHandlers.visibilitychange();const before=calls.length;await advance(600);assert.equal(calls.length,before);
 env.document.visibilityState='visible';docHandlers.visibilitychange();await advance(30);a.route('statslive','simple');await advance(0);assert.equal(calls.at(-1).body.payload.url,'/ROTACyL/entrenador/seguimiento/sencillo');
 a.route('statslive','advanced');await advance(0);assert.equal(calls.at(-1).body.payload.url,'/ROTACyL/entrenador/seguimiento/avanzado');
 env.navigator.onLine=false;handlers.offline();const offline=calls.length;await advance(600);a.event('qr_alineacion_generado');assert.equal(calls.length,offline);
 env.navigator.onLine=true;handlers.online();await advance(0);
 a.setPreference(false);const stopped=calls.length;a.route('home');a.event('cuestionario_finalizado');await advance(30);assert.equal(calls.length,stopped);assert.equal(a.preference(),'no');
 a.setPreference(true);await advance(0);const n=calls.length;stored.set(KEY,JSON.stringify({value:'no',at:t}));handlers.storage({key:KEY});a.event('cuestionario_finalizado');assert.equal(calls.length,n);
 a.setPreference(true);await advance(0);const z=calls.length;env.location.pathname='/another-project/';a.route('ref');a.event('qr_alineacion_generado');assert.equal(calls.length,z);
 env.location.pathname='/ROTACyL/';stored.set(KEY,JSON.stringify({value:'yes',at:t-181*86400000}));assert.equal(a.preference(),null);a.event('partido_arbitro_creado');assert.equal(calls.length,z);
 for(const call of calls){assert.equal(call.url,ENDPOINT);assert.equal(call.opts.credentials,'omit');assert.equal(call.opts.referrerPolicy,'no-referrer');assert.equal(call.body.payload.website,WEBSITE);assert(!JSON.stringify(call.body).includes('SECRET'));assert(!JSON.stringify(call.body).includes('private@example'));assert(!Object.hasOwn(call.body.payload,'id'));assert.equal(call.body.payload.referrer,'')}
 console.log('PASS voluntary consent, expiry, revoke cross-tab, role/mode, duration, hidden and offline, minimized allowlisted payload, scoped hostname');
})().catch(e=>{console.error(e);process.exit(1)});
