(function(root){
'use strict';
const node=typeof module!=='undefined';
const W=node?require('./ateliers-moteur'):root.Ateliers;
const A=node?require('./algebre'):root.Algebre;
const E=node?require('./expressions'):root.Expressions;
const chapters={
 ch6:['Chapitre 6 · Calcul littéral',{
 termes:'Réduire les termes semblables',monome:'Puissances et produits de monômes',valeur:'Remplacer une lettre',parentheses:'Supprimer les parenthèses',double:'Double distributivité',motif:'Dénombrer avec une formule'}],
 ch8:['Chapitre 8 · Opérations sur les rationnels',{
 somme:'Addition et soustraction',produit:'Fraction d’une fraction',inverse:'Opposé et inverse',division:'Division de fractions',puissance:'Signe et puissance d’une fraction',quotient:'Quotient de puissances',reste:'Fraction du reste'}],
 ch9:['Chapitre 9 · Équations',{
 test:'Vérifier une solution',isoler:'Isoler x',membres:'Inconnue dans les deux membres',distribuer:'Équations avec parenthèses',denom:'Éliminer les dénominateurs',probleme:'Mettre un problème en équation'}],
 ch11:['Chapitre 11 · Produits remarquables',{
 plus:'Carré d’une somme',moins:'Carré d’une différence',conjugues:'Binômes conjugués',trou:'Retrouver le double produit',mental:'Calcul mental',facteur:'Factoriser une différence de carrés',annuler:'Équations et carrés'}],
 bilan:['Synthèse · Plusieurs chapitres',{aire:'Aires et identités',moyenne:'Moyenne et équation',melange:'Fractions et calcul littéral',carres:'Équations et produits remarquables'}]
};
const value=s=>E.format(E.evaluate(E.parse(s)));
const reduce=s=>A.format(A.parse(s));
function generate(id,kind,level,random=Math.random){
 const n=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
 const a=n(2,7),b=n(2,8),c=n(2,5),d=a+1,t=n(3,12),L=level;
 const pick=(one,two,three)=>[one,two,three][L-1];
 const q={module:id,kind,level};
 function build(type,prompt,source,answer,idea,method,stage){
  return {...q,type,prompt,source,answer,hints:[idea,method],steps:[method,stage,answer]};
 }
 const poly=(s,idea,method,stage,prompt='Développe si nécessaire et réduis.')=>build('polynomial',prompt,s,reduce(s),idea,method,stage);
 const num=(s,calc,idea,method,stage,prompt='Donne un entier ou une fraction irréductible.')=>build('exact',prompt,s,value(calc),idea,method,stage);
 function eq(s,idea,method){
  const [left,right]=s.split('='),diff=reduce('('+left+')-('+right+')');
  return build('equation','Résous et termine par x = …',s,'x = '+E.format(W.equation(s)),idea,method,diff+' = 0');
 }
 const x=pick('x',a+'x',a+'x²'),y=pick(String(b),String(b),b+'y');
 switch(kind){
 case 'termes':return poly(pick(`${a}x + ${b}x − ${c}`,`${a}x² − ${b}x + ${c}x² + x`,`${a}xy − ${b}x² + ${c}yx − ${d}xy`),'Les lettres et leurs exposants doivent coïncider.','Garde le signe de chaque terme.',pick(`(${a} + ${b})x − ${c}`,`(${a} + ${c})x² + (1 − ${b})x`,`(${a} + ${c} − ${d})xy − ${b}x²`));
 case 'monome':{
  const k=pick(1,2,3),s=`(−${a}x²)^${k} × ${b}${L===3?"y":"x"}`;
  return poly(s,'Combien de facteurs négatifs vois-tu une fois la puissance dépliée ?','Déplie la parenthèse entière.',Array(k).fill(`(−${a}x²)`).join(' × ')+ ` × ${b}${L===3?'y':'x'}`);
 }
 case 'valeur':{
  const v=pick(c,-c,-b),s=pick(`${a}x + ${b}`,`${a}x² − ${b}x`,`−${a}x² + ${c}(x − ${t})`),calc=s.replaceAll('x',`(${v})`).replace(/(\d)\(/g,'$1*(');
  return num(s,calc,'Entoure chaque valeur remplacée de parenthèses.','Calcule les puissances avant les produits.',calc.replaceAll('*',' × '),`Calcule pour x = ${v}.`);
 }
 case 'parentheses':{
  const f=pick(1,a,a),g=pick('x',b+'x',b+'(x + 2)');
  return poly(`${g} − ${f}(x − ${c})`,'Le signe moins concerne tout le groupe.',`Distribue −${f} à chacun des deux termes.`,`${reduce(g)} − ${f}x + ${f*c}`);
 }
 case 'double':case 'aire':{
  const u=pick('x',a+'x',a+'x'),v=pick('x','x',c+'x'),p=`(${u} + ${b})`,r=kind==='aire'?`(${u} − ${b})`:`(${v} − ${t})`;
  return {...poly(p+r,'Imagine un rectangle partagé en quatre cases.','Chaque terme du premier facteur multiplie les deux termes du second.',`${u}${r} + ${b}${r}`,kind==='aire'?'Ces deux longueurs sont positives. Développe et réduis leur produit pour obtenir l’aire.':undefined),grid:[[u,String(b)],[kind==='aire'?u:v,'−'+(kind==='aire'?b:t)]]};
 }
 case 'motif':{
  const sides=pick(4,c+2,a+3),extra=pick(0,0,b),s=`${sides} + ${sides-1}(x − 1) + ${extra}`;
  return {...poly(s,'Dessine deux figures et compte une seule fois le côté commun.',`Après la première figure, il reste x − 1 figures à ajouter.`,s,'Écris une formule réduite en x pour le nombre de bâtonnets.'),display:`Une chaîne de x polygones à ${sides} côtés. Chaque nouveau polygone partage un seul côté avec le précédent. Un bâtonnet par côté.${extra?' Ajoute aussi '+extra+' bâtonnets isolés.':''}`};
 }
 case 'somme':{
  const m=pick(d,d*2,b+2),u=pick(a,-a,-a),s=`${u}/${d} − ${b}/${m}`+(L===3?' + 1/'+d:'');
  return num(s,s,'Les parts ont-elles la même taille ?',`Prends le dénominateur commun ${d*m}.`,`(${u*m} − ${b*d}${L===3?' + '+m:''}) / ${d*m}`);
 }
 case 'produit':case 'division':{
  const u=L===1?a:-a,v=L===3?-b:b,m=b+1,div=kind==='division',s=`${u}/${d} ${div?'÷':'×'} (${v}/${m})`;
  return num(s,`(${u}/${d})${div?'/':'*'}(${v}/${m})`,'Prévois le signe avant de calculer.',div?'Retourne uniquement la deuxième fraction et multiplie.':'Multiplie les numérateurs entre eux et les dénominateurs entre eux.',`(${u} × ${div?m:v}) / (${d} × ${div?v:m})`,!div&&L===1?'Quelle fraction du tout représentent les '+u+'/'+d+' de '+v+'/'+m+' ? Réduis.':undefined);
 }
 case 'inverse':{
  const u=L===1?a:-a,inv=L>1||random()<.5,s=L===3?`(${u}/${d})²`:`${u}/${d}`;
  return num(s,inv?'1/('+s+')':'-('+s+')','Quel résultat dois-tu obtenir pour vérifier ?',inv?'Le produit de deux inverses vaut 1.':'La somme de deux opposés vaut 0.',inv?'1 ÷ ('+value(s)+')':'−('+s+')',inv?'Donne l’inverse sous forme réduite.':'Donne l’opposé sous forme réduite.');
 }
 case 'puissance':{
  const k=pick(2,3,2),sign=L===3?'−':'',s=`${sign}(−${a}/${d})^${k}`;
  return num(s,s,'Le résultat sera-t-il entre −1 et 1 ? Quel signe attends-tu ?','Seul ce qui est entre parenthèses est répété.',sign+'('+Array(k).fill(`(−${a}/${d})`).join(' × ')+')');
 }
 case 'quotient':{
  const m=pick(c+1,c,c),k=pick(c,c+2,c+1),base=L===3?`(−${a}/${d})`:String(a);
  return num(`${base}^${m} ÷ ${base}^${k}`,`${base}^${m}/${base}^${k}`,'Où restera-t-il des facteurs ?','Barre une paire de facteurs identiques à la fois.',m>k?base:`1 / ${base}^${k-m}`);
 }
 case 'reste':{
  const f=L===1?'0':`1/${c}`,calc=`(1-1/${d})*(1-${f})`,total=d*c*t;
  return num(`On utilise 1/${d} du ruban${L>1?', puis '+f+' de ce qui reste':''}.${L===3?' Au départ, il mesure '+total+' cm.':''}`,calc+(L===3?'*'+total:''),'Le deuxième prélèvement éventuel porte sur une nouvelle quantité.',`Après la première coupe il reste ${a}/${d} du ruban.`,`${a}/${d} × (1 − ${f})${L===3?' × '+total:''}`,L===3?'Combien de cm reste-t-il ? Donne le nombre seul.':'Quelle fraction du ruban initial reste-t-il ?');
 }
 case 'test':{
  const v=pick(c,-c,-b),r=a*v+b+(random()<.5?0:1),s=L===3?`${a}x + ${b} = x + (${r-v})`:`${a}x + ${b} = ${r}`;
  return {...build('verify',`Vérifie si x = ${v} est solution.`,s,r===a*v+b?'oui':'non','Remplace chaque x par la valeur proposée.','Calcule les deux membres séparément.',`${a} × (${v}) + ${b} donne ${a*v+b}. À droite on trouve ${r}.`),left:String(a*v+b),right:String(r),candidate:v};
 }
 case 'isoler':return eq(pick(`x − ${a} = ${t}`,`${a}x + ${b} = ${t}`,`−${a}x − ${b} = ${c}`),'Quelle opération annule le terme constant ?',pick('Ajoute '+a+' des deux côtés.','Soustrais '+b+' des deux côtés.','Ajoute '+b+' puis divise par '+(-a)+'.'));
 case 'membres':return eq(pick(`${d}x = x + ${a*t}`,`${d}x − ${b} = ${a}x + ${t}`,`−${a}x + ${b} = ${c}x − ${t}`),'Imagine une balance en équilibre.','Soustrais le membre de droite aux deux membres, puis réduis.');
 case 'distribuer':return eq(pick(`${a}(x + ${b}) = ${a*t}`,`−${a}(x − ${b}) = x + ${t}`,`${a}(x − ${b}) − ${d}(2x + 1) = ${c}(x − ${t})`),'Repère le signe devant chaque groupe.','Distribue avant de regrouper les x à gauche.');
 case 'denom':return eq(pick(`x/${a} = ${b}`,`(x − ${b})/${a} = ${c}`,`(x − ${b})/${a} = (x + ${c})/${d}`),'Une barre de fraction regroupe tout le numérateur.',`Multiplie les deux membres par ${L===3?a*d:a}.`);
 case 'probleme':case 'moyenne':{
  const avg=kind==='moyenne',k=pick(2,3,4),target=t+5,total=k*target;
  if(!avg&&L===2){
   const sum=3*t+b;
   return {...eq(`x + (2x + ${b}) = ${sum}`,'Exprime le deuxième nombre de billes en fonction du premier.',`x + (2x + ${b}) = ${sum}`),display:`Lina et Sam ont ${sum} billes en tout. Sam en a ${b} de plus que le double de Lina. Lina en a x.`,prompt:'Écris une équation et trouve le nombre de billes de Lina. Termine par x = …'};
  }
  if(!avg&&L===3){
   return {...eq(`${d}x + ${b} = ${a}x + ${b+t}`,'Écris le prix total de chaque formule pour x séances.',`${d}x + ${b} = ${a}x + ${b+t}`),display:`Club A, ${b} € puis ${d} € par séance. Club B, ${b+t} € puis ${a} € par séance.`,prompt:'Pour combien de séances x les prix sont-ils égaux ? Écris une équation puis résous-la.'};
  }
  const s=avg?`${target-a} + ${k-1}x = ${total}`:`${k}x + ${b} = ${total+b}`;
  const display=avg?`Sur ${k} contrôles, la première note est ${target-a}. Toutes les autres valent x. La moyenne est ${target}.`:`${k} cahiers à x € pièce et un stylo à ${b} € coûtent ensemble ${total+b} €.`;
  return {...eq(s,avg?'Que représente la moyenne si tu redistribues tous les points ?':'Sépare le coût fixe du coût répété.',s),display,prompt:'Écris une équation en x, puis résous-la. Termine par x = …'};
 }
 case 'plus':case 'moins':case 'conjugues':{
  const op=kind==='plus'?'+':'−',s=kind==='conjugues'?`(${x} + ${y})(${x} − ${y})`:`(${x} ${op} ${y})²`;
  return {...poly(s,'Repère les deux blocs avant de les élever au carré.',kind==='conjugues'?'Les deux produits croisés s’annulent.':'Il y a deux produits croisés de même signe.',kind==='conjugues'?`(${x})² − (${y})²`:`(${x})² ${op} 2 × ${x} × ${y} + (${y})²`),grid:[[x,op==='−'&&kind!=='conjugues'?'−'+y:y],[x,op==='−'?'−'+y:y]]};
 }
 case 'trou':{
  const m=L===1?1:a,k=L===1?b:-b;
  return num(`(${m}x ${k<0?'−':'+'} ${b}${L===3?'y':''})² = ${m*m}x² + ( ? )${L===3?'xy':'x'} + ${b*b}${L===3?'y²':''}`,String(2*m*k),'Combien de fois multiplies-tu les deux blocs ?','Conserve le signe du deuxième terme.',`2 × ${m} × (${k})`,'Quel nombre signé manque ?');
 }
 case 'mental':{
  const m=pick(10,100,1000),s=L===1?`${m+a}²`:`${m-a} × ${m+a}`;
  return num(s,String(L===1?(m+a)**2:m*m-a*a),'Cherche un nombre rond voisin.',L===1?`(${m} + ${a})²`:`(${m} − ${a})(${m} + ${a})`,L===1?`100 + 20 × ${a} + ${a}²`:`${m}² − ${a}²`,'Calcule mentalement grâce à une identité.');
 }
 case 'facteur':return build('conjugate','Factorise en deux binômes conjugués.',reduce(`(${x})² − (${y})²`),`(${x} + ${y})(${x} − ${y})`,'Reconnais deux carrés séparés par un moins.','Cherche la racine de chaque carré.',`(${x})² − (${y})²`);
 case 'annuler':case 'carres':{
  const u=pick('x',a+'x',a+'x'),v=L===3?`(${u} − ${c})²`:`(${u})²`;
  return eq(`(${u} + ${b})² − ${v} = ${t}`,'Les termes en x² vont-ils rester ?','Développe les carrés puis change tous les signes du groupe soustrait.');
 }
 case 'melange':return poly(pick(`(x + ${a})² − x²`,`(x + 1/${a})²`,`(x/${a} − ${b})² − x²/${a*a}`),'Traite la fraction comme un bloc.','Écris le double produit avant de réduire.',pick(`x² + ${2*a}x + ${a*a} − x²`,`x² + 2x/${a} + 1/${a*a}`,`x²/${a*a} − ${2*b}x/${a} + ${b*b} − x²/${a*a}`));
 default:throw Error('Technique inconnue');
 }
}
function check(q,input){
 if(q.type==='exact'){
  const raw=input.trim().replace(/−/g,'-').replace(/\s*\/\s*/g,'/');
  const ok=/^[+-]?\d+(?:\/[1-9]\d*)?$/.test(raw)&&raw.replace(/^\+/,'')===q.answer;
  if(!ok&&raw&&raw.length<100){
   try{
    if(value(raw)===q.answer)return {valid:true,correct:true,complete:false,message:'La valeur est bonne. Termine le calcul et réduis la fraction.'};
   }catch{}
  }
  return {valid:!!raw,correct:ok,complete:ok,message:ok?'Résultat exact.':/^[+-]?\d+(\/\d+)?$/.test(raw)?'Vérifie le signe, le calcul et la simplification.':'Écris le résultat seul, par exemple −3 ou 2/5.'};
 }
 if(q.type==='conjugate'){
  const r=A.check(q.source,input),match=input.replace(/\s/g,'').match(/^\(([^()]+)\)[*×]?\(([^()]+)\)$/);
  const complete=!!(r.correct&&match&&match.slice(1).every(s=>A.parse(s).size===2));
  return {...r,complete,message:complete?'Produit correct.':'Écris un produit de deux binômes, par exemple (x+1)(x−1).'};
 }
 return W.check(q,input);
}
if(node)module.exports={generate,check,chapters};
else{
 const id=new URLSearchParams(location.search).get('chapitre');
 const key=Object.hasOwn(chapters,id)?id:'ch6';
 document.body.dataset.module=key;
 const [title,families]=chapters[key];
 const workshops={
  ch6:['litteral','Regrouper les termes et distribuer'],
  ch9:['equations','Manipuler une équation avec une balance'],
  ch11:['factorisation','Mettre un facteur commun en évidence']
 };
 if(workshops[key]){
  const [folder,label]=workshops[key];
  const link=document.createElement('a');
  link.href='../'+folder+'/index.html';
  link.textContent='Atelier · '+label;
  link.className='chapter-workshop';
  document.getElementById('lead').after(link);
 }
 W.modules[key]={title,families,levels:3,lead:'1 · Bases   /   2 · Applications   /   3 · Défis. Choisis une technique ou révise tout ce chapitre.'};
 root.Ateliers={...W,generate,check};
}
})(globalThis);
