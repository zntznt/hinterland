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
const controls=['in','na','cl','no'];
const seeds=Array.from({length:12},(_,i)=>83001+i);
const key=k=>library.find(p=>p.key===k);
function spec(id){
 const test=controls.includes(id),seed=test?83000:Number(id);
 assert(test||seeds.includes(seed));
 const run=coast(seed,library,test?{weather:key(id),donor:key('in')}:undefined);
 const original=coast(seed,library,{weather:run.place.sea==='E'?key(run.place.key):run.place,donor:key(run.donor),storm:false,supply:false}).setting;
 run.setting=(...a)=>{
  const S=original(...a);
  if(arm==='storm'||arm==='both')S.storm=stormFactor;
  if(arm==='rain'||arm==='both'){
   const sites=JSON.parse(fs.readFileSync('src/world/supply-weather.json'))[run.place.key];
   S.weather=atmosphere(sites,S.inland);
  }
  return S;
 };
 return {seed,...run};
}
if(batch==='list'){
 for(const id of [...controls,...seeds]){
  const {seed,place,plan,donor}=spec(id);console.log(id,seed,place.key,donor,plan.older,plan.younger);
 }
}else if(!arg){
 assert(['rain','storm','both'].includes(arm));
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 const start=Number(batch.split('-')[1]);const todo=[...controls,...seeds].slice(start,start+8);
 async function work(){
  while(todo.length){
   const id=todo.shift();
   const rc=await new Promise(resolve=>spawn(process.execPath,['rain/grow.mjs',batch,String(id)],{stdio:'inherit'}).once('exit',resolve));
   if(rc!==0)process.exitCode=1;
  }
 }
 await Promise.all([work(),work()]);
}else{
 const {seed,place,setting,plan,east,donor}=spec(arg);
 console.log(seed,place.name,new Date());
 const w=growLand(seed,place,setting,{log:console.log});
 const f=finish(w,604,{log:console.log,...regionalCorrections});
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
 const rain=(w.S.weather??makeRain(CN,CDX))(toCoarse(f.g,f.h),place.classes);
 const wet=new Float32Array(12*CN*CN);
 rain.forEach((a,i)=>wet.set(a,i*CN*CN));
 assert(wet.every(x=>Number.isFinite(x)&&x>=0));
 save('rain',wet);
 assert(w.S.spill[604]&&w.S.spill[1500]);
 fs.writeFileSync(name+'.json',JSON.stringify({arm,seed,plan,donor,place:place.key,east,ocean,shift,years:f.elapsed,rivers:w.into.list.length,magma:w.S.magma,datum:d,spill:w.S.spill}));
}
