// Two wet gates isolate creep. --strict enforces a cover-limited donor.
import assert from 'node:assert/strict';
import {makeSea, layers} from '../../src/world/land.mjs';
import {makeEven} from '../../src/world/lem.mjs';
import {NUM} from '../../src/world/numbers.mjs';

const g={nx:2,ny:1,N:2,dx:604}, years=1000, wet=Uint8Array.of(1,1);
const k=NUM.creep*years/g.dx**2, implicit=100*k/(1+2*k);
for(const limited of [false,true]) for(const cover of [0,1,2,40]) {
  const L=layers(g,{on:()=>({})}), spread=makeSea(g,wet,undefined,undefined,limited?'both':'off');
  L.add(0,0,'marine',cover);
  const before=Float64Array.of(-1,-101), h=before.slice();
  spread(h,new Float64Array(2),L.cap,wet,0,years);
  L.settle(h,before,null,years);
  const removed=before[0]-h[0], excess=Math.max(0,removed-cover);
  const {supplied,offshore,stranded,bedChange}=spread.ledger;
  assert.equal(supplied+offshore+stranded,0);
  assert.ok(Math.abs(bedChange)<1e-6);
  assert.ok(Math.abs(removed-L.loose[1])<1e-10);
  assert.ok(Math.abs(excess-L.gone[0])<1e-10);
  if(cover<=1) assert.equal(removed,0);
  if(cover>=implicit) assert.ok(Math.abs(removed-implicit)<1e-10);
  console.log(JSON.stringify({limited,cover,removed,rockRemoved:L.gone[0],bedChangeM3:bedChange}));
  if(limited || process.argv.includes('--strict')) assert.ok(excess<1e-10,'Marine creep consumed '+excess+' m of basement');
}
// A summit has two outgoing faces. Test finite cover on both axes,
// a barrier, independent segments and conservation under strong smoothing.
for(const [nx,ny] of [[5,1],[1,5]]) {
  const h=Float64Array.of(0,100,0,0,50), floor=[0,98,0,0,-100];
  makeEven(nx,ny)(h,i=>i===2?0:2,i=>floor[i]);
  for(const [i,v] of [1,98,1,20,30].entries()) assert.ok(Math.abs(h[i]-v)<1e-10);
}
for(let trial=1;trial<=100;trial++){
  const h=Float64Array.from({length:42},(_,i)=>90*Math.sin(i*trial));
  const before=h.slice(), floor=h.map((z,i)=>z-(i+trial)%7);
  makeEven(6,7)(h,i=>(i+trial)%3?trial:0,i=>floor[i]);
  let balance=0;
  for(let i=0;i<h.length;i++){assert.ok(h[i]>=floor[i]-1e-10);balance+=h[i]-before[i];}
  assert.ok(Math.abs(balance)<1e-8);
}
// No creep or supplied sediment. Two wave relaxation rounds can disagree
// on deposition. The first round's deposit cannot finance the final cut.
for(const rule of ['creep','both']) {
  const grid={nx:4,ny:3,N:12,dx:3020,far:new Float32Array(96).fill(3020)};
  const gate=Uint8Array.of(1,0,0,0,1,0,0,0,1,0,0,0);
  const before=Float64Array.of(-38,-116,-106,-15,-37,-16,-137,-143,-83,-75,-118,-52);
  const h=before.slice(),cap=Float64Array.of(1,8,3,11,6,7,11,0,1,11,1,2);
  const spread=makeSea(grid,gate,undefined,undefined,rule);
  spread(h,new Float64Array(12),cap,new Uint8Array(12).fill(1),0,1e5,new Uint8Array(12));
  const excess=Math.max(0,...h.map((z,i)=>before[i]-cap[i]-z));
  const l=spread.ledger;
  console.log({rule,excess,balance:l.bedChange+l.offshore+l.stranded});
  assert.ok(Math.abs(l.bedChange+l.offshore+l.stranded)<1e-5);
  assert.ok(rule==='both'?excess<1e-10:excess>1e-6);
}
