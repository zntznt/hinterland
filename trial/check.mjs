import assert from 'node:assert/strict';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
import {scenario,scale} from './history.mjs';
const table=JSON.parse(fs.readFileSync('trial/flux.json'));
for(const [age,q,p] of table){
 const [a,b]=scale(table,age*1e6);
 assert(Math.abs(a-q)<1e-12&&Math.abs(b-p)<1e-12);
}
const g={N:24,X:Array.from({length:24},(_,i)=>i*20000),Y:Array.from({length:24},(_,i)=>i%5*60000)};
for(let seed=11;seed<=16;seed++){
 const make=k=>scenario(seed,k).setting(stream(seed,'setting'),bumps(seed));
 const [base,width,river,both]=['base','width','river','both'].map(make);
 assert.deepEqual(base.widths,river.widths);assert.deepEqual(width.widths,both.widths);
 for(const [i,w] of width.widths.entries()){
  assert(w<=350000&&w>=65000);
  assert(Math.abs((w-65000)/285000-(base.widths[i]-65000)/135000)<1e-12);
 }
 const snapshot=s=>[s.Te,s.years,g.X.map((x,i)=>s.first(x,g.Y[i])),s.on(g).book().lid];
 for(const s of [width,river,both])assert.deepEqual(snapshot(base),snapshot(s));
 assert.deepEqual(base.on(g).rises,river.on(g).rises);
 assert.deepEqual(width.on(g).rises,both.on(g).rises);
 assert.notDeepEqual(both.outside.relative(both.years),[1,1]);
 console.log(seed,base.years,base.widths.length,both.outside.records.length);
}
