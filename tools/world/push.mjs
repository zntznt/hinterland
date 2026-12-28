// Check: the finer last pass must not lift a belt past what growth left. Before this rule land 13 went from 5.5 to 7.0 km.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { past } from '../../src/world/settings.mjs';
import { growLand, finish } from '../../src/world/land.mjs';
const place = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))).find(p => p.key === 'ws');
const w = growLand(13, place, past), f = finish(w), most = a => a.reduce((m, v) => Math.max(m, v), 0), top = most(f.h);
console.log(`highest 35 km mean: growth ${most(w.broad) | 0} m, finished ${most(f.broad) | 0} m; top ${top}`);
assert(most(f.broad) < 1.05 * most(w.broad), 'the finer pass lifted the belt');
