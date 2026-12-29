import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function read(name,n){
  const path=new URL('../../docs/land/switches/'+name,import.meta.url);
  const meta=JSON.parse(readFileSync(new URL(path+'.json'),'utf8'));
  assert.equal(meta.rc,0);
  assert.match(meta.sha,/^[a-f0-9]{64}$/);
  const rows=readFileSync(new URL(path+'.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x));
  assert.equal(rows.length,n);
  for(const r of rows){
    assert.equal(r.seed,Number(meta.cmd[2]));
    if('residual' in r)assert.ok(r.residual>=0&&r.residual<1);
  }
  return rows;
}
const uniform=read('uniform',4);
const control=read('control',4);
assert.equal(uniform[1].comparisons[0].switches,340);
assert.equal(control[1].comparisons[0].switches,479);
const raw=read('bracket',3);
assert.equal(raw[2].comparisons[0].switches,224);
for(const name of ['coast','second']){
  const [base,guard,medium,fine]=read(name,4);
  assert.equal(medium.steps,512);
  assert.equal(fine.steps,1024);
  assert.equal(guard.threshold,8);
  for(const r of [base,guard]){
    assert.equal(r.steps,2*(1+r.rejected));
    assert.equal(r.trials,3+5*r.rejected);
  }
  for(const row of [medium,fine]){
    const d=row.largest;
    assert.equal(d.raw+d.kind,d.count+d.mouth+d.shore);
    for(const v of row.vs)assert.equal(v.raw+v.kind,v.count+v.mouth+v.shore);
  }
  if(name==='coast'){
    assert.equal(medium.vs[0].raw,224);
    assert.equal(fine.vs[2].raw,340);
    assert.ok(Math.abs(fine.vs[2].rms-uniform[1].comparisons[0].rms)<1e-8);
  }
}
console.log('Archived event comparisons and budget bounds passed.');
const detail=read('detailed',4);
const trace=read('trace',4);
for(const [i,r] of detail.entries()){
  assert.equal(r.count,trace[i].count);
  assert.equal(r.count,r.delta.mouth+r.delta.shore+r.delta.count);
  assert.equal(r.firstDry.i,266);
  assert.ok(r.lo<=768&&r.hi>=770);
}
const [sill]=read('sill',1);
assert.deepEqual(sill.delta,detail.at(-1).delta);
assert.equal(sill.before[0].j,1318);
assert.ok(sill.before[0].z>0&&sill.after[0].z<=0);
assert.equal(sill.sill.before,sill.sill.held);
assert.equal(sill.sill.after-sill.sill.held,1748);
assert.equal(sill.sill.vsHeld.shore,1748);
console.log('First dry reroute and isolated marine threshold passed.');
