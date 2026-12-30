/* Aggregate operational measurement. Staged: do not activate without FVCL review. */
(function(g){
 'use strict';
 const ACTIVE=false;
 const HOST='eteresfvcl.github.io', BASE='/ROTACyL/',
 ENDPOINT='https://rotacyl-analytics.eteres-fvcl.workers.dev/collect',
 KEY='rotacyl:analytics-consent:v1';
 const pages=Object.freeze({home:'inicio',coach:'entrenador',coachteams:'entrenador',team:'entrenador',line:'entrenador',stats:'entrenador',statslive:'entrenador',coachreport:'entrenador',analysis:'entrenador',ref:'arbitro',setup:'arbitro',live:'arbitro',report:'arbitro',academy:'formacion',academyquiz:'formacion',academycases:'formacion',rules:'formacion'});
 const events=Object.freeze({qr_alineacion_generado:['entrenador','qr_generados'],partido_arbitro_creado:['arbitro','partidos_iniciados'],partido_arbitro_finalizado:['arbitro','partidos_finalizados'],seguimiento_entrenador_creado:['entrenador','seguimientos_iniciados'],seguimiento_entrenador_finalizado:['entrenador','seguimientos_finalizados'],cuestionario_finalizado:['formacion','cuestionarios_finalizados']});
 function create(env,{active=false}={}){
  let current='inicio',visited=null,opened=false,seconds=0,last=null,controller=null,interval=null,requests=0;
  const now=()=>env.Date.now(),validSite=()=>env.location?.protocol==='https:'&&env.location.hostname===HOST&&env.location.pathname.startsWith(BASE);
  const preference=()=>{try{return JSON.parse(env.localStorage.getItem(KEY))?.value==='no'?'no':'yes'}catch{return 'no'}};
  const permitted=()=>active&&validSite()&&preference()!=='no'&&env.navigator?.globalPrivacyControl!==true&&env.navigator?.doNotTrack!=='1'&&env.navigator?.doNotTrack!=='yes'&&env.doNotTrack!=='1';
  const visible=()=>env.document?.visibilityState==='visible',online=()=>env.navigator?.onLine!==false;
  function reset(){seconds=0;last=null;visited=null;controller?.abort();controller=null;}
  function send(section,metric,value=1){
   if(!permitted()||!online()||requests>=5)return false;
   try{
    controller??=new env.AbortController();requests++;
    Promise.resolve(env.fetch(ENDPOINT,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({section,metric,value}),keepalive:true,signal:controller.signal})).catch(()=>{}).finally(()=>{requests=Math.max(0,requests-1)});
    return true;
   }catch{requests=Math.max(0,requests-1);return false}
  }
  function pageview(){
   if(!permitted()||!online()||!visible())return;
   if(!opened&&send('inicio','aperturas'))opened=true;
   if(visited!==current&&send(current,'visitas'))visited=current;
  }
  function tick(flush=false){
   const t=now();
   if(!permitted()){reset();return}
   if(last!==null&&online())seconds+=Math.min(60,Math.max(0,(t-last)/1000));
   last=online()&&visible()?t:null;
   if(!online()){seconds=0;return}
   if(seconds>=300||(flush&&seconds>=30)){
    const value=Math.min(300,Math.floor(seconds/30)*30);
    send(current,'segundos',value);seconds-=value;
   }
   if(flush)seconds=0;
  }
  function route(key,trackingMode){
   if(!Object.hasOwn(pages,key))return;
   const next=key==='statslive'&&trackingMode==='simple'?'sencillo':key==='statslive'&&trackingMode==='advanced'?'avanzado':pages[key];
   if(current!==next){tick(true);current=next;last=permitted()&&online()&&visible()?now():null}
   pageview();
   if(permitted()&&online()&&visible()&&last===null)last=now()
  }
  function setPreference(on){
   reset();
   try{env.localStorage.setItem(KEY,JSON.stringify({value:on?'yes':'no',at:now()}))}catch{return false}
   if(on){pageview();last=permitted()&&online()&&visible()?now():null}
   return true
  }
  function event(name){if(Object.hasOwn(events,name)&&visible())send(...events[name])}
  function changed(){if(!permitted())reset();else {pageview();last=visible()&&online()?now():null}}
  function visibility(){tick(!visible());if(visible()){pageview();if(permitted()&&online())last=now()}}
  function stop(){tick(true);last=null}
  function start(){
   if(interval!==null)return;
   env.document.addEventListener('visibilitychange',visibility);
   env.addEventListener('pagehide',stop);
   env.addEventListener('pageshow',visibility);
   env.addEventListener('offline',()=>{last=null;seconds=0});
   env.addEventListener('online',visibility);
   env.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)changed()});
   interval=env.setInterval(()=>{if(visible()){tick();pageview()}},30000)
  }
  return Object.freeze({available:()=>active,preference,permitted,setPreference,route,event,start});
 }
 if(typeof module==='object'&&module.exports)module.exports={create,KEY,ENDPOINT,ACTIVE};
 else {g.RotaAnalytics=create(g,{active:ACTIVE});g.RotaAnalytics.start()}
})(globalThis);
