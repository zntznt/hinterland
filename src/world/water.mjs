// Rain, warmth, runoff, lakes and rivers on the finished ground. Research/24-water.md.
import { makeRain, thirst, seaLevelTemp, lapse, runoff } from './climate.mjs';
import { CN, CDX, toCoarse, fromCoarse, channelDepth } from './land.mjs';
export function water(f) {
  const { g, h, L, place, lem } = f, N = g.N, F = () => new Float64Array(N), rainM = makeRain(CN, CDX)(toCoarse(g, h), place.classes, 12);
  const rain = F(), temp = F(), E = F(), run = F(), lake = F();
  const months = Array.from({ length: 12 }, F);
  for (let i = 0; i < N; i++) {
    const X = g.X[i], Y = g.Y[i], km = L.ground.inland[i] / 1e3, z = Math.max(0, h[i]) / 1e3;
    for (let m = 0; m < 12; m++) { const T = seaLevelTemp(place, km, m) - lapse(place.lat, m) * z, p = fromCoarse(rainM[m], X, Y); months[m][i] = p; rain[i] += p; temp[i] += T / 12; E[i] += thirst(T, seaLevelTemp(place, km, m, 'range'), place.lat, m); }
    run[i] = runoff(rain[i], E[i]) / 1000;
  }
  lem.route(h, 0, run, f.open);
  // Hollows, highest first: one spills if more arrives than its surface loses; otherwise its lake stops where
  // the two are equal. Hollows no deeper than the channel through them are marsh, not lake.
  const own = new Int32Array(N).fill(-1), marsh = new Uint8Array(N), lakes = [];
  for (let q = lem.count - 1; q >= 0; q--) {
    const s = lem.order[q]; if (own[s] >= 0 || lem.wet[s] || lem.fill[s] - h[s] < .01) continue;
    const cells = [], todo = [s]; own[s] = lakes.length; let into = 0, from = 0;
    while (todo.length) { const i = todo.pop(); cells.push(i); if (lem.Q[i] > into) { into = lem.Q[i]; from = lem.A[i]; } for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = i % g.nx + x, b = (i / g.nx | 0) + y, j = b * g.nx + a; if (a < 0 || b < 0 || a >= g.nx || b >= g.ny || own[j] >= 0 || lem.wet[j] || lem.fill[j] - h[j] < .01 || Math.abs(lem.fill[j] - lem.fill[s]) > .1) continue; own[j] = lakes.length; todo.push(j); } }
    cells.sort((a, b) => h[a] - h[b]); const loss = cells.reduce((a, i) => a + Math.max(0, E[i] - rain[i]) / 1000, 0) / cells.length, area = g.dx * g.dx;
    const n = loss > 0 ? Math.min(cells.length, Math.floor(into / loss / area)) : cells.length, salt = n < cells.length, level = salt ? h[cells[n]] : lem.fill[s];
    lakes.push({ cells: cells.length, salt }); const deep = channelDepth(into, from), full = level - h[cells[0]] > deep;
    for (let k = 0; k < n; k++) if (full) lake[cells[k]] = level - h[cells[k]]; else marsh[cells[k]] = 1;
  }
  const flow = F(); for (let i = 0; i < N; i++) flow[i] = !lem.wet[i] ? lem.Q[i] / 31557600 : 0; // m3/s
  const width = q => 8.29 * Math.pow(q, .543); // metres at mean flow, 52 rivers, r2 0.85
  // river lines for drawing: from where a stream carries this much, down to the sea or a lake
  const rivers = []; const seen = new Uint8Array(N), least = .5;
  const heads = []; for (let q = lem.count - 1; q >= 0; q--) { const i = lem.order[q]; if (!lem.wet[i] && flow[i] >= least) heads.push(i); }
  heads.sort((a, b) => h[b] - h[a]);
  for (const s of heads) { if (seen[s]) continue; const l = []; let i = s; for (;;) { l.push([Math.round(g.X[i]), Math.round(g.Y[i]), +width(flow[i] || flow[s]).toFixed(1)]); if (seen[i] || lem.wet[i] || lem.down[i] === i) break; seen[i] = 1; i = lem.down[i]; } if (l.length > 2) rivers.push(l); }
  return { rain, temp, thirst: E, months, run, flow, lake, lakes, marsh, rivers };
}
