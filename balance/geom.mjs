// Re-evaluate the original finite-difference screen on the repaired field.
import {metricLine} from '../src/world/distance.mjs';
import {coast} from '../src/world/coastal.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const lib=JSON.parse(fs.readFileSync('src/world/coasts.json'));
const folder='balance/raw/';
const smooth=t=>1-(3-2*t)*t*t;
for(const file of fs.readdirSync(folder).filter(f=>/^(all|band)-\d+.json$/.test(f))){
 const path=folder+file.slice(0,-5);
 if(fs.existsSync(path+'.geom'))continue;
 const {seed,datum:d,plan,east,shift}=JSON.parse(fs.readFileSync(folder+file));
 const {place,setting}=coast(seed,lib,{distances:'band'}),S=setting(stream(seed,'setting'),bumps(seed),place);
 const q=plan.coastal,a=stream(seed,'margin orientation').between(-.75,.75);
 const out=new Float32Array(800*500*2);
 if(!d.omitted){
  const distance=metricLine(S.marginLabel,d.x,d.y,Math.hypot(483200,302000)+500*q.width);
  for(let i=0;i<400000;i++){
   const x=(east?799.5-i%800:i%800+.5)*604+shift,y=((i/800|0)+.5)*604;
   const v=Math.abs(-(x-d.x)*Math.sin(a)+(y-d.y)*Math.cos(a))/(500*q.length);
   if(v>=1)continue;
   const t=distance(x,y)/(500*q.width);
   if(t>=1)continue;
   out[i]=d.forcing*smooth(t)*smooth(v);
   const dx=distance(x+302,y)-distance(x-302,y),dy=distance(x,y+302)-distance(x,y-302);
   assert(Math.max(Math.abs(dx),Math.abs(dy))<=604.000001);
   out[i+400000]=Math.hypot(dx,dy)/604;
  }
 }
 fs.writeFileSync(path+'.geom',Buffer.from(out.buffer));
}
