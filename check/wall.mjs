import fs from 'node:fs';
import {coast} from '../src/world/coastal.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
const library=JSON.parse(fs.readFileSync('src/world/coasts.json'));
const folder='check/raw/';
const smooth=t=>1-(3-2*t)*t*t;
for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.json')&&f.startsWith('default-'))){
 const path=folder+file.slice(0,-5);
 if(fs.existsSync(path+'.geom'))continue;
 const {seed,datum:d,plan,east,shift}=JSON.parse(fs.readFileSync(folder+file));
 const {place,setting}=coast(seed,library),S=setting(stream(seed,'setting'),bumps(seed),place);
 const q=plan.coastal,a=stream(seed,'margin orientation').between(-.75,.75);
 const out=new Float32Array(800*500*2);
 if(!d.omitted)for(let i=0;i<400000;i++){
  const x=(east?799.5-i%800:i%800+.5)*604+shift,y=((i/800|0)+.5)*604;
  const v=Math.abs(-(x-d.x)*Math.sin(a)+(y-d.y)*Math.cos(a))/(500*q.length);
  if(v>=1)continue;
  const t=Math.abs(S.inland(x,y)-d.u)/(500*q.width);
  if(t>=1)continue;
  out[i]=d.forcing*smooth(t)*smooth(v);
  out[i+400000]=Math.hypot(S.inland(x+302,y)-S.inland(x-302,y),S.inland(x,y+302)-S.inland(x,y-302))/604;
 }
 fs.writeFileSync(path+'.geom',Buffer.from(out.buffer));
}
