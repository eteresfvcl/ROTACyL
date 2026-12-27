/* ROTACyL · Seguimiento técnico independiente (piloto). No modifica el arbitraje. */
(function(g){
 'use strict';
 const S={}, teams=['A','B'],opp=t=>t==='A'?'B':'A', check=(v,m)=>{if(!v)throw Error(m)}, clone=x=>JSON.parse(JSON.stringify(x));
 const validTeam=t=>teams.includes(t),validNumber=n=>Number.isInteger(n)&&n>=1&&n<=99;
 S.good=['attack','block','ace'];
 S.bad=['serveError','receiveError','setError','attackError','blockError','defenseError','netError','positionError','otherError'];
 S.penalties=['redCard'];
 S.labels={attack:'Ataque punto',block:'Bloqueo punto',ace:'Saque directo',serveError:'Error de saque',receiveError:'Error de recepción',setError:'Error de colocación',attackError:'Error de ataque',blockError:'Error de bloqueo',defenseError:'Error de defensa',netError:'Toque de red / invasión',positionError:'Error de posición / rotación',otherError:'Otro error',redCard:'Tarjeta roja'};
 S.choices=(winner,server)=>({good:['attack','block',...(winner===server?['ace']:[])],bad:S.bad.filter(k=>k!==(winner===server?'serveError':'receiveError')),penalties:[...S.penalties]});
 S.roster=raw=>{const a=Array.isArray(raw)?raw:(!String(raw||'').trim()?[]:String(raw).trim().split(/[\s,;]+/).map(x=>/^\d{1,2}$/.test(x)?Number(x):NaN));check(a.every(validNumber),'Los dorsales deben ser números del 1 al 99, separados por espacios o comas.');return [...new Set(a)].sort((a,b)=>a-b)};
 const name=(x,fallback)=>String(x||'').trim().slice(0,100)||fallback;
 const color=(x,fallback)=>/^#[0-9a-f]{6}$/i.test(x||'')?x:fallback;
 const target=n=>{n=Number(n);check(Number.isInteger(n)&&n>=1&&n<=99,'Introduce un objetivo de puntos válido (1–99).');return n};
 function set(number,serve,points){check(validTeam(serve),'Selecciona el saque inicial.');return {number,initialServe:serve,target:target(points),events:[],pending:false,started:Date.now()}}
 S.newSession=(d)=>{const number=Number(d.number||1);check(Number.isInteger(number)&&number>=1&&number<=5,'Selecciona un set del 1 al 5.');return {id:String(Date.now())+'-'+Math.random().toString(36).slice(2,8),created:Date.now(),format:d.format==='4x4'?'4x4':'6x6',names:{A:name(d.nameA,'Mi equipo'),B:name(d.nameB,'Rival')},colors:{A:color(d.colorA,'#04799e'),B:color(d.colorB,'#a62c35')},rosters:{A:S.roster(d.rosterA),B:S.roster(d.rosterB)},competition:String(d.competition||'').slice(0,120),sets:[set(number,d.serve,d.target)],finished:false}}
 S.current=m=>m.sets[m.sets.length-1];
 S.summary=(s,format)=>{const size=format==='4x4'?4:6;let serve=s.initialServe,rotation=1,score={A:0,B:0};const phase={serve:[0,0],receive:[0,0]},rot=Array.from({length:size},()=>[0,0]);for(const e of s.events){const t=e.winner,k=serve==='A'?'serve':'receive';if(!S.penalties.includes(e.action))phase[k][1]++;score[t]++;rot[rotation-1][t==='A'?0:1]++;if(t==='A'){if(!S.penalties.includes(e.action))phase[k][0]++;if(serve==='B')rotation=rotation%size+1}serve=t}const winner=teams.find(t=>score[t]>=s.target&&score[t]-score[opp(t)]>=2)||null;return {score,serve,rotation,phase,rot,winner}};
 S.point=(m,t)=>{const s=S.current(m),sum=S.summary(s,m.format);check(!m.finished&&!sum.winner&&validTeam(t),'Set no activo.');s.events.push({winner:t,server:sum.serve,action:null,actor:null,player:null});s.pending=true;return m};
 S.choose=(m,action)=>{const s=S.current(m),e=s.events.at(-1);check(!m.finished&&s.pending&&e,'No hay un punto pendiente.');const opts=S.choices(e.winner,e.server);check([...opts.good,...opts.bad,...opts.penalties].includes(action),'Acción no compatible con este punto.');e.action=action;e.actor=S.good.includes(action)?e.winner:opp(e.winner);e.player=null;return m};
 S.identify=(m,n)=>{const s=S.current(m),e=s.events.at(-1);check(!m.finished&&s.pending&&e?.action,'Selecciona primero la acción.');if(n==='staff'){check(S.penalties.includes(e.action),'El cuerpo técnico solo se identifica en una sanción.');e.player='staff'}else if(n!==null){n=Number(n);check(validNumber(n),'Introduce un dorsal del 1 al 99.');e.player=n;m.rosters[e.actor]=S.roster([...m.rosters[e.actor],n])}s.pending=false;return m};
 S.skip=m=>{check(!m.finished,'Seguimiento finalizado.');S.current(m).pending=false;return m};
 S.undo=m=>{const s=S.current(m);check(!m.finished&&s.events.length,'No hay puntos que deshacer.');s.events.pop();s.pending=false;return m};
 S.next=(m,serve,points)=>{const s=S.current(m),sum=S.summary(s,m.format);check(!m.finished&&sum.winner&&s.number<5,'El set anterior debe estar terminado.');s.pending=false;m.sets.push(set(s.number+1,serve,points));return m};
 S.finish=m=>{check(!m.finished,'Seguimiento finalizado.');S.current(m).pending=false;m.finished=true;m.ended=Date.now();return m};
 S.counts=(sets,t,player)=>{const ev=sets.flatMap(s=>s.events),values=Object.fromEntries(Object.keys(S.labels).map(k=>[k,ev.filter(e=>e.actor===t&&e.action===k&&(player===undefined||e.player===player)).length]));const positive=S.good.reduce((n,k)=>n+values[k],0),negative=S.bad.reduce((n,k)=>n+values[k],0);const sanctions=S.penalties.reduce((n,k)=>n+values[k],0);return {values,positive,negative,sanctions,balance:positive-negative}};
 S.coverage=sets=>{const e=sets.flatMap(s=>s.events);return {total:e.length,tagged:e.filter(x=>x.action).length,known:e.filter(x=>x.action&&validNumber(x.player)).length,unknown:{A:e.filter(x=>x.winner==='A'&&!x.action).length,B:e.filter(x=>x.winner==='B'&&!x.action).length}}};
 S.setWins=m=>{const wins={A:0,B:0};for(const s of m.sets){const w=S.summary(s,m.format).winner;if(w)wins[w]++}return wins};
 S.clone=clone;
 if(typeof module!=='undefined'&&module.exports)module.exports=S;else g.RotaCoachStats=S;
})(typeof globalThis!=='undefined'?globalThis:this);
