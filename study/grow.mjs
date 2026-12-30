import {growLand,finish,SHEET,regionalCorrections as all} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {design} from './episodes.mjs';
const seed=Number(process.argv[2]);
for (const k of ['one','seq']){
 const path='study/raw/'+seed+'-'+k+'.h';
 if(fs.existsSync(path))continue;
 const d=design(seed,k==='seq');
 console.log(new Date(),path,d.plan);
 const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key===d.place);
 const w=growLand(seed,place,d.setting,{log:console.log});
 const f=finish(w,604,{log:console.log,...all});
 const z=raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
 for(let i=0;i<out.length;i++){
  const j=Math.floor(i/800)*7200+i%800*3;
  let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
  out[i]=sum/9;
 }
 assert(out.every(Number.isFinite));
 const buf=Buffer.from(out.buffer);
 fs.writeFileSync(path,buf);
}
