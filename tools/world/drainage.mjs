// Frozen-terrain audit. node tools/world/drainage.mjs CACHE SEED PLACE [DX]
// Also accepts "-" for a fresh past world. Run under the host workload lock.
import fs from 'node:fs';
import v8 from 'node:v8';
import assert from 'node:assert/strict';
import { growLand, finish, keep, revive, SHEET, channelDepth } from '../../src/world/land.mjs';
import { makeLem } from '../../src/world/lem.mjs';
import { past } from '../../src/world/settings.mjs';
import { water } from '../../src/world/water.mjs';

const [file, seedText, key, resolution = '604'] = process.argv.slice(2);
const seed = Number(seedText), dx = Number(resolution);
const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p => p.key === key);
assert.ok(file && place && Number.isInteger(seed) && dx > 0, 'Expected CACHE SEED PLACE [DX]');
const saved = file === '-' ? keep(finish(growLand(seed, place, past), dx)) : v8.deserialize(fs.readFileSync(file));
const f = revive(seed, place, past, dx, saved), { g, h, lem, gate, open, into, L } = f;
const { N, nx, ny, X, Y } = g;
assert.equal(h.length, N);
const W = water(f), area = dx ** 2 / 1e6;
const on = i => X[i] >= 0 && Y[i] >= 0 && X[i] < SHEET.w && Y[i] < SHEET.h;
const km = i => [Math.round(X[i]/1000), Math.round(Y[i]/1000)];
function neighbours(i, visit) {
  const x = i % nx, y = Math.floor(i / nx);
  for (let b = Math.max(0, y-1); b <= Math.min(ny-1, y+1); b++)
    for (let a = Math.max(0, x-1); a <= Math.min(nx-1, x+1); a++)
      if (b * nx + a !== i) visit(b * nx + a);
}
// Components use the actual mapped lake mask, including the off-sheet buffer.
const seen = new Uint8Array(N), lakes = [];
for (let s = 0; s < N; s++) {
  if (seen[s] || !W.lake[s]) continue;
  let deepest = s, count = 0, volume = 0;
  const queue = [s]; seen[s] = 1;
  for (const i of queue) {
    if (on(i)) { count++; volume += W.lake[i] * area / 1000; }
    if (W.lake[i] > W.lake[deepest]) deepest = i;
    neighbours(i, j => {
      if (!seen[j] && W.lake[j] && Math.abs(h[j] + W.lake[j] - h[s] - W.lake[s]) < .01) {
        queue.push(j); seen[j] = 1;
      }
    });
  }
  if (count) lakes.push({deepest, km:km(deepest), surface:h[s]+W.lake[s], km2:count*area, km3:volume});
}
lakes.sort((a,b) => b.km2-a.km2);
console.log(JSON.stringify({seed,key,dx,maskCells:Math.round(lakes.reduce((s,l)=>s+l.km2,0)/area)}));
const targets = lakes.slice(0, 8);
for (const l of targets) {
  let i = l.deepest, high = i, steps = 0;
  while (lem.down[i] !== i) {
    i = lem.down[i]; assert.ok(++steps <= N, 'routing cycle');
    if (h[i] > h[high]) high = i;
  }
  Object.assign(l, {sill:high, sillKm:km(high), elevation:h[high], sedimentM:L.loose[high],
    lavaM:L.lava[high], rockAt1m:L.at(high, 1).key, catchmentKm2:lem.A[high]/1e6,
    flowM3s:W.flow[high], terminal:i, terminalKm:km(i), steps});
  console.log(JSON.stringify(l));
}

// Independent bottleneck check. Join eight-connected cells in ascending
// bed order. A basin first reaches a terminal at its minimum spill height.
// Stop at the model's marine mask so no offshore path is required.
function spillLevels(bed) {
  const parent = new Int32Array(N).fill(-1), drains = new Uint8Array(N);
  const root = i => {
    while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; }
    return i;
  };
  const sorted = Uint32Array.from(bed, (_, i) => i).sort((a,b) => bed[a]-bed[b]);
  const levels = new Array(targets.length);
  let pending = targets.length;
  for (const i of sorted) {
    if (!pending) break;
    parent[i] = i; drains[i] = +(open[i] || lem.wet[i]);
    neighbours(i, j => {
      if (parent[j] < 0) return;
      const r = root(j);
      parent[r] = i;
      drains[i] |= drains[r];
    });
    if (!drains[i]) continue;
    for (let k = 0; k < targets.length; k++) {
      const j = targets[k].deepest;
      if (!levels[k] && parent[j] >= 0 && root(j) === i) {
        levels[k] = {cell:i, height:bed[i]}; pending--;
      }
    }
  }
  assert.equal(pending, 0);
  return levels;
}
const exact = spillLevels(h);
for (const [k, l] of targets.entries()) {
  assert.ok(Math.abs(l.elevation - exact[k].height) < .01, 'spill route differs from minimum pass');
  const path = [];
  for (let j = l.deepest; lem.down[j] !== j; j = lem.down[j]) {
    for (const [rank, a] of targets.entries()) if (a.sill === j) path.push(rank);
  }
  console.log(JSON.stringify({rank:k, exact:exact[k], downstreamSills:path}));
}
for (const t of targets.slice(0,2)) {
  const lowered = h.slice(); lowered[t.sill] -= 1;
  console.log(JSON.stringify({lowered:t.sill, responseM:spillLevels(lowered).map((l,k)=>l.height-exact[k].height)}));
}

function terminals(model) {
  assert.equal(model.count, N);
  const out = new Int32Array(N).fill(-1);
  let supplied = 0, discharged = 0;
  for (const i of model.order) {
    const j = model.down[i];
    supplied += W.run[i] * dx ** 2 + into.Q[i];
    if (i === j) discharged += model.Q[i];
    out[i] = i === j ? i : out[j];
    assert.ok(out[i] >= 0, 'cycle or non-topological drainage order');
  }
  // Raw routing, before the separate lake evaporation adjustment.
  assert.ok(Math.abs(supplied - discharged) < 1e-9 * Math.max(1, supplied), 'runoff imbalance');
  return out;
}
const base = terminals(lem);
// Mix the cell id before using it to avoid periodic stripes along rows.
const noise = Float64Array.from(h, (_, i) => {
  let x = Math.imul(i ^ seed, 0x9e3779b1);
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) / 2147483648;
});
for (const amplitude of [0, .001, -.001, .1, -.1, 1, -1]) {
  // Same bounded perturbation at different amplitudes. Keep forcing,
  // allowed exits, channel memory and routing turn fixed.
  const bed = h.map((z,i) => z + amplitude * noise[i]);
  const model = makeLem({ nx, ny, dx, far:g.far, gate, bed:channelDepth, inflow:into });
  model.memory = saved.memory;
  model.route(bed, 0, W.run, open);
  const out = terminals(model);
  let changed = 0, moved = 0, inland = 0, flooded = 0, changedSea = 0;
  for (let i = 0; i < N; i++) {
    if (!on(i)) continue;
    if (lem.wet[i] !== model.wet[i]) changedSea++;
    if (lem.wet[i]) continue;
    inland++;
    if (model.down[i] !== lem.down[i]) changed++;
    if (Math.hypot(X[out[i]] - X[base[i]], Y[out[i]] - Y[base[i]]) > 10000) moved++;
    if ((model.fill[i] - bed[i] > 1) !== (lem.fill[i] - h[i] > 1)) flooded++;
  }
  if (!amplitude) {
    assert.deepEqual(model.down, lem.down);
    assert.deepEqual(model.Q, lem.Q);
  }
  console.log(JSON.stringify({amplitude,inland,changed,moved,flooded,changedSea,
    lakeTerminals:targets.slice(0,2).map(l=>km(out[l.deepest]))}));
}
// Least excavation to connect a basin to any fixed drain one metre
// below its spill. Charge only cells above the target. Results are sums
// over whole grid cells, not predictions of channel width or erosion time.
function notch(start, level) {
  const dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
  const heap = [];
  function push(i, d) {
    let k = heap.length;
    while (k && heap[(k - 1) >> 1][0] > d) {
      heap[k] = heap[(k - 1) >> 1]; k = (k - 1) >> 1;
    }
    heap[k] = [d, i];
  }
  function pop() {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      let k = 0;
      while (2*k+1 < heap.length) {
        let a = 2*k+1;
        if (a+1 < heap.length && heap[a+1][0] < heap[a][0]) a++;
        if (heap[a][0] >= last[0]) break;
        heap[k] = heap[a]; k = a;
      }
      heap[k] = last;
    }
    return top;
  }
  dist[start] = 0; push(start,0);
  while (heap.length) {
    const [d,i] = pop();
    if (d !== dist[i]) continue;
    if (lem.wet[i] || open[i]) {
      let cutCells = 0, rockCells = 0, largestCutM = 0;
      for (let j = i; j !== start; j = prev[j]) if (h[j] > level) {
        cutCells++;
        const cut = h[j]-level;
        if (cut > L.cap[j]) rockCells++;
        largestCutM = Math.max(largestCutM,cut);
      }
      return {cutCells,rockCells,largestCutM,cellVolumeM3:d*dx*dx};
    }
    neighbours(i,j=>{
      const cost = d + Math.max(0,h[j]-level);
      if (cost < dist[j]) { prev[j] = i; dist[j] = cost; push(j,cost); }
    });
  }
  throw new Error('No path to any drain');
}
for (const [k, t] of targets.slice(0,2).entries()) {
  const level = exact[k].height - 1;
  if (h[t.deepest] >= level || level <= 0 || Math.abs(t.surface-exact[k].height) > .01) continue;
  const result = notch(t.deepest,level);
  let routeCells = 0, routeKm = 0, sum = 0;
  for (let j = t.deepest; ; j = lem.down[j]) {
    if (h[j] > level) {
      routeCells++; routeKm += lem.len[j] / 1000; sum += h[j] - level;
    }
    if (lem.down[j] === j) break;
  }
  assert.ok(result.cellVolumeM3 <= sum * dx * dx + .01);
  assert.ok(result.largestCutM >= 1 - 1e-8);
  console.log(JSON.stringify({sill:t.sill,level,routeCells,routeKm,...result}));
}
