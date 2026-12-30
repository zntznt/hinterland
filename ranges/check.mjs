import assert from 'node:assert/strict';
import {matchMarker} from '../src/world/marker.mjs';
import {buildCone,heightMax,volumeMax} from '../src/world/edifice.mjs';
import {history} from '../src/world/margin.mjs';
import {past} from '../src/world/settings.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {makeGrid} from '../src/world/land.mjs';
import fs from 'node:fs';
const g={nx:3,ny:3,N:9,dx:604,X:[0,1,2,0,1,2,0,1,2],Y:[0,0,0,1,1,1,2,2,2]};
const h=[-2,2,2,-2,2,2,-2,2,2];
const pick=(a,range,z)=>matchMarker(g,a,2,2,range,z,(x,y)=>Math.abs(y-1));
assert.equal(pick(h,[0,0],0).x,.5);
assert.equal(pick(h,[-2,-1],-1.5).start,-2);
assert(!pick([2,2,2,2,-2,2,2,2,2],[-2,-1],-1.5));
assert(!pick(h,[-2000,-1000],-1500));
const dense=makeGrid(1500,0),out=new Map();
for(let i=0;i<3;i++){
 const b=buildCone(dense,300000,150000,6000,60000,()=>200,out);
 assert(b.volume<=volumeMax+1&&b.top<=heightMax);
}
assert(Math.max(...out.values())<=heightMax-200+1e-8);
const old=JSON.parse(fs.readFileSync('shores/ledger.json')),entries=[];
for(const p of old){
 const seed=p.seed,base=history(seed,false),v=history(seed);
 assert.deepEqual({...p,coastal:{...p.coastal,range:base.coastal.range}},JSON.parse(JSON.stringify(base)));
 const remove=q=>q.events.filter(e=>!(e.trace==='backarc'&&e.type==='collision'));
 assert.deepEqual(remove(v),remove(base));
 assert.deepEqual(base.coastal,v.coastal);
 if(!['Honshu','Central Andes','East Java'].includes(p.younger))assert.deepEqual(v,base);
 for(const b of v.belts)assert(Math.abs(b.km-v.events.reduce((s,e)=>s+(e.trace===b.trace?(e.km??0):0),0))<1e-6);
 entries.push(v);
}
for(const seed of [2104,2113,2118]){
 const p=history(seed),s=past(stream(seed,'setting'),bumps(seed),null,p);
 const grid=makeGrid(10000,0),a=s.on(grid),t=s.years-p.coastal.windows[0][0]*1e6;
 const z=grid.X.map(x=>x/50-3000),copy=z.slice();
 s.locate(a,grid,z,t,100);assert.deepEqual(z,copy);assert(!s.datum.omitted);
 const b=s.on(grid,false,t);
 const fields=q=>q.rises.filter(e=>e.marker).map(e=>e.U);
 assert.deepEqual(fields(a),fields(b));assert(fields(a)[0].some(x=>x));
 console.log(seed,s.datum.start,p.belts.map(b=>b.km));
}
fs.writeFileSync('ranges/ledger.json',JSON.stringify(entries,null,2)+'\n');
