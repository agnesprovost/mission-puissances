(function(root){
'use strict';
const chapter={litteral:'ch6',equations:'ch9',factorisation:'ch11'};
function period(date,unit){
 const y=date.getFullYear(),m=date.getMonth();
 if(unit==='month')return [new Date(y,m,1),new Date(y,m+1,1)];
 const monday=date.getDate()-(date.getDay()+6)%7;
 return [new Date(y,m,monday),new Date(y,m,monday+7)];
}
// Repères pédagogiques provisoires en secondes, sans données de classe.
const targets={
 ch6:[45,75,120],ch8:[45,90,135],ch9:[60,105,165],ch11:[45,90,150],
 bilan:[90,150,210],puissances:[30,45,75,100,150],stats:[60,100,160],
 priorites:[45,75,120],relatifs:[25,45],ensembles:[20,35],suites:[60,100],
 multiples:[60,100],geometrie:[35,60]
};
function target(row,a){
 const base=targets[chapter[row.mission]||row.mission]?.[row.level-1];
 if(!base||!a.skill)return null;
 const complex=/problème|dénombrer|fraction du reste|dénominateurs|équations et carrés|effectif|pondérée|ponderee|formule/i.test(a.skill);
 const short=/opposé|calcul mental|tester une solution|prolonger une suite|classer un nombre/i.test(a.skill);
 return Math.round(base*(complex?1.5:short?0.7:1)/5)*5;
}
function total(){
 return {sessions:0,seconds:0,attempted:0,solved:0,ms:0,missingTime:false,missingCount:false};
}
function add(g,row){
 g.sessions++;
 g.seconds+=row.seconds;
 g.solved+=row.total-row.skipped;
 if(!row.attemptDetails){
  g.attempted+=row.total-row.skipped;
  if(row.skipped)g.missingCount=true;
 }else{
  g.attempted+=row.attemptDetails.filter(a=>a.count||a.solved).length;
 }
 if(!row.attemptDetails?.some(a=>a.ms!==undefined))g.missingTime=true;
 else for(const a of row.attemptDetails)g.ms+=a.ms||0;
}
function summarize(rows,date,unit){
 const [start,end]=period(date,unit),groups=new Map(),all=total(),sessions=[],skills=new Map();
 for(const row of rows){
  const time=new Date(row.date);
  if(time<start||time>=end)continue;
  sessions.push(row);
  const key=chapter[row.mission]||row.mission;
  if(!groups.has(key))groups.set(key,total());
  add(groups.get(key),row);add(all,row);
  for(const a of row.attemptDetails||[]){
   if(!a.solved||a.help||a.count!==1||!a.ms||!target(row,a))continue;
   const id=JSON.stringify([row.mission,row.level,a.skill]);
   if(!skills.has(id))skills.set(id,{row,skill:a.skill,ref:target(row,a),times:[]});
   skills.get(id).times.push(a.ms/1000);
  }
 }
 const pace=[];
 for(const g of skills.values()){
  const times=g.times.sort((a,b)=>a-b),n=times.length;
  if(n<3)continue;
  const median=(times[Math.floor(n/2)]+times[Math.floor((n-1)/2)])/2;
  pace.push({...g,n,median,ratio:median/g.ref});
 }
 return {start,end,groups,all,pace:pace.sort((a,b)=>b.ratio-a.ratio),sessions:sessions.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))};
}
if(typeof module!=='undefined'){module.exports={target,summarize,period};return;}
const $=id=>document.getElementById(id),P=root.Progression;
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
const fmt=date=>date.toLocaleDateString('fr-BE'),ratio=n=>n<0.1?"< 0,1 ×":n.toLocaleString('fr-BE',{maximumFractionDigits:1})+' ×';
function duration(seconds){
 const s=Math.round(seconds);
 if(seconds>0&&!s)return '< 1 s';
 if(s<60)return s+' s';
 if(s<3600)return P.duration(seconds);
 return Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
}
function table(host,label,columns,lines){
 const div=el('div',''),t=el('table','');
 div.className='scroll-table';
 t.append(el('caption',label));
 const header=t.createTHead().insertRow();
 columns.forEach(c=>header.append(el('th',c)));
 const body=t.createTBody();
 for(const line of lines){
  const tr=body.insertRow();
  line.forEach(c=>tr.append(el('td',c)));
 }
 div.append(t);host.append(div);
}
let rows=[],result;
const anchor=$('anchor'),unit=$('period'),select=$('parent-session');
function setDate(d){
 anchor.value=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function detail(){
 const host=$('exercise-times'),row=result.sessions[Number(select.value)];
 host.replaceChildren();
 if(!row)return;
 const lines=[];
 (row.attemptDetails||[]).forEach((a,i)=>{
  if(a.ms===undefined)return;
  const ref=target(row,a);
  lines.push([i+1,a.skill||'—',a.solved?'Réussi':a.count?'Inachevé':'Passé',a.count,a.help?'Oui':'Non',duration(a.ms/1000),ref?duration(ref):'—',a.solved&&ref&&a.ms?ratio(a.ms/1000/ref):'—']);
 });
 if(lines.length)table(host,'Temps de recherche par exercice',['N°','Technique','Résultat','Essais','Aide','Durée','Repère estimé','Durée / repère'],lines);
 else host.append(el('p','Temps par exercice non mesuré pour cette ancienne séance.'));
}
function draw(){
 if(!anchor.value)return;
 result=summarize(rows,new Date(anchor.value+'T12:00:00'),unit.value);
 const {start,end,groups,all,pace,sessions}=result;
 $('period-title').textContent='Du '+fmt(start)+' au '+fmt(new Date(end-1));
 const host=$('workload'),rhythm=$('pace');
 host.replaceChildren();rhythm.replaceChildren();select.replaceChildren();
 $('session-label').hidden=!sessions.length;
 if(!sessions.length){host.append(el('p','Aucune séance terminée sur cette période.'));detail();return;}
 function line(label,g){
  return [label,g.sessions,(g.missingCount?'≥ ':'')+g.attempted,g.solved,duration(g.seconds),g.missingTime?'Non mesuré':duration(g.ms/1000)];
 }
 table(host,'Activité de la période',['Chapitre ou base','Séances','Tentés','Réussis','Séances cumulées','Recherche cumulée'],
  [line('Ensemble',all),...[...groups].sort((a,b)=>b[1].seconds-a[1].seconds).map(([k,g])=>line(P.missions[k],g))]);
 if(all.missingTime||all.missingCount)host.append(el('p','Certaines anciennes séances sont incomplètes. Le signe ≥ indique un minimum. La recherche cumulée exige des mesures pour toutes les séances du groupe.'));
 rhythm.append(el('h3','Rythme de résolution'),el('p','Les repères sont des estimations de départ selon la matière, la technique et le niveau. Ils ne représentent pas une moyenne de classe. Un rapport de 2 × signifie que la durée est double du repère. Aucun effet sur le score.'));
 rhythm.append(el('p','La médiane décrit son rythme sur au moins trois réussites du premier coup sans aide pour une même technique et un même niveau dans cette période.'));
 if(pace.length)table(rhythm,'Techniques classées par rapport au repère',['Mission','Technique','Niveau','Réussites retenues','Médiane','Repère estimé','Rapport'],
  pace.map(g=>[P.missions[g.row.mission],g.skill,g.row.level,g.n,duration(g.median),duration(g.ref),ratio(g.ratio)]));
 else rhythm.append(el('p','Pas encore assez de réussites comparables pour calculer une médiane.'));
 sessions.forEach((s,i)=>{
  const o=el('option',new Date(s.date).toLocaleString('fr-BE')+' · '+P.missions[s.mission]+' · Niveau '+s.level);
  o.value=String(i);select.append(o);
 });
 detail();
}
setDate(new Date());
anchor.onchange=unit.onchange=draw;select.onchange=detail;
$('today').onclick=()=>{setDate(new Date());draw();};
function move(direction){
 const d=result.start;
 setDate(unit.value==='month'?new Date(d.getFullYear(),d.getMonth()+direction,1):new Date(d.getFullYear(),d.getMonth(),d.getDate()+7*direction));
 draw();
}
$('earlier').onclick=()=>move(-1);$('later').onclick=()=>move(1);
root.Bilan={refresh(data){rows=data;draw();}};
})(globalThis);
