import {ventClock} from '../src/world/vents.mjs';
import {stream} from '../src/world/rng.mjs';
import assert from 'node:assert/strict';
for(const [angle,offset] of [[0,0],[.5,0],[0,300000],[0,500000]]){
 const inside=(x,y)=>Math.abs(Math.cos(angle)*(x-300000)+Math.sin(angle)*(y-200000)-offset)<30000;
 const expected=400000/Math.cos(angle)*(offset===0?1:offset===300000?.5:0)*1500e6/(1.5e6*39000);
 function run(parts){
  const tick=ventClock(stream(36,'test'),0,1500e6,600000,400000,60000,39000,inside),events=[];
  for(let i=1;i<=parts;i++)tick(i*1500e6/parts,(...a)=>events.push(a));
  return events;
 }
 const a=run(1);assert.deepEqual(a,run(800));
 assert(Math.abs(a.length-expected)<=5*Math.sqrt(expected));
 console.log(angle,offset,a.length,expected);
}
