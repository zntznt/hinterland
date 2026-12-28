// Check: the water table against the textbook answer for a strip of land between two canals, H = R x (L - x) / 2T, and that no water is lost.
import assert from 'node:assert/strict';
import { settle, out, ease, lowest } from '../../src/world/groundwater.mjs';
const nx = 201, ny = 121, dx = 500, N = nx * ny, T = new Float64Array(N).fill(2e4), soak = new Float64Array(N).fill(.05), held = new Uint8Array(N), top = new Float64Array(N).fill(1e6);
for (let i = 0; i < N; i++) if (i % nx === 0 || i % nx === nx - 1) { held[i] = 1; top[i] = 0; }
const H = settle(nx, ny, dx, T, soak, top, held, new Float64Array(N)), mid = H[60 * nx + 100], L = 200 * dx, right = .05 * (L / 2) ** 2 / (2 * 2e4);
const o = out(nx, ny, dx, T, soak, H); let drained = 0; for (let i = 0; i < N; i++) if (held[i]) drained += o[i];
console.log(`middle ${mid.toFixed(0)} m, textbook ${right.toFixed(0)} m; drained ${(100 * drained / (.05 * N * dx * dx)).toFixed(1)}% of what soaked in`);
assert(Math.abs(mid / right - 1) < .03 && Math.abs(drained / (.05 * N * dx * dx) - 1) < .03);
assert(ease('limestone', 10) > 100 * ease('granite', 10) && ease('sandstone', 450) < ease('sandstone', 100) && lowest(.8) > lowest(.3));
