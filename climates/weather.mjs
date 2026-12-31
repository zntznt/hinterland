import {CN,fromCoarse} from '../src/world/land.mjs';
import {seaLevelTemp} from '../src/world/climate.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import {coast} from '../src/world/coastal.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const base='climates/raw/'+process.argv[2],library=JSON.parse(fs.readFileSync('src/world/coasts.json'));
const meta=JSON.parse(fs.readFileSync(base+'.json'));
const {seed,east,shift}=meta;
const {setting,place}=coast(seed,library,{weather:library.find(p=>p.key===meta.place)});
const S=setting(stream(seed,'setting'),bumps(seed),place);
const a=new Float32Array(fs.readFileSync(base+'.rain').buffer);
assert.equal(a.length,12*CN*CN);
const rain=Array.from({length:12},(_,m)=>a.subarray(m*CN*CN,(m+1)*CN*CN));
const out=new Float64Array(400000*37);
for(let i=0;i<400000;i++){
 const x=(east?799.5-i%800:i%800+.5)*604+shift,y=((i/800|0)+.5)*604;
 const km=S.inland(x,y)/1000;
 for(let m=0;m<12;m++){
  out[i*37+m]=seaLevelTemp(place,km,m);
  out[i*37+m+12]=seaLevelTemp(place,km,m,'range');
  out[i*37+m+24]=fromCoarse(rain[m],x,y);
 }
}
fs.writeFileSync('travel/raw/synthetic.data',Buffer.from(out.buffer));
console.log(place.lat);
