// The land: crust, time, water and weather. Nothing here says where a mountain or a valley goes.
// A setting raises rock at measured speeds; rivers fed by the drawn sky cut it; the crust bends
// under what is left. Metres, years. Row 0 is the north edge.
import { makeLem, makeEven, scatter, climb, THETA } from './lem.mjs';
import { makeFft, waves } from './fft.mjs';
import { makeRain, yearly, thirst, seaLevelTemp, lapse, runoff } from './climate.mjs';
import { stream, bumps } from './rng.mjs';
import { NUM, ROCK, SEA, num } from './numbers.mjs';

export const SHEET = { w: 483.2e3, h: 302e3 };      // the size of the map, fixed by the owner
const MARGIN = 78e3, CELL = 1500;                   // technical: ground grown beyond the sheet; size of a cell
export const CN = 256, CDX = 4000;                  // technical: the weather grid, 1,024 km square
const N_EXP = 2.3, G = 1;
// Depth of a river's channel, full to the banks: the flood of a middling year, then its depth.
export const channelDepth = (Q, A) => NUM.depth * Math.pow(NUM.flood * Math.pow(A / 1e6, NUM.floodArea) * Math.pow(Q / A * 1000, NUM.floodRain), NUM.depthPower);
const F64 = n => new Float64Array(n);

export function makeGrid(dx, margin = MARGIN) {
  const nx = Math.round((SHEET.w + 2 * margin) / dx), ny = Math.round((SHEET.h + 2 * margin) / dx), { px, py, far } = scatter(nx, ny, dx), N = nx * ny;
  for (let i = 0; i < N; i++) { px[i] -= margin; py[i] -= margin; }
  // which weather cell each point lies in; weather cells beyond the ground copy the nearest edge
  const bin = new Int32Array(N), copy = new Int32Array(CN * CN), fade = F64(CN * CN), cx = X => Math.floor((X + (CN * CDX - SHEET.w) / 2) / CDX), cy = Y => Math.floor((Y + (CN * CDX - SHEET.h) / 2) / CDX);
  for (let i = 0; i < N; i++) bin[i] = cy(py[i]) * CN + cx(px[i]);
  const x0 = cx(-margin) + 1, x1 = cx(SHEET.w + margin) - 1, y0 = cy(-margin) + 1, y1 = cy(SHEET.h + margin) - 1;
  for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) {
    const a = Math.min(x1, Math.max(x0, x)), b = Math.min(y1, Math.max(y0, y)); copy[y * CN + x] = b * CN + a;
    fade[y * CN + x] = Math.max(0, 1 - Math.max(Math.abs(x - a), Math.abs(y - b)) * CDX / 120e3); // technical: the Fourier grid wraps round, so far ground sinks to nothing first
  }
  return { nx, ny, dx, N, margin, far, bin, copy, fade, X: px, Y: py };
}
// Means over weather cells.
export function toCoarse(g, h, out = F64(CN * CN)) {
  const s = F64(CN * CN), c = F64(CN * CN); for (let i = 0; i < g.N; i++) { s[g.bin[i]] += h[i]; c[g.bin[i]]++; }
  for (let i = 0; i < CN * CN; i++) { const q = g.copy[i]; out[i] = c[q] ? s[q] / c[q] * g.fade[i] : 0; }
  return out;
}
// Reads the weather grid at a point.
export function fromCoarse(a, X, Y) {
  const x = Math.min(CN - 1.001, Math.max(0, (X + (CN * CDX - SHEET.w) / 2) / CDX - .5)), y = Math.min(CN - 1.001, Math.max(0, (Y + (CN * CDX - SHEET.h) / 2) / CDX - .5)), a0 = x | 0, b0 = y | 0, u = x - a0, v = y - b0, q = b0 * CN + a0;
  return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + CN] * (1 - u) + a[q + CN + 1] * u) * v;
}
// Reads scattered ground at a point: the nine nearest cells, close ones counting most.
export function reader(g) {
  return (X, Y, ...as) => {
    const cx = Math.min(g.nx - 2, Math.max(1, Math.floor((X + g.margin) / g.dx))), cy = Math.min(g.ny - 2, Math.max(1, Math.floor((Y + g.margin) / g.dx))), out = as.map(() => 0); let W = 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const j = (cy + b) * g.nx + cx + a, d = ((g.X[j] - X) ** 2 + (g.Y[j] - Y) ** 2) / (g.dx * g.dx), w = Math.max(0, 1 - d / 2.2) ** 2 / (d + .02); W += w; for (let k = 0; k < as.length; k++) out[k] += w * as[k][j]; }
    for (let k = 0; k < as.length; k++) out[k] /= W; return out;
  };
}

// How the crust bends under a load of rock (metres of rock added or removed). Returns metres downward.
function makeBend(Te) {
  const fft = makeFft(CN), k = waves(CN, CDX), D = NUM.young * Te ** 3 / (12 * (1 - NUM.poisson ** 2)), re = F64(CN * CN), im = F64(CN * CN);
  return load => {
    re.set(load); im.fill(0); fft(re, im);
    for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) { const q = y * CN + x, kk = k[x] ** 2 + k[y] ** 2, z = NUM.crust * 9.81 / (NUM.mantle * 9.81 + D * kk * kk); re[q] *= z; im[q] *= z; }
    fft(re, im, true); return re;
  };
}
// Under the sea, after Shobe and others 2022: waves loosen the bed in shallow water, and what rivers and
// waves carry settles over a long distance, not at all on steep ground. Same form as the river law.
//   dh/dt = -K e^(-depth/z) S + (carried/width) (1 - (S/Sc)^2) / L
// Mud cannot settle above the water: what finds no room goes on. What reaches the edge is lost to the deep ocean.
export function makeSea(g, gate) {
  const { nx, ny, N, dx, far } = g, s = dx * dx, bed = makeLem({ nx, ny, dx, far }), Qs = F64(N), DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], w = F64(8);
  const even = makeEven(nx, ny);
  return (h, add, loose, wet, sea, years, mud = wet) => { // add: cubic metres arriving at each cell
    bed.route(h, -1e9, null, gate); const { order, down, len, fill, count } = bed;
    for (let q = 0; q < count; q++) { // low to high: waves, solved with the ground below already moved
      const i = order[q], b = down[i]; Qs[i] = add[i]; if (!wet[i] || b === i) continue;
      const c = years * NUM.wave * Math.exp((h[i] - sea) / NUM.waveDepth) / len[i], cut = Math.min(loose[i], Math.max(0, h[i] - h[b]) * c / (1 + c)); // only loose ground: cliffs are not cut yet
      h[i] -= cut; Qs[i] += cut * s;
    }
    for (let q = count - 1; q >= 0; q--) { // high to low: settle, and hand the rest to every lower neighbour by its slope
      const i = order[q]; if (!wet[i] || down[i] === i || !Qs[i]) continue;
      const x = i % nx, y = i / nx | 0; let top = h[i]; for (let k = 0; k < 8; k++) { const a = x + DX[k], b = y + DY[k]; if (a >= 0 && b >= 0 && a < nx && b < ny) top = Math.max(top, h[b * nx + a]); }
      const S = Math.max(0, (fill[i] - fill[down[i]]) / len[i]), drop = Math.min((top - h[i]) * s, /* mud never piles higher than where it slid from */ Qs[i] * Math.min(1, dx / NUM.carry) * Math.max(0, 1 - (S / NUM.bypass) ** 2), Math.max(0, sea + .01 - h[i]) * s);
      h[i] += drop / s; let left = Qs[i] - drop, W = 0;
      for (let k = 0; k < 8; k++) { w[k] = 0; const a = x + DX[k], b = y + DY[k]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const j = b * nx + a; if (wet[j] && fill[j] < fill[i]) W += w[k] = (fill[i] - fill[j]) / far[i * 8 + k]; }
      if (W) for (let k = 0; k < 8; k++) if (w[k]) Qs[i + DY[k] * nx + DX[k]] += left * w[k] / W;
    }
    const k = NUM.creep * years / s; even(h, (i, j) => mud[i] && mud[j] && loose[h[i] > h[j] ? i : j] > 1 ? k : 0); // mud creeps down the bed until it lies smooth
  };
}

function layers(g, S, still, since) { // what has been laid down and taken away, and what rock that leaves on top
  const { N } = g, gone = F64(N), loose = F64(N), lava = F64(N), ground = S.on(g, still, since);
  return {
    gone, loose, lava, ground,
    settle(h, before, rise) { for (let i = 0; i < N; i++) { const d = h[i] - before[i] - rise[i]; if (d > 0) loose[i] += d; else { let c = -d; const a = Math.min(c, loose[i]); loose[i] -= a; c -= a; const b = Math.min(c, lava[i]); lava[i] -= b; gone[i] += c - b; } } },
    kind: i => loose[i] > 1 ? ROCK.loose : lava[i] > 1 ? ROCK.lava : ground.rock(i, gone[i]),
  };
}

const weigh = v => v > 0 ? v : v * (1 - NUM.water / NUM.crust); // ground under water is partly held up by it
// How fast each point rises at this moment: the sum of everything then going on.
// A belt pushed up grows heavy: its rise fades as the weight of its broad height nears the force that pushes it.
const room = (z, most) => Math.max(0, 1 - Math.max(0, z) / most);
function spreadOver(a, wide) { // mean over a square of that width
  const r = Math.max(1, Math.round(wide / CDX / 2)); for (const [p, q] of [[1, CN], [CN, 1]]) { const o = Float64Array.from(a); for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) { let s = 0; for (let d = -r; d <= r; d++) s += o[y * q + ((x + d + CN) % CN) * p]; a[y * q + x * p] = s / (2 * r + 1); } }
  return a;
}
const wider = (g, h) => spreadOver(toCoarse(g, h.map(v => Math.max(0, v))), NUM.crustDeep); // forces even out over about the depth of the crust
function rising(ground, t, out, g, broad, wide) { // wide: only what moves the neighbouring country too
  if (!ground.rises) { out.set(ground.rise); return; }
  out.fill(0); for (const e of ground.rises) if (t >= e.from && t <= e.to && (!wide || e.wide)) for (let i = 0; i < out.length; i++) if (e.U[i]) out[i] += e.held && broad ? e.U[i] * room(fromCoarse(broad, g.X[i], g.Y[i]), e.held) : e.U[i];
}
// Slip on a fault moves rock, it makes none: where a block drops, the crust is lighter and floats back up, its neighbours with it.
// Over wide country the drops and climbs even out; how wide is up to the stiffness of the plate.
const float = (rises, g, bend) => rises.map(e => e.faults ? Float64Array.from(bend(toCoarse(g, e.U)), v => v * NUM.mantle / NUM.crust) : null);
const settleFaults = (rises, back, g) => rises.forEach(e => { if (back[e.k]) for (let i = 0; i < g.N; i++) e.U[i] -= fromCoarse(back[e.k], g.X[i], g.Y[i]); });
// Where rivers may leave over a land edge: its low points, as the neighbouring country's rivers would be.
function doors(g, h, gate) {
  const { nx, ny } = g, open = new Uint8Array(g.N), ring = []; for (let x = 0; x < nx; x++) ring.push(x); for (let y = 1; y < ny; y++) ring.push(y * nx + nx - 1); for (let x = nx - 2; x >= 0; x--) ring.push((ny - 1) * nx + x); for (let y = ny - 2; y > 0; y--) ring.push(y * nx);
  const n = ring.length, reach = Math.round(45e3 / g.dx); for (let k = 0; k < n; k++) { const i = ring[k]; if (gate[i]) continue; let low = true; for (let d = -reach; d <= reach && low; d++) if (h[ring[(k + d + n) % n]] < h[i]) low = false; if (low) open[i] = 1; }
  return open;
}

// A river leaving over a land edge still has to reach the sea. Its bed at the edge: raised by u a year, cut by the river's own law with
// the fall spread evenly over the way that is left. Solved for the new height, so it stands at any length of step.
const OUT = num('way from a land edge to the sea', SHEET.w, 'm', 'gap', 'as far again as the sheet is wide');
function leave(h, u, K, Q, dt) { const f = z => z - h - u * dt + dt * K * Math.pow(Math.pow(Q, THETA) * z / OUT, N_EXP); let a = 0, b = Math.max(1, h + u * dt); if (f(0) >= 0) return -h; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return b - h; }

export function growLand(seed, place, setting, { log = () => {}, dx = CELL, steps = 800, every = 4, stop = steps } = {}) {
  const g = makeGrid(dx), { nx, ny, N } = g, T0 = Date.now(), S = setting(stream(seed, 'setting'), bumps(seed), place), L = layers(g, S), U = F64(N);
  const h = Float64Array.from({ length: N }, (_, i) => S.first(g.X[i], g.Y[i])), gate = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const x = i % nx, y = i / nx | 0; if ((x === 0 || y === 0 || x === nx - 1 || y === ny - 1) && h[i] <= 0) gate[i] = 1; }
  const open = doors(g, h, gate);
  const lem = makeLem({ nx, ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth }), spread = makeSea(g, gate);
  const W = F64(N), rise = F64(N), rock = F64(N), run = F64(N).fill(.5), before = F64(N), bent = F64(N), first = Float64Array.from(h), brought = F64(N);
  const rain = makeRain(CN, CDX), year = yearly(place.classes), bend = makeBend(S.Te), dt = S.years / steps, erode = NUM.K * (1 + G), last = F64(CN * CN), move = F64(CN * CN);

  const back = float(L.ground.rises || [], g, bend); settleFaults(L.ground.rises || [], back, g);

  // weather every so often: rain on the land as it now stands, and what is left after evaporation
  function sky(hh, gg, ground, out) {
    const P = rain(toCoarse(gg, hh), year, 1)[0];
    for (let i = 0; i < gg.N; i++) {
      const p = fromCoarse(P, gg.X[i], gg.Y[i]); let E = 0; const km = ground.inland[i] / 1e3, z = Math.max(0, hh[i]) / 1e3;
      for (let m = 0; m < 12; m++) E += thirst(seaLevelTemp(place, km, m) - lapse(place, m) * z, seaLevelTemp(place, km, m, 'range'), place.lat, m);
      out[i] = Math.max(.001, runoff(p, E) / 1000);
    }
  }
  let broad = null;
  for (let t = 0; t < stop; t++) {
    const keep = t % every > 0;
    if (t % (steps / 8) === 0) sky(h, g, L.ground, run);
    if (!keep) for (let i = 0; i < N; i++) rock[i] = erode * L.kind(i).weak;
    rising(L.ground, (t + .5) * dt, U, g, broad); rising(L.ground, (t + .5) * dt, W, g, null, true);
    for (let i = 0; i < N; i++) if (gate[i]) U[i] = 0; else if (open[i]) U[i] = leave(h[i], W[i], rock[i] / (1 + G), lem.Q[i], dt) / dt; // the way out rises with the country around it and is cut down by its river
    for (let i = 0; i < N; i++) { rise[i] = U[i] * dt + bent[i]; before[i] = h[i]; }
    lem.step(h, dt, { rise, rock, runoff: run, keep, open });
    L.settle(h, before, rise);
    for (let i = 0; i < N; i++) if (lem.wet[i]) brought[i] += lem.sedIn[i];
    if (t % every === every - 1) {
      before.set(h); rise.fill(0); spread(h, brought, L.loose, lem.wet, 0, dt * every); L.settle(h, before, rise); brought.fill(0);
      if (S.burst) S.burst(t * dt, dt * every, h, L.lava, g);
      const load = toCoarse(g, h.map((v, i) => weigh(v) - weigh(first[i]))), sunk = bend(load); // ground under water is partly held up by it
      for (let i = 0; i < CN * CN; i++) { move[i] = -(sunk[i] - last[i]) / every; last[i] = sunk[i]; }
      for (let i = 0; i < N; i++) bent[i] = fromCoarse(move, g.X[i], g.Y[i]);
      broad = wider(g, h);
    }
  }
  log(`${S.name}: ${steps} steps in ${Date.now() - T0} ms`);
  return { g, h, L, S, sky, lem, place, seed, erode, broad, back };
}

// The last act at a finer grain: valleys the coarse grid could not hold, then the ice-age sea falls and returns.
export function finish(w, dx = 604, { log = () => {}, polish = 30 } = {}) {
  const T0 = Date.now(), { S, place } = w, g = makeGrid(dx, 30e3), { nx, ny, N } = g, begin = S.years * (1 - NUM.polish), L = layers(g, S, false, begin), h = F64(N), run = F64(N), rock = F64(N), rise = F64(N), before = F64(N), look = reader(w.g), gate = new Uint8Array(N);
  const wetf = F64(w.g.N); for (let i = 0; i < w.g.N; i++) wetf[i] = w.lem.wet[i];
  for (let i = 0; i < N; i++) { const [a, b, c, d, e] = look(g.X[i], g.Y[i], w.h, w.L.gone, w.L.loose, w.L.lava, wetf); h[i] = a; L.gone[i] = b; L.loose[i] = c; L.lava[i] = d; const x = i % nx, y = i / nx | 0; if (x === 0 || y === 0 || x === nx - 1 || y === ny - 1) { if (h[i] <= 0 && e > .5) gate[i] = 1; } }
  settleFaults(L.ground.rises || [], w.back, g); const open = doors(g, h, gate), now = F64(N); rising(L.ground, begin, now, g, w.broad); for (let i = 0; i < N; i++) if (open[i] || gate[i]) now[i] = 0;
  w.sky(h, g, L.ground, run);
  const lem = makeLem({ nx, ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth }), spread = makeSea(g, gate), brought = F64(N);
  // the crust goes on answering here as it did in growth: the push fades under a heavy belt, and the ground bends under the change in load
  const bend = makeBend(S.Te), sag = () => Float64Array.from(bend(toCoarse(g, h.map(weigh)))), bent = F64(N); let was = sag(), since = 0, clock = begin, broad = w.broad;
  const answer = () => {
    const is = sag(), move = is.map((v, i) => (was[i] - v) / since); was = is; since = 0; broad = wider(g, h); rising(L.ground, Math.min(S.years, clock), now, g, broad); // the last stretch of history again, on finer ground
    for (let i = 0; i < N; i++) { bent[i] = fromCoarse(move, g.X[i], g.Y[i]); if (open[i] || gate[i]) now[i] = 0; }
  };
  let mud; const act = (years, steps, sea) => {
    const dt = years / steps;
    for (let t = 0; t < steps; t++) {
      for (let i = 0; i < N; i++) { rock[i] = w.erode * L.kind(i).weak; rise[i] = (now[i] + bent[i]) * dt; before[i] = h[i]; }
      lem.step(h, dt, { rise, rock, runoff: run, sea, open }); L.settle(h, before, rise);
      for (let i = 0; i < N; i++) brought[i] = lem.wet[i] ? lem.sedIn[i] : 0;
      before.set(h); rise.fill(0); spread(h, brought, L.loose, lem.wet, sea, dt, mud); L.settle(h, before, rise);
      clock += dt; if ((since += dt) >= S.years / 200 * .99) answer(); // as often as in growth
    }
  };
  const gone = L.gone.slice(); act(S.years * NUM.polish, polish, 0); const worn = L.gone.map((v, i) => (v - gone[i]) / (S.years * NUM.polish)); mud = lem.wet.slice(); // the sea draws back, but its bed is still soft mud and goes on creeping
  for (let k = SEA.length - 1; k; k--) act(1000, 1, SEA[k - 1]);
  w.sky(h, g, L.ground, run); lem.route(h, 0, run, open);
  log(`finished at ${dx} m in ${Date.now() - T0} ms`);
  return { g, h, run, L, lem, S, place, open, gate, broad, worn };
}
// A finished land takes a minute to grow and a moment to read back: these few layers are all of it.
export const KEPT = ['h', 'run', 'open', 'gate', 'worn', 'gone', 'loose', 'lava'];
export const keep = f => ({ ...Object.fromEntries(KEPT.map(k => [k, f[k] || f.L[k]])), memory: f.lem.memory });
export function revive(seed, place, setting, dx, kept) {
  const g = makeGrid(dx, 30e3), S = setting(stream(seed, 'setting'), bumps(seed), place), L = layers(g, S, true), { h, run, open, gate, worn } = kept; for (const k of ['gone', 'loose', 'lava']) L[k].set(kept[k]);
  const lem = makeLem({ nx: g.nx, ny: g.ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth }); lem.route(h, 0, run, open); lem.memory = kept.memory;
  return { g, h, run, L, lem, S, place, open, gate, worn };
}
export { climb, THETA };
