// Full-resolution regression. Exercise the same coarse-to-fine handoff as grow.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish, keep, revive, SHEET } from '../../src/world/land.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';
import { soils } from '../../src/world/soil.mjs';
import { ores } from '../../src/world/ores.mjs';

const seed = 311, place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p => p.key === 'nz');
const w = growLand(seed, place, past, { log: console.log });
const inciseOutlets = !process.argv.includes('--fixed-outlets');
const drainExposed = !process.argv.includes('--closed-shore');
const f = finish(w, 604, { log: console.log, inciseOutlets, drainExposed });
assert.ok(Math.abs(w.elapsed / w.S.years - .95) < 1e-10);
assert.ok(Math.abs(f.elapsed - w.S.years) < .001);
assert.equal(f.lem.count, f.g.N);
for (const a of [f.h, f.worn, f.L.gone, f.L.loose, f.into.P]) assert.ok(a.every(Number.isFinite));
assert.ok(f.into.P.every(x => x >= 0));
assert.equal(new Set(f.into.list).size, f.into.list.length);
// Even if every upstream cell drained into the fine grid, it could only
// contribute its own area once plus any catchment beyond the coarse edge.
const sum = a => a.reduce((s, x) => s + x, 0);
const available = w.g.N * w.g.dx ** 2 + sum(w.into.A);
assert.ok(sum(f.into.A) <= available, 'duplicated upstream drainage area');
const copy = revive(seed, place, past, 604, structuredClone(keep(f)));
const W = water(f), replay = water(copy);
assert.deepEqual(replay.flow, W.flow);
const deposits = ores(f, W, soils(f, W), seed).list;
for (const d of deposits) if (d.type === 'tin' || d.type === 'tungsten') assert.ok(d.deep <= 1000);
const { g, L, lem } = f;
let nonmarine = 0, lakes = 0, exposedLow = 0, thick = 0, climbing = 0;
for (let i = 0; i < g.N; i++) {
  if (g.X[i] < 0 || g.Y[i] < 0 || g.X[i] >= SHEET.w || g.Y[i] >= SHEET.h || lem.wet[i]) continue;
  nonmarine++;
  if (W.lake[i] > 0) lakes++;
  else if (f.h[i] < 100) exposedLow++;
  if (L.loose[i] > 1000) thick++;
  if (!W.lake[i] && W.flow[i] >= .5 && f.h[lem.down[i]] - f.h[i] > 30) climbing++;
}
const exposed = nonmarine - lakes;
console.log({seed, years: f.elapsed, inciseOutlets, drainExposed, outletM3: f.outletM3, nonmarine, exposed, lakes,
  lakeKm2: lakes * g.dx ** 2 / 1e6, exposedLow, thick, climbing, deposits: deposits.length,
  inflow: f.into.P.reduce((s,x)=>s+x,0), largest: f.into.P.reduce((a,b)=>Math.max(a,b),0)});
const { supplied, offshore, stranded, bedChange } = f.marineM3;
const residual = supplied - offshore - stranded - bedChange;
console.log({marineM3: f.marineM3, residual});
assert.ok(Math.abs(residual) < 1e-7 * Math.max(1, supplied), 'marine sediment imbalance');
assert.ok(stranded < 1e-10 * Math.max(1, supplied), 'marine load stranded inside grid');
const coarse = w.marineM3;
console.log({coarseMarineM3: coarse});
assert.ok(coarse.stranded < 1e-10 * Math.max(1, coarse.supplied));
assert.ok(Math.abs(coarse.supplied - coarse.offshore - coarse.stranded - coarse.bedChange) < 1e-7 * Math.max(1, coarse.supplied));
for (let i = 0; i < g.N; i++) {
  const a = L.columns[i];
  let sediment = 0, volcanic = 0;
  for (let k = 0; k < (a?.length ?? 0); k += 3) {
    assert.ok(a[k + 2] > 0 && (!k || a[k] >= a[k - 3]));
    if (a[k + 1] === 'lava') volcanic += a[k + 2];
    else sediment += a[k + 2];
  }
  assert.ok(Math.abs(sediment - L.loose[i]) < 1e-6 && Math.abs(volcanic - L.lava[i]) < 1e-6);
  assert.equal(copy.L.at(i, 3).key, L.at(i, 3).key);
}
console.log('Column thickness, run order and restored rock types passed.');
