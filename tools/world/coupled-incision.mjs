// Coupled fine evolution from a common coarse handoff per seed.
// Refine only the early 30 intervals, preserving ice history and crust cadence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish, SHEET } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';
const place=JSON.parse(fs.readFileSync(new URL('../../src/world/places.json',import.meta.url))).find(p=>p.key==='nz');
const dx=Number(process.argv[2]??3020), area=dx*dx;
assert.ok(dx>=604 && dx<=3020);
const pair=process.argv.includes("--pair");
for(const seed of [311,548]) {
  const w=growLand(seed,place,past);
  assert.ok(!w.S.burst);
  const first=new Map();
  for(const substeps of pair?[1,2]:[1,2,4]) for(const routing of pair?["interval"]:["interval","fixed"]) {
    if(substeps===1 && routing==='fixed') continue;
    let peak=0, residual=0, minLoad=0, steps=0, deposited=0, incision=0, error=0, pending=0;
    const inspect=({lem,marine,dt,rise,into})=>{
      if(marine) return;
      peak=Math.max(peak,lem.stats.iterations);
      residual=Math.max(residual,lem.stats.residual);
      steps++;
      let external=0, storage=0, terminal=0, slides=0;
      for(let i=0;i<lem.N;i++) {
        const b=lem.balance(i,rise,dt);
        external+=dt*into.P[i]; storage+=b.stored; slides+=b.nextSlide;
        minLoad=Math.min(minLoad,b.outgoing);
        if(i===lem.down[i]) terminal+=b.outgoing;
        else if(lem.lake[i]) deposited+=b.stored;
        else incision+=area/lem.A[i]*b.outgoing-b.stored;
      }
      error=Math.max(error,Math.abs(external+pending-storage-terminal)/Math.max(1,external+pending,Math.abs(storage),terminal));
      pending=slides;
    };
    const f=finish(w,dx,{routing,substeps,iceSubsteps:1,feedback:'interval',nonlinear:'newton',
      movingSills:true,projectedWet:true,forwardOnly:true,inspect});
    assert.ok(Math.abs(f.elapsed-w.S.years)<.01);
    assert.ok(residual<1e-8 && minLoad>=-1e-5 && error<1e-9,JSON.stringify({residual,minLoad,error}));
    const {g,h}=f, W=water(f);
    const old=first.get(routing);
    let volume=0, common=0, either=0, changed=0, max=0, count=0;
    for(let i=0;i<g.N;i++) {
      if(g.X[i]<0 || g.X[i]>=SHEET.w || g.Y[i]<0 || g.Y[i]>=SHEET.h) continue;
      assert.ok(Number.isFinite(h[i]+W.lake[i]));
      volume+=W.lake[i]*area;
      count++;
      if(old) {
        if(old.lake[i] && W.lake[i]) common++;
        if(old.lake[i] || W.lake[i]) either++;
        if(old.down[i]!==f.lem.down[i]) changed++;
        max=Math.max(max,Math.abs(h[i]-old.h[i]));
      }
    }
    const previous={lake:W.lake,h,down:f.lem.down};
    first.set(routing,previous);
    if(substeps===1) first.set('fixed',previous);
    console.log(JSON.stringify({seed,dx,substeps,routing,steps,peak,residual,minLoad,error,incision,deposited,volume,
      comparison:old?{lakeOverlap:either?common/either:1,changedFraction:changed/count,max}:null}));
  }
}
