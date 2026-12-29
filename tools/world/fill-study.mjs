// Replay lake transfers from interval 5 under fixed river routing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
import { lakeDeposit } from '../../src/world/lem.mjs';
import { settle } from './lake-events.mjs';
const dx=604, area=dx*dx, probe=355382, stop=Symbol();
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem}) {
  if(epoch!==5) return;
  for(const n of [1,2,4,8,16,32,64,128]) {
    const m=lem.fork({bounded:true,rewet:true}), z=h.slice(), uplift=rise.map(x=>x/n);
    const basin=new Uint8Array(m.N), first=new Uint8Array(m.N);
    const a=h.slice(), b=h.slice(), internal=new Float64Array(m.N);
    let bulk=0, timed=0, original=0, supply=0, hits=0, cells=0, exit=0, error=0, falling=0;
    for(let t=0;t<n;t++) {
      const old=z.slice(), streams=new Map();
      m.step(z,dt/n,{rise:uplift,rock,runoff,open,sea,keep:t>0,epoch});
      internal.fill(0);
      if(!t) first.set(m.lake);
      for(const i of m.order) {
        const j=m.down[i];
        if(!t) basin[i]=+(i===probe || (i!==j && basin[j]));
        if(!basin[i]) continue;
        a[i]=m.wet[i]?sea:i===j?old[i]:Math.max(old[i],a[j]);
        b[i]=m.wet[i]?sea:i===j?old[i]+uplift[i]:Math.max(old[i]+uplift[i],b[j]);
      }
      // Hold the non-lake inputs and geometry of each solve fixed.
      // Replace only within-lake transfers, without feeding back to the next step.
      for(let q=m.count-1;q>=0;q--) {
        const i=m.order[q], j=m.down[i];
        if(!basin[i] || !m.lake[i]) continue;
        const v=m.balance(i,uplift,dt/n), external=v.incoming-internal[i];
        assert.ok(external>=-1e-5,String(external));
        const input=Math.max(0,external);
        supply+=input;
        const events=streams.get(i)??[];
        events.push([0,input]);
        const start=(a[i]-old[i])*area, end=(b[i]-old[i]-uplift[i])*area;
        const r=settle(events,start,Math.max(0,end),lakeDeposit(1,m.Q[i],area,1));
        bulk+=v.stored; timed+=r.stored; error+=Math.abs(r.stored-v.stored);
        if(first[i]) original+=v.stored;
        if(end<start) falling+=r.stored-v.stored;
        hits+=r.hits.length; cells++;
        if(basin[j] && m.lake[j]) {
          internal[j]+=v.outgoing;
          const dest=streams.get(j)??[];
          for(const e of r.changes) dest.push(e);
          streams.set(j,dest);
        } else exit+=r.sent;
        streams.delete(i);
      }
    }
    assert.ok(Math.abs(supply-exit-timed)<1e-8*Math.max(1,supply));
    console.log(JSON.stringify({n,bulk,timed,original,supply,hits,cells,exit,error,falling}));
  }
  throw stop;
}
try { finish(w,dx,{movingSills:true,beforeSolve}); assert.fail('Missing interval 5'); }
catch(e) { if(e!==stop) throw e; }
