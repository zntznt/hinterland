// Replay selected early intervals from exactly the same terrain and solver
// history. Diagnostics stop before shore incision and marine redistribution.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const w=growLand(311,place,past);
const dx=604, area=dx*dx, probe=355382;
const forwardOnly = !process.argv.includes('--legacy');
const rewet = process.argv.includes('--rewet');
const stop=Symbol();
let reference;
function beforeSolve({epoch,dt,sea,h,rise,rock,runoff,open,lem,into}) {
  if (epoch>25) throw stop;
  if (![5,14,25].includes(epoch)) return;
  const source = into.P.reduce((s,v)=>s+v,0)*dt;
  let original, basin;
  for (const reroute of [false,true]) for (const n of [1,2,4,8,16]) {
    if (reroute && n===1) continue;
    const model=lem.fork({bounded:forwardOnly,rewet}), z=h.slice(), uplift=rise.map(v=>v/n), years=dt/n;
    let maxSweeps=0, incoming=0, outgoing=0, retained=0, submerged=0, negative=0, count=0, changed=0;
    let exported=0, lakeVolume=0, net=0, pending=0, initialSlides=0;
    for(let t=0;t<n;t++) {
      exported+=model.step(z,years,{rise:uplift,rock,runoff,open,sea,keep:!reroute && t>0,epoch});
      maxSweeps=Math.max(maxSweeps,model.sweeps);
      if (!original) {
        original=model.down.slice(); basin=new Uint8Array(model.N);
        for(const i of model.order) basin[i]=+(i===probe || (model.down[i]!==i && basin[model.down[i]]));
      }
      const b=model.balance(probe,uplift,years);
      incoming+=b.incoming; outgoing+=b.outgoing; retained+=b.stored; submerged+=model.lake[probe];
      pending=0;
      for(let i=0;i<model.N;i++) {
        const v=model.balance(i,uplift,years);
        if(t===0) initialSlides+=lem.balance(i,rise,dt).nextSlide;
        pending+=v.nextSlide;
        if(v.outgoing < -1e-5) { negative-=v.outgoing; count++; }
        if(basin[i] && model.lake[i]) lakeVolume+=v.stored;
        if(t===n-1) {
          net+=(z[i]-h[i]-rise[i])*area;
          if(model.down[i]!==original[i]) changed++;
        }
      }
    }
    if (!reroute) assert.equal(changed,0);
    if (forwardOnly) assert.equal(count,0,'Negative sediment export');
    if(n===1) reference=z[probe];
    const residual=source+initialSlides-net-pending-exported;
    assert.ok(Math.abs(residual)<1e-8*Math.max(1,Math.abs(net),source,Math.abs(exported)),String(residual));
    console.log(JSON.stringify({epoch,n,reroute,forwardOnly,rewet,maxSweeps,changed,submerged,probeM:z[probe],incoming,outgoing,retained,
      lakeVolume,source,initialSlides,net,pending,exported,residual,negative,count}));
  }
}
try {
  finish(w,dx,{movingSills:true,beforeSolve,inspect:({epoch,h,marine})=>{
    if (!forwardOnly && !rewet && !marine && [5,14,25].includes(epoch)) assert.equal(h[probe],reference);
  }});
} catch(e) { if(e!==stop) throw e; }
