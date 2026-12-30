/* Voluntary audience measurement. Never read or transmit sporting records.
   Use the documented Umami send endpoint, not a third-party executable script. */
(function(g){
 'use strict';
 const WEBSITE='508d4611-7707-434b-a232-6fa9067c89cd',
 HOST='eteresfvcl.github.io', BASE='/ROTACyL/', ENDPOINT='https://gateway.umami.is/api/send',
 KEY='rotacyl:analytics-consent:v1', MAX_AGE=180*86400000;
 const pages=Object.freeze({
 home:'inicio',coach:'entrenador',coachteams:'entrenador/equipos',team:'entrenador/equipo',
 line:'entrenador/alineacion',stats:'entrenador/partidos',statslive:'entrenador/seguimiento',
 'statslive-simple':'entrenador/seguimiento/sencillo','statslive-advanced':'entrenador/seguimiento/avanzado',
 coachreport:'entrenador/informe',analysis:'entrenador/analisis',ref:'arbitro',setup:'arbitro/preparar',
 live:'arbitro/partido',report:'arbitro/informe',academy:'formacion',academyquiz:'formacion/cuestionario',
 academycases:'formacion/casos',rules:'formacion/reglamento'});
 const events=new Set(['qr_alineacion_generado','partido_arbitro_creado','partido_arbitro_finalizado',
 'seguimiento_entrenador_creado','seguimiento_entrenador_finalizado','cuestionario_finalizado']);
 function create(env){
  let current='home',lastPage=null,seconds=0,last=null,controller=null,interval=null,requests=0;
  const now=()=>env.Date.now(),validSite=()=>env.location?.protocol==='https:'&&env.location.hostname===HOST&&env.location.pathname.startsWith(BASE);
  const preference=()=>{try{const p=JSON.parse(env.localStorage.getItem(KEY));return p&&['yes','no'].includes(p.value)&&Number.isFinite(p.at)&&p.at<=now()&&now()-p.at<MAX_AGE?p.value:null}catch{return null}};
  const permitted=()=>validSite()&&preference()==='yes';
  const visible=()=>env.document?.visibilityState==='visible';
  const online=()=>env.navigator?.onLine!==false;
  function reset(){seconds=0;last=null;lastPage=null;controller?.abort();controller=null;}
  function send(route,name=null,duration=null){
   if(!permitted()||!online()||!pages[route]||requests>=5)return false;
   if(name!==null&&!events.has(name)&&name!=='tiempo_visible')return false;
   const payload={website:WEBSITE,hostname:HOST,url:BASE+pages[route],title:'ROTACyL · '+pages[route],referrer:''};
   if(name)payload.name=name;
   if(name==='tiempo_visible'){if(!Number.isInteger(duration)||duration<30||duration>300)return false;payload.data={segundos:duration}}
   // No URL/hash/referrer, user identifiers, user-supplied values, or cookies.
   try{
    controller??=new env.AbortController();requests++;
    Promise.resolve(env.fetch(ENDPOINT,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'event',payload}),keepalive:true,signal:controller.signal})).catch(()=>{}).finally(()=>{requests=Math.max(0,requests-1)});
    return true;
   }catch{requests=Math.max(0,requests-1);return false}
  }
  function pageview(){if(!permitted()||!online()||!visible()||lastPage===current)return; if(send(current))lastPage=current}
  function tick(flush=false){
   const t=now();
   if(!permitted()){reset();return}
   if(last!==null&&online())seconds+=Math.min(60,Math.max(0,(t-last)/1000));
   last=online()&&visible()?t:null;
   if(!online()){seconds=0;return}
   if(seconds>=300||(flush&&seconds>=30)){
    const value=Math.min(300,Math.floor(seconds/30)*30);
    send(current,'tiempo_visible',value);seconds-=value;
   }
   if(flush)seconds=0;
  }
  function route(key,trackingMode){
   if(!Object.hasOwn(pages,key))return;
   const next=key==='statslive'&&['simple','advanced'].includes(trackingMode)?'statslive-'+trackingMode:key;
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
  function event(name){if(events.has(name)&&visible())send(current,name)}
  function changed(){if(!permitted())reset();else {pageview();last=visible()&&online()?now():null}}
  function visibility(){tick(!visible());if(visible()){pageview();if(permitted()&&online())last=now()}}
  function stop(){tick(true);last=null}
  function start(){
   if(interval!==null)return;
   env.document.addEventListener('visibilitychange',visibility);
   env.addEventListener('pagehide',stop);
   env.addEventListener('pageshow',visibility);
   env.addEventListener('offline',()=>{last=null;seconds=0;lastPage=null});
   env.addEventListener('online',visibility);
   env.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)changed()});
   interval=env.setInterval(()=>{if(visible()){tick();pageview()}},30000)
  }
  return Object.freeze({preference,permitted,setPreference,route,event,start});
 }
 if(typeof module==='object'&&module.exports)module.exports={create,KEY,WEBSITE,ENDPOINT};
 else {g.RotaAnalytics=create(g);g.RotaAnalytics.start()}
})(globalThis);
