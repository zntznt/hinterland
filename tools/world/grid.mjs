// Does the land depend on the size of the cells? Same land grown at 3, 1.5 and 0.75 km.
import { makeLem, climb, THETA } from '../../src/world/lem.mjs';
const W = 240e3, H = 180e3, K = 0.00366e-6 * 2, n = 2.3;
// bumps that belong to the place, not to the cell: value noise on a fixed 6 km lattice
const hash = (x, y) => { let t = Math.imul(x * 374761393 + y * 668265263 ^ 0x5bd1e995, 1274126177); t ^= t >>> 15; return (Math.imul(t, 2246822519) >>> 0) / 4294967296; };
const noise = (x, y) => { x /= 6000; y /= 6000; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t); return (hash(a, b) * (1 - f(u)) + hash(a + 1, b) * f(u)) * (1 - f(v)) + (hash(a, b + 1) * (1 - f(u)) + hash(a + 1, b + 1) * f(u)) * f(v); };
const pct = (a, p) => { a = Float64Array.from(a).sort(); return a[Math.min(a.length - 1, a.length * p | 0)]; };
export function grow(dx, U, T, steps, L = 0.7, R = 0.6, every = 4) {
  const nx = Math.round(W / dx), ny = Math.round(H / dx), N = nx * ny, h = new Float64Array(N), rise = new Float64Array(N), rock = new Float64Array(N).fill(K * L), run = new Float64Array(N).fill(R), dt = T / steps;
  for (let i = 0; i < N; i++) { const x = (i % nx + .5) * dx, y = ((i / nx | 0) + .5) * dx; h[i] = x < 30e3 ? -1e4 : 1 + 20 * noise(x, y); rise[i] = x < 30e3 ? 0 : U * dt; }
  const m = makeLem({ nx, ny, dx, n });
  for (let t = 0; t < steps; t++) m.step(h, dt, { rise, rock, runoff: run, keep: t % every > 0 });
  m.route(h, 0, run);
  const ks = new Float64Array(N), top = new Float64Array(N);
  for (let i = 0; i < N; i++) { const b = m.down[i]; ks[i] = b === i ? 0 : Math.max(0, (h[i] - Math.max(h[b], 0)) / m.len[i]) * Math.pow(m.A[i], THETA); top[i] = h[i] + climb(ks[i], dx * dx); }
  return { nx, ny, dx, h, top, ks, m };
}
export function blocks(r, a, km = 12e3) { const f = Math.round(km / r.dx), out = []; for (let y = 0; y + f <= r.ny; y += f) for (let x = Math.ceil(30e3 / km) * f; x + f <= r.nx; x += f) { let s = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += a[(y + j) * r.nx + x + i]; out.push(s / f / f); } return out; }
if (process.argv[1].endsWith('grid.mjs')) for (const [name, U, T, st] of [['balance, 0.3 mm a year, 40 My', 3e-4, 4e7, 300], ['young, 0.1 mm a year, 10 My', 1e-4, 1e7, 200]]) {
  console.log(name);
  for (const dx of [3000, 1500, 750]) {
    const t = Date.now(), r = grow(dx, U, T, st), land = i => i % r.nx * dx >= 30e3, L = [...r.h.keys()].filter(land);
    const ks = pct(L.map(i => r.ks[i]), .5), riv = L.filter(i => r.m.A[i] > 2e8), q = p => pct(L.map(i => r.h[i]), p), z = p => pct(L.map(i => r.top[i]), p), mid = blocks(r, r.h), mt = blocks(r, r.top), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    console.log(String(dx).padStart(5), 'cells median', q(.5) | 0, 'max', q(1) | 0, '| big rivers median', pct(riv.map(i => r.h[i]), .5) | 0, 'p90', pct(riv.map(i => r.h[i]), .9) | 0, '| 12 km block mean', avg(mid) | 0, '| with climb: median', z(.5) | 0, 'max', z(1) | 0, 'block', avg(mt) | 0, '| ks', ks.toFixed(0), 'climb', climb(ks, dx * dx) | 0, '|', Date.now() - t, 'ms');
  }
}
