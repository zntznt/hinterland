import {coast} from '../src/world/coastal.mjs';
import {growLand,finish,regionalCorrections,CN,CDX,toCoarse} from '../src/world/land.mjs';
import {frame} from '../src/world/coastal.mjs';
import {makeRain} from '../src/world/climate.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {atmosphere} from '../src/world/transect.mjs';
const library=JSON.parse(fs.readFileSync('src/world/coasts.json'));
import {stormFactor} from '../src/world/storm.mjs';
const [batch,arg]=process.argv.slice(2);
const arm=batch.split('-')[0];
const seeds=Array.from({length:24},(_,i)=>(i<12?83001:84001)+i%12);
function spec(id){
 const seed=Number(id);assert(seeds.includes(seed));
 return {seed,...coast(seed,library)};
}
if(batch==='list'){
 for(const id of seeds){
  const {seed,place,plan,donor}=spec(id);console.log(id,seed,place.key,donor,plan.older,plan.younger);
 }
}else if(!arg){
 assert(['default'].includes(arm));
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 const start=Number(batch.split('-')[1]);const todo=seeds.slice(start,start+6);
 async function work(){
  while(todo.length){
   const id=todo.shift();
   const rc=await new Promise(resolve=>spawn(process.execPath,['check/grow.mjs',batch,String(id)],{stdio:'inherit'}).once('exit',resolve));
   if(rc!==0)process.exitCode=1;
  }
 }
 await Promise.all([work(),work()]);
}else{
 const {seed,place,setting,plan,east,donor}=spec(arg);
 console.log(seed,place.name,new Date());
 let indices,trace=[];
 function observe(stage,epoch,{g,h,lem,sea=0,rise}){
  if(!indices||g&&g.dx!==indices.dx){
   indices=[];indices.dx=g.dx;
   for(let i=0;i<g.N;i++){
    const x=g.X[i]/604,y=g.Y[i]/604;
    if(Math.abs(x-260.5)<=g.dx/1208&&y>=166&&y<=216)indices.push([i,x,y]);
   }
  }
  for(const [i,x,y] of indices)trace.push([stage,epoch,i,x,y,h[i],sea,lem?.wet[i],rise?.[i],lem?.fill[i]]);
 }
 const inspect=seed===83010?(t,d)=>observe('parent',t,d):undefined;
 const record=inspect?d=>observe(d.stage,d.epoch,d):undefined;
 const w=growLand(seed,place,setting,{log:console.log,inspect});
 const f=finish(w,604,{log:console.log,record,...regionalCorrections});
 assert(Math.abs(w.S.years-f.elapsed)<.001&&w.S.cap.rate===plan.shortening);
 const {supply,erupted,intruded,activeYears}=w.S.magma;
 assert(supply>0 && erupted>0 && intruded>=0 && Math.abs(supply-erupted-intruded-w.S.magma.unused)<1e-9*supply);
 const d=w.S.datum,q=plan.coastal;
 assert(d&&(d.omitted||(d.start>=q.range[0]&&d.start<=q.range[1]&&Math.abs(d.start+d.forcing-q.end)<1e-6)));
 assert(intruded<=9*erupted+1&&Math.abs(activeYears-plan.arcYears)<.01);
 const {heights,ocean,shift}=frame(f,east);
 const name='fleet-results/'+arm+'-'+arg;
 const save=(suffix,a)=>fs.writeFileSync(name+'.'+suffix+'.gz',gzipSync(Buffer.from(a.buffer)));
 save('h',heights);
 if(trace.length)fs.writeFileSync(name+'.trace.gz',gzipSync(trace.map(row=>row.join(',')).join('\n')));
 const rain=(w.S.weather??makeRain(CN,CDX))(toCoarse(f.g,f.h),place.classes);
 const wet=new Float32Array(12*CN*CN);
 rain.forEach((a,i)=>wet.set(a,i*CN*CN));
 assert(wet.every(x=>Number.isFinite(x)&&x>=0));
 save('rain',wet);
 assert(w.S.spill[604]&&w.S.spill[1500]);
 fs.writeFileSync(name+'.json',JSON.stringify({arm,seed,plan,donor,place:place.key,east,ocean,shift,years:f.elapsed,rivers:w.into.list.length,magma:w.S.magma,datum:d,spill:w.S.spill}));
}
