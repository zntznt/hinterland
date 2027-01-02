import assert from 'node:assert/strict';
import {sampler,yearReader} from '../src/world/years.mjs';
import {balance,workspace} from '../src/world/seasons.mjs';
const draw=sampler(35,124);
for(let y=-500;y<500;y++)assert.equal(draw(y),sampler(35,124)(y));
assert.throws(()=>draw(.9));
const state={},a=workspace();
a.precip.fill(100);a.temp.fill(5);balance(a,state);
for(let k=0;k<40;k++){
 const before=state.store+state.pack+state.soil;
 a.temp.fill(k%2?-5:6);a.precip.fill(k*5);balance(a,state);
 const after=state.store+state.pack+state.soil+a.ice+a.flow.reduce((a,b)=>a+b);
 assert(Math.abs(before+60*k-after)<1e-6);
}
const P=Float64Array.from({length:4800},(_,i)=>Math.floor(i/480)+1);
const read=yearReader(1,{n:10,P,T:P});
const place={km:[0],temp:[Array(12).fill(5)],range:[Array(12).fill(0)],lapse:Array(12).fill(6)};
const inputs={place,h:[1,1],g:{X:[0,483200],Y:[0,302000]},dx:604,km:()=>0,latitude:()=>40,precip:()=>55,lem:{wet:[0,0],order:[1,0],down:[1,1],count:2}};
const x=read(-10,inputs);read(2020,inputs);
assert.deepEqual(x,read(-10,inputs));
assert.equal(x.months[0].precipitation[0],(x.sourceYear-1900)*10);
assert.equal(x.months[0].flow[0]*2,x.months[0].flow[1]);
console.log('Time addressing, water balance, coherent climate and routed discharge passed.');
