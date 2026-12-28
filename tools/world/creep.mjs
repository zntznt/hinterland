// Check: creeping mud is neither made nor lost, and lies smoother after.
import assert from 'node:assert/strict';
import { makeGrid, makeSea } from '../../src/world/land.mjs';
const g = makeGrid(6000), N = g.N, sum = a => a.reduce((x, y) => x + y, 0), h = Float64Array.from({ length: N }, (_, i) => -800 + 200 * Math.sin(i * 7.3)), wet = new Uint8Array(N).fill(1), loose = new Float64Array(N).fill(500), gate = new Uint8Array(N);
for (let i = 0; i < N; i++) if (i % 11 === 0) { wet[i] = 0; h[i] = 50; } gate[1] = 1;
const rough = () => { let s = 0; for (let i = 1; i < N; i++) if (wet[i] && wet[i - 1]) s += Math.abs(h[i] - h[i - 1]); return s; }, a = sum(h), r = rough(), dry = h[11]; makeSea(g, gate)(h, new Float64Array(N), loose, wet, 0, 5e5);
console.log('height sum', a.toFixed(3), '>', sum(h).toFixed(3), 'roughness', r | 0, '>', rough() | 0);
assert(Math.abs(sum(h) - a) < 1e-6 * Math.abs(a)); assert(rough() < .5 * r); assert(h[11] === dry);
