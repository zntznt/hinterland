import {growLand,finish,SHEET,regionalCorrections as all} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import {past} from '../src/world/settings.mjs';
import {stream,bumps} from '../src/world/rng.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const place=JSON.parse(fs.readFileSync('src/world/places.json')).find(p=>p.key==='nz');
const w=growLand(14,place,past,{log:console.log});
const opts={base:{},river:{forwardOnly:true},sea:{marineLimit:'both'},sill:{movingSills:true},wet:{movingSills:true,projectedWet:true},rim:{normalRim:true},all};
for(const [k,o] of Object.entries(opts)){
 const path='study/raw/fix-'+k+'.h';
 if(fs.existsSync(path))continue;
 const S=past(stream(14,'setting'),bumps(14),place),dt=S.years/800;
 for(let t=0;t<760;t+=4)S.burst(t*dt,4*dt,[],[],{N:0});
 console.log(new Date(),k);
 const f=finish({...w,S},604,{log:console.log,...o});
 const z=raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
 for(let i=0;i<out.length;i++){
  const j=Math.floor(i/800)*7200+i%800*3;
  let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
  out[i]=sum/9;
 }
 assert(out.every(Number.isFinite));
 const buf=Buffer.from(out.buffer);
 if(k==='base'||k==='all') assert(buf.equals(fs.readFileSync(k==='base'?'../17-relief/study/raw/mechanics-14.h':'../16-lakes/study/raw/14.h')));
 fs.writeFileSync(path,buf);
}
