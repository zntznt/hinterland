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
const seeds=Array.from({length:18},(_,i)=>2101+i);
const batch=process.argv[2],stage=batch==='base'||batch==='paired'?batch:'all';
const prefix=stage==='all'?'':stage+'-';
function spec(seed){
 const plan=history(seed,stage!=='base');
 const donor=stream(seed,'outside margin').pick([11,12,15,16]);
 const records=read('trial/donors.json')[donor].record[3];
 const place=read('src/world/places.json').find(x=>x.key===(donor<15?'ws':'nz'));
 const setting=(r,n,p)=>Object.assign(past(r,n,p,plan),{outside:{records}});
 const line=plan.events.map(e=>({arc:'arc',rift:'rift',collision:e.trace==='interior'?'fold':'invert'})[e.type]+' '+e.start+'–'+e.end).join(', ')+' Ma';
 return {plan,donor,place,setting,line};
}
if(batch==='list'){
 for(const seed of seeds){const {line,plan,donor}=spec(seed);console.log(seed,plan.shortening*1000,donor,line);}
}else if(!process.argv[3]){
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 assert(['base','paired','0','6','12'].includes(batch));
 const todo=stage==='all'?seeds.slice(+batch,+batch+6):[2113,2118,2104];
 async function work(){
   while(todo.length){
     const s=todo.shift();
     const code=await new Promise(resolve=>spawn(process.execPath,['ranges/grow.mjs',batch,String(s)],{stdio:'inherit'}).once('exit',resolve));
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
 fs.writeFileSync('fleet-results/'+prefix+seed+'.json',JSON.stringify({plan,line,donor,place:place.key,years:f.elapsed,widths:w.S.widths,rivers:w.into.list.length,magma:w.S.magma,datum:w.S.datum},null,2));
}
