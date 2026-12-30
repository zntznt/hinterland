import {sections} from '../src/world/lake-sections.mjs';
import {lakePools} from './raw/pool/src/world/pool.mjs';
import assert from 'node:assert/strict';
const n=101,N=n*n,c=(N-1)/2,source=c+40,ids=Array.from({length:N},(_,i)=>i);
const floor=new Float64Array(N),stage=floor.map(()=>1);
function fixture(outlet){
 const down=new Int32Array(N).fill(outlet);
 const before=floor.slice();before[source]=1;
 sections(n,n,down)(ids,1,stage,floor,before);
 const pool=lakePools(n,n,1,false),d=floor.slice();
 pool.prepare(stage,stage,floor,floor,down,floor);
 pool.reset();
 for(const i of ids)d[i]=pool.retain(i,+(i===source));
 pool.settle(stage,stage,stage,floor,d);
 for(const a of [before,d]){
  assert(Math.abs(a.reduce((x,y)=>x+y)-1)<1e-10);
  assert(a.every(x=>x>=0&&x<=1));
 }
 assert(Math.abs(pool.lateral.reduce((x,y)=>x+y))<1e-10);
 return [before,d];
}
const one=fixture(c),two=fixture(c-n*20);
for(const k of [0,1]){
 const a=one[k].filter((_,i)=>i!==source);
 const motion=one[k].reduce((s,x,i)=>s+Math.abs(x-two[k][i]),0)/2;
 console.log(k?'shared':'distance','off-source range',Math.max(...a)-Math.min(...a),'mass relocated',motion);
 if(k===1)assert(Math.max(...a)===Math.min(...a)&&motion===0);
 else assert(motion>0);
}
