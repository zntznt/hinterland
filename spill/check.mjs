import assert from 'node:assert/strict';
import {makeLem} from '../src/world/lem.mjs';
import {history} from '../src/world/margin.mjs';
import {past} from '../src/world/settings.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {makeGrid,rising} from '../src/world/land.mjs';
const tol=(a,b)=>assert(Math.abs(a-b)<1e-4,[a,b].join(' vs '));
function route(spill,inlet=false,sill=5){
 const N=25,h=new Float64Array(N).fill(15);
 h.set([0,10,2,3,sill],10);
 const gate=new Uint8Array(N);gate[10]=1;
 const inflow={A:new Float64Array(N),P:new Float64Array(N),Q:new Float64Array(N)};
 if(inlet)inflow.A[14]=20;
 const l=makeLem({nx:5,ny:5,dx:604,gate,inflow,inlandSpill:spill?{indices:[14],stats:{openings:0}}:undefined});
 l.route(h,0);assert.equal(l.count,N);return l;
}
tol(route(false).fill[12],10);
const l=route(true);tol(l.fill[12],5);assert(l.exits[14]&&!l.wet[14]);
tol(route(true,true).fill[12],10);
assert(!route(true,false,12).exits[14]);
assert(!route(true,false,10).exits[14]);
const g=makeGrid(10000,0);
for(const seed of [2113,2118,2107,2110]){
 const p=history(seed);
 const s=past(stream(seed,'setting'),bumps(seed),null,p),z=s.on(g);
 assert.equal(z.rises.filter(e=>e.dated).length,seed===2113?5:0);
 console.log(seed,p.events.filter(e=>e.datedRate).reduce((v,e)=>v+e.km,0));
}
const o=new Float64Array(1);
const event={from:0,to:1,U:[2],peak:.01};
for(const [dated,n] of [[false,1],[true,2]]){
 rising({shortening:.005,rises:[{...event,dated}]},.5,o,{N:1},null,false,1);tol(o[0],n);
}
