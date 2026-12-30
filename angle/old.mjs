import {history} from '../src/world/margin.mjs';
import {past} from '../src/world/settings.mjs';
import {stream} from '../src/world/rng.mjs';
import {growLand,finish,SHEET,regionalCorrections} from '../src/world/land.mjs';
import {raster} from '../src/world/raster.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
const read=p=>JSON.parse(fs.readFileSync(p));
const seeds=[2101,2102,2103,2104,2105,2106];
function spec(seed){
 const plan=history(seed);
 const donor=stream(seed,'outside margin').pick([11,12,15,16]);
 const records=read('trial/donors.json')[donor].record[3];
 const place=read('src/world/places.json').find(x=>x.key===(donor<15?'ws':'nz'));
 const setting=(r,n,p)=>Object.assign(past(r,n,p,plan),{outside:{records}});
 const line=plan.events.map(e=>({arc:'arc',rift:'rift',collision:e.trace==='interior'?'fold':'invert'})[e.type]+' '+e.start+'–'+e.end).join(', ')+' Ma';
 return {plan,donor,place,setting,line};
}
if(!process.argv[2]){
 fs.mkdirSync('fleet-results',{recursive:true});
 console.log(process.version,process.platform);
 for(const seed of seeds)execFileSync(process.execPath,['angle/old.mjs',String(seed)],{stdio:'inherit'});
}else{
 const seed=Number(process.argv[2]),{plan,place,setting}=spec(seed);
 const end=Math.min(...plan.events.filter(e=>e.trace==='interior').map(e=>e.end));
 let s,g,foot,first,old,prev,flex,tect,before,after,pre,stop;
 const rows=[];
 function observe(t,{h,g:grid,rise,bent,dt}){
  if(t===0){
   g=grid;stop=Math.round(800*(1-end*1e6/s.years));
   const inside=Array.from(g.X.keys()).filter(i=>g.X[i]>=0&&g.Y[i]>=0&&g.X[i]<SHEET.w&&g.Y[i]<SHEET.h);
   // Fixed support of the old collision, independent of which cells survive.
   foot=inside.filter(i=>s.inland(g.X[i],g.Y[i])>0);
   first=h.slice();prev=new Float64Array(g.N);flex=prev.slice();tect=prev.slice();
   return;
  }
  for(const i of foot){flex[i]+=prev[i];tect[i]+=rise[i]-prev[i];prev[i]=bent[i];}
  if(t===stop){
   old=h.slice();before=flex.slice();pre=tect.slice();
   after=foot.filter(i=>h[i]>0);
  }
  let sum=0,n=0,high=0;
  for(const i of foot)if(h[i]>0){n++;sum+=h[i];high+=+(h[i]>=1500);}
  rows.push([t,(s.years-t*dt)/1e6,n,sum/n,high/n]);
 }
 const w=growLand(seed,place,(...args)=>s=setting(...args),{inspect:observe,log:console.log});
 // Restrict to the sites of actual inherited thrust displacement.
 const thrust=w.L.ground.rises.filter(e=>e.peak&&e.to<=s.years-end*1e6+1);
 const m=after.filter(i=>thrust.some(e=>e.U[i]>0));
 assert(m.length);
 function summarize(indices){
  const mean=arr=>indices.reduce((a,i)=>a+arr[i],0)/indices.length;
  const initial=mean(first),atEnd=mean(old),last=mean(w.h),forcing=mean(pre),bend=mean(before);
  const later=mean(tect)-forcing,rebound=mean(flex)-bend;
  return {n:indices.length,initial,forcing,bend,other:atEnd-initial-forcing-bend,atEnd,later,rebound,netSurface:last-atEnd-later-rebound,last};
 }
 const result={seed,end,stop,sites:summarize(m),inland:summarize(after),rows};
 fs.writeFileSync('fleet-results/'+seed+'.json',JSON.stringify(result));
}
