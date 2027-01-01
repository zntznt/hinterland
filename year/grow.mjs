import {coast} from '../src/world/coastal.mjs';
import {growLand,finish,regionalCorrections,CN,CDX,toCoarse} from '../src/world/land.mjs';
import {nearest} from '../src/world/raster.mjs';
import {frame,orient} from '../src/world/coastal.mjs';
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
const seeds=[86011,86037,86040,86009,86010,86019,86001,86002,86003,84004];
function spec(id){
 const seed=Number(id);assert(seeds.includes(seed));
 return {seed,...coast(seed,library,{distances:'all'})};
}
if(batch==='list'){
 for(const id of seeds){
  const {seed,place,plan,donor}=spec(id);console.log(id,seed,place.key,donor,plan.older,plan.younger);
 }
}else if(!arg){
 assert(['before','trial','comb'].includes(arm));
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 const todo=arm==='comb'?[84004,86011]:seeds.slice(0,arm==='before'?10:9);
 async function work(){
  while(todo.length){
   const id=todo.shift();
   const rc=await new Promise(resolve=>spawn(process.execPath,['year/grow.mjs',batch,String(id)],{stdio:'inherit'}).once('exit',resolve));
   if(rc!==0)process.exitCode=1;
  }
 }
 await Promise.all([work(),work()]);
}else{
 const {seed,place,setting,plan,east,donor}=spec(arg);
 console.log(seed,place.name,new Date());
 const trace=[],ids={};
 function sample(stage,k,g,h){
  let I=ids[g.dx];if(!I){
   I=ids[g.dx]=[];
   for(let i=0;i<g.N;i++)if(g.X[i]/604>265&&g.X[i]/604<345&&g.Y[i]/604>25&&g.Y[i]/604<115)I.push(i);
   trace.push([g.dx,'grid',g.nx,I,I.map(i=>g.X[i]),I.map(i=>g.Y[i])]);
  }
  trace.push([g.dx,stage,k,I.map(i=>Math.round(h[i]*100)/100)]);
 }
 let grid;
 const inspect=seed!==84004?undefined:(k,d)=>{grid??=d.g;if(k%20===0)sample('parent',k,grid,d.h)};
 const record=seed!==84004?undefined:({stage,epoch,g,h})=>{
  if(['forcing','slide','marine'].includes(stage)&&(epoch<=31||epoch%10===0||epoch===149))sample(stage,epoch,g,h);
 };
 const w=growLand(seed,place,setting,{log:console.log,inspect});
 const f=finish(w,604,{log:console.log,...regionalCorrections,record});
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
 if(arm!=='before'&&seed===86011){
  const grid=shift?{...f.g,X:f.g.X.map(x=>x-shift)}:f.g;
  const ids=orient(nearest(grid,Uint32Array.from({length:grid.N},(_,i)=>i),800,500,483200,302000),east);
  const out=new Float32Array(12*5*100000);
  let p=0;
  for(const month of f.seasons.months)for(const key of ['temperature','rain','snow','flow','growing']){
   const a=month[key];
   assert(a.every(Number.isFinite));
   for(let y=0;y<500;y+=2)for(let x=0;x<800;x+=2){
    let sum=0,n=0;
    for(const j of [0,1,800,801]){
     const i=ids[y*800+x+j];
     if(f.lem.wet[i])continue;
     sum=key==='flow'?Math.max(sum,a[i]):sum+a[i];n++;
    }
    out[p++]=n?(key==='flow'?sum:sum/n):NaN;
   }
  }
  save('year',out);
 }
 if(trace.length)fs.writeFileSync(name+'.trace.gz',gzipSync(JSON.stringify(trace)));
 const rain=(w.S.weather??makeRain(CN,CDX))(toCoarse(f.g,f.h),place.classes);
 const wet=new Float32Array(12*CN*CN);
 rain.forEach((a,i)=>wet.set(a,i*CN*CN));
 assert(wet.every(x=>Number.isFinite(x)&&x>=0));
 save('rain',wet);
 assert(w.S.spill[604]&&w.S.spill[1500]);
 fs.writeFileSync(name+'.json',JSON.stringify({arm,seed,plan,donor,place:place.key,east,ocean,shift,years:f.elapsed,rivers:w.into.list.length,magma:w.S.magma,datum:d,root:w.S.root?.ledger,spill:w.S.spill}));
}
