import {growLand,finish,SHEET,regionalCorrections as all} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {scenario} from './history.mjs';
const seed=Number(process.argv[2]);
for (const k of process.argv.slice(3)){
 const path='trial/raw/'+seed+'-'+k+'.h';
 if(fs.existsSync(path))continue;
 const d=scenario(seed,k);
 console.log(new Date(),path);
 const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key===d.place);
 const w=growLand(seed,place,d.setting,{log:console.log});
 const inputs=w.into.list.map(i=>[w.into.A[i],w.into.Q[i],w.into.P[i]]);
 console.log(w.S.years,w.S.widths,inputs.length);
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
 fs.writeFileSync(path+'.json',JSON.stringify({seed,k,years:w.S.years,widths:w.S.widths,inputs,elapsed:f.elapsed},null,1));
}
