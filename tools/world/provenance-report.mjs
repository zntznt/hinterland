import fs from 'node:fs';
import assert from 'node:assert/strict';
import {compact} from '../../src/world/burial.mjs';
import {tags} from '../../src/world/provenance.mjs';

function read(name,ratio,spacing){
  const path=new URL('../../docs/land/marine/'+name+'.jsonl',import.meta.url);
  const rows=fs.readFileSync(path,'utf8').trim().split('\n').map(line=>JSON.parse(line));
  if(name==='annual'){
    const end=rows.pop();
    assert.equal(end.years,1);
    assert.equal(typeof end.wetAtEnd,'boolean');
    assert.ok(Number.isFinite(end.height));
    console.log(JSON.stringify(end));
  }
  assert.deepEqual(rows.map(x=>x.t),[2,100,770]);
  for(const r of rows){
    assert.equal(r.seed,548);
    assert.equal(r.ratio,ratio);
    assert.equal(r.spacing,spacing);
    assert.deepEqual(r.tags,tags);
    for(const k of ['supplied','held','waiting','marine','edge','river','lake','crossing']){
      assert.equal(r[k].length,tags.length);
      assert.ok(r[k].every(v=>v>=-1e-6&&Number.isFinite(v)));
    }
    for(let i=0;i<tags.length;i++){
      const budget=r.supplied[i]-r.held[i]-r.waiting[i]-r.marine[i]-r.edge[i];
      assert.ok(Math.abs(budget)<.01+1e-8*r.supplied[i]);
    }
  }
  return rows.at(-1);
}
const sum=v=>v.reduce((a,b)=>a+b,0);
function summary(v){
  const total=sum(v),known=total-v[0]-v[1],fine=sum(v.filter((_,k)=>tags[k].endsWith('Fine')));
  const rocks={};
  for(let k=2;k<tags.length;k+=2)if(v[k]+v[k+1]>0)rocks[tags[k].slice(0,-4)]=(v[k]+v[k+1])/total;
  return {km3:total/1e9,external:v[0]/total,inherited:v[1]/total,known:known/total,
    fineOfKnown:known>0?fine/known:null,fineRange:[fine/total,(fine+v[0]+v[1])/total],rocks};
}
// A standard exposure for comparing hypothetical new deposits. Do not
// backfill the composition of the pre-existing 660 m column.
function burial(v){
  const {fineRange}=summary(v);
  return fineRange.map(mud=>compact([{h:1,peak:100,dose:0}],{mud}).height);
}
const annual=read('annual',1,.25);
const neutral=read('neutral',1,.25),sorted=read('sorted',4,.25),fine=read('fine-source',1,.0625);
for(const k of ['supplied','held','marine','edge','river','lake','crossing']){
  const a=neutral[k],b=sorted[k],c=fine[k];
  assert.ok(Math.abs(sum(a)-sum(b))<1&&Math.abs(sum(a)-sum(c))<1);
  const sensitivity=sum(c.map((v,i)=>Math.abs(v-a[i])))/(2*sum(a));
  assert.ok(sensitivity<1e-8);
  console.log(JSON.stringify({k,neutral:summary(a),sorted:summary(b),annual:summary(annual[k]),
    thicknessAt100m:k==='lake'||k==='river'?burial(a):undefined,
    sensitivity}));
}
