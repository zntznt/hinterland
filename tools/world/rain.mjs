// Rain against real gauges: Western Ghats and Oregon, 4 km cells.
import fs from 'node:fs';
import { makeRain } from '../../src/world/climate.mjs';
const places = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url))), dir = process.argv[2];
for (const key of ['ws', 'or']) {
  const d = JSON.parse(fs.readFileSync(`${dir}/rain-${key}.json`)), n = 256, h = new Float64Array(n * n), ox = 48, oy = 64;
  d.h.forEach((r, y) => r.forEach((v, x) => h[(y + oy) * n + x + ox] = v));
  const t = Date.now(), P = makeRain(n, 4000)(h, places.find(p => p.key === key).classes), ms = Date.now() - t;
  const A = P[0].map((_, i) => P.reduce((a, m) => a + m[i], 0)), w = key === 'or' ? 0 : 1, ob = [], mo = [];
  for (const [x, y, p] of d.gauges) { const i = Math.round(x / 4 + 80 - .5) + ox, j = Math.round(64 - y / 4 - .5) + oy; let s = 0, c = 0; for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) { s += A[(j + b) * n + i + a]; c++; } ob.push(p); mo.push(s / c); }
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length, mo1 = avg(ob), m2 = avg(mo), r = avg(ob.map((v, i) => (v - mo1) * (mo[i] - m2))) / Math.sqrt(avg(ob.map(v => (v - mo1) ** 2)) * avg(mo.map(v => (v - m2) ** 2)));
  console.log(key, ob.length, 'gauges: measured mean', mo1 | 0, 'model', m2 | 0, 'correlation', r.toFixed(2), 'mean error', avg(ob.map((v, i) => Math.abs(v - mo[i]))) | 0, 'against', avg(ob.map(v => Math.abs(v - mo1))) | 0, 'for the plain mean;', ms, 'ms');
}
