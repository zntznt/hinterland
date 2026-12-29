// Rebuild the live column reader, then apply only the net changes of
// the same two-year river replay that produced the marine fixture.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {growLand,finish,reader,makeGrid} from '../../src/world/land.mjs';
import {past} from '../../src/world/settings.mjs';
export function capture({seed,east,initial,solve,dt,input,inspect}){
  const opening=JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/replay.jsonl',import.meta.url)));
  assert.equal(seed,opening.seed);
  assert.equal(east,opening.east);
  const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
  const history=process.argv.includes('--history');
  const trace=new Map(),weights=new Map(),fine=[];
  if(history){
    const {after}=JSON.parse(fs.readFileSync(new URL('../../docs/land/marine/column.jsonl',import.meta.url)));
    reader(makeGrid(1500),(i,w)=>{if(w>0){weights.set(i,w);trace.set(i,[]);}})(after.x,after.y);
  }
  const world=growLand(seed,place,past,{trace:history?trace:undefined}),stop=Symbol();
  let L,g,clock;
  try{
    finish(world,opening.dx,{padding:{east},record:e=>{
      if(e.stage!=='forcing')return;
      ({L,g,clock}=e);
      assert.equal(e.dt,dt);
      for(const key of ['h','rock','rise'])assert.deepEqual(Array.from(e[key]),input[key]);
      throw stop;
    },nonlinear:'newton',forwardOnly:true,movingSills:true,projectedWet:true});
  }catch(e){if(e!==stop)throw e}
  if(process.argv.includes('--sources')){
    // Save the vertical offsets and lava contacts. All inherited
    // sediment is unresolved until tracked transport starts.
    const columns=Array.from(L.gone,(gone,i)=>{
      const a=L.columns[i]??[],runs=[];
      for(let k=a.length-1;k>0;k-=3){
        const key=a[k-1]==='lava'?'lava':'inherited';
        if(runs.at(-1)?.[0]===key)runs.at(-1)[1]+=a[k];
        else runs.push([key,a[k]]);
      }
      return [gone,runs,L.at(i,0).key,L.at(i,10).key];
    });
    console.log(JSON.stringify({seed,east,clock,dx:g.dx,columns}));
    return;
  }
  const {sill,year,nx}=opening;
  function column(i){
    const layers=[];
    for(let k=0;k<300;k++){
      const rock=L.at(i,(k+.5)/100).key;
      if(rock!==layers.at(-1)?.rock)layers.push({depth:k/100,rock});
    }
    return {i,x:g.X[i],y:g.Y[i],cap:L.cap[i],gone:L.gone[i],kind:L.kind(i).key,
      belowCap:L.at(i,L.cap[i]+1e-7).key,layers};
  }
  const before=column(sill);
  let s=initial;
  const rise=input.rise.map(v=>v*(2/dt));
  for(let t=2;t<=year;t+=2){
    const next=solve(s,2/dt,4);
    if(history){
      const dz=next.h[sill]-(s.h[sill]+rise[sill]);
      if(dz)fine.push([clock+t,dz<0?'cut':next.lem.lake[sill]?'lake':'river',Math.abs(dz)]);
    }
    L.settle(next.h,s.h,rise,clock+t,next.lem.lake);
    s=next;
  }
  const {l}=inspect(s);
  for(const [i,z] of opening.cells){
    assert.equal(s.h[i],z);
    assert.equal(l.wet[i],1);
  }
  if(history){
    const sources=Array.from(trace,([i,events])=>({i,weight:weights.get(i),events,cap:world.L.cap[i]}));
    console.log(JSON.stringify({seed,sill,clock,year,before,after:column(sill),sources,fine}));
    return;
  }
  const nearest=new Map();
  for(let i=0;i<g.N;i++){
    const d=Math.hypot(g.X[i]-g.X[sill],g.Y[i]-g.Y[sill]);
    const key=L.at(i,.005).key;
    if(d<(nearest.get(key)?.d??Infinity))nearest.set(key,{d,i});
  }
  const nearby=[-nx-1,-nx,-nx+1,-1,1,nx-1,nx,nx+1].map(k=>column(sill+k));
  console.log(JSON.stringify({seed,east,year,dx:g.dx,before,after:column(sill),nearby,
    controls:Array.from(nearest.values(),({i,d})=>({...column(i),d}))}));
}
