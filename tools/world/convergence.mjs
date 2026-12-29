// Refine only the early fine evolution. Track the drainage area and lake
// footprint at each new spill, including disconnected upstream patches.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { growLand, finish, SHEET } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';

const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p=>p.key==='nz');
const movingSills = !process.argv.includes('--legacy-sills');
// Keep the coarse handoff common to all comparisons.
const forwardOnly = process.argv.includes('--forward-only');
const projectedWet = process.argv.includes('--rewet');
assert.ok(!projectedWet || movingSills, 'Projected wetness needs moving sills');
const w = growLand(311,place,past);
assert.ok(!w.S.burst);
const dx=604, area=dx*dx/1e6;
const previous = new Map();
function observe(f,substeps) {
  const {g,h,lem} = f, {X,Y,N} = g;
  const W=water(f);
  assert.equal(lem.count,N);
  assert.ok(Math.abs(f.elapsed-w.S.years)<.01);
  const visible = i => X[i]>=0 && X[i]<SHEET.w && Y[i]>=0 && Y[i]<SHEET.h;
  const km = i => [X[i]/1000,Y[i]/1000];
  const terminals = new Int32Array(N);
  for(const i of lem.order) terminals[i] = i===lem.down[i] ? i : terminals[lem.down[i]];
  for(const start of [448031,259148]) {
    let pass=start, steps=0;
    for(let j=start; lem.down[j]!==j;) {
      j=lem.down[j]; assert.ok(++steps<=N);
      if(h[j]>h[pass]) pass=j;
    }
    const surface=W.lake[start] ? h[start]+W.lake[start] : null;
    const basin=new Uint8Array(N), mask=new Uint8Array(N);
    const old=previous.get(start);
    let cells=0, wet=0, volume=0, total=0, common=0, shared=0, moved=0, fixedVolume=0;
    for(const i of lem.order) {
      basin[i]=+(i===pass || (i!==lem.down[i] && basin[lem.down[i]]));
      if(!visible(i)) continue;
      total+=W.lake[i]*area/1000;
      if(basin[i]) {
        cells++;
        if(surface!==null && W.lake[i] && Math.abs(h[i]+W.lake[i]-surface)<.01) {
          mask[i]=1; wet++; volume+=W.lake[i]*area/1000;
        }
      }
      if(old) {
        if(old.basin[i] && basin[i]) common++;
        if(old.mask[i] && mask[i]) shared++;
        if(old.basin[i] && old.terminals[i]!==terminals[i]) moved++;
      }
      if((old?.reference ?? basin)[i]) fixedVolume+=W.lake[i]*area/1000;
    }
    const comparison = old ? {
      drainageOverlap:common/(cells+old.cells-common),
      lakeOverlap:wet+old.wet ? shared/(wet+old.wet-shared) : null,
      changedTerminalKm2:moved*area,
      spillShiftKm:Math.hypot(X[pass]-X[old.pass],Y[pass]-Y[old.pass])/1000
    } : null;
    console.log(JSON.stringify({movingSills,forwardOnly,projectedWet,substeps,start,surface,pass,km:km(pass),end:terminals[start],
      flow:W.flow[pass],basinKm2:cells*area,lakeKm2:wet*area,volume,fixedVolume,total,comparison}));
    previous.set(start,{basin,mask,cells,wet,pass,terminals,reference:old?.reference??basin});
  }
}
for(const substeps of [1,2,4]) {
  observe(finish(w,dx,{routing:'fixed',feedback:'interval',movingSills,forwardOnly,projectedWet,substeps,iceSubsteps:1}),substeps);
}
