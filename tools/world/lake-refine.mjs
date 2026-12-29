import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makeGrid,channelDepth,landward,doors} from '../../src/world/land.mjs';
import {makeLem} from '../../src/world/lem.mjs';
import {spreadLake,refine} from '../../src/world/lake-spread.mjs';
import {past} from '../../src/world/settings.mjs';
import {stream,bumps} from '../../src/world/rng.mjs';
const stress=process.argv.includes('--stress'),deep=stress||process.argv.includes('--deep');
const seed=Number(process.argv[2]),east=Number(process.argv[3]),dx=3020;
const dir=process.argv[4]||'fleet-results';
const input=JSON.parse(fs.readFileSync(dir+'/'+(seed===548?'':seed+'-')+'basin-'+east+'.json'));
const {gate,runoff,rock,A,P,Q,dt}=input;
const g=makeGrid(dx,30000,0,{east}),{nx,ny,N,keys,far}=g,site=34*nx+160;
assert.equal(N,input.h.length);
const S=past(stream(seed,'setting'),bumps(seed)),inland=g.X.map((x,i)=>S.inland(x,g.Y[i]));
const inside=landward(g,inland,true),open=doors(g,input.h,gate);
for(let i=0;i<N;i++)if(inside[i]||A[i])open[i]=0;
let outletStage;
if(seed===548){
  const parent=JSON.parse(fs.readFileSync(new URL('../../docs/land/basin-data/parent.jsonl',import.meta.url),'utf8').split('\n')[0]);
  const distance=r=>Math.hypot(r.first.x-parent.x,r.first.y-parent.y);
  const r=parent.near.filter(r=>r.first.y < -30000).sort((a,b)=>distance(a)-distance(b))[0];
  assert.ok(r.south < -30000&&open[169]);
  outletStage={169:r.first.fill};
}
const events=process.argv.includes('--events');
const bed=events&&process.argv.includes('--no-avulsion')?undefined:channelDepth;
const initial={lem:makeLem({nx,ny,dx,keys,far,bed,inflow:{A,P,Q},gate,outletStage,
  movingSills:true,forwardOnly:true,projectedWet:true}),h:Float64Array.from(input.h),placed:new Float64Array(N),moved:0,net:0,pending:0,residual:0,exported:0,earth:0};
const supply=P.reduce((a,b)=>a+b,0);
const area=dx**2;
function solve(state,span,passes,tracer){
  let beforeSlides;
  const lem=state.lem.fork(),h=state.h.slice(),placed=state.placed.slice();
  const rise=input.rise.map(v=>v*span),base=h.map((z,i)=>z+rise[i]);
  const stage=new Float64Array(N),stored=new Float64Array(N);
  lem.step(h,dt*span,{rise,rock,runoff,open,epoch:1,nonlinear:'newton',
    beforeSlides:tracer?()=>{beforeSlides=h.slice();}:undefined});
  tracer?.route(lem,rise,dt*span);
  assert.equal(lem.count,N);
  for(const i of lem.order){
    const b=lem.down[i];
    stage[i]=b===i?(lem.wet[i]?0:Math.max(base[i],outletStage?.[i]??-Infinity)):Math.max(base[i],stage[b]);
    if(lem.lake[i])stored[i]=lem.balance(i,rise,dt*span).stored/area;
  }
  const {load,moved,net}=passes?spreadLake(lem,base,stage,stored,h,passes,tracer?.mixing):{load:stored,moved:0,net:0,pending:0,residual:0,exported:0,earth:0};
  tracer?.finish(lem,load,beforeSlides,h);
  for(let i=0;i<N;i++)placed[i]+=load[i];
  let pending=0,out=0,earth=0;
  for(let i=0;i<N;i++){
    const balance=lem.balance(i,rise,dt*span);
    pending+=balance.nextSlide;
    if(lem.down[i]===i)out+=balance.outgoing;
    earth+=(h[i]-base[i])*area;
  }
  // Tectonic rise is already removed in base. Terminal exports leave
  // this river-only experiment. Slides feed the next interval.
  const imported=supply*dt*span;
  const residual=earth+out+pending-state.pending-imported;
  if(!(Math.abs(residual)<1+1e-9*(out+pending+imported)))throw Error('Earth budget '+residual);
  return {lem,h,placed,moved:state.moved+moved*area,net:state.net+net*area,
    residual:Math.max(state.residual,Math.abs(residual)),pending,
    exported:state.exported+out,earth:state.earth+earth};
}
function difference(a,b){
  let ss=0,max=0,large=0;
  for(let i=0;i<N;i++){
    const d=Math.abs(a.h[i]-b.h[i]);
    ss+=d*d;max=Math.max(max,d);large+=d>1;
  }
  return {rms:Math.sqrt(ss/N),max,large};
}
function inspect(state){
  const l=state.lem.fork();
  l.route(state.h,0,runoff,open,undefined,1);
  assert.equal(l.count,N);
  const depth=state.h.map((z,i)=>l.wet[i]||l.down[i]===i||l.fill[i]-z<.001?0:l.fill[i]-z);
  const exit=new Int32Array(N);
  for(const i of l.order)exit[i]=l.down[i]===i?(keys?.[i]??i):exit[l.down[i]];
  return {depth,exit,l};
}
function run(passes,count,tolerance,reference,guard=false){
  const history=[],shots=[];
  const advance=(state,span)=>solve(state,span,passes);
  const capture=!stress&&seed===548&&east===0&&passes===4&&tolerance===1;
  function save(state,t,err){
    history.push({t,err,site:state.h[site]});
    if(!capture)return;
    const {l,depth,exit}=inspect(state);
    const f={t,exit:exit[site]};
    for(const [k,v] of Object.entries({h:state.h,depth,placed:state.placed,Q:l.Q,down:l.down,wet:l.wet}))
      f[k]=Array.from(v,x=>+x.toFixed(3));
    shots.push(f);
  }
  let state=initial,stats={};
  if(tolerance){
    save(initial,0,0);
    // In the stress test also bound any single discrepancy to twenty
    // times the RMS tolerance. This is a diagnostic, not a physical scale.
    const metric=(a,b)=>{
      const {rms,max}=difference(a,b);
      return guard?Math.max(rms,max/20):rms;
    };
    const {final,...info}=refine(initial,advance,metric,{tolerance,depth:deep?7:5,accept:save});
    state=final;stats=info;
  }else for(let k=0;k<count;k++)state=advance(state,1/count);
  if(capture){
    fs.mkdirSync('fleet-results',{recursive:true});
    const selected=shots.filter((_,k)=>k===0||k===shots.length-1||k%Math.ceil(shots.length/12)===0);
    fs.writeFileSync(deep?'fleet-results/deep.json':'fleet-results/history.json',JSON.stringify({seed,nx,ny,dx,site,dt,frames:selected}));
  }
  const {depth,exit}=inspect(state);
  const sum=v=>v.reduce((x,y)=>x+y,0)*area/1e9;
  const result={seed,east,passes,count,tolerance,deep,
    budget:{residual:state.residual,pending:state.pending,earth:state.earth,exported:state.exported,imported:supply*dt},...stats,site:state.h[site],outlet:exit[site],
    lakeKm3:sum(depth),grossKm3:sum(state.placed),movedKm3:state.moved/1e9,netM3:state.net};
  assert.ok(Math.abs(state.net)<.01&&Number.isFinite(result.lakeKm3+result.grossKm3));
  if(reference)result[stress?'vs512':deep?'vs256':'vs64']=difference(state,reference);
  if(stress){
    result.guard=guard;
    if(reference){
      const other=inspect(reference);
      let switches=0,shore=0;
      for(let i=0;i<N;i++){
        switches+=other.exit[i]!==exit[i];
        shore+=(other.depth[i]>0)!==(depth[i]>0);
      }
      Object.assign(result.vs512,{switches,shore});
    }
  }
  if(history.length)result.times=history.map(r=>r.t);
  console.log(JSON.stringify(result));
  return state;
}
if(process.argv.includes('--provenance')){
  const {traceBasin}=await import('./provenance-replay.mjs');
  traceBasin({seed,east,initial,solve,dt,input,inspect,g,S});
}else if(process.argv.includes("--column")){
  const {capture}=await import("./strait-column.mjs");
  capture({seed,east,initial,solve,dt,input,inspect});
}else if(events){
  const {experiment}=await import("./drainage-events.mjs");
  experiment({seed,east,initial,solve,inspect,difference,dt,N,annual:Float64Array.from(runoff,(v,i)=>v*area+Q[i])});
}else if(stress){
  const ref=run(4,512,0);
  run(4,0,1,ref);
  run(4,0,1,ref,true);
}
else if(deep){
  const ref=run(4,256,0);
  run(4,128,0,ref);
  run(4,0,1,ref);
}
else if(process.argv.includes('--preview'))run(4,0,1);
else{
  const ref=run(4,64,0);
  for(const n of [8,16,32])run(4,n,0,ref);
  for(const tol of [4,1])run(4,0,tol,ref);
  for(const p of [0,1,16])run(p,16,0);
}
