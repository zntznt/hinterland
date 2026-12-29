import assert from 'node:assert/strict';
import {bracketRoutes} from './route-brackets.mjs';
const advance=(s,t)=>s+t,observe=t=>[t>=.24&&t<.74?1:0,2];
const options={depth:4,threshold:1,tolerance:1};
const probe=(opts=options,error=()=>0)=>bracketRoutes(0,advance,observe,error,opts);
const result=probe();
assert.equal(result.state,1);
assert.deepEqual(result.brackets,[
  {lo:7/32,hi:8/32,count:1,cell:0,from:0,to:1},
  {lo:23/32,hi:24/32,count:1,cell:0,from:1,to:0}
]);
assert.equal(probe({...options,threshold:2}).below,2);
assert.equal(probe(options,()=>2).unresolved,16);
assert.throws(()=>probe({...options,threshold:0}),RangeError);
assert.throws(()=>probe(options,()=>NaN),/Invalid trial/);
console.log('Detected both reversals, checked threshold, cap and invalid inputs.');

import {routeDelta} from './route-delta.mjs';
function route(down,wet,order=[0,1,2,3]){
  return {down,wet,order,N:4,nx:2,count:4};
}
const river=route([0,0,1,2],[1,0,0,0]);
const flooded=route([0,1,1,2],[1,1,0,0]);
for(const [a,b] of [[river,flooded],[flooded,river]]){
  const {raw,count,mouth,shore}=routeDelta(a,b);
  assert.deepEqual({raw,count,mouth,shore},{raw:3,count:0,mouth:2,shore:1});
}
// A real divide shift during flooding must survive filtering.
const split=route([0,1,1,1],[1,1,0,0]);
assert.equal(routeDelta(river,split).count,1);
assert.equal(routeDelta(split,river).count,1);
// Two different marine mouths reached via changed dry channels.
const west=route([0,1,0,2],[1,1,0,0]);
assert.equal(routeDelta(west,flooded).count,2);
// A fixed boundary that becomes sea changes the receiving type upstream.
const boundary=route([0,0,1,2],[0,0,0,0]);
assert.equal(routeDelta(river,boundary).count,3);
assert.equal(routeDelta(river,boundary).raw,0);
assert.throws(()=>routeDelta(river,{...river,count:3}),/Incomplete/);
console.log('Mouth advance and retreat, split routes and boundary type passed.');
