import {growLand,finish,SHEET,regionalCorrections} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import {past} from '../src/world/settings.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key==='nz');
for(const seed of [548,311]){
 const p='study/raw/lake-'+seed+'-arms';
 const opts={lakeFloor:'sections',log:console.log};
 const w=growLand(seed,place,past,opts);
 fs.writeFileSync(p+'.parent',Buffer.from(w.h.buffer));
 fs.writeFileSync(p+'.kind',Buffer.from(w.h.map((_,i)=>w.L.columns[i]?.at(-2)==='lake'?1:0).buffer));
 let worst=0;
 const f=finish(w,604,{...regionalCorrections,...opts,record({stage,lem,rise,dt}){
  if(stage!=='river')return;
  let residual=0,stored=0;
  for(let i=0;i<lem.N;i++)if(lem.lake[i]){
   const b=lem.balance(i,rise,dt);
   residual+=b.lateral;stored+=b.stored;
  }
  worst=Math.max(worst,Math.abs(residual)/Math.max(1,stored));
 }});
 assert(worst<1e-8);
 const z=raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h);
 assert(z.every(Number.isFinite));
 console.log(seed,'connected sections regional residual',worst);
 fs.writeFileSync(p+'.final',Buffer.from(z.buffer));
}
