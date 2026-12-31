import fs from 'node:fs';
import assert from 'node:assert/strict';
import {coast,orient,frame} from '../src/world/coastal.mjs';
import {inlandBoundary,makeGrid} from '../src/world/land.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
const list=JSON.parse(fs.readFileSync('src/world/coasts.json'));
assert.equal(new Set(list.map(p=>p.key)).size,20);
for(const p of list){
 const seed=83000,s=coast(seed,list,{weather:p});
 const S=s.setting(stream(seed,'setting'),bumps(seed),s.place);
 assert.deepEqual(S.outside.records,p.records);
 assert.equal(p.classes.length,s.place.classes.length);
 const count=new Set();
 for(const [i,c] of s.place.classes.entries()){
  const [m,d,h,u,w,t,l,r]=c;count.add(m);
  assert(c.every(Number.isFinite)&&h>0&&u>0&&w>0&&t>0&&r>0);
  assert.equal(s.east?(360-d)%360:d,p.classes[i][1]);
 }
 assert.equal(count.size,12);
 for(const k of ['temp','range'])assert(p[k].flat().every(Number.isFinite));
 assert(p.records.flat().every(Number.isFinite));
}
const g=makeGrid(604,30000),all=new Uint8Array(g.N).fill(1);
assert(inlandBoundary({},g,all).indices.length>0);
assert.equal(inlandBoundary({spill:null},g,all),undefined);
const a=Float32Array.from([1,2,3,4]);
assert.deepEqual([...orient(a,true,2)],[2,1,4,3]);
const h=g.X.map(x=>x+10000),wet=Uint8Array.from(h,x=>+(x<0));
const moved=frame({g,h,lem:{wet}},true);
assert(moved.shift<0&&moved.ocean>0&&moved.heights[799]<0&&moved.heights[0]>0);
console.log('20 climates, river donors, default spill, reflected winds and offshore crop OK');
