// Soil, wild plants and what a grain crop could give, from one monthly water account. Research/25-soils-yields.md.
import { NUM } from './numbers.mjs';
// water a metre of soil holds, mm: the middle of the measured range for sand, loam and clay (FAO 56). Which rock makes which soil is textbook knowledge.
const SAND = 80, LOAM = 155, CLAY = 160, HOLD = { quartzite: SAND, sandstone: SAND, youngSand: SAND, granite: LOAM, gneiss: LOAM, slate: LOAM, loose: LOAM, greenstone: CLAY, lava: CLAY, limestone: CLAY, shale: CLAY, clay: CLAY };
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// Crops: warmth to sow, warmth below which nothing grows, sum of day-degrees to ripen, kg of water for a kg of plant, share that is grain.
export const CROPS = { wheat: [5, 0, 1600, 507, .37], maize: [14, 5, 1600, 369, .4] };

// How deep the soil lies: rock turns to soil more slowly the deeper it is buried, and slopes lose it. worn: m a year; age: years it has had.
export function depth(worn, age, rain) {
  const made = NUM.soilDry * Math.pow(Math.max(1, rain) / NUM.soilDryRain, Math.log(NUM.soilWet / NUM.soilDry) / Math.log(1e4 / NUM.soilDryRain)); // wet rock rots faster
  const steady = worn > 0 ? Math.log(made / worn) / NUM.soilFade : Infinity, young = Math.log(1 + NUM.soilFade * made * age) / NUM.soilFade;
  return Math.max(0, Math.min(steady, young));
}
// One place through the year until it repeats: P rain, E thirst of the air (both mm a month), T warmth, W water the soil can hold.
export function year(P, E, T, W, use = new Float64Array(12)) {
  let S = W, leach = 0;
  for (let y = 0; y < 6; y++) { leach = 0; for (let m = 0; m < 12; m++) {
    if (P[m] >= E[m]) { use[m] = E[m]; S += P[m] - E[m]; if (S > W) { leach += S - W; S = W; } }
    else { const d = W > 0 ? S * (1 - Math.exp(-(E[m] - P[m]) / W)) : 0; S -= d; use[m] = P[m] + d; }
  } }
  return leach;
}
// The most grain water allows, t/ha as sold: the best month to sow, with no frost and warmth enough to ripen.
export function grain(use, E, T, [sow, base, need, thirst, share]) {
  let best = 0;
  for (let s = 0; s < 12; s++) { if (T[s] < sow) continue;
    let heat = 0, w = 0, e = 0, d = 0;
    for (let k = 0; k < 9 && heat < need; k++) { const m = (s + k) % 12; if (T[m] < sow) break; const h = Math.max(0, T[m] - base) * DAYS[m], f = Math.min(1, (need - heat) / h); heat += h * f; w += use[m] * f; e += E[m] * f; d += DAYS[m] * f; }
    if (heat >= need - 1e-6) best = Math.max(best, share * 10 * Math.max(0, w - NUM.bareSoil) / (thirst * e / d / NUM.akron) / .85);
  }
  return best;
}
// Growth of wild plants, t/ha a year, by warmth or water, whichever is short (Miami model).
export const growth = (T, P) => 30 * Math.min(1 / (1 + Math.exp(1.315 - .119 * T)), 1 - Math.exp(-.000664 * P));
// Most ground trees can cover, share (Sankaran 2005, 854 African places), up to where the warm season is too short for them.
export const trees = (P, warm) => Math.min(1, Math.max(0, .14 * P - 14.2) / 80) * Math.min(1, Math.max(0, (warm - 5) / 2));

export function soils(f, W) {
  const { g, L, S } = f, N = g.N, F = () => new Float32Array(N), o = { deep: F(), holds: F(), leach: F(), grow: F(), tree: F(), wheat: F(), maize: F(), cold: F(), steep: F() }, P = new Float64Array(12), E = new Float64Array(12), T = new Float64Array(12), use = new Float64Array(12), age = S.years * NUM.polish;
  for (let i = 0; i < N; i++) {
    if (f.lem.wet[i] || W.lake[i]) continue;
    for (let m = 0; m < 12; m++) { P[m] = W.months[m][i]; E[m] = W.months[m + 12][i]; T[m] = W.months[m + 24][i]; }
    o.cold[i] = Math.min(...T); o.deep[i] = Math.min(NUM.roots, depth(f.worn[i], age, W.rain[i]) + L.loose[i]); const hold = o.holds[i] = o.deep[i] * HOLD[L.kind(i).key];
    o.leach[i] = year(P, E, T, hold, use); o.grow[i] = growth(W.temp[i], W.rain[i]); o.tree[i] = trees(W.rain[i], W.warm[i]) * Math.min(1, o.deep[i] / .3);
    { const x = i % g.nx; let s = 0; for (const j of [x ? i - 1 : i, x < g.nx - 1 ? i + 1 : i, i >= g.nx ? i - g.nx : i, i + g.nx < N ? i + g.nx : i]) if (j !== i) s = Math.max(s, Math.abs(f.h[i] - f.h[j]) / Math.hypot(g.X[i] - g.X[j], g.Y[i] - g.Y[j])); o.steep[i] = Math.atan(s) * 180 / Math.PI; }
    if (o.steep[i] <= NUM.plough && !W.marsh[i]) { // wheat stands two days under water and is lost soon after five (lysimeter trials, 48): no grain in marsh until someone drains it
      o.wheat[i] = grain(use, E, T, CROPS.wheat); o.maize[i] = grain(use, E, T, CROPS.maize); }
  }
  return o;
}
