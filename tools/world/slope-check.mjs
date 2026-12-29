import assert from 'node:assert/strict';
import {makeLem} from '../../src/world/lem.mjs';
import {slopeRule} from './slope-rules.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
const counts=[1,4,16,64,128];
for(const n of counts) {
  const update=slopeRule('elapsed',1,1);
  let k=16;
  for(let t=0;t<n;t++) k=update(0,1,k,1/n);
  near(k,4);
}
const freeze=slopeRule('frozen',2,1);
near(freeze(0,4,1),2); near(freeze(0,9,2),2);
near(freeze(1,0,2),0); near(freeze(1,4,0),0);

// One reach, unit discharge, no uplift, deposition, slides or moving base.
// Choose rock so dh/dt = -10 (h/10)^p. Initial h=10. Run to t=1.
for(const p of [1,2,2.3]) for(const mode of ['native','frozen','elapsed','instant']) {
  const result=[];
  for(const n of counts) {
    const h=Float64Array.of(0,10), rise=new Float64Array(2), runoff=Float64Array.of(0,.0001);
    const m=makeLem({nx:2,ny:1,dx:100,G:0,n:p,forwardOnly:true});
    m.route(h,0,runoff);
    const rock=Float64Array.of(0,10*(m.len[1]/10)**p);
    const coefficient=slopeRule(mode,2,1);
    let exported=0;
    for(let t=0;t<n;t++) exported+=m.step(h,1/n,{rise,rock,runoff,keep:true,coefficient});
    near(m.Q[1],1); near(h[1]+exported/10000,10);
    if(p===1 || mode==='frozen') near(h[1],10/(1+1/n)**n);
    if(p===2 && mode==='instant') near(h[1],5);
    result.push(h[1]);
  }
  if(p>1 && (mode==="native" || mode==="instant")) {
    const exact=10*p**(-1/(p-1));
    assert.ok(Math.abs(result.at(-1)-exact)<.05);
  }
  console.log(p,mode,result.map(x=>x.toFixed(5)).join(' '));
}
// Retries on a reversing slope must not advance coefficient history.
{
  const h=Float64Array.of(0,5,6), rise=Float64Array.of(0,0,-3);
  const m=makeLem({nx:3,ny:1,dx:100,forwardOnly:true});
  let updates=0;
  m.step(h,1,{rise,rock:Float64Array.of(0,0,1),coefficient(i,k){updates++;return k;}});
  assert.ok(m.sweeps>1); assert.equal(updates,2);
}
