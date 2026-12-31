import {atmosphere} from '../src/world/transect.mjs';
import {makeRain} from '../src/world/climate.mjs';
import {coast} from '../src/world/coastal.mjs';
import {CN,CDX,SHEET,fromCoarse} from '../src/world/land.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=x=>JSON.parse(fs.readFileSync(x));
const lib=read('src/world/coasts.json'),sources=read('rain/raw/weather.json');
const run=makeRain(CN,CDX);
const inland=x=>x-SHEET.w/4;
const write=(key,name,data)=>{
 const y=new Float32Array(400000);
 for(let i=0;i<y.length;i++)for(const a of data)y[i]+=fromCoarse(a,(i%800+.5)*604,((i/800|0)+.5)*604);
 assert(y.every(Number.isFinite));
 fs.writeFileSync('rain/raw/'+key+'.'+name,Buffer.from(y.buffer));
};
for(const rec of lib){
 const {key}=rec;
 const {place}=coast(83000,lib,{weather:rec});
 const readGrid=name=>new Float32Array(fs.readFileSync('rain/raw/'+key+'.'+name).buffer);
 const h=readGrid('actual'),base=readGrid('coarse'),sites=sources[key];
 write(key,'original',run(h,place.classes));
 const adjust=sites.map(s=>{
  const classes=[];let q=0;
  run(base,s.classes,12,(pr,m,d,t)=>{
   const c=s.classes[q++].slice();
   // Signed Schuler correction at the source station, before truncation.
   c[7]-=3600*fromCoarse(pr,SHEET.w/4+s.km*1000,SHEET.h/2);
   classes.push(c);
  });
  assert(q===s.classes.length);
  return {...s,classes};
 });
 const fromLand=Array.from({length:12},()=>new Float64Array(CN*CN));
 const corrected=atmosphere(adjust,inland);
 write(key,'supply',corrected(h,null,12,fromLand));
 write(key,'reverse',fromLand);
 write(key,'annual',corrected(h,null,1));
 sources[key]=adjust;
 console.log(key,new Date().toISOString());
}
fs.writeFileSync('src/world/supply-weather.json',JSON.stringify(sources)+'\n');
