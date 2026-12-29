import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>fs.readFileSync(new URL('../../docs/land/refinement/'+name+'.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).map(JSON.parse);
const runs=['548-0','paired','deep','east','stress'].flatMap(read);
assert.equal(runs.length,45);
let budgets=0,largest=0;
for(const r of runs){
  assert.ok(Number.isFinite(r.lakeKm3+r.site+r.netM3)&&Math.abs(r.netM3)<.01);
  if(r.budget){
    const {earth,pending,exported,imported}=r.budget;
    const residual=Math.abs(earth+pending+exported-imported);
    assert.ok(residual<.1);budgets++;largest=Math.max(largest,residual);
  }
  if(r.tolerance){
    assert.equal(r.times.length,r.steps+1);
    assert.equal(r.times[0],0);assert.equal(r.times.at(-1),1);
    assert.ok(r.times.every((t,i)=>!i||t>r.times[i-1]));
    assert.equal(r.unresolved>0,r.worst>r.tolerance);
  }
}
const fine=read('fine');
assert.equal(fine.length,2);assert.equal(fine[0].totalKm3,fine[1].totalKm3);
assert.ok(fine.every(r=>Math.abs(r.netM3)<.01));
const water=read('water'), history=read('history');
assert.equal(history.length,12);assert.equal(water.length,24);
for(const loss of [0,1]){
  let prev=0;
  const a=water.filter(r=>r.loss===loss);
  for(const [i,r] of a.entries()){
    assert.equal(r.t,history[i].t);
    assert.ok(Math.abs(prev-r.prior)<.1);
    assert.ok(r.retained<=history[i].capacityKm3*1e9+.1);
    assert.ok(Math.abs(r.input+prev-r.exported-r.lost-r.retained)<.1+1e-10*r.input);
    prev=r.retained;
  }
}
console.log({runs:runs.length,budgets,largest,water:water.length});
