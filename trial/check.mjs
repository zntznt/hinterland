import assert from 'node:assert/strict';
import {stream,bumps} from '../src/world/rng.mjs';
import {scenario} from './history.mjs';
import {section,allowance} from '../src/world/shortening.mjs';
const f=section([[[0,0,10,1],[0,10,10,1]]],2,.5);
for(const x of [-11,-10,-7,0,3,10,15,20,25]){
 const raw=(Math.max(0,1-Math.abs(x/10))+Math.max(0,1-Math.abs((x-10)/10)))*Math.sqrt(3)/2;
 assert(Math.abs(raw-f.at(x))<1e-12);
}
assert(Math.abs(allowance([{peak:.01},{peak:.016}],.013,0)-.5)<1e-12);
assert.equal(allowance([{peak:.01}],.013,0),1);
const g={N:800,X:Array.from({length:800},(_,i)=>(i%40+.5)*12080),Y:Array.from({length:800},(_,i)=>(Math.floor(i/40)+.5)*15100)};
console.log('seed,years,widths_km,limit_mm_yr,overlap_steps,steps_limited,max_raw_mm_yr,max_used_mm_yr');
for(const seed of [13,14,16]){
 const make=k=>scenario(seed,k).setting(stream(seed,'setting'),bumps(seed));
 const a=make('open'),b=make('capped'),aa=a.on(g),bb=b.on(g);
 assert.deepEqual(a.widths,b.widths);assert.deepEqual(a.outside.records,b.outside.records);
 assert.deepEqual(aa.rises.map(e=>e.U),bb.rises.map(e=>e.U));
 assert(a.widths.every(w=>w>=65000&&w<=350000));
 let overlap=0,clipped=0,peak=0,used=0;
 for(let step=0;step<800;step++){
  const t=b.years*(step+.5)/800,active=bb.rises.filter(e=>e.peak&&e.from<=t&&t<e.to);
  if(active.length>1)overlap++;
  let clip=false;
  for(let i=0;i<g.N;i++){
   const demand=active.reduce((s,e)=>s+(e.rate?e.rate[i]:e.peak),0);
   const q=allowance(active,bb.shortening,i);
   assert(demand*q<=bb.shortening+1e-12);
   if(q<1)clip=true;
   peak=Math.max(peak,demand);used=Math.max(used,demand*q);
  }
  if(clip)clipped++;
 }
 console.log([seed,b.years,a.widths.map(v=>(v/1000).toFixed(1)).join(' '),bb.shortening*1000,overlap,clipped,peak*1000,used*1000].join(','));
}
