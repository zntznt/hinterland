import {growLand,finish,SHEET,regionalCorrections} from '../src/world/land.mjs';
import {scenario} from '../trial/history.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
const s=scenario(16),place=JSON.parse(fs.readFileSync('src/world/places.json')).find(x=>x.key===s.place);
let worst=0,steps=0;
function check(lem,rise,dt){
 let net=0,stored=0,drift=0;
 for(let i=0;i<rise.length;i++)if(lem.lake[i]){
  const b=lem.balance(i,rise,dt);
  net+=b.lateral;stored+=b.stored;drift+=Math.abs(b.outgoing-lem.sent(i,rise,dt)*dt);
 }
 worst=Math.max(worst,(Math.abs(net)+drift)/Math.max(1,stored));
 steps++;
}
const w=growLand(16,place,s.setting,{log:console.log,inspect:(t,v)=>{if(t)check(v.lem,v.rise,v.dt)}});
const f=finish(w,604,{...regionalCorrections,log:console.log,record:v=>{if(v.stage==='river')check(v.lem,v.rise,v.dt)}});
console.log({worst,steps});
assert(Math.abs(f.elapsed-w.S.years)<.001);
const z=raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
for(let i=0;i<out.length;i++){
 const j=Math.floor(i/800)*7200+i%800*3;
 let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
 out[i]=sum/9;
}
assert(out.every(Number.isFinite));
fs.mkdirSync('fleet-results',{recursive:true});
fs.writeFileSync('fleet-results/pool.h.gz',gzipSync(Buffer.from(out.buffer)));
fs.writeFileSync('fleet-results/pool.json',JSON.stringify({worst,steps}));
