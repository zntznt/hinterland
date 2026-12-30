// Check the production subset against the one archived shared rule.
import {makeLem as legacy} from './raw/pool/src/world/lem.mjs';
import {makeLem} from '../src/world/lem.mjs';
import assert from 'node:assert/strict';
import {stream} from '../src/world/rng.mjs';
for(let seed=0;seed<40;seed++){
 const r=stream(seed,'pools'),zero=()=>new Float64Array(17*13);
 const h=zero().map(()=>r.u()*40);h[0]=-5;
 const p=zero().map(()=>r.u()*1e5),rise=zero().map(()=>r.u()-.5);
 const run=(make,lakeFloor)=>{
  const a=h.slice(),lem=make({nx:17,ny:13,dx:100,lakeFloor,inflow:{A:zero(),Q:zero(),P:p.slice()},movingSills:true,projectedWet:true,forwardOnly:true});
  for(let i=0;i<3;i++)lem.step(a,1,{rise,rock:zero()});
  return a;
 };
 assert.deepEqual(run(legacy,{shared:true}),run(makeLem,'shared'));
}
console.log('40 shared-pool parity fixtures passed');
