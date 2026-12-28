(function(root){
'use strict';
const KEY='missions-maths.seances.v1';
const missions={ch6:'Chapitre 6 · Calcul littéral',ch8:'Chapitre 8 · Opérations sur les rationnels',ch9:'Chapitre 9 · Équations',ch11:'Chapitre 11 · Produits remarquables',bilan:'Synthèse · Plusieurs chapitres',puissances:'Chapitre 1 · Puissances',stats:'Chapitre 13 · Moyennes et statistiques',priorites:'Priorités',litteral:'Calcul littéral',relatifs:'Travail sur les signes',equations:'Équations',factorisation:'Factorisation',suites:'Introduction aux équations',ensembles:'Ensembles de nombres',geometrie:'Géométrie',multiples:'Multiples et PPCM'};
const validCount=n=>Number.isInteger(n)&&n>=1&&n<=500;
function validAttempts(s){if(s.attemptDetails===undefined)return true;if(!Array.isArray(s.attemptDetails)||s.attemptDetails.length!==s.total)return false;return s.attemptDetails.filter(a=>a?.solved).length===s.total-s.skipped&&s.attemptDetails.every(a=>a&&Number.isSafeInteger(a.count)&&a.count>=0&&a.count<=1000000&&typeof a.solved==='boolean'&&(a.ms===undefined||(Number.isSafeInteger(a.ms)&&a.ms>=0&&a.ms<=604800000))&&(a.skill===undefined||(typeof a.skill==='string'&&a.skill.length<=120&&typeof a.help==='boolean')));}
function valid(s){return s&&validAttempts(s)&&typeof s.id==='string'&&s.id.length>0&&s.id.length<=100&&Object.hasOwn(missions,s.mission)&&(s.mission==='puissances'?[1,2,3,4,5]:[1,2,3]).includes(s.level)&&(s.theme===undefined||s.theme==='all'||s.mission==='stats'&&s.theme==='ecarts')&&validCount(s.total)&&Number.isFinite(Date.parse(s.date))&&Number.isFinite(s.seconds)&&s.seconds>=0&&s.seconds<604800&&['solo','hint','assisted','skipped'].every(k=>Number.isInteger(s[k])&&s[k]>=0)&&s.solo+s.hint+s.assisted+s.skipped===s.total&&Number.isInteger(s.bonus??0)&&Number.isInteger(s.predictions??0)&&(s.bonus??0)>=0&&(s.predictions??0)>=(s.bonus??0)&&(s.predictions??0)<=s.total&&((s.initialCorrect===undefined&&s.initialAnswered===undefined)||(Number.isInteger(s.initialCorrect)&&Number.isInteger(s.initialAnswered)&&s.initialCorrect>=0&&s.initialCorrect<=s.initialAnswered&&s.initialAnswered<=s.total));}
function read(storage){try{const raw=(storage||root.localStorage).getItem(KEY);if(!raw)return {sessions:[],ok:true};const rows=JSON.parse(raw);if(!Array.isArray(rows)||!rows.every(valid))return {sessions:[],ok:false};return {sessions:rows,ok:true};}catch{return {sessions:[],ok:false};}}
function save(session,storage){if(!valid(session))return {ok:false};try{const target=storage||root.localStorage,existing=read(target);if(!existing.ok)return {ok:false};const sessions=existing.sessions.filter(s=>s.id!==session.id);sessions.push(session);target.setItem(KEY,JSON.stringify(sessions.slice(-5000)));return {ok:true};}catch{return {ok:false};}}
function restore(text,storage){try{if(text.length>5*1024*1024)return {ok:false};const data=JSON.parse(text);if(data.version!==1||!Array.isArray(data.sessions)||data.sessions.length>5000||!data.sessions.every(valid))return {ok:false};const target=storage||root.localStorage,existing=read(target);if(!existing.ok)return {ok:false};const rows=new Map(existing.sessions.map(s=>[s.id,s]));let added=0;for(const row of data.sessions)if(!rows.has(row.id)){rows.set(row.id,row);added++;}const merged=Array.from(rows.values()).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)).slice(-5000);target.setItem(KEY,JSON.stringify(merged));return {ok:true,added};}catch{return {ok:false};}}
function duration(seconds){const s=Math.round(seconds);return `${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')} s`;}
function timer(){
 const now=()=>root.performance?root.performance.now():Date.now(),doc=root.document;
 let total=0,last=now(),stopped=false,visible=!doc?.hidden,current=null;
 function tick(){
  if(stopped)return;
  const time=now(),elapsed=Math.max(0,time-last);
  if(visible){
   total+=elapsed;
   if(current)current.elapsedMs+=elapsed;
  }
  last=time;
 }
 function visibility(){tick();visible=!doc.hidden;}
 doc?.addEventListener('visibilitychange',visibility);
 return {
  track(state=null){
   tick();
   current=state;
   if(state)state.elapsedMs??=0;
  },
  stop(){
   if(!stopped){tick();stopped=true;doc?.removeEventListener('visibilitychange',visibility);}
   return total/1000;
  }
 };
}
function captureFirst(state,result,raw){if(state.firstResponse||!String(raw).trim())return;state.firstResponse={correct:!!(result.valid&&result.correct&&result.reduced!==false),beforeHelp:!state.hint&&!state.shown};}
function initialScore(states){return {initialCorrect:states.filter(s=>s.firstResponse?.correct&&s.firstResponse.beforeHelp).length,initialAnswered:states.filter(s=>s.firstResponse).length};}
function recordAttempt(state,raw){if(state.solved||!String(raw).trim())return false;state.attemptCount=(state.attemptCount||0)+1;return true;}
function attemptStats(states){const measured=states.every(s=>Number.isSafeInteger(s.attemptCount));if(!measured)return null;const solved=states.filter(s=>s.solved&&s.attemptCount>0);return {total:states.reduce((n,s)=>n+s.attemptCount,0),solved:solved.length,solvedAttempts:solved.reduce((n,s)=>n+s.attemptCount,0),first:solved.filter(s=>s.attemptCount===1).length,second:solved.filter(s=>s.attemptCount===2).length,multiple:solved.filter(s=>s.attemptCount>=3).length};}
function attemptSummary(states){const a=attemptStats(states);return a?a.total+' essais au total · Réussis en 1 essai : '+a.first+' · en 2 : '+a.second+' · en 3 ou plus : '+a.multiple+' · Moyenne pour réussir : '+(a.solved?(a.solvedAttempts/a.solved).toLocaleString('fr-BE',{maximumFractionDigits:2}):'—')+'. Aide incluse ou non.':'';}
function finish(mission,level,states,clock,options={}){const row={id:`${Date.now()}-${Math.random().toString(36).slice(2,10)}`,mission,level:Number(level),...(options.theme?{theme:options.theme}:{}),total:states.length,date:new Date().toISOString(),seconds:clock.stop(),solo:states.filter(s=>s.solved&&!s.hint&&!s.shown).length,hint:states.filter(s=>s.solved&&s.hint&&!s.shown).length,assisted:states.filter(s=>s.solved&&s.shown).length,skipped:states.filter(s=>!s.solved).length,predictions:states.filter(s=>s.predicted).length,bonus:states.filter(s=>s.predicted&&s.bonus&&s.solved).length,...initialScore(states),...(attemptStats(states)?{attemptDetails:states.map(s=>({count:s.attemptCount,solved:!!s.solved,...(Number.isFinite(s.elapsedMs)?{ms:Math.round(s.elapsedMs)}:{}),...(s.skill?{skill:s.skill,help:!!(s.hint||s.shown)}:{})}))}:{})};return {row,...save(row)};}
function parentReport(row){
 const groups=new Map();
 (row.attemptDetails||[]).forEach(({skill,count,solved,help},i)=>{
  if(!skill)return;
  if(!groups.has(skill))groups.set(skill,{skill,total:0,first:0,help:0,miss:0,retries:[],errors:0});
  const g=groups.get(skill);
  g.total++;
  if(count===1&&solved&&!help)g.first++;
  if(help)g.help++;
  if(!solved)g.miss++;
  if(count>Number(solved))g.errors++;
  if(count>1)g.retries.push('n° '+(i+1)+' × '+(count-1));
 });
 return [...groups.values()].sort((a,b)=>b.errors-a.errors||b.help-a.help).map(g=>{
  const action=g.errors>=2?'À retravailler':g.errors?'À vérifier':g.miss?'À compléter':g.help?'À refaire sans aide':'Réussi en autonomie';
  return action+' — '+g.skill+' · '+g.first+'/'+g.total+' du premier coup sans aide · '+g.errors+' avec erreur · '+g.help+' avec aide · '+g.miss+' non terminés'+(g.retries.length?' · Nouveaux essais après le premier, '+g.retries.join(', '):'');
 });
}
function appendReport(host,row){
 const lines=parentReport(row);
 if(!lines.length||!root.document)return;
 const box=root.document.createElement('details'),title=root.document.createElement('summary');
 title.textContent='Bilan parent par technique';
 box.append(title);
 for(const line of lines){const p=root.document.createElement('p');p.textContent=line;box.append(p);}
 host.append(box);
}
const api={parentReport,appendReport,KEY,missions,validCount,valid,read,save,restore,duration,timer,finish,captureFirst,initialScore,recordAttempt,attemptStats,attemptSummary};if(typeof module!=='undefined')module.exports=api;else root.Progression=api;
})(typeof globalThis!=='undefined'?globalThis:this);
