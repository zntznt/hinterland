import assert from 'node:assert/strict';
import {metricLine} from '../src/world/distance.mjs';
import {coast} from '../src/world/coastal.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
for(const amp of [1,8,100]){
 const d=metricLine((x,y)=>amp*(3*x+4*y),0,0,100,1);
 for(let i=-40;i<=40;i++)assert(Math.abs(d(i,10)-Math.abs(3*i+40)/5)<1e-10);
}
const circle=metricLine((x,y)=>x*x+y*y-100,0,0,20,.1,0);
for(let i=-15;i<15;i++) assert(Math.abs(circle(i,2)-Math.abs(Math.hypot(i,2)-10))<.001);
const seed=83010,library=JSON.parse(fs.readFileSync('src/world/coasts.json'));
const {datum:d}=JSON.parse(fs.readFileSync('../32-margins/check/raw/default-83010.json'));
for(const distances of ['band','all']){
 const {setting,place}=coast(seed,library,{distances});
 const S=setting(stream(seed,'setting'),bumps(seed),place);
 const label=S.marginLabel,a=metricLine(label,d.x,d.y,600000);
 assert.equal(a(d.x,d.y),0);
 let old=[],now=[];
 for(let y=140;y<=240;y+=.1){
  const x=260.5*604,v=y*604;
  if(Math.abs(label(x,v)-d.u)<43855.704/2)old.push(y);
  if(a(x,v)<43855.704/2)now.push(y);
  assert.equal(Math.sign(S.inland(x,v)),Math.sign(label(x,v)));
  if(distances==='all')assert(Math.abs(S.inland(x+604,v)-S.inland(x,v))<=605);
 }
 console.log(distances,old[0],old.at(-1),now[0],now.at(-1));
 assert(now.length>old.length);
}
