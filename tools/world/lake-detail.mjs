// Full-resolution spatial check on one solve. Do not write changes to the parent.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {growLand,finish} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
import {spreadLake} from '../../src/world/lake-spread.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(548,place,past),stop=Symbol();
let base;
function record({stage,lem,h,rise,dt,g}){
  if(stage==='forcing')base=h.map((z,i)=>z+rise[i]);
  if(stage!=='slide')return;
  const {nx,ny,N,dx}=g,area=dx*dx,level=new Float64Array(N),stored=new Float64Array(N);
  assert.equal(lem.count,N);
  let site=0,dist=Infinity;
  for(const i of lem.order){
    const j=lem.down[i];
    level[i]=j===i?(lem.wet[i]?0:base[i]):Math.max(base[i],level[j]);
    if(lem.lake[i])stored[i]=lem.balance(i,rise,dt).stored/area;
    const d=Math.hypot(g.X[i]-453653.3,g.Y[i]-74677.18);
    if(d<dist){site=i;dist=d;}
  }
  const output={seed:548,nx,ny,dx,site,dt},round=v=>Array.from(v,x=>+x.toFixed(3));
  const sum=v=>v.reduce((a,b)=>a+b,0)*area/1e9;
  for(const passes of [4,100]){
    const mixed=h.slice(),{load,moved,net}=spreadLake(lem,base,level,stored,mixed,passes);
    let peak=0,before=0;
    for(let i=0;i<N;i++){peak=Math.max(peak,load[i]);before=Math.max(before,stored[i]);}
    assert.ok(Math.abs(sum(load)-sum(stored))<1e-6);
    console.log(JSON.stringify({dx,site,dist,passes,local:stored[site],mixed:load[site],peak,before,totalKm3:sum(stored),movedKm3:moved*area/1e9,netM3:net*area}));
    output['mix'+passes]=round(load);
  }
  Object.assign(output,{h:round(h),stored:round(stored),depth:round(level.map((z,i)=>lem.lake[i]?Math.max(0,z-base[i]):0)),
    wet:[...lem.wet],Q:round(lem.Q),down:[...lem.down]});
  fs.mkdirSync('fleet-results',{recursive:true});
  fs.writeFileSync('fleet-results/detail604.json',JSON.stringify(output));
  throw stop;
}
try{finish(w,604,{record,normalRim:true,nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true});}
catch(e){if(e!==stop)throw e;}
