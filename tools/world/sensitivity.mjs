// Fixed probes at the deepest cells of the original lakes. JSON Lines.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish, SHEET, makeGrid } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';

const seed = Number(process.argv[2]);
const probes = {548:[322515], 311:[448031,259148]}[seed];
assert.ok(probes, 'Expected seed 548 or 311');
const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p=>p.key==='nz');
const dx = 604, ref = makeGrid(dx, 30000);
const requested = process.argv.slice(3);
const variants = seed === 548 ? [{}, {southRows:25}, {southRows:50}] :
  [{}, ...['step', 'interval', 'fixed'].map(routing => ({substeps:2, routing, feedback:"step"}))];
const label = o => o.routing ?? (o.southRows ? String(o.southRows) : 'base');
for (const name of requested) assert.ok(variants.some(o=>label(o)===name), 'Unknown variant ' + name);
const w = growLand(seed, place, past);
assert.ok(!w.S.burst, 'Cannot replay mutable volcanic event state');

function measure(f, options) {
  const {g,h,lem,into,L} = f, {nx,ny,X,Y,N} = g;
  assert.equal(nx, ref.nx);
  assert.deepEqual(X.subarray(0,ref.N), ref.X);
  assert.deepEqual(Y.subarray(0,ref.N), ref.Y);
  assert.ok(Math.abs(f.elapsed - w.S.years) < .01);
  const clock = lem.memory.turn;
  const W = water(f);
  const totalLake = {km2:0, km3:0};
  for (let i=0; i<N; i++) {
    if (W.lake[i] && X[i]>=0 && X[i]<SHEET.w && Y[i]>=0 && Y[i]<SHEET.h) {
      totalLake.km2+=dx*dx/1e6;
      totalLake.km3+=W.lake[i]*dx*dx/1e9;
    }
  }
  assert.equal(lem.count,N);
  const km = i => [X[i]/1000,Y[i]/1000];
  const external = Float64Array.from(into.Q);
  for (let k = N-1; k >= 0; k--) {
    const i = lem.order[k], j = lem.down[i];
    if (i !== j) external[j] += external[i];
  }
  const inlets = into.list.map(i=>({i,km:km(i),q:into.Q[i]/31557600,mud:into.P[i]})).sort((a,b)=>b.q-a.q);
  const total = inlets.reduce((v,a)=>v+a.q,0);
  console.log(JSON.stringify({seed,options,clock,totalLake,total,largest:inlets.slice(0,3)}));
  for (const start of probes) {
    const surface = h[start]+W.lake[start], seen = new Uint8Array(N);
    const queue = W.lake[start] ? [start] : [];
    seen[start]=1;
    let km2=0,km3=0;
    for (const i of queue) {
      if (X[i]>=0 && X[i]<SHEET.w && Y[i]>=0 && Y[i]<SHEET.h) {
        km2 += dx*dx/1e6;
        km3 += W.lake[i]*dx*dx/1e9;
      }
      const x=i%nx, y=Math.floor(i/nx);
      for(let b=Math.max(0,y-1);b<=Math.min(ny-1,y+1);b++)
        for(let a=Math.max(0,x-1);a<=Math.min(nx-1,x+1);a++) {
          const j=b*nx+a;
          if (!seen[j] && W.lake[j] && Math.abs(h[j]+W.lake[j]-surface)<.01) {
            queue.push(j); seen[j]=1;
          }
        }
    }
    let end=start, pass=start, steps=0;
    while (lem.down[end]!==end) {
      end=lem.down[end]; assert.ok(++steps<=N);
      if(h[end]>h[pass]) pass=end;
    }
    // A shallow channel can split the lake mask. Also count all upstream
    // patches draining across this pass at the same water level.
    const upstream = new Uint8Array(N);
    upstream[pass]=1;
    let systemKm2=0, systemKm3=0;
    for (const i of lem.order) {
      if (i!==pass) upstream[i]=upstream[lem.down[i]];
      if (!upstream[i] || !W.lake[i] || !queue.length || Math.abs(h[i]+W.lake[i]-surface)>=.01) continue;
      if (X[i]>=0 && X[i]<SHEET.w && Y[i]>=0 && Y[i]<SHEET.h) {
        systemKm2+=dx*dx/1e6;
        systemKm3+=W.lake[i]*dx*dx/1e9;
      }
    }
    // Largest bed drop in at most 10 km along the actual downstream path.
    let steepest = null;
    for (let i=pass; i!==end; i=lem.down[i]) {
      let j=i, length=0;
      while (j!==end && length+lem.len[j]<=10000) {
        length+=lem.len[j]; j=lem.down[j];
        const drop=h[i]-h[j];
        if (!steepest || drop>steepest.drop) {
          steepest={drop,length,from:km(i),to:km(j),upper:h[i],lower:h[j],cap:L.cap[i]};
        }
      }
    }
    console.log(JSON.stringify({seed,options,systemKm2,systemKm3,steepest,start,surface:queue.length?surface:null,km2,km3,pass,passKm:km(pass),
      elevation:h[pass],loose:L.loose[pass],flow:W.flow[pass],raw:lem.Q[pass]/31557600,
      upstreamExternal:external[pass]/31557600,end,endKm:km(end),endHeight:h[end]}));
  }
}
for (const options of variants) {
  if (requested.length && !requested.includes(label(options))) continue;
  measure(finish(w,dx,options),options);
}
