import {past,marginYears} from '../src/world/settings.mjs';
import {history,interior,margins} from '../src/world/margin.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {allowance} from '../src/world/shortening.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const old=JSON.parse(fs.readFileSync('../21-margin/margin/ledger.json'));
const pairs=new Set(),geometry=new Set();
for(let i=1;i<=1000;i++){
 const p=history(i);assert.deepEqual(p,history(i));
 pairs.add(p.older+'|'+p.younger);
 const span=p.minimumYears/1e6;
 assert(p.minimumYears>=marginYears(i)-1e-6);
 const seen=new Set();
 for(const e of p.events){
  assert(e.start>e.end&&e.start<=span+1e-9&&e.end>=0&&!seen.has(e.id));seen.add(e.id);
  if(e.unknown){
   assert(p.unknown.some(([a,b])=>a>=e.start&&b<=e.end));
   assert(margins.find(x=>x[0]===e.analogue)[1].some(([a,b])=>a>=e.start&&b<=e.end));
  }
  if(e.trace!=='coast')assert.equal(e.strike,p.angles[e.trace]);
 }
 const calendar=p.events.filter(e=>e.trace!=='interior').map(e=>[e.start,e.end]).concat(p.hiatus);
 let t=0;
 for(const [a,b] of calendar.sort((a,b)=>a[1]-b[1])){assert(b<=t);t=Math.max(a,t);}
 assert(Math.abs(t-span)<1e-8);
 assert(p.events.some(e=>e.type==='arc'&&e.end===0));
 if(p.younger==='Northland to Taupo')assert(p.events.some(e=>e.start===24&&e.end===15));
}
assert.equal(pairs.size,interior.length*margins.length);
console.log(pairs.size,'pairings, no unaccounted years');
const g={N:60,X:Array.from({length:60},(_,i)=>i%10*48320),Y:Array.from({length:60},(_,i)=>Math.floor(i/10)*50333)};
for(const {plan:o,donor} of old){
 const seed=o.seed,p=history(seed);
 assert(p.shortening===o.shortening&&stream(seed,'outside margin').pick([11,12,15,16])===donor);
 const build=plan=>past(stream(seed,'setting'),bumps(seed),null,plan).on(g);
 const z=build(p);
 // Detect the old failure in which the metadata angle changed but
 // the reused old trace continued to run parallel to the coast.
 const angles={...p.angles,interior:0};
 const zero=build({...p,angles,events:p.events.map(e=>e.trace==='interior'?{...e,strike:0}:e)});
 assert.deepEqual(z.inland,zero.inland);
 const raw=x=>x.rises.filter(e=>e.peak).map(e=>e.U);
 assert.notDeepEqual(raw(z),raw(zero));
 for(let j=0;j<800;j++){
  const t=p.minimumYears*(j+.5)/800;
  const active=z.rises.filter(e=>e.peak&&e.from<=t&&t<e.to);
  for(let i=0;i<g.N;i++){
   const sum=active.reduce((v,e)=>v+(e.rate?e.rate[i]:e.peak),0);
   assert(sum*allowance(active,z.shortening,i)<=z.shortening+1e-12);
  }
 }
 console.log(seed,p.older,p.younger,p.angles.interior,p.angles.arc,p.angles.backarc);
}
