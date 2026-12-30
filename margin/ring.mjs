import assert from 'node:assert/strict';
import {sections} from '../src/world/lake-sections.mjs';
import {sections as original} from './raw/d8.mjs';
const n=101,N=n*n,c=(N-1)/2,list=Array.from({length:N},(_,i)=>i);
const down=new Int32Array(N).fill(c),water=new Float64Array(N).fill(1);
function ring(s){
 const d=new Float64Array(N);d[c+40]=1;
 s(n,n,down)(list,1,water,null,d);
 const min=Math.min(...d),excess=d.map(v=>v-min);
 const sample=(x,y)=>excess[c+x+n*y]/excess[c+40];
 const sum=d.reduce((x,y)=>x+y);
 assert(Math.abs(sum-1)<1e-10&&min>=0&&Math.max(...d)<=1);
 console.log({sum,axis:sample(40,0),equalRadius:sample(32,24),squareCorner:sample(40,40)});
 return sample;
}
const old=ring(original);assert(old(40,40)===1&&old(32,24)===0);
if(process.argv.includes('--new')){const test=ring(sections);assert(test(32,24)>test(40,40)&&test(40,40)===0);}
