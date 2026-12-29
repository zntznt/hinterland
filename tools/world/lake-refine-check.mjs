import assert from 'node:assert/strict';
import {refine,spreadLake} from '../../src/world/lake-spread.mjs';
const same=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
function test(nx,ny,load,stage,passes,mask=load.map(()=>1)){
  const n=nx*ny,bed=load.map(()=>0),h=load.slice();
  const r=spreadLake({nx,ny,N:n,lake:mask},bed,stage,load,h,passes);
  same(r.net,0);
  same(h.reduce((a,b)=>a+b),load.reduce((a,b)=>a+b));
  for(let i=0;i<n;i++){same(h[i],r.load[i]);assert.ok(h[i]>=-1e-10&&h[i]<=stage[i]+1e-10);}
  return h;
}
const pulse=[0,0,0,0,24,0,0,0,0],flat=pulse.map(()=>24);
assert.deepEqual(test(3,3,pulse,flat,1),[1,2,1,2,12,2,1,2,1]);
assert.deepEqual(test(3,3,pulse,flat,0),pulse);
assert.deepEqual(test(4,1,[12,0,0,0],[12,12,12,12],1),[11,1,0,0]);
assert.deepEqual(test(4,1,[12,0,0,0],[12,11,12,12],16),[12,0,0,0]);
assert.deepEqual(test(3,1,[12,0,0],[12,12,12],16,[1,0,1]),[12,0,0]);
const base=[0,9.75,0],h=[9,9.75,9];
const capped=spreadLake({nx:3,ny:1,N:3,lake:[1,1,1]},base,[10,10,10],[9,0,9],h,1);
assert.deepEqual(h,[8.875,10,8.875]);same(capped.net,0);
const start={x:1,t:0};
const accepted=[];
const result=refine(start,(s,d)=>({x:s.x*(1+d),t:s.t+d}),(a,b)=>Math.abs(a.x-b.x),
  {tolerance:.007,depth:6,accept:(s,t)=>{same(t,s.t);accepted.push(t);}});
assert.ok(result.rejected&&result.unresolved===0&&result.worst<=.007);
assert.equal(result.final.t,1);assert.equal(accepted.length,result.steps);
assert.ok(accepted.every((t,i)=>!i||t>accepted[i-1]));
assert.deepEqual(start,{x:1,t:0});
const cappedTime=refine(0,(x,d)=>x+d,()=>10,{tolerance:1,depth:2});
assert.deepEqual(cappedTime,{final:1,rejected:3,unresolved:4,steps:8,worst:10});
console.log('Conservation, symmetry, distinct levels, dry gap, receiver capacity and rejected steps passed.');
