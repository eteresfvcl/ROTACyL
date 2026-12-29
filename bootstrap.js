/* ROTACyL 1.95 · startup and opt-in storage migration.
   The app is loaded only after the active data source is ready. */
(function(g){
 'use strict';
 const raw=g.localStorage,root=document.getElementById('app'),M=g.RotaMigration,J=g.RotaJournal,H=g.RotaHistoryDB,B=g.RotaBackup;
 const script=document.currentScript,src=script?.dataset.appSrc||'app.js?v=1.95';
 let active=null,repo=null,lease=null,blocked=false,loading=false;
 const prefix='rotacyl:v1:';
 const errorText=e=>String(e?.message||e||'Error de almacenamiento');
 function banner(message,retry){
  let box=document.getElementById('storage-alert');if(!box){box=document.createElement('section');box.id='storage-alert';box.className='storage-alert';box.setAttribute('role','alert');document.body.insertBefore(box,root)}
  box.replaceChildren();const t=document.createElement('span');t.textContent=message;box.append(t);
  if(retry){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Reintentar guardado';b.onclick=async()=>{b.disabled=true;try{await active.flush();box.remove()}catch(e){b.disabled=false;banner('Guardado pendiente. '+errorText(e),true)}};box.append(b)}
 }
 function stop(message){
  blocked=true;banner(message,false);
  // A blocking overlay is safer than showing falsely empty history.
  const sec=document.createElement('section');sec.className='storage-blocker';sec.setAttribute('role','alert');
  const h=document.createElement('h2');h.textContent='Comprueba el almacenamiento';const p=document.createElement('p');p.textContent=message;const b=document.createElement('button');b.textContent='Volver a abrir ROTACyL';b.onclick=()=>location.reload();sec.append(h,p,b);document.body.append(sec);
 }
 function loadApp(){
  const s=document.createElement('script');s.src=src;s.onerror=()=>stop('No se pudo cargar ROTACyL. Comprueba la conexión y recarga.');document.body.append(s);
 }
 const validate=d=>B.snapshot({getItem:k=>{const key=k.slice(prefix.length);return Object.prototype.hasOwnProperty.call(d,key)?JSON.stringify(d[key]):null}});
 const ctl={mode:'local',available:!!(g.indexedDB&&g.navigator?.locks&&g.crypto?.subtle),
  async enable(){
   if(loading||blocked)throw Error('Hay una operación de almacenamiento en curso.');
   if(!ctl.available)throw Error('Este navegador no permite activar el almacenamiento ampliado. Puedes continuar con el actual.');
   if(M.marker(raw))throw Error('El almacenamiento ya está activado. Recarga ROTACyL.');
   loading=true;let l=null,db=null;
   try{l=await J.acquire();db=await H.connect(g.indexedDB,validate);const params={storage:raw,repo:db,backup:B,lease:l};const prepared=await M.stage(params);await M.activate({...params,prepared});blocked=true;return true}
   finally{db?.close();l?.release();loading=false}
  }
 };
 g.RotaDataCtl=ctl;
 function legacy(){
  // Another updated tab may activate the migration while this tab is open.
  // Stop writes before they can recreate the old store.
  g.RotaDataStorage={getItem:k=>raw.getItem(k),setItem(k,v){if(blocked||M.marker(raw))throw Error('Almacenamiento actualizado en otra pestaña. Recarga.');raw.setItem(k,v)},removeItem(k){if(blocked||M.marker(raw))throw Error('Almacenamiento actualizado en otra pestaña. Recarga.');raw.removeItem(k)}};
  loadApp();
 }
 async function start(){
  root.innerHTML='<section class="panel"><h2>Preparando ROTACyL</h2><p class="small muted">Comprobando los datos guardados…</p></section>';
  try{
   if(!M.marker(raw)){legacy();return}
   if(!ctl.available)throw Error('Este navegador no ofrece los permisos de almacenamiento necesarios para abrir la base activada.');
   lease=await J.acquire();repo=await H.connect(g.indexedDB,validate);
   active=await M.openActivated({storage:raw,repo,lease,onError:e=>banner('Guardado pendiente. '+errorText(e)+'. La acción queda en el diario de recuperación.',true)});
   g.RotaDataStorage=active;ctl.mode='expanded';
   loadApp();
  }catch(e){repo?.close();lease?.release();stop(errorText(e)+'. No se ha borrado el historial. Conserva tu copia de seguridad.')}
 }
 g.addEventListener('storage',e=>{
  if(e.storageArea!==raw)return;
  if(ctl.mode==='local'&&e.key===M.MARKER&&e.newValue&&!blocked)stop('El almacenamiento se ha actualizado en otra pestaña. Recarga antes de continuar.');
  if(ctl.mode==='expanded'&&((e.key===M.MARKER&&e.newValue===null)||e.key===null||(e.key?.startsWith(prefix)&&e.key!==prefix+'backupStatusV1'&&e.newValue!==null))&&!blocked){
   active.block('Hay cambios en los datos antiguos. Recarga para comprobarlos; no se han descartado.');
   stop('Se han detectado cambios desde otra pestaña. Recarga para comprobar los datos antes de continuar.');
  }
 });
 start();
})(globalThis);
