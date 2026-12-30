// Only needed if a mechanics run predated the rate observer.
import fs from 'node:fs';
import {growLand,finish,SHEET} from './raw/src/world/land.mjs';
import {past} from './raw/src/world/settings.mjs';
import {raster} from './raw/src/world/raster.mjs';
const place=JSON.parse(fs.readFileSync('study/raw/src/world/places.json')).find(p=>p.key==='or');
if(!fs.existsSync('study/raw/mechanics-11.startGone')){
 const parent=growLand(11,place,past);
 const done=Symbol();
 try{finish(parent,604,{record({L,h,g}){
 for(const [k,a] of Object.entries({startH:h,startGone:L.gone})){
   const z=raster(g,a,2400,1500,SHEET.w,SHEET.h),o=new Float32Array(400000);
   for(let i=0;i<o.length;i++){let s=0; const j=Math.floor(i/800)*7200+i%800*3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)s+=z[j+2400*y+x];o[i]=s/9}
   fs.writeFileSync('study/raw/mechanics-11.'+k,Buffer.from(o.buffer));
 }
 throw done;
 }})}catch(e){if(e!==done)throw e}
}
