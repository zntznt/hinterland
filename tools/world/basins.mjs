// A basin must not pool sediment across disconnected flow paths.
import assert from 'node:assert/strict';
import { lakeDeposit, makeLem } from '../../src/world/lem.mjs';
import { layers, columnReader, makeGrid, keep, revive } from '../../src/world/land.mjs';
import { ROCK } from '../../src/world/numbers.mjs';
import { riverBeds } from '../../src/world/ores.mjs';

assert.equal(lakeDeposit(100, 0, 4, 30), 30);
assert.equal(lakeDeposit(100, 10, 4, 0), 0);
assert.equal(lakeDeposit(100, 10, 4, 100, 0), 0);
assert.ok(lakeDeposit(100, 1e5, 4, 100) > lakeDeposit(100, 1e6, 4, 100));
const first = lakeDeposit(100, 10000, 1, 100);
assert.ok(Math.abs(first + lakeDeposit(100 - first, 10000, 1, 100) - lakeDeposit(100, 10000, 2, 100)) < 1e-10);
const zeros = () => new Float64Array(35);
const h = zeros().fill(20), rise = zeros(), P = zeros();
h.set([-1, 10, 5, 4, 3, 2, 1], 14);
P[16] = 1000;
const lake = makeLem({ nx: 7, ny: 5, dx: 100, inflow: { A: zeros(), Q: zeros(), P } });
lake.step(h, 1, {rise, rock: zeros()});
assert.ok(h[16] > 5);
assert.equal(h[20], 1, 'sediment teleported to the deepest cell upstream');
assert.ok(Math.abs((h[16] - 5) * 1e4 + lake.sent(16, rise, 1) - 1000) < 1e-7);

const setting = {
  on: () => ({rock: () => ROCK.granite}),
  burst: (t, dt, z, lava) => { z[0] += 6; lava[0] += 6; }
};
const L = layers({N: 1}, setting);
L.settle([10], [0], null, 1);
L.burst(1, 1, [10]);
L.settle([20], [16], [0], 3, [1]);
assert.deepEqual(L.columns[0], [1, 'marine', 10, 2, 'lava', 6, 3, 'lake', 4]);
assert.deepEqual([0,4,10,20].map(z => L.at(0,z)), [ROCK.loose, ROCK.lava, ROCK.loose, ROCK.granite]);
assert.equal(L.cap[0], 4);
L.settle([13], [20], [0], 4, [0]);
assert.equal(L.cap[0], 0);
assert.equal(L.loose[0], 10);
assert.equal(L.lava[0], 3);
assert.equal(L.kind(0), ROCK.lava);
L.settle([8], [13], [0], 5, [0]);
assert.equal(L.cap[0], 8);
L.settle([-2], [8], [0], 6, [0]);
assert.equal(L.gone[0], 2);
assert.equal(L.loose[0] + L.lava[0], 0);

const g = makeGrid(12000), source = layers(g, setting), target = layers({N: 1}, setting);
for (let i = 0; i < g.N; i++) {
  source.add(i, 1, 'marine', 3);
  source.add(i, 2, 'lava', 2);
  source.add(i, 3, 'river', 1);
}
columnReader({g, L: source, h: g.X}, target)(0, 0, 0, g.X);
assert.equal(target.at(0, 2), ROCK.lava);
assert.ok(Math.abs(target.cap[0] - 1) < 1e-9);
assert.ok(Math.abs(target.loose[0] - 4) < 1e-9);
console.log('Local settling, superposition, erosion and regridding passed.');

const beds = [];
riverBeds([1,'river',4,2,'lava',5,3,'marine',3,4,'river',2], 14, [[2],[6],[10]], (...a) => beds.push(a));
assert.deepEqual(beds, [[2,0,12,2,14],[2,1,10,2,12],[2,2,0,2,2]]);

// Uplift alone, including arithmetic near 1,000 m, must not deposit a bed.
const lifted = layers({N: 1},setting);
lifted.settle([1000 + .01], [1000], [.01], 1, [0]);
assert.equal(lifted.columns[0], undefined);
assert.equal(lifted.gone[0], 0);

// This seed-independent check exercises buried lava even on a test day
// when the full landscape has no eruptions.
const grid = makeGrid(12000, 30000), empty = () => new Float64Array(grid.N);
const volcanic = layers(grid, setting);
volcanic.add(0, 1, 'lake', 2);
volcanic.add(0, 2, 'lava', 4);
volcanic.add(0, 3, 'river', 3);
const saved = keep({L: volcanic, h: empty(), run: empty(), open: empty(), gate: empty(),
  worn: empty(), lem: {memory: {built: empty(), Q: empty(), A: empty(), turn: 1}}});
saved.gate[0] = 1;
const restore = () => revive(1, {}, () => setting, grid.dx, structuredClone(saved)).L;
const restored = restore();
assert.deepEqual(restored.columns[0], volcanic.columns[0]);
assert.equal(restored.at(0, 5), ROCK.lava);
assert.equal(restored.at(0, 8), ROCK.loose);
assert.equal(restored.cap[0], 3);
delete saved.columns;
assert.equal(restore().cap[0], 5);

// A one-metre basin keeps its capacity when floor and spill move together.
// Disable downstream deposition so that the sill moves only with the crust.
for (const [floor, sill, expected] of [
  [0, 0, 10000], [.5, .5, 10000], [-.5, -.5, 10000],
  [.5, 0, 5000], [0, .5, 15000], [1.5, 0, 0]
]) {
  const z = () => new Float64Array(25), bed = z().fill(10), rise = z(), P = z();
  bed[10] = -1; bed[11] = 3; bed[12] = 2;
  rise[12] = floor; rise[11] = sill; P[12] = 20000;
  const model = makeLem({nx:5, ny:5, dx:100, G:0, movingSills:true,
    inflow:{A:z(), Q:z(), P}});
  const exported = model.step(bed, 1, {rise, rock:z()});
  const budget = model.balance(12, rise, 1);
  assert.equal(budget.incoming, P[12]);
  assert.equal(budget.stored, expected);
  assert.equal(budget.outgoing, exported);
  assert.equal(exported + expected, P[12]);
  assert.equal(bed[12], 2 + floor + expected / 10000);
}
console.log('Rising, subsiding and closing lake capacity passed.');
