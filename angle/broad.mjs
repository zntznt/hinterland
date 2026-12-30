// Read the unmodified diagnostic snapshot (angle/snapshot.sh old).
import {past} from './raw/old/src/world/settings.mjs';
import {history} from './raw/old/src/world/margin.mjs';
import {stream,bumps} from './raw/old/src/world/rng.mjs';
import {SHEET} from './raw/old/src/world/land.mjs';
import fs from 'node:fs';
const g={X:[],Y:[]};
for(let row=0;row<500;row+=8)for(let col=0;col<800;col+=8){
 if(row+8>500)continue;
 g.X.push((col+4)*604);g.Y.push((row+4)*604);
}
g.N=g.X.length;
console.log('seed,inherited_land_cells,wide_minus35_to_0_m,wide_minus25_to_10_m,first_dry_mean,initial_old_max');
for(let seed=2101;seed<=2106;seed++){
 const s=past(stream(seed,'setting'),bumps(seed),null,history(seed));
 const geo=s.on(g),wide=geo.rises.filter(e=>e.wide).slice(1);
 let n=0,a=0,b=0,c=0,k=0;
 function amount(i,begin,end){
  return wide.reduce((z,e)=>z+e.U[i]*Math.max(0,Math.min(e.to,s.years-end*1e6)-Math.max(e.from,s.years-begin*1e6)),0);
 }
 for(let i=0;i<g.N;i++){
  if(geo.inland[i]<=0)continue;
  n++;a+=amount(i,35,0);b+=amount(i,25,10);
  const h=s.first(g.X[i],g.Y[i]);if(h>0){k++;c+=h;}
 }
 console.log([seed,n,Math.round(a/n),Math.round(b/n),k?Math.round(c/k):"",150].join(','));
}
