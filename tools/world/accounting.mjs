import { makeLem } from "../../src/world/lem.mjs";
// Fast integration checks for the boundary between the two landscape grids.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { growLand, finish, riverSupply, externalSupply } from '../../src/world/land.mjs';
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
