import fs from 'node:fs';
import assert from 'node:assert/strict';
const rev=process.argv[2], root='study/raw/'+rev+'/src/world/';
if(['69ffc51','829208b'].includes(rev)){
 const src=fs.readFileSync(root+'land.mjs','utf8')
 .replace('S.burst(t * dt,','S.burst((t + 1 - every) * dt,')
 .replace('act(S.years * NUM.polish, polish','act(S.years * NUM.polish - (SEA.length-1)*1000, polish')
 .replace('      clock += dt;', '      if(S.burst) S.burst(clock,dt,h,L.lava,g); clock += dt;')
 .replace('      for (let i = 0; i < N; i++) { rock[i] = w.erode','      rising(L.ground,clock+dt/2,now,g,broad); for(let i=0;i<N;i++) if(open[i]||gate[i])now[i]=0;\n      for (let i = 0; i < N; i++) { rock[i] = w.erode');
 assert(src.includes('clock+dt/2')&&src.includes('S.burst(clock,dt'));
 fs.writeFileSync(root+'trial.mjs',src);
}
const imp=name=>import('./raw/'+rev+'/src/world/'+name+'.mjs');
const {growLand,finish,SHEET}=await imp(['69ffc51','829208b'].includes(rev)?'trial':'land');
const {raster}=await imp('raster'),{past}=await imp('settings');
const place=JSON.parse(fs.readFileSync(root+'places.json')).find(p=>p.key==='nz');
console.log(rev,new Date());
const w=growLand(14,place,past,{stop:760,log:console.log});
const f=finish(w,604,{log:console.log});
for(const [k,v] of [['h',f.h],['gone',f.L.gone],['loose',f.L.loose],['lava',f.L.lava]]){
 const z=raster(f.g,v,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
 for(let i=0;i<out.length;i++){let s=0;const j=Math.floor(i/800)*7200+i%800*3;
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)s+=z[j+y*2400+x];out[i]=s/9}
 assert(out.every(Number.isFinite));
 fs.writeFileSync('study/raw/rev-'+rev+'.'+k,Buffer.from(out.buffer));
}
