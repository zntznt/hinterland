// Water under the ground. Part of the rain soaks in, flows through the beds that are really there, and comes out in valleys,
// rivers, lakes and the sea. Aquifers, springs, wells and rivers that last the summer all follow. Research/24-water.md, 47-groundwater.md.
import { NUM, num } from './numbers.mjs';
// How easily water passes, log10 of m2 (Gleeson and others 2011, printed in de Graaf and others 2015, table 1), and the share of a
// river that comes from the ground on that rock (24: US medians for hard rock, Thames basin for sand and clay).
const WAY = { granite: [-14.1, .56], gneiss: [-14.1, .59], slate: [-14.1, .59], quartzite: [-14.1, .59], greenstone: [-14.1, .59], lava: [-12.5, .61], limestone: [-11.8, .49], sandstone: [-12.5, .72], youngSand: [-12.5, .72], shale: [-16.5, .24], clay: [-14, .24], loose: [-13, .41] };
const M2_TO_M_A_YEAR = 1000 * 9.81 / 1.3e-3 * 31557600; // weight of water over its stickiness at 10 C
const MARSH = num('water table under a marsh, no deeper than', .25, 'm', 'measured', 'Fan and others 2013 (Science), wetlands of the world');
const CUT = [0, 5, 10, 20, 40, 70, 110, 160, 220, 300, 400, 500]; // technical: depths at which the beds are read, down to the thickest aquifers measured
const tight = z => -14 - 3.2 * Math.log10(z / 1000); // rock closes under its own weight (Ingebritsen and Manning 1999)
export const ease = (key, z) => Math.pow(10, Math.min(WAY[key][0], tight(z))) * M2_TO_M_A_YEAR;

// Finds the resting height of water: what soaks in, less what flows off to the neighbours, with nothing standing above the ground.
// T: metres squared a year. held: cells whose water is kept at `top`. Coarse grids first, because water levels reach far.
export function settle(nx, ny, dx, T, soak, top, held, H, sweeps = 260) {
  if (nx > 16 && ny > 16) {
    const a = (nx + 1) >> 1, b = (ny + 1) >> 1, F = () => new Float64Array(a * b), t = F(), s = F(), p = F(), q = new Uint8Array(a * b), g = F();
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const c = y * a + x; let l = 0, any = 0, kept = 0; for (let k = 0; k < 4; k++) { const i = Math.min(ny - 1, 2 * y + (k >> 1)) * nx + Math.min(nx - 1, 2 * x + (k & 1)); l += Math.log(T[i] + 1e-9) / 4; s[c] += soak[i] / 4; p[c] += top[i] / 4; g[c] += H[i] / 4; if (held[i]) { any++; kept += top[i]; } } t[c] = Math.exp(l); if (any > 1) { q[c] = 1; p[c] = kept / any; } }
    settle(a, b, dx * 2, t, s, p, q, g, sweeps);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x, c = (y >> 1) * a + (x >> 1); H[i] = held[i] ? top[i] : Math.min(top[i], g[c]); }
  }
  const mid = (a, b) => 2 * a * b / (a + b + 1e-12);
  for (let n = 0; n < sweeps; n++) for (let k = 0; k < H.length; k++) {
    const i = n & 1 ? H.length - 1 - k : k; if (held[i]) { H[i] = top[i]; continue; }
    const x = i % nx, y = i / nx | 0; let w = 0, s = soak[i] * dx * dx, c;
    if (x) { c = mid(T[i], T[i - 1]); w += c; s += c * H[i - 1]; } if (x < nx - 1) { c = mid(T[i], T[i + 1]); w += c; s += c * H[i + 1]; }
    if (y) { c = mid(T[i], T[i - nx]); w += c; s += c * H[i - nx]; } if (y < ny - 1) { c = mid(T[i], T[i + nx]); w += c; s += c * H[i + nx]; }
    if (w > 0) H[i] = Math.min(top[i], H[i] + 1.8 * (s / w - H[i])); // 1.8: technical, only speeds it up
  }
  return H;
}
// What comes out of the ground (above 0) or goes in from a river (below 0) at each cell, cubic metres a year.
export function out(nx, ny, dx, T, soak, H) {
  const o = new Float64Array(H.length), mid = (a, b) => 2 * a * b / (a + b + 1e-12);
  for (let i = 0; i < H.length; i++) { o[i] += soak[i] * dx * dx; const x = i % nx; for (const j of [x < nx - 1 ? i + 1 : -1, i + nx < H.length ? i + nx : -1]) if (j >= 0) { const f = mid(T[i], T[j]) * (H[i] - H[j]); o[i] -= f; o[j] += f; } }
  return o;
}
// Share of its mean flow a river still carries in its lowest weeks (flow passed 95% of days), by the share that comes from the ground: 24, 670 US basins.
const LOW = [[.2, .001], [.275, .003], [.4, .02], [.5, .07], [.6, .14], [.7, .25], [.8, .45]];
export const lowest = b => { if (b <= LOW[0][0]) return LOW[0][1]; for (let k = 1; k < LOW.length; k++) if (b <= LOW[k][0]) { const [a, u] = LOW[k - 1], [c, v] = LOW[k]; return u * Math.pow(v / u, (b - a) / (c - a)); } return .45; };

export function groundwater(f, W) {
  const { g, h, L, lem } = f, { nx, ny, dx, N } = g, F = () => new Float64Array(N), soak = F(), top = F(), held = new Uint8Array(N), T = F(), C = CUT.map(() => new Float32Array(N)), buried = new Float32Array(N).fill(-1), share = F();
  for (let i = 0; i < N; i++) {
    const l = L.loose[i] > 1 ? L.loose[i] : 0, v = L.lava[i], at = z => z < l ? 'loose' : z < l + v ? 'lava' : L.ground.rock(i, L.gone[i] + z - l - v).key;
    for (let k = CUT.length - 2, seal = false; k >= 0; k--) { const z = (CUT[k] + CUT[k + 1]) / 2; C[k][i] = C[k + 1][i] + ease(at(z), z) * (CUT[k + 1] - CUT[k]); }
    for (let k = 0, seal = false; k < CUT.length - 1; k++) { const z = (CUT[k] + CUT[k + 1]) / 2, w = WAY[at(z)][0]; if (w <= -14) seal = true; else if (seal && w >= -12.5) { buried[i] = CUT[k]; break; } }
    const wet = lem.wet[i], key = L.kind(i).key; share[i] = WAY[key][1]; top[i] = wet ? 0 : h[i] + (W.lake[i] || 0); soak[i] = wet || W.lake[i] ? 0 : W.run[i] * WAY[key][1]; if (wet || W.lake[i]) held[i] = 1;
  }
  const under = d => { for (let i = 0; i < N; i++) { const z = Math.min(499, Math.max(0, d ? d[i] : 0)); let k = 0; while (CUT[k + 1] <= z) k++; const q = (z - CUT[k]) / (CUT[k + 1] - CUT[k]); T[i] = C[k][i] * (1 - q) + C[k + 1][i] * q + 1e-3; } };
  // a river wider than 10 m (as de Graaf and others) keeps the ground beside it full, as long as it has the water to give
  const river = new Uint8Array(N), dry = new Uint8Array(N), H = Float64Array.from(top), deep = F(); for (let i = 0; i < N; i++) river[i] = !held[i] && 8.29 * Math.pow(W.flow[i], .543) >= 10 ? 1 : 0;
  let o, low, part;
  for (let round = 0; round < 4; round++) {
    under(round ? deep : null); const hold = held.map((v, i) => v || (river[i] && !dry[i]) ? 1 : 0); settle(nx, ny, dx, T, soak, top, hold, H, round ? 120 : 260); o = out(nx, ny, dx, T, soak, H);
    for (let i = 0; i < N; i++) deep[i] = top[i] - H[i];
    // down each river: its lowest flow, less what the ground takes back
    // A stream lasts the summer on what the ground gives it, and where water lies deep it sinks into its own bed as fast as the ground lets it.
    const m = F(), b = F(), lost = F(), fed = F(); low = F(); part = F();
    for (let q = lem.count - 1; q >= 0; q--) { const i = lem.order[q], d = lem.down[i]; if (lem.wet[i]) continue; m[i] += W.run[i]; b[i] += W.run[i] * share[i]; if (hold[i] && !held[i] && o[i] < 0) lost[i] -= o[i] / 31557600; part[i] = m[i] ? b[i] / m[i] : 0;
      fed[i] += o[i] / 31557600; if (!hold[i] && deep[i] > .01) fed[i] -= Math.min(8.29 * Math.pow(Math.max(0, W.flow[i]), .543), dx) * dx * ease(L.kind(i).key, 1) / 31557600; fed[i] = Math.max(0, fed[i]);
      low[i] = Math.min(fed[i], lowest(part[i]) * W.flow[i]); if (river[i] && W.flow[i] <= lost[i]) dry[i] = 1; if (d !== i) { m[d] += m[i]; b[d] += b[i]; lost[d] += Math.min(lost[i], W.flow[i]); fed[d] += fed[i]; } }
  }
  let astray = 0; for (let i = 0; i < N; i++) if (!held[i] && !(river[i] && !dry[i]) && (deep[i] > .01 || o[i] < 0)) astray += Math.abs(o[i]); // where nothing should come out or go in: what the solver has not settled yet
  under(null); const strong = Float32Array.from(T, v => v / 365.25), spring = F(); for (let i = 0; i < N; i++) if (!held[i] && !river[i] && deep[i] < .01 && o[i] > 0) spring[i] = o[i] / 31557600; // m2 a day; m3 a second
  for (let i = 0; i < N; i++) if (W.marsh[i] && deep[i] > MARSH) W.marsh[i] = 0; // water over deep ground water soaks away
  return { H, deep, strong, buried, spring, low, soak, out: o, T, held, astray };
}
// How a place gets drinking water all year, best first: 1 river, lake or spring in reach on foot; 2 a well a simple pump can lift from;
// 3 a deep well; 4 only a drilled well with an engine; 5 salt. need: m3 a second for the smallest village worth the name.
export function reach(f, W, G) {
  const { g, lem } = f, { nx, N } = g, a = new Uint8Array(N), n = Math.round(NUM.carryWater / g.dx), good = i => !W.brine[i] && ((W.lake[i] > 0) || G.low[i] >= NUM.village || G.spring[i] >= NUM.village);
  const near = new Uint8Array(N); for (let i = 0; i < N; i++) if (good(i) && !lem.wet[i]) for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const j = i + y * nx + x; if (j >= 0 && j < N && Math.abs(j % nx - i % nx) <= n) near[j] = 1; }
  for (let i = 0; i < N; i++) if (!lem.wet[i] && !W.lake[i]) a[i] = near[i] ? 1 : W.brine[i] ? 5 : G.deep[i] <= NUM.suck ? 2 : G.deep[i] <= NUM.dug ? 3 : 4;
  return a;
}
