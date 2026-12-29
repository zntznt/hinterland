// Check: rock is neither made nor lost. What leaves the land must be in the lakes, the plains or the sea.
import { makeLem, scatter } from '../../src/world/lem.mjs';
import { channelDepth } from '../../src/world/land.mjs';
const nx = 60, ny = 60, dx = 1500, N = nx * ny, { far } = scatter(nx, ny, dx), gate = new Uint8Array(N), h = new Float64Array(N), rise = new Float64Array(N), rock = new Float64Array(N).fill(5e-9);
for (let i = 0; i < N; i++) { const x = i % nx, y = i / nx | 0; h[i] = x < 5 ? -10 : 300 + 20 * x - 260 * Math.exp(-((x - 30) ** 2 + (y - 30) ** 2) / 60); if (!x) gate[i] = 1; }
const lem = makeLem({ nx, ny, dx, far, gate, bed: channelDepth }), sum = () => h.reduce((a, b) => a + b, 0) * dx * dx, start = sum(); let out = 0;
for (let t = 0; t < 200; t++) { lem.step(h, 2e4, { rise, rock }); for (let i = 0; i < N; i++) out += lem.sedIn[i]; }
const moved = out, err = (sum() + moved - start) / moved;
console.log(`moved ${(moved / 1e9).toFixed(0)} km3, unaccounted ${(100 * err).toFixed(3)}%`); if (!(Math.abs(err) < .01)) { console.error('FAIL: rock made or lost'); process.exit(1); }
