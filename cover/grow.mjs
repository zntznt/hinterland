import {nearest} from '../src/world/raster.mjs';
import {orient} from '../src/world/coastal.mjs';
import {water} from '../src/world/water.mjs';
import {soils} from '../src/world/soil.mjs';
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
const seeds=Array.from({length:36},(_,i)=>(83001+1000*Math.floor(i/12))+i%12);
function spec(id){
 const seed=Number(id);assert(seeds.includes(seed));
 return {seed,...coast(seed,library,{})};
}
if(batch==='list'){
 for(const id of seeds){
  const {seed,place,plan,donor}=spec(id);console.log(id,seed,place.key,donor,plan.older,plan.younger);
 }
}else if(!arg){
 assert(['band','all'].includes(arm));
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 const start=Number(batch.split('-')[1]);const todo=seeds.slice(start,start+12);
 async function work(){
  while(todo.length){
   const id=todo.shift();
   const rc=await new Promise(resolve=>spawn(process.execPath,['cover/grow.mjs',batch,String(id)],{stdio:'inherit'}).once('exit',resolve));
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
 if(!d.omitted){
  assert.equal(w.S.bandDistance(d.x,d.y),0);
  const p=w.S.bandDistance;
  for(let j=0;j<500;j+=8)for(let i=0;i<800;i+=8){
   const x=604*i,y=604*j,v=p(x,y);
   assert(Math.abs(p(x+604,y)-v)<=604.00001&&Math.abs(p(x,y+604)-v)<=604.00001);
  }
 }
 const name='fleet-results/'+arm+'-'+arg;
 const save=(suffix,a)=>fs.writeFileSync(name+'.'+suffix+'.gz',gzipSync(Buffer.from(a.buffer)));
 save('h',heights);
 const grid=shift?{...f.g,X:f.g.X.map(x=>x-shift)}:f.g;
 const ids=orient(nearest(grid,Uint32Array.from({length:grid.N},(_,i)=>i),800,500,483200,302000),east);
 const W=water(f),soil=soils(f,W);
 const cell=166*266;
 const out=new Float32Array(cell*6);
 for(let y=0;y<166;y++)for(let x=0;x<266;x++){
  const j=(y*3+1)*800+x*3+1,i=ids[j],k=y*266+x,col=f.L.columns[i];
  out[k]=-1;
  for(let a=(col?.length??0)-1;a>0;a-=3)if(col[a-1]==='lava'){out[k]=(w.S.years-col[a-2])/1e6;break;}
  out[cell+k]=f.L.lava[i];
  out[2*cell+k]=f.L.ground.inland[i]/1000;
  out[3*cell+k]=soil.holds[i];
  out[4*cell+k]=W.flow[i];out[5*cell+k]=W.lake[i];
 }
 save('layers',out);
 const rain=(w.S.weather??makeRain(CN,CDX))(toCoarse(f.g,f.h),place.classes);
 const wet=new Float32Array(12*CN*CN);
 rain.forEach((a,i)=>wet.set(a,i*CN*CN));
 assert(wet.every(x=>Number.isFinite(x)&&x>=0));
 save('rain',wet);
 assert(w.S.spill[604]&&w.S.spill[1500]);
 fs.writeFileSync(name+'.json',JSON.stringify({arm,seed,plan,donor,place:place.key,east,ocean,shift,years:f.elapsed,rivers:w.into.list.length,magma:w.S.magma,datum:d,spill:w.S.spill}));
}
