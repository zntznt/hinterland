// Produce the same climate inputs for a generated DEM from its own atmosphere.
import {makeGrid,CN,CDX,toCoarse,fromCoarse} from '../src/world/land.mjs';
import {makeRain,yearly,seaLevelTemp} from '../src/world/climate.mjs';
import {scenario} from './history.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
const file='travel/raw/synthetic.',seed=Number(process.argv[2]);
const choice=scenario(seed,'base'),place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key===choice.place);
const S=choice.setting(stream(seed,'setting'),bumps(seed),place);
const h=new Float32Array(fs.readFileSync(file+'h').buffer);
const g=makeGrid(604,0);
const P=makeRain(CN,CDX)(toCoarse(g,h),yearly(place.classes),1)[0];
const out=new Float64Array(g.N*37);
for(let i=0;i<g.N;i++){
 const x=(i%800+.5)*604,y=((i/800|0)+.5)*604;
 const inland=S.inland(x,y)/1000;
 for(let m=0;m<12;m++){
  out[i*37+m]=seaLevelTemp(place,inland,m);
  out[i*37+m+12]=seaLevelTemp(place,inland,m,'range');
 }
 // Only the annual precipitation sum is used by the frozen EcoCrop screen.
 out[i*37+24]=fromCoarse(P,x,y);
}
fs.writeFileSync(file+'data',Buffer.from(out.buffer));
console.log(place.lat);
