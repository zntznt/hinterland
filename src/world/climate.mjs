// Real sea weather carried over our mountains. Smith and Barstad's linear model of mountain rain,
// with a budget so air cannot rain more than it holds. Research/23-climate-model.md.
import { makeFft, waves } from './fft.mjs';
const LV = 2.5e6, RV = 461.5, RD = 287, CP = 1004, GR = 9.81;
const TAU = 1000;   // s, each of two cloud delays: the published standard example
const NM = 0.005;   // 1/s, stability of moist air: same source, the weakest constant here
const es = T => 611.2 * Math.exp(17.67 * (T - 273.15) / (T - 29.65));
const moistLapse = (T, p) => { const r = .622 * es(T) / (p - es(T)); return GR * (1 + LV * r / (RD * T)) / (CP + LV * LV * r * .622 / (RD * T * T)); };

// h: heights in metres on an n x n grid of dx metres, row 0 in the north. Returns mm a month, 12 grids (or 1 if yearly).
export function makeRain(n, dx) {
  const fft = makeFft(n), k = waves(n, dx), l = waves(n, dx).map(v => -v); // rows run south
  const N = n * n, hr = new Float64Array(N), hi = new Float64Array(N), pr = new Float64Array(N), pi = new Float64Array(N), I = new Float64Array(N);
  return function rain(h, classes, months = 12) {
    for (let i = 0; i < N; i++) { hr[i] = Math.max(h[i], 0); hi[i] = 0; }
    fft(hr, hi);
    const out = Array.from({ length: months }, () => new Float64Array(N));
    for (const [mo, dir, hours, U, W, T0, lapse, P0] of classes) {
      const gam = lapse / 1000, u = -U * Math.sin(dir * Math.PI / 180), v = -U * Math.cos(dir * Math.PI / 180);
      const Hw = RV * T0 * T0 / (LV * gam), Cw = W / Hw * moistLapse(T0 - 3, 92000) / gam;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const q = y * n + x; let s = u * k[x] + v * l[y]; if (Math.abs(s) < 1e-9) s = 1e-9;
        const m2 = (NM * NM - s * s) / (s * s) * (k[x] * k[x] + l[y] * l[y]);
        // 1 - i m Hw, with m real (a wave) or imaginary (fading upward)
        let dr = 1, di = 0; if (m2 > 0) di = -Math.sign(s) * Math.sqrt(m2) * Hw; else dr = 1 + Math.sqrt(-m2) * Hw;
        // times (1 + i s tau)^2
        const a = 1 - s * s * TAU * TAU, b = 2 * s * TAU, er = dr * a - di * b, ei = dr * b + di * a, z = Cw * s / (er * er + ei * ei);
        // numerator i Cw s h
        const nr = -hi[q], ni = hr[q]; pr[q] = z * (nr * er + ni * ei); pi[q] = z * (ni * er - nr * ei);
      }
      fft(pr, pi, true);
      // spend the vapour while walking downwind
      const flux = W * U * 3600, swap = Math.abs(v) > Math.abs(u), main = swap ? -v : u, side = swap ? u : -v; // grid steps: x east, y south
      const at = swap ? (a, b) => a * n + b : (a, b) => b * n + a, fwd = main > 0, sl = side / Math.abs(main), step = dx * Math.hypot(1, sl), sum = out[mo % months];
      for (let j = 0; j < n; j++) {
        const a = fwd ? j : n - 1 - j, prev = fwd ? a - 1 : a + 1;
        for (let b = 0; b < n; b++) {
          const q = at(a, b); let lost = 0;
          if (j) {
            const src = Math.min(n - 1, Math.max(0, b - sl)), i0 = Math.min(src | 0, n - 2), w = src - i0, q0 = at(prev, i0), q1 = at(prev, i0 + 1);
            const e = z => I[z] + Math.max(0, Math.max(pr[z] * 3600 + P0, 0) - P0) * step;
            lost = e(q0) * (1 - w) + e(q1) * w;
          }
          I[q] = lost; sum[q] += Math.max(pr[q] * 3600 + P0, 0) * Math.exp(-lost / flux) * hours;
        }
      }
    }
    return out;
  };
}
// One class for each wind direction, for the long ages of erosion.
export function yearly(classes) {
  const by = new Map();
  for (const c of classes) { const a = by.get(c[1]) || [0, c[1], 0, 0, 0, 0, 0, 0], h = c[2]; a[2] += h; for (let k = 3; k < 8; k++) a[k] += c[k] * h; by.set(c[1], a); }
  return [...by.values()].map(a => a.map((v, k) => k > 2 ? v / a[2] : v));
}
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MID = [17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344];
// Sunlight at the top of the air, mm of evaporation a day (FAO 56).
export function sun(lat, m) {
  const p = lat * Math.PI / 180, j = MID[m], dr = 1 + .033 * Math.cos(2 * Math.PI * j / 365), d = .409 * Math.sin(2 * Math.PI * j / 365 - 1.39);
  const w = Math.acos(Math.max(-1, Math.min(1, -Math.tan(p) * Math.tan(d))));
  return .408 * 1440 / Math.PI * .082 * dr * (w * Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.sin(w));
}
// Possible evaporation, mm a month (Hargreaves).
export const thirst = (T, range, lat, m) => Math.max(0, .0023 * (T + 17.8) * Math.sqrt(Math.max(range, 0)) * sun(lat, m)) * DAYS[m];
// Lapse of the ground by month, C per km: measured on Oregon's wet side, 1991 to 2020; the southern half of the world is shifted six months.
const LAPSE = [5.9, 6.0, 6.2, 5.5, 4.4, 3.9, 3.1, 3.4, 4.1, 4.7, 5.6, 5.9];
export const lapse = (lat, m) => LAPSE[lat < 0 ? (m + 6) % 12 : m];
export function seaLevelTemp(place, km, m, key = 'temp') {
  const x = place.km, t = place[key]; if (km <= x[0]) return t[0][m];
  for (let i = 1; i < x.length; i++) if (km < x[i]) { const f = (km - x[i - 1]) / (x[i] - x[i - 1]); return t[i - 1][m] * (1 - f) + t[i][m] * f; }
  return t[t.length - 1][m];
}
// Runoff, mm a year: Fu's form of the Budyko curve. w = 2.6 is the original curve.
export const runoff = (P, E, w = 2.6) => { if (P <= 0) return 0; const f = E / P; return P * (Math.pow(1 + Math.pow(f, w), 1 / w) - f); };
