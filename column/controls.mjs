import {past} from '../src/world/settings.mjs';
import {stream} from '../src/world/rng.mjs';
import {growLand,finish,SHEET,regionalCorrections} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
const read=p=>JSON.parse(fs.readFileSync(p));
const cases=['2103-remove','2104-remove','2105-remove','2106-remove','2103-divide','2103-rate','2103-parent','2104-parent','2105-parent','2106-parent'];
if(!process.argv[2]){
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 for(const key of cases)execFileSync(process.execPath,['column/controls.mjs',key],{stdio:'inherit'});
}else{
 const key=process.argv[2];assert(cases.includes(key));
 const [num,mode]=key.split('-'),seed=Number(num);
 const record=read('angle/ledger.json').find(a=>a.plan.seed===seed);
 const {plan,donor}=record;
 if(mode==='remove')plan.events=plan.events.filter(e=>!e.unknown);
 if(mode==='divide'){
  const e=plan.events.find(e=>e.id==='coast-arc-90');
  assert(e.end===52);
  plan.events.push({...e,start:71,id:'coast-arc-71'});
  e.end=71;plan.events.sort((a,b)=>b.start-a.start);
 }
 const records=read('trial/donors.json')[donor].record[3];
 const place=read('src/world/places.json').find(x=>x.key===record.place);
 const setting=(r,n,p)=>{
  const s=past(r,n,p,plan);
  if(mode==='rate'){
   // Split only the rate field in time. All other random draws and
   // feedback, arc geometry, eruption stream and forcing bounds stay.
   const on=s.on;
   s.on=(...args)=>{
    const g=on(...args);
    const e=g.rises.find(x=>x.from===s.years-90e6&&x.to===s.years-52e6&&x.held);
    if(e){
     const draw=t=>stream(seed,'event coast-arc-'+t).logn(69e-6,1.23);
     const ratio=draw(71)/draw(90);
     const second={...e,from:s.years-71e6,U:e.U.map(v=>v*ratio)};
     e.to=second.from;g.rises.splice(g.rises.indexOf(e)+1,0,second);
    }
    return g;
   };
  }
  return Object.assign(s,{outside:{records}});
 };
 console.log(key,new Date());
 const w=growLand(seed,place,setting,{log:console.log});
 function measure(g,h){
  const z=raster(g,h,2400,1500,SHEET.w,SHEET.h),out=new Float32Array(400000);
  for(let i=0;i<out.length;i++){
   const j=Math.floor(i/800)*7200+i%800*3;
   let sum=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++)sum+=z[j+y*2400+x];out[i]=sum/9;
  }
  assert(out.every(Number.isFinite));return out;
 }
 const parent=measure(w.g,w.h);
 if(mode==='parent'){
  fs.writeFileSync('fleet-results/'+key+'.json',JSON.stringify({key,parent:100*parent.filter(v=>v>0).length/parent.length,dx:w.g.dx,rivers:w.into.list.length}));
  process.exit(0);
 }
 const f=finish(w,604,{log:console.log,...regionalCorrections});
 assert(Math.abs(record.years-f.elapsed)<.001&&w.S.cap.rate===plan.shortening);
 const out=measure(f.g,f.h);
 const pct=a=>100*a.filter(v=>v>0).length/a.length;
 console.log(key,pct(parent),pct(out));
 fs.writeFileSync('fleet-results/'+key+'.h.gz',gzipSync(Buffer.from(out.buffer)));
 fs.writeFileSync('fleet-results/'+key+'.json',JSON.stringify({key,years:f.elapsed,parent:pct(parent),land:pct(out),dx:w.g.dx,rivers:w.into.list.length}));
}
