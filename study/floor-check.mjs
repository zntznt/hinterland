import assert from 'node:assert/strict';
import {makeLem} from '../src/world/lem.mjs';
import {taihu} from '../src/world/bottomsets.mjs';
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
const path=run(),mixed=run('sections');
assert.equal(path[4],0);
assert(mixed[0]>mixed[4]&&mixed.every(x=>x>0));
assert(Math.abs(mixed[4]/mixed[1]-9/6)<1e-10);
assert(Math.abs(taihu-3471.336)<1e-10);
// Branched pool with two proximal cells in one cross section,
// a separate basin, an exposed barrier and a different sill.
import {bottomsets} from '../src/world/bottomsets.mjs';
import {sections} from '../src/world/lake-sections.mjs';
const down=Int32Array.of(0,0,1,3,3,5,5,6,8,8);
const stage=Float64Array.of(0,10,10,12,10,0,10,10,12,10);
const wet=Uint8Array.of(0,1,1,0,1,0,1,1,0,1);
const z=Float64Array.of(0,4,2,12,1,0,6,5,12,1);
const m=bottomsets(5,2,1,sections(5,2,down));
for(const load of [1,6]){
 const d=new Float64Array(10);d[1]=load;
 m.settle(wet,stage,z,d);
 assert(Math.abs(d.reduce((a,b)=>a+b)-load)<1e-10);
 assert(Math.abs(m.lateral.reduce((a,b)=>a+b))<1e-10);
 assert(Math.abs(d[1]/d[6]-6/4)<1e-10);
 assert(d[1]/6>d[2]/8 && d[2]>0 && d[7]>0);
 assert(d.every((t,i)=>t>=0&&t+z[i]<=stage[i]));
 assert.equal(d[4]+d[9],0);
}
stage[6]=9;stage[7]=9;
const d=new Float64Array(10);d[1]=1;
m.settle(wet,stage,z,d);
assert.equal(d[6]+d[7],0);
console.log('Transverse deposition, spill isolation, capacity and sediment accounting passed');
// Two submerged arms join at an outlet. They share only the distal load.
{
 const down=Int32Array.of(4,1,4,3,7,5,6,7,8);
 const h=new Float64Array(9),stage=h.map(()=>10);
 const lake=Uint8Array.of(1,0,1,0,1,0,0,0,0);
 const d=h.slice();d[0]=2;
 bottomsets(3,3,1,sections(3,3,down)).settle(lake,stage,h,d);
 assert(d[0]>1 && d[2]>0 && d[2]===d[4]);
 assert(Math.abs(d.reduce((a,b)=>a+b)-2)<1e-12);
}
