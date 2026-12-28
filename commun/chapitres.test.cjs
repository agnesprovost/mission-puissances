const assert=require('node:assert/strict');
const C=require('./chapitres'),P=require('./progression');
let seed=17,count=0;
function random(){seed=seed*16807%2147483647;return seed/2147483647;}
for(const [id,[title,families]] of Object.entries(C.chapters)){
 for(const kind in families)for(let level=1;level<=3;level++)for(let i=0;i<40;i++){
  const q=C.generate(id,kind,level,random);
  assert.equal(q.module,id);
  const input=q.type==='verify'?{...q,conclusion:q.answer}:q.answer;
  assert.ok(C.check(q,input).complete,JSON.stringify(q));
  assert.ok(!C.check(q,'').complete);
  count++;
 }
}
const power=C.generate('ch8','puissance',3,()=>0);
assert.equal(power.answer,'-4/9');
assert.ok(!C.check(power,'4/9').complete);
assert.ok(!C.check(power,'-8/18').complete);
const square=C.generate('ch11','moins',1,()=>0);
assert.ok(!C.check(square,'x²+4').complete);
assert.ok(C.check(square,'x²-4x+4').complete);
const report=P.parentReport({attemptDetails:[{skill:'Division',count:3,solved:true,help:true},{skill:'Division',count:1,solved:false,help:false},{skill:'Somme',count:1,solved:true,help:false}]});
assert.match(report[0],/À retravailler.*Division.*n° 1 × 2/);
assert.match(report[1],/autonomie.*Somme/);
assert.deepEqual(P.parentReport({}),[]);
console.log(count+' exercices de chapitre et bilan parent vérifiés.');
