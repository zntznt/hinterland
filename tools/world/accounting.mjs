import { makeLem, scatter, THETA } from "../../src/world/lem.mjs";
// Fast integration checks for the boundary between the two landscape grids.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSea, growLand, finish, keep, revive, riverSupply, externalSupply } from '../../src/world/land.mjs';
import { graniteDepth } from '../../src/world/ores.mjs';
import { ROCK } from '../../src/world/numbers.mjs';

assert.equal(riverSupply([2151659, 0, 26, 2442]), null);
const river = riverSupply([5000, 200, 16, 1000]);
assert.equal(river.A, 5e9);
assert.equal(river.Q, 1e9);
assert.ok(river.P > 0);
assert.equal(graniteDepth(800, -800), 1600);
assert.equal(graniteDepth(800, 100), 800);
assert.equal(graniteDepth(800, -200), 1000);

// A coastal ramp with uniform rock uplift. Record the windows used to place
// eruptions without adding any cones. They must partition the declared age.
const spans = [], place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p => p.key === 'nz');
const setting = () => ({
  years: 4e6, Te: 30000, alone: true, first: x => x / 250,
  on: g => ({ rise: new Float64Array(g.N).fill(.0005), inland: g.X, rock: () => ROCK.granite }),
  burst: (t, duration) => spans.push([t, duration])
});
const w = growLand(1, place, setting, { dx: 12000, steps: 40, every: 2 });
assert.equal(w.elapsed, 3800000);
// Intercept the actual export call after marine settling. The coastal ramp
// has nonzero uplift. Replacing the final rise with zeros must change flux.
const original = w.lem.sent;
let seen = false;
w.lem.sent = (i, rise, dt) => {
  const flux = original(i, rise, dt);
  if (!seen && flux > 0 && flux !== original(i, new Float64Array(rise.length), dt)) seen = true;
  return flux;
};
for (let i = 0; i < w.g.N && !seen; i++) w.sent(i);
assert.ok(seen, 'lost uplift when computing sediment export');
const f = finish(w, 8000, { polish: 3 });
assert.equal(f.elapsed, w.S.years);
let end = 0;
for (const [start, duration] of spans) {
  assert.ok(Math.abs(start - end) < 1e-6, 'gap or overlap in volcanic history');
  end = start + duration;
}
assert.equal(end, w.S.years);
assert.ok(f.h.every(Number.isFinite));
// Extend the southern edge without moving any of the original samples.
const split = finish(w, 8000, { polish: 3, southRows: 2, substeps: 2 });
assert.equal(split.g.ny, f.g.ny + 2);
assert.equal(split.lem.memory.turn, f.lem.memory.turn);
assert.deepEqual(split.g.X.subarray(0, f.g.N), f.g.X);
assert.deepEqual(split.g.Y.subarray(0, f.g.N), f.g.Y);
assert.ok(Math.abs(split.elapsed - f.elapsed) < .01);
assert.ok(split.h.every(Number.isFinite));
assert.ok(!('southRows' in keep(f)));
const restored = revive(1, place, setting, 8000, keep(split));
assert.deepEqual(restored.g.Y, split.g.Y);
for (const model of [split, restored]) model.lem.route(model.h, 0, model.run, model.open);
assert.deepEqual(restored.lem.down, split.lem.down);
assert.throws(() => finish(w, 8000, {southRows: 10}), RangeError);
assert.throws(() => finish(w, 8000, {substeps: 0}), RangeError);
console.log('Dry donors, granite depth, coarse and fine history passed.');

// 0 enters the sheet at 1. The river exits to 2, picks up a tributary
// from 3 and returns through 4. Only the new supply belongs at 4.
const graph = {
  lem: { count: 6, order: [5, 4, 3, 2, 1, 0], down: [1, 2, 4, 4, 5, 5],
    A: [90, 100, 101, 7, 109, 110], Q: [45, 50, 51, 4, 56, 57] },
  sent: i => [80, 90, 70, 7, 78, 0][i]
};
const supply = externalSupply(graph, i => i === 1 || i === 5 ? 0 : -1);
assert.deepEqual(supply(0), {area: 90, water: 45, mud: 80});
assert.deepEqual(supply(4), {area: 9, water: 6, mud: 8});
console.log('Returning river excluded without losing its new tributary.');

// A one-metre lake over 10,000 square metres holds the first 10,000 cubic metres.
function overflow(load) {
  const zeros = () => new Float64Array(25), h = zeros().fill(10), rise = zeros(), P = zeros();
  h[10] = -1; h[11] = 3; h[12] = 2; P[12] = load;
  const l = makeLem({ nx: 5, ny: 5, dx: 100, inflow: { A: zeros(), Q: zeros(), P } });
  l.step(h, 1, { rise, rock: zeros() });
  return l.sent(12, rise, 1);
}
assert.equal(overflow(1000), 0);
assert.ok(Math.abs(overflow(15000) - 5000) < .1);

// An ocean-facing ramp becomes exposed during low sea stands. Previously its
// marine edge turned into a wall as soon as the water receded.
const shore = () => ({
  years: 4e6, Te: 30000, alone: true, first: x => x / 2000,
  on: g => ({ rise: new Float64Array(g.N), inland: g.X, rock: () => ROCK.granite })
});
const ramp = growLand(1, place, shore, { dx: 12000, steps: 40, every: 2 });
const coast = finish(ramp, 8000, { polish: 3 });
assert.ok(coast.gate.some(Boolean));
for (let i = 0; i < coast.g.N; i++) {
  if (coast.gate[i] && !coast.into.A[i]) {
    if (coast.h[i] <= 0) assert.equal(coast.open[i], 0);
    if (coast.open[i] || coast.h[i] <= 0) assert.equal(coast.lem.down[i], i);
    assert.equal(coast.lem.wet[i], +(coast.h[i] <= 0));
  }
  if (coast.into.A[i]) assert.equal(coast.open[i], 0);
}
const fixed = finish(ramp, 8000, { polish: 3, inciseOutlets: false });
assert.equal(fixed.outletM3.eroded, 0);
assert.ok(coast.outletM3.eroded > 0);
assert.ok(coast.outletM3.delivered >= 0);
// The outlet at low water can be submerged again by the last step.
assert.ok(coast.h.some((z, i) => coast.gate[i] && z < fixed.h[i]));
assert.equal(coast.lem.count, coast.g.N);
const closed = finish(ramp, 8000, { polish: 3, drainExposed: false });
assert.ok(coast.h.some((z, i) => coast.gate[i] && z !== closed.h[i]));
console.log('Shore drainage and outlet incision passed.');

// A fall in sea level must not dam the only exit. Nor should a low
// outlet silently drain a separate inland depression through its rim.
const gate = new Uint8Array(35), open = new Uint8Array(35);
const heights = new Float64Array(35).fill(60);
const mouth = 14, pit = 19;
gate[mouth] = open[mouth] = 1;
heights.set([-40, -30, -20, 10, 20, -10, 30], mouth);
const basin = makeLem({ nx: 7, ny: 5, dx: 604, gate });
for (const sea of [0, -51.43, 0]) {
  basin.route(heights, sea, null, open);
  assert.equal(basin.count, heights.length);
  assert.equal(basin.wet[mouth], +(sea === 0));
  assert.equal(basin.wet[pit], 0);
  assert.ok(Math.abs(basin.fill[pit] - 20) < .001);
  if (sea < 0) {
    assert.equal(basin.down[mouth + 1], mouth);
    assert.equal(basin.fill[mouth + 1], -30);
  }
}

// Marine routing separates actual export from a wet cell with no
// downhill wet neighbour. Count each load once across relaxation rounds.
const shelf = { nx: 5, ny: 5, N: 25, dx: 1000, far: scatter(5, 5, 1000).far };
for (const isolated of [false, true]) {
  const rim = new Uint8Array(25), wet = new Uint8Array(25).fill(+!isolated);
  const h = Float64Array.from(wet, (_, i) => -100 + i % 5);
  rim[10] = wet[12] = 1;
  const load = new Float64Array(25), loose = new Float64Array(25);
  load[12] = 1e6;
  const spread = makeSea(shelf, rim);
  spread(h, load, loose, wet, 0, 1000, wet, 3);
  const { supplied, offshore, stranded, bedChange } = spread.ledger;
  assert.equal(supplied, 1e6);
  assert.ok(Math.abs(supplied - offshore - stranded - bedChange) < .01);
  assert.ok(isolated ? stranded > 0 && offshore === 0 : offshore > 0 && stranded === 0);
}
console.log('Marine export and stranded sediment passed.');

// A submerged inlet on an inland-facing rim is a direct boundary loss.
// The adjacent load travels over loose bed before crossing the same rim.
{
  const rim = new Uint8Array(25), wet = new Uint8Array(25).fill(1);
  const h = Float64Array.from(wet, (_, i) => -10 + i % 5);
  const load = new Float64Array(25), loose = new Float64Array(25).fill(20);
  rim[10] = 1;
  load[10] = 4e11;
  load[12] = 2e11;
  const spread = makeSea(shelf, rim, { A: new Float64Array(25) }, rim);
  spread(h, load, loose, wet, 0, 1000);
  const { supplied, offshore, stranded, bedChange, direct, inlandFacing, inlandDirect } = spread.ledger;
  assert.equal(supplied, 6e11);
  assert.ok(Math.abs(direct - 4e11) < .01);
  assert.equal(direct, inlandDirect);
  assert.equal(offshore, inlandFacing);
  assert.ok(offshore > direct);
  assert.ok(Math.abs(supplied - offshore - stranded - bedChange) < .1);
}

// A formerly marine outlet has dried. A submerged sill still connects
// the basin to the other outlet. The route cannot use the dry shortcut.
{
  const rim = new Uint8Array(25), wet = new Uint8Array(25);
  const h = new Float64Array(25).fill(20), load = new Float64Array(25);
  rim[7] = rim[10] = 1;
  wet[10] = wet[11] = wet[12] = 1;
  h[7] = -15; h[10] = -20; h[11] = -1; h[12] = -8;
  load[12] = 1e6;
  const spread = makeSea(shelf, rim);
  spread(h, load, new Float64Array(25), wet, 0, 1000);
  assert.equal(spread.ledger.stranded, 0);
  assert.ok(spread.ledger.offshore > 0);
  assert.ok(Math.abs(spread.ledger.offshore + spread.ledger.bedChange - 1e6) < .01);
}

// Fine subdivisions share the original random intervals. Routing once per
// subdivision remains available as the historical sensitivity control.
{
  const run = (routing, substeps) => finish(w, 8000, { polish: 3, substeps, routing });
  const original = run('step', 1);
  assert.deepEqual(f.h, original.h);
  assert.deepEqual(f.lem.down, original.lem.down);
  const turns = f.lem.memory.turn;
  assert.equal(run('fixed', 2).lem.memory.turn, turns);
  assert.equal(run('step', 2).lem.memory.turn, 2 * (turns - 1) + 1);
  assert.throws(() => run('unknown', 1), RangeError);
  const m = makeLem({nx: 8, ny: 8, dx: 100});
  const flat = new Float64Array(64).fill(10);
  flat[0] = 0;
  m.route(flat, 0, null, null, null, 17);
  const first = m.fill.slice(), path = m.down.slice();
  m.route(flat, 0, null, null, null, 17);
  assert.deepEqual(m.fill, first);
  assert.deepEqual(m.down, path);
  m.route(flat, 0);
  assert.equal(m.memory.turn, 18);
  assert.notDeepEqual(m.fill, first);
}

// A single eroding cell draining straight to the sea has no upstream load.
// Choose K so that d(h/H)/d(t/T) = -(h/H)^n. Then h(T)=H*n^(-1/(n-1)).
{
  const dx = 1000, n = 2.3, G = 1, H = 80, years = 10000;
  const exact = H * n ** (-1 / (n - 1));
  let previous = Infinity;
  for (const steps of [16, 32, 64, 128]) {
    const m = makeLem({nx: 2, ny: 1, dx, n, G});
    const h = Float64Array.of(0, H), rise = new Float64Array(2);
    m.route(h, 0);
    const K = (1 + G) * H / years / (m.Q[1] ** THETA * H / m.len[1]) ** n;
    const rock = Float64Array.of(0, K);
    let exported = 0;
    for (let j = 0; j < steps; j++) {
      exported += m.step(h, years / steps, {rise, rock, sea: 0, keep: true});
    }
    assert.ok(Math.abs(exported - (H - h[1]) * dx ** 2) < 1e-5);
    const error = Math.abs(h[1] - exact);
    assert.ok(error < previous * .55);
    previous = error;
  }
  assert.ok(previous < .14);
}
console.log('Routing intervals, analytic incision and sediment export passed.');

// Refine only the sea-level record. It must leave every early step unchanged.
{
  const trace = iceSubsteps => {
    const early = [], f = finish(w, 8000, {polish:3, iceSubsteps,
      inspect:({epoch,marine,h}) => {
        if (marine && epoch <= 3) early.push(h.slice());
      }});
    assert.ok(Math.abs(f.elapsed - w.S.years) < .01);
    return early;
  };
  const first = trace(1);
  assert.equal(first.length, 3);
  assert.deepEqual(trace(2), first);
  assert.throws(() => finish(w, 8000, {iceSubsteps:0}), RangeError);
  assert.throws(() => finish(w, 8000, {feedback:'unknown'}), RangeError);
}
console.log('Independent sea-level subdivisions passed.');
