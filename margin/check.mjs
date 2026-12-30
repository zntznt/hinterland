import {stream,bumps} from '../src/world/rng.mjs';
import {collision,past} from '../src/world/settings.mjs';
import {history,interior,margins} from '../src/world/margin.mjs';
import {allowance,belts} from '../src/world/shortening.mjs';
import {sections} from '../src/world/lake-sections.mjs';
import {bottomsets} from '../src/world/bottomsets.mjs';
import assert from 'node:assert/strict';
const grid={N:60,X:Array.from({length:60},(_,i)=>i%10*48320),Y:Array.from({length:60},(_,i)=>Math.floor(i/10)*50333)};
const run=(s,fn= past,plan)=>fn(stream(s,'setting'),bumps(s),{},plan);
let limited=0,normal=0;
const observed=new Set();
for(let s=0;s<64;s++){
 const simple=run(s,collision),p=run(s);
 assert.equal(simple.cap.rate,p.cap.rate);
 assert(simple.on(grid).rise.every(Number.isFinite));
 observed.add(simple.cap.source);
 if(!p.widths.length)continue;
 normal++;
 const g=p.on(grid);
 assert(g.rises.some(e=>e.rate)&&g.shortening===p.cap.rate);
}
assert(normal&&observed.size===belts.length);
for(let seed=2101;seed<=2106;seed++){
 const plan=history(seed);
 assert.deepEqual(plan,history(seed));
 const s=run(seed,past,plan),g=s.on(grid);
 assert(s.widths.length===plan.events.filter(e=>e.type==='collision').length);
 assert(plan.events.some(e=>e.end===0&&e.type==='arc'));
 assert(g.shortening===plan.shortening);
 for(let j=0;j<800;j++){
  const t=s.years*(j+.5)/800;
  const active=g.rises.filter(e=>e.peak&&e.from<=t&&t<e.to);
  for(let i=0;i<grid.N;i++){
   const sum=active.reduce((v,e)=>v+e.rate[i],0),k=allowance(active,g.shortening,i);
   assert(k*sum<=g.shortening+1e-12);
   if(k<1)limited++;
  }
 }
}
assert(limited>0);
console.log({normal,limited,budgets:[...observed]});
// Conservation, capacity, isolated lakes, connected diagonal, reusable workspace.
const nx=23,ny=19,n=nx*ny,r=stream(999,'lakes');
const down=new Int32Array(n),mix=bottomsets(nx,ny,1,sections(nx,ny,down));
for(let k=0;k<100;k++){
 const stage=new Float64Array(n).fill(2),lake=new Uint8Array(n);
 const h=stage.map(()=>2*r.u());
 const d=h.map((z,i)=>{
  down[i]=i%nx?i-1:i;
  lake[i]=+(i%nx!==10&&r.u()>.2);
  return lake[i]?(2-z)*r.u():0;
 });
 const before=d.slice();
 mix.settle(lake,stage,h,d);
 for(const side of [true,false]){
  let delta=0;
  for(let i=0;i<n;i++)if((i%nx<10)===side){
   assert(d[i]>=0&&d[i]<=2-h[i]+1e-12);
   assert(Math.abs(mix.lateral[i]-d[i]+before[i])<1e-12);
   delta+=d[i]-before[i];
  }
  assert(Math.abs(delta)<1e-10);
 }
}
console.log('100 pool masks balanced');
const durations=interior.map(([,v])=>v.reduce((s,[a,b])=>s+a-b,0));
const arcs=margins.map(([,v])=>v[0][0]);
for(const [name,age,range] of [['Pyrenees',71-20,durations],['Taiwan',6.5,durations],['Cascades',35,arcs]]){
 console.log(name,age,Math.min(...range),Math.max(...range),age>=Math.min(...range)&&age<=Math.max(...range));
}
