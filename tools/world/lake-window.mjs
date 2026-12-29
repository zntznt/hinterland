// Seed 548, runoff and imposed rates fixed. Isolate routing and lake
// storage without repeating climate, flexure, coast or column evolution.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {makeGrid,channelDepth,landward,doors} from '../../src/world/land.mjs';
import {makeLem} from '../../src/world/lem.mjs';
import {past} from '../../src/world/settings.mjs';
import {stream,bumps} from '../../src/world/rng.mjs';
import {mixLakeBeds} from './lake-mix.mjs';
const frames=[],atlas=process.argv.includes('--atlas');
const dir=process.argv[2]||'fleet-results',dx=3020,s=dx**2;
const near=JSON.parse(fs.readFileSync(new URL('../../docs/land/basin-data/parent.jsonl',import.meta.url),'utf8').split('\n')[0]);
const ref=near.near.filter(r=>r.first.y < -30000).sort((a,b)=>distance(a)-distance(b))[0];
function distance(r){return Math.hypot(r.first.x-near.x,r.first.y-near.y);}
assert.ok(ref.north < -30000 && ref.south < -30000);
for(const east of [0,10]){
  if(atlas&&east)continue;
  const input=JSON.parse(fs.readFileSync(dir+'/basin-'+east+'.json'));
  const g=makeGrid(dx,30000,0,{east}),{nx,ny,N,keys,far}=g,site=nx*34+160;
  const S=past(stream(548,'setting'),bumps(548)),inland=g.X.map((x,i)=>S.inland(x,g.Y[i]));
  const inside=landward(g,inland,true),normal=doors(g,input.h,input.gate);
  for(let i=0;i<N;i++)if(inside[i]||input.A[i])normal[i]=0;
  assert.ok(normal[169]);
  for(const rule of ['legacy','normal','parent'])for(const mix of [false,true])for(const steps of [1,2,4,8,16,32]){
    if(atlas&&(steps!==1||rule!=='legacy'))continue;
    const {gate,runoff,rock,A,P,Q,dt}=input,h=Float64Array.from(input.h);
    const outletStage=rule==='parent'?{169:ref.first.fill}:undefined;
    const open=rule==='legacy'?input.open:normal;
    const rise=input.rise.map(v=>v/steps);
    const lem=makeLem({nx,ny,dx,keys,far,bed:channelDepth,inflow:{A,P,Q},gate,outletStage,
      movingSills:true,forwardOnly:true,projectedWet:true});
    let river;
    let moved=0,peak=0,net=0,deposit=0,transfer=0,first,exit,level,largest=0;
    for(let tick=0;tick<steps;tick++){
      const bed=h.map((v,i)=>v+rise[i]),surface=new Float64Array(N),stored=new Float64Array(N);
      lem.step(h,dt/steps,{rise,rock,runoff,open,epoch:1,nonlinear:'newton',beforeSlides:atlas?()=>river=[...h]:undefined});
      assert.equal(lem.count,N);
      for(const i of lem.order){
        const b=lem.down[i];
        surface[i]=b===i?(lem.wet[i]?0:Math.max(bed[i],outletStage?.[i]??-Infinity)):Math.max(bed[i],surface[b]);
        if(lem.lake[i])stored[i]=lem.balance(i,rise,dt/steps).stored/s;
      }
      let j=site;
      for(let k=0;lem.down[j]!==j;k++){assert.ok(k<N);j=lem.down[j];}
      exit=keys?.[j]??j;
      first??=exit;
      level=lem.fill[site];
      if(mix){
        const r=mixLakeBeds(lem,bed,stored,surface,h);
        moved+=r.moved*s;
        largest=Math.max(largest,r.largest);
        transfer+=r.transfer[site];
        net+=r.transfer.reduce((a,b)=>a+b,0)*s;
      }
      deposit+=stored[site];
      for(const i of lem.order)if(lem.lake[i])peak=Math.max(peak,h[i]-bed[i]);
    }
    assert.ok(Math.abs(net)<Math.max(.01,moved*1e-10));
    assert.ok(Number.isFinite(h[site]));
    if(atlas){
      const outlet=new Int32Array(N);
      for(const i of lem.order)outlet[i]=lem.down[i]===i?i:outlet[lem.down[i]];
      frames.push({name:mix?'Lake-wide mixing':'Local deposits',nx,ny,x0:-30000,y0:-30000,
        h:[...h],river,run:runoff,Q:[...lem.Q],wet:[...lem.wet],outlet:[...outlet]});
    }
    console.log(JSON.stringify({east,rule,mix,steps,height:h[site],first,exit,level,deposit,transfer,moved,net,largest,peak}));
  }
}
if(atlas)fs.writeFileSync('lake-atlas.json',JSON.stringify({dx,seed:548,frames}));
