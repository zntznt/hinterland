import assert from 'node:assert/strict';
import {makeLem} from './raw/trials/src/world/lem.mjs';
import {bottomsets,taihu} from './raw/trials/src/world/bottomsets.mjs';
const zeros=()=>new Float64Array(35);
const P=zeros(),rise=zeros(); P[16]=1000;
function run(lakeFloor) {
 const h=zeros().fill(20);
 h.set([-1,10,5,4,3,2,1],14);
 const l=makeLem({nx:7,ny:5,dx:100,inflow:{A:zeros(),Q:zeros(),P},lakeFloor});
 l.step(h,1,{rise,rock:zeros()});
 let retained=0,exchange=0;
 for(let i=16;i<=20;i++){
   const b=l.balance(i,rise,1);
   retained+=b.stored;exchange+=b.lateral??0;
   assert(Math.abs(b.outgoing-l.sent(i,rise,1))<1e-8);
 }
 assert(Math.abs(exchange)<1e-9);
 assert(Math.abs(retained+l.sent(16,rise,1)-1000)<1e-8);
 return h.slice(16,21).map((v,i)=>v-5+i);
}
const path=run(),mixed=run({});
assert.equal(path[4],0);
assert(mixed[0]>mixed[4]&&mixed.every(x=>x>0));
assert(Math.abs(mixed[4]/mixed[1]-9/6)<1e-10);
assert(Math.abs(taihu-3471.336)<1e-10);
const z=new Float64Array([1,2,3,7,6,2,3]),a=z.map(()=>1),stage=Float64Array.of(5,5,5,7,9,5,5);
a[3]=0;
const m=bottomsets(7,1,1);
for(const supply of [1,4]){
 const d=Float64Array.of(supply,0,0,0,0,0,0);
 m.settle(a,stage,stage,z,d);
 assert(d[2]>0 && d[3]===0 && d[4]===0 && d[5]===0 && d[6]===0);
 assert(Math.abs(d.reduce((x,y)=>x+y)-supply)<1e-12);
 assert(d.every((v,i)=>v>=0&&v+z[i]<=stage[i]));
 assert(new Set(d.slice(0,3).map((x,i)=>x+z[i])).size>1);
}
console.log({path,mixed});
const shared=run({shared:true});
assert(shared.every((x,i)=>Math.abs(x-mixed[i])<1e-10));
for(const moving of [true,false]){
 const h=zeros().fill(20);h.set([-1,10,5,4,3,2,1],14);
 P[16]=1e5;
 const l=makeLem({nx:7,ny:5,dx:100,inflow:{A:zeros(),Q:zeros(),P},
  forwardOnly:true,movingSills:moving,projectedWet:moving,lakeFloor:{shared:true}});
 l.step(h,1,{rise,rock:zeros()});
 assert.equal(h[16],10);
 assert(h[20]>1 && h[20]<h[19]);
 assert(Math.abs(h.slice(16,21).reduce((x,y)=>x+y)-25)<1e-10);
 assert(Math.abs(l.sent(16,rise,1))<1e-9);
}
import {brune} from './raw/trials/src/world/pool.mjs';
for(const load of [0,1,100,1e6]){
 const x=brune(load,100,1e4);
 assert(x>=0 && x<100 && x<=load);
 assert(Math.abs(x-load*(100-x)/(120+1.02*(100-x)))<1e-9);
}
P[16]=1000;
const reduced=run({shared:true,storage:true});
assert(reduced[4]>0&&reduced[4]<mixed[4]);
import {sections} from './raw/trials/study/sections.mjs';
const transverse=run({sections});
assert(transverse.every((x,i)=>Math.abs(x-mixed[i])<1e-10));
