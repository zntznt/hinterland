// Check: the same land at two cell sizes. Heights, slopes of the big picture and drainage should agree.
import fs from 'node:fs';
import * as settings from '../../src/world/settings.mjs';
import { growLand, fromCoarse, toCoarse, SHEET } from '../../src/world/land.mjs';
const places = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url)));
const [, , seed = 1, set = 'riftedEdge', key = 'ws', a = 2000, b = 1500] = process.argv, out = [];
for (const dx of [+a, +b]) {
  const w = growLand(+seed, places.find(p => p.key === key), settings[set], { dx }), c = toCoarse(w.g, w.h), v = [];
  for (let y = 10e3; y < SHEET.h; y += 10e3) for (let x = 10e3; x < SHEET.w; x += 10e3) v.push(fromCoarse(c, x, y));
  const L = []; for (let i = 0; i < w.g.N; i++) if (!w.lem.wet[i]) L.push(w.h[i]); L.sort((p, q) => p - q);
  let big = 0; for (let i = 0; i < w.g.N; i++) if (!w.lem.wet[i]) big = Math.max(big, w.lem.A[i]);
  out.push(v); console.log(`${dx} m: land ${(100 * L.length / w.g.N).toFixed(1)}%, heights 10/50/90 ${[.1, .5, .9].map(p => L[L.length * p | 0] | 0).join('/')}, mean ${(L.reduce((p, q) => p + q, 0) / L.length) | 0}, biggest river basin ${(big / 1e6) | 0} km2`);
}
const [p, q] = out, n = p.length, m = v => v.reduce((x, y) => x + y, 0) / n, mp = m(p), mq = m(q); let s = 0, sp = 0, sq = 0, d = 0; for (let i = 0; i < n; i++) { s += (p[i] - mp) * (q[i] - mq); sp += (p[i] - mp) ** 2; sq += (q[i] - mq) ** 2; d += Math.abs(p[i] - q[i]); }
console.log(`place by place, 10 km apart: correlation ${(s / Math.sqrt(sp * sq)).toFixed(3)}, mean difference ${(d / n) | 0} m`);
