// Check signed flux on every link, including cells whose outgoing load
// is not exposed by sent() because it is clamped for the handoff.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { growLand, finish } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p=>p.key==='nz');
const forwardOnly=!process.argv.includes('--legacy');
function audit(phase) {
  let steps=0, links=0, count=0, negative=0, maxSweeps=0, worst=0;
  const inspect=({lem,dt,rise})=>{
    steps++;
    maxSweeps=Math.max(maxSweeps,lem.sweeps);
    for (let i=0;i<lem.N;i++) {
      if(lem.down[i]===i) continue;
      links++;
      const {incoming,outgoing}=lem.balance(i,rise,dt);
      if(!Number.isFinite(outgoing)) throw new Error('Nonfinite sediment volume');
      worst=Math.min(worst,outgoing);
      if(outgoing < -1e-5) {count++; negative-=outgoing;}
    }
  };
  return {inspect,report(){
    console.log(JSON.stringify({phase,forwardOnly,steps,links,count,negative,worst,maxSweeps}));
    if(forwardOnly) assert.equal(count,0);
  }};
}
const coarse=audit('coarse'), fine=audit('fine');
const w=growLand(311,place,past,{forwardOnly,inspect:(t,s)=>{if(t) coarse.inspect(s);}});
coarse.report();
const f=finish(w,604,{forwardOnly,inspect:s=>{if(!s.marine) fine.inspect(s);}});
fine.report();
assert.ok(f.h.every(Number.isFinite));
