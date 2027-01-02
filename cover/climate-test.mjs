import {eligible,early} from '../src/world/era.mjs';
import {decode,departures,sourceSampler} from '../src/world/years.mjs';
import lib from '../src/world/coasts.json' with {type:'json'};
import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const place of lib){
 const key=place.key,valid=eligible(key);
 const data=decode(JSON.parse(fs.readFileSync('src/world/years/'+key+'.json')));
 const {rain,temp}=departures({...data,valid});
 for(let k=0;k<480;k++){
  let s=0,t=0,p=0;
  for(const i of valid){s+=temp[i*480+k];t+=i*temp[i*480+k];p+=rain[i*480+k];}
  assert(Math.abs(s)<1e-8&&Math.abs(t)<1e-7&&Math.abs(p-valid.length)<1e-8);
 }
 const draw=sourceSampler(1921,valid),other=sourceSampler(1921,valid);
 const copy=JSON.stringify(place);
 const cold=early(place);assert.equal(early(cold),cold);assert.equal(copy,JSON.stringify(place));
 for(let y=-5000;y<5000;y++){assert(valid.includes(draw(y)));assert.equal(draw(y),other(y));}
}
console.log('All coasts: centered, trend-free, no invalid donor, reproducible, original coast unchanged');
