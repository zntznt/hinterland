// Check: map-sized windows of made ground against 2,313 such windows of the real continent. Nothing here was typed into the model:
// it follows from the order of beds, what each holds, how thick they are and how far they carry on.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stream, bumps } from '../../src/world/rng.mjs';
import { past } from '../../src/world/settings.mjs';
import { SHEET } from '../../src/world/land.mjs';
import { HOLDS, FLOOR, field } from '../../src/world/beds.mjs';
import { count } from '../../src/world/ores.mjs';
const REAL = { coal: .71, salt: .34, gypsum: .64, phosphate: .13, ironstone: .20 }, IRON = .16;
const lands = +(process.argv[2] || 300), hit = {}, floor = {}, thick = []; let iron = 0, cells = 0, bare = 0;
for (let s = 1; s <= lands; s++) {
  const S = past(stream(s, 'setting'), bumps(s)), pts = [], q = stream(s, 'look'), g = { N: 0, X: [], Y: [] }; for (let y = 0; y < SHEET.h; y += 20e3) for (let x = 0; x < SHEET.w; x += 20e3) { g.X.push(x); g.Y.push(y); g.N++; } for (let k = 0; k < 7; k++) pts.push(q.u() * g.N | 0); // a real window holds 7 columns
  const B = S.on(g, true).book(), n = bumps(s ^ 0x5eed); let green = 0;
  for (let i = 0; i < g.N; i++) { thick.push(B.lid[i]); const k = B.top[i] < 1e3 ? 'granite' : B.base[i].key; floor[k] = (floor[k] || 0) + 1; cells++; if (k === 'greenstone' && B.lid[i] < 1000) green++; }
  if (green) iron += Math.pow(Math.sqrt(green * 400) / 1000, .83) * (1 - Math.exp(-count(green * 400, 165)));
  Object.keys(HOLDS).forEach((k, q) => { const f = field(n, stream(s, k), k); if (pts.some(i => { for (let b = 0, z = 0; b < B.cover.length && z < B.lid[i]; z = B.cover[b++][0]) if (f.at(g.X[i] + 3e4 + 1e7 * (1 + b), g.Y[i] + 3e4 + 1e7 * (1 + q)) > f.cut(HOLDS[k][B.cover[b][2]])) return true; })) hit[k] = (hit[k] || 0) + 1; });
}
thick.sort((a, b) => a - b); const p = v => Math.round(thick[thick.length * v | 0]);
console.log(`${lands} lands. Flat beds: none on ${(100 * thick.filter(v => !v).length / cells).toFixed(0)}% (real 29), middle ${p(.5)} m (758), deepest tenth ${p(.9)} m (5,768)`);
for (const k in REAL) console.log(`${k}: in ${(100 * hit[k] / lands).toFixed(0)}% of maps, real ${100 * REAL[k]}%`);
console.log(`large old iron: in ${(100 * iron / lands).toFixed(0)}% of maps, real ${100 * IRON}%`); for (const k in FLOOR) console.log(`floor of ${k}: ${(100 * floor[k] / cells).toFixed(0)}%, real ${(100 * FLOOR[k]).toFixed(0)}%`);
assert(Math.abs(p(.5) - 758) < 350);
