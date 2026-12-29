// Which way does the larger world drain near the disputed fine outlet?
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {growLand,finish,makeGrid} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(548,place,past), {g,lem}=w;
const fine=makeGrid(3020,30000),x=fine.X[169],y=fine.Y[169];
function point(i){
  return {i,x:g.X[i],y:g.Y[i],h:w.h[i],wet:lem.wet[i],Q:lem.Q[i],fill:lem.fill[i]};
}
function trace(i){
  const path=[i];
  while(lem.down[i]!==i){i=lem.down[i];path.push(i);assert.ok(path.length<=g.N);}
  return {steps:path.length,first:point(path[0]),next:point(path[1]??i),end:point(i),
    north:Math.min(...path.map(j=>g.Y[j])),south:Math.max(...path.map(j=>g.Y[j]))};
}
const near=[];
for(let i=0;i<g.N;i++)if(Math.hypot(g.X[i]-x,g.Y[i]-y)<3020)near.push(trace(i));
console.log(JSON.stringify({x,y,near}));
const stop=Symbol();
for(const dx of [3020,604])for(const east of [0,30200/dx]){
  const record=({g,stage,h,open,lem,gate})=>{
    if(stage!=='river')return;
    let i=0,o=0;
    const dist=(j,X,Y)=>Math.hypot(g.X[j]-X,g.Y[j]-Y);
    for(let j=0;j<g.N;j++){
      if(dist(j,fine.X[6280],fine.Y[6280])<dist(i,fine.X[6280],fine.Y[6280]))i=j;
      if(j<g.nx&&dist(j,x,y)<dist(o,x,y))o=j;
    }
    let b=i,k=0;
    while(lem.down[b]!==b){assert.ok(++k<g.N);b=lem.down[b];}
    console.log(JSON.stringify({dx,east,i,x:g.X[i],y:g.Y[i],height:h[i],Q:lem.Q[i],lake:lem.lake[i],
      exit:g.keys?.[b]??b,exitX:g.X[b],exitY:g.Y[b],marine:lem.wet[b],near169:o,open:open[o],gate:gate[o]}));
    throw stop;
  };
  try{finish(w,dx,{normalRim:true,padding:{east},record,nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true});}
  catch(e){if(e!==stop)throw e;}
}
