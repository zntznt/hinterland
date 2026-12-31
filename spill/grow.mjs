import {history} from '../src/world/margin.mjs';
import {past} from '../src/world/settings.mjs';
import {stream} from '../src/world/rng.mjs';
import {growLand,finish,SHEET,regionalCorrections} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {gzipSync} from 'node:zlib';
const read=p=>JSON.parse(fs.readFileSync(p));
const seeds=[2113,2118,2107,2110];
const batch=process.argv[2],prefix=batch+'-';
const stats=()=>({openings:0,sediment:0,water:0});
function spec(seed){
 const plan=history(seed);
 if(plan.events.some(e=>e.datedRate))plan.useDated=batch!=='spill';
 const spill=batch==='rate'?null:{1500:stats(),604:stats()};
 const donor=stream(seed,'outside margin').pick([11,12,15,16]);
 const records=read('trial/donors.json')[donor].record[3];
 const place=read('src/world/places.json').find(x=>x.key===(donor<15?'ws':'nz'));
 const setting=(r,n,p)=>Object.assign(past(r,n,p,plan),{outside:{records},spill});
 const line=plan.events.map(e=>({arc:'arc',rift:'rift',collision:e.trace==='interior'?'fold':'invert'})[e.type]+' '+e.start+'–'+e.end).join(', ')+' Ma';
 return {plan,donor,place,setting,line};
}
if(batch==='list'){
 for(const seed of seeds){const {line,plan,donor}=spec(seed);console.log(seed,plan.shortening*1000,donor,line);}
}else if(!process.argv[3]){
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 assert(['rate','spill','both'].includes(batch));
 const todo=batch==='both'?[2113]:seeds.slice();
 async function work(){
   while(todo.length){
     const s=todo.shift();
     const code=await new Promise(resolve=>spawn(process.execPath,['spill/grow.mjs',batch,String(s)],{stdio:'inherit'}).once('exit',resolve));
     if(code!==0){console.error('failed',s);process.exitCode=1;}
   }
 }
 await Promise.all([work(),work()]);
}else{
 const seed=Number(process.argv[3]);assert(seeds.includes(seed));
 const {plan,place,setting,donor,line}=spec(seed);
 console.log(seed,line,new Date());
 const w=growLand(seed,place,setting,{log:console.log});
 const f=finish(w,604,{log:console.log,...regionalCorrections});
 assert(Math.abs(w.S.years-f.elapsed)<.001&&w.S.cap.rate===plan.shortening);
 const {supply,erupted,intruded,activeYears}=w.S.magma;
 assert(supply>0 && erupted>0 && intruded>=0 && Math.abs(supply-erupted-intruded-w.S.magma.unused)<1e-9*supply);
 const d=w.S.datum,q=plan.coastal;
 assert(d&&(d.omitted||(d.start>=q.range[0]&&d.start<=q.range[1]&&Math.abs(d.start+d.forcing-q.end)<1e-6)));
 assert(intruded<=9*erupted+1);
 assert(Math.abs(activeYears-plan.arcYears)<.01);
 const z=raster(f.g,f.h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
 for(let i=0;i<out.length;i++){
  const j=Math.floor(i/800)*7200+i%800*3;
  let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];
  out[i]=sum/9;
 }
 assert(out.every(Number.isFinite));
 fs.writeFileSync('fleet-results/'+prefix+seed+'.h.gz',gzipSync(Buffer.from(out.buffer)));
 const lake=new Float64Array(f.g.N);
 f.L.columns.forEach((a,i)=>{if(a)for(let j=2;j<a.length;j+=3)if(a[j-1]==='lake')lake[i]+=a[j]});
 for(const [tag,v] of Object.entries({lake,run:f.run,depth:f.lem.fill.map((z,i)=>Math.max(0,z-f.h[i]))}))
   fs.writeFileSync('fleet-results/'+prefix+seed+'.'+tag+'.gz',gzipSync(Buffer.from(raster(f.g,v,800,500,SHEET.w,SHEET.h).buffer)));
 fs.writeFileSync('fleet-results/'+prefix+seed+'.json',JSON.stringify({plan,line,donor,place:place.key,years:f.elapsed,widths:w.S.widths,rivers:w.into.list.length,magma:w.S.magma,datum:w.S.datum,spill:w.S.spill},null,2));
}
