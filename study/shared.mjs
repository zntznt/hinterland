import {sections} from './raw/trials/study/sections.mjs';
import {growLand,SHEET} from './raw/trials/src/world/land.mjs';
import {raster} from './raw/trials/src/world/raster.mjs';
import {past} from './raw/trials/src/world/settings.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key==='nz');
const cross=process.argv.includes('--sections');
const storage=process.argv.includes("--storage");
for(const seed of [548,311]){
 const p='study/raw/lake-'+seed+(cross?'-sections':storage?'-storage':'-shared');
 if(fs.existsSync(p+'.h'))continue;
 let worst=0;
 const {g,h,L}=growLand(seed,place,past,{log:console.log,lakeFloor:cross?{sections}:{shared:true,storage},inspect(t,{lem,rise,dt}){
   if(!t)return;
   let amount=0,total=0;
   for(let i=0;i<lem.N;i++) if(lem.lake[i]){
     const b=lem.balance(i,rise,dt);
     amount+=b.lateral;total+=b.stored;
   }
   worst=Math.max(worst,Math.abs(amount)/Math.max(1,total));
 }});
 console.log(seed,'mass residual',worst);
 assert(worst<1e-8);
 assert(h.every(Number.isFinite));
 for(const [key,a] of Object.entries({parent:h,kind:h.map((_,i)=>L.columns[i]?.at(-2)==='lake'?1:0),h:raster(g,h,800,500,SHEET.w,SHEET.h)}))
  fs.writeFileSync(p+'.'+key,Buffer.from(a.buffer));
}
