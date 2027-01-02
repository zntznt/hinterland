import fs from 'node:fs';
import {coast} from '../src/world/coastal.mjs';
import {atmosphere} from '../src/world/transect.mjs';
import {seaLevelTemp,lapse,snowy,DAYS} from '../src/world/climate.mjs';
import {NUM} from '../src/world/numbers.mjs';
const read=p=>JSON.parse(fs.readFileSync(p));
const lib=read('src/world/coasts.json'),sources=read('src/world/supply-weather.json');
const rows=read('years/raw/stations.json');
for(const rec of lib){
 const {key}=rec,group=rows.filter(r=>r.key===key);
 if(!group.length)continue;
 const {place}=coast(83000,lib,{weather:rec});
 for(const n of [256,512]){
  const dx=1024000/n;
  const file=n===256?'../31-rain/rain/raw/'+key+'.actual':'years/raw/'+key+'.fine';
  const a=atmosphere(sources[key],x=>x-120800,n,dx)(new Float32Array(fs.readFileSync(file).buffer));
  for(const r of group){
   const x=r.X*1000/dx+n/2-.5,y=r.Y*1000/dx+n/2-.5,i=Math.floor(x)+n*Math.floor(y),u=x%1,v=y%1;
   r[n]=a.map(b=>(b[i]*(1-u)+u*b[i+1])*(1-v)+(b[i+n]*(1-u)+u*b[i+n+1])*v);
   r.model=a.map((_,m)=>seaLevelTemp(place,r.X+120.8,m)-lapse(place,m)*Math.max(0,r.z)/1000);
   r.solid=r.model.map(snowy);if(r.T)r.obsSolid=r.T.map(snowy);
  }
 }
 console.log(key,group.length);
}
fs.writeFileSync('years/raw/pred.json',JSON.stringify({rows,s:NUM.daySpread,DAYS}));
