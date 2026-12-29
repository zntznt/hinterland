import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
import {slopeRule} from './slope-rules.mjs';
const dx=604, area=dx*dx, probe=355382, stop=Symbol();
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem,into}) {
  if(epoch!==5) return;
  let graph, order, baseline;
  for(const mode of ['native','frozen','elapsed','instant']) for(const n of [1,4,16,64,128]) {
    const m=lem.fork({bounded:true,rewet:true}), z=h.slice(), uplift=rise.map(x=>x/n);
    const coefficient=slopeRule(mode,m.N,dt), years=dt/n;
    let incision=0, river=0, lake=0, input=0, exit=0, slides=0, pending=0;
    for(let t=0;t<n;t++) {
      m.step(z,years,{rise:uplift,rock,runoff,open,sea,keep:t>0,epoch,coefficient});
      if(!graph) {
        graph=m.down.slice();
        const basin=new Uint8Array(m.N);
        for(const i of m.order) basin[i]=+(i===probe || (i!==graph[i] && basin[graph[i]]));
        order=m.order.filter(i=>basin[i]);
        assert.notEqual(graph[probe],probe);
      }
      if(!t) {
        assert.deepEqual(m.down,graph);
        for(const i of order) pending+=lem.balance(i,rise,dt).nextSlide;
      }
      slides+=pending; pending=0;
      for(const i of order) {
        const v=m.balance(i,uplift,years);
        assert.ok(v.outgoing>=-1e-5);
        pending+=v.nextSlide;
        input+=into.P[i]*years;
        if(i===probe) exit+=v.outgoing;
        if(m.lake[i]) lake+=v.stored;
        else {
          const settled=area/m.A[i]*v.outgoing; // G=1
          assert.ok(settled-v.stored>=-1e-5);
          incision+=settled-v.stored; river+=settled;
        }
      }
    }
    if(n===1 && mode!=='instant') {
      if(!baseline) baseline=z;
      else assert.deepEqual(z,baseline);
    }
    const residual=input+slides+incision-river-lake-exit;
    assert.ok(Math.abs(residual)<1e-8*(input+slides+incision));
    console.log(JSON.stringify({mode,n,dt,incision,river,lake,input,exit,slides,pending,residual,probeM:z[probe]}));
  }
  throw stop;
}
try { finish(w,dx,{movingSills:true,beforeSolve}); assert.fail('Missing interval 5'); }
catch(e) { if(e!==stop) throw e; }
