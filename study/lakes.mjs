import {growLand,SHEET} from './raw/trials/src/world/land.mjs';
import {raster} from './raw/trials/src/world/raster.mjs';
import {past} from './raw/trials/src/world/settings.mjs';
import {NUM} from './raw/trials/src/world/numbers.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key==='nz');
// Deepest-first placement of the same retained volume. The old capture,
// spill, rock and clock code are deliberately not restored.
function level(cells,total,depth,h,d){
 const sorted=Array.from(cells).sort((i,j)=>h[i]-h[j]);
 let lo=h[sorted[0]],hi=lo;
 for(const i of cells)hi=Math.max(hi,h[i]+depth[i]);
 for(let n=0;n<54;n++){
  const mid=(hi+lo)/2;
  let used=0;
  for(const i of cells)used+=Math.min(depth[i],Math.max(0,mid-h[i]));
  if(used<total)lo=mid;else hi=mid;
 }
 for(const i of cells)d[i]=Math.min(depth[i],Math.max(0,hi-h[i]));
}
for(const seed of [548,311]){
 const {g}=growLand(seed,place,past,{stop:1});
 const original=fs.readFileSync('../five-evidence/review/raw/'+seed+'.h');
 for(const mode of ['path','mixed','level']){
  const p='study/raw/lake-'+seed+'-'+mode;
  if(fs.existsSync(p+'.h'))continue;
  const h=mode==='path'?new Float64Array(original.buffer,original.byteOffset,g.N):growLand(seed,place,past,{log:console.log,lakeFloor:mode==='level'?{place:level,speed:NUM.lakeFall}:{}}).h;
  assert(h.every(Number.isFinite));
  fs.writeFileSync(p+'.parent',Buffer.from(h.buffer,h.byteOffset,h.byteLength));
  const z=raster(g,h,800,500,SHEET.w,SHEET.h);
  assert(z.every(Number.isFinite));
  fs.writeFileSync(p+'.h',Buffer.from(z.buffer));
  console.log(new Date(),p);
 }
}
