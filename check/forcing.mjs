// Reconstruct requested shortening and the generator's vertical thrust forcing
// before height-dependent attenuation, evaluated on the existing block centres.
import {coast} from '../src/world/coastal.mjs';
import {rising} from '../src/world/land.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
const library=JSON.parse(fs.readFileSync('src/world/coasts.json'));
const N=6200,X=Float64Array.from({length:N},(_,i)=>(i%100+.5)*4832),Y=X.map((_,i)=>((i/100|0)+.5)*4832);
const grid={N,X,Y},t=25e6;
const rows=['seed,margin,compression,phase_km,peak_m,mean_m,affected_pct,arc_myr,rift_myr'];
for(let seed=83001;seed<=84012;seed=seed===83012?84001:seed+1){
 const {setting,place,plan}=coast(seed,library);
 const S=setting(stream(seed,'setting'),bumps(seed),place);
 const ground=S.on(grid,false,S.years-t);ground.rises=ground.rises.filter(e=>e.peak);
 const z=new Float64Array(N);
 rising(ground,S.years-t/2,z,grid,null,false,t);
 const recent=type=>plan.events.filter(e=>e.type===type&&e.end<25);
 const duration=e=>Math.min(25,e.start)-e.end;
 const km=recent('collision').reduce((s,e)=>s+e.km*duration(e)/(e.start-e.end),0);
 const dates=recent('collision').map(e=>e.start+'–'+e.end).join(' / ')||'none';
 rows.push([seed,plan.younger,dates,km.toFixed(3),(Math.max(...z)*t).toFixed(2),(z.reduce((s,x)=>s+x)*t/N).toFixed(2),(100*z.filter(x=>x>0).length/N).toFixed(2),...['arc','rift'].map(type=>recent(type).reduce((s,e)=>s+duration(e),0))].join(','));
}
fs.writeFileSync('check/forcing.csv',rows.join('\n')+'\n');
