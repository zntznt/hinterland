// Compare retained sediment and report the shape separately. The largest
// load is the observed boundary flux in the pre-fix 311/nz world.
import { pathToFileURL } from 'node:url';
import { makeSea } from '../../src/world/land.mjs';
import { scatter } from '../../src/world/lem.mjs';
const nx = 300, ny = 200, dx = 1500, N = nx * ny, F = () => new Float64Array(N), far = scatter(nx, ny, dx).far, YEARS = 3.6e6, e = 100 * nx + nx - 1;
export function delta(rate, steps, rounds = 2, most = 1) {
  const gate = new Uint8Array(N), into = { A: F() }, h = F(), wet = new Uint8Array(N).fill(1), loose = F(), add = F(); for (let y = 0; y < ny; y++) gate[y * nx] = 1; for (let i = 0; i < N; i++) h[i] = -150 - (nx - i % nx) * .5; into.A[e] = 1;
  const first = h.slice(), spread = makeSea({ nx, ny, N, dx, far }, gate, into), t0 = Date.now(); let kept = 0, full = 0, run = 0;
  for (let t = 0; t < steps; t++) { add.fill(0); add[e] = rate * YEARS / steps; const b = h.slice(); spread(h, add, loose, wet, 0, YEARS / steps, wet, rounds, most); for (let i = 0; i < N; i++) loose[i] = Math.max(0, loose[i] + h[i] - b[i]); }
  for (let i = 0; i < N; i++) { kept += (h[i] - first[i]) * dx * dx; if (h[i] > -20) full++; } while (run < nx - 1 && h[e - run] > -20) run++;
  return { kept: kept / (rate * YEARS), full, run: run * dx / 1e3, ms: Date.now() - t0 };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const rate of [1e6, 5e6, 147055325]) {
    const a = delta(rate, 6, 2, 16), b = delta(rate, 192);
    const extent = v => v.run === (nx - 1) * dx / 1000 ? 'reaches boundary' : v.run + ' km';
    console.log(rate, 'm3/yr, coarse vs fine: retained', a.kept, b.kept,
      'cells above -20 m', a.full, b.full, 'reach', extent(a), extent(b));
    if (!(Math.abs(a.kept - b.kept) < .1)) throw new Error('the length of step changes retention');
    if (a.full !== b.full || a.run !== b.run) console.warn('Retention alone cannot establish shape convergence.');
  }
}
