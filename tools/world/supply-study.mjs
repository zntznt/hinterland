import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
import {ledger} from './supply-ledger.mjs';
const dx=604, area=dx*dx, probe=355382, stop=Symbol();
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem,into}) {
  if(epoch!==5) return;
  let fixed, graph, order;
  for(const n of [1,2,4,8,16,32,64,128]) {
    const m=lem.fork({bounded:true,rewet:true}), z=h.slice(), uplift=rise.map(x=>x/n);
    const dynamic=ledger(m.N), reference=ledger(m.N), years=dt/n;
    const upstream=new Float64Array(m.N), current=upstream.slice(), original=upstream.slice(), slides=upstream.slice();
    let incision=0, riverStore=0, erosion=0, deposition=0, lakeStore=0, released=0, initial=0, pending=0, edge=0, exit=0;
    for(let t=0;t<n;t++) {
      m.step(z,years,{rise:uplift,rock,runoff,open,sea,keep:t>0,epoch});
      if(!fixed) {
        fixed=m.lake.slice(); graph=m.down.slice();
        const basin=new Uint8Array(m.N);
        for(const i of m.order) basin[i]=+(i===probe || (i!==graph[i] && basin[graph[i]]));
        order=m.order.filter(i=>basin[i]).reverse();
        assert.ok(graph[probe]!==probe);
      }
      if(!t) {
        assert.deepEqual(m.down,graph);
        for(const i of order) initial+=slides[i]=lem.balance(i,rise,dt).nextSlide;
      }
      pending=0;
      for(const i of order) {
        const j=i===probe?-1:graph[i], v=m.balance(i,uplift,years);
        const external=into.P[i]*years, out=Math.max(0,v.outgoing);
        assert.ok(v.outgoing>=-1e-5);
        assert.ok(Math.abs(v.incoming-upstream[i]-external-slides[i])<1e-5+1e-10*Math.abs(v.incoming));
        edge+=external; released+=slides[i]; pending+=v.nextSlide;
        if(m.lake[i]) lakeStore+=v.stored;
        else {
          // G=1 in land.mjs. The implicit river deposition term uses outgoing flux.
          const settled=area/m.A[i]*out;
          assert.ok(settled-v.stored>=-1e-5);
          incision+=settled-v.stored; riverStore+=settled;
          erosion+=Math.max(0,-v.stored); deposition+=Math.max(0,v.stored);
        }
        dynamic.visit(i,j,m.lake[i],current[i],upstream[i],external,slides[i],out,v.stored);
        reference.visit(i,j,fixed[i],original[i],upstream[i],external,slides[i],out,v.stored);
        if(j>=0) {
          upstream[j]+=out;
          if(m.lake[i]) current[j]+=out;
          if(fixed[i]) original[j]+=out;
        } else exit+=out;
        upstream[i]=original[i]=current[i]=0;
        slides[i]=v.nextSlide;
      }
    }
    const residual=edge+released+incision-riverStore-lakeStore-exit;
    assert.ok(Math.abs(residual)<1e-8*(edge+released+incision));
    console.log(JSON.stringify({n,incision,riverStore,erosion,deposition,lakeStore,released,initial,pending,edge,exit,residual,
      dynamic:dynamic.result(),fixed:reference.result()}));
  }
  throw stop;
}
try { finish(w,dx,{movingSills:true,beforeSolve}); assert.fail('Missing interval 5'); }
catch(e) { if(e!==stop) throw e; }
