import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeLem} from '../../src/world/lem.mjs';
import {mixLakeBeds} from './lake-mix.mjs';
const h=Float64Array.of(0,0,0,0,0),open=[1,0,0,0,1];
function route(outletStage,gate){
  const l=makeLem({nx:5,ny:1,dx:1,gate,outletStage});
  l.route(h,0,null,open);
  return l;
}
assert.ok(route({0:5,4:9},[]).fill[2]>5);
assert.equal(route({0:5,4:9},[1]).fill[0],0);
const l=route({0:5,4:9},[]).fork();
l.route(h,0,null,open);
assert.ok(l.fill[2]>5&&l.fill[2]<5.001);
const bed=[0,9,0,0,0,0],stored=[6,0,0,0,0,0],surface=[10,10,10,11,10,10];
const after=bed.map((v,i)=>v+stored[i]);
const r=mixLakeBeds({nx:6,ny:1,N:6,lake:[1,1,1,1,0,1]},bed,stored,surface,after);
assert.deepEqual(after,[2.5,10,2.5,0,0,0]);
assert.equal(r.moved,3.5);
assert.equal(r.transfer.reduce((a,b)=>a+b),0);
const rows=fs.readFileSync(new URL('../../docs/land/basin-data/lake-window.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
assert.equal(rows.length,72);
for(const east of [0,10])for(const rule of ['legacy','normal','parent'])for(const steps of [1,2,4,8,16,32]){
  const pair=rows.filter(a=>a.east===east&&a.rule===rule&&a.steps===steps);
  assert.equal(pair.length,2);
  const a=pair.find(v=>!v.mix),b=pair.find(v=>v.mix);
  assert.ok(a&&b&&Number.isFinite(a.height+b.height));
  assert.equal(a.moved,0);assert.ok(b.moved>0&&Math.abs(b.net)<0.01);
  assert.equal(a.first,b.first);
  if(steps===1){
    assert.equal(a.deposit,b.deposit);
    assert.ok(Math.abs(b.height-a.height-b.transfer)<1e-6);
  }
}
console.log('Stage, marine override, solver fork, capacity and 72 runs checked');
