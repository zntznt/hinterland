// What each kind of crust does. A setting says how fast rock rises where and when, what lies under
// the ground, and what the surface looked like when the story begins. It never says what the land looks like now.
// Numbers marked gap are stand-ins until research/45-crust-numbers.md has them.
import { SHEET } from './land.mjs';
import { ROCK, num } from './numbers.mjs';

// A measured table: median and spread (standard deviation of the natural log), from research/45.
const spread = (name, median, s, unit, places) => { num(name, median, unit, 'drawn', `45: ${places}; spread ${s}`); return r => r.logn(median, s); };
const one = (name, lo, hi, unit, places) => { num(name, (lo + hi) / 2, unit, 'drawn', `45: only a range, ${lo} to ${hi}, ${places}`); return r => r.between(lo, hi); };

// A pile of beds: thickness of each formation, share of each rock and depth of the whole pile, as measured.
function pile(r, shares, bed, whole) {
  const all = Object.values(shares).reduce((a, b) => a + b), beds = [], total = whole(r); let z = 0;
  while (z < total) { let u = r.u() * all, k; for (k in shares) if ((u -= shares[k]) <= 0) break; beds.push([z += bed(r), ROCK[k]]); }
  return d => { let a = 0, b = beds.length - 1; if (d >= beds[b][0]) return null; while (a < b) { const m = (a + b) >> 1; if (beds[m][0] > d) b = m; else a = m + 1; } return beds[a][1]; };
}
// Old crust: bands of different rock along one grain, warped.
function basement(r, n, kinds, width) {
  const a = r.between(0, Math.PI), c = Math.cos(a), s = Math.sin(a), off = r.u() * 1e6, list = Array.from({ length: 64 }, () => ROCK[r.pick(kinds)]);
  return (x, y) => { const b = (x * c + y * s + 1.2 * width * n(x + off, y, 5 * width) + .3 * width * n(x, y + off, width)) / width; return list[((Math.floor(b) % 64) + 64) % 64]; };
}
// Bodies of granite that rose into the crust and cooled at depth, until they cover their measured share of it.
function stocks(r, share, size, deep) {
  const area = (SHEET.w + 2e5) * (SHEET.h + 2e5), list = []; let a = 0;
  while (a < -Math.log(1 - share) * area) { const s = size(r) * 1e6, R = Math.sqrt(s / Math.PI); a += s; list.push([r.between(-1e5, SHEET.w + 1e5), r.between(-1e5, SHEET.h + 1e5), R, deep * r.u(), r.between(1, 1.8), r.between(0, Math.PI)]); }
  return (x, y) => { let best = 1e9; for (const [X, Y, R, top, e, t] of list) { const p = x - X, q = y - Y, u = p * Math.cos(t) + q * Math.sin(t), v = -p * Math.sin(t) + q * Math.cos(t), k = Math.hypot(u / e, v * e) / R; if (k < 1) best = Math.min(best, top + 2000 * k * k); } return best; };
}
function coast(r, n) {
  const a = r.between(-.6, .6), xc = r.between(.12, .5) * SHEET.w, yc = SHEET.h / 2, c = Math.cos(a), s = Math.sin(a);
  const inland = (x, y) => (x - xc) * c + (y - yc) * s + 14e3 * n(x, y, 9e4) + 5e3 * n(x + 3e5, y, 3e4);
  const along = (x, y) => -(x - xc) * s + (y - yc) * c;
  return { inland, along, axis: { x: xc, y: yc, c, s } };
}
const sea = u => u > -80e3 ? -100 * (-u / 80e3) - .5 : Math.max(-3000, -100.5 + (u + 80e3) * .04); // measured shelf, then the slope
// Works everything out once for the points of a grid.
const lay = S => {
  S.on = g => {
    const rise = new Float64Array(g.N), depth = new Float64Array(g.N), base = [], top = new Float64Array(g.N).fill(1e9), inland = new Float64Array(g.N);
    for (let i = 0; i < g.N; i++) { const x = g.X[i], y = g.Y[i]; rise[i] = S.riseAt(x, y); depth[i] = S.depth(x, y); base[i] = S.base(x, y); top[i] = S.body(x, y); inland[i] = S.inland(x, y); }
    return { rise, inland, rock: (i, d) => { const z = d + depth[i]; return z < 0 ? S.skin : S.beds(z) || (d > top[i] ? ROCK.granite : base[i]); } };
  };
  return S;
};
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const M = {
  edgeAge: spread('age of a rifted edge', 101e6, .5, 'yr', '78 margins'), edgeHigh: one('height of the plateau at the break', 500, 1300, 'm', 'Brazil'),
  platformBed: spread('formation on a platform', 14, 1.48, 'm', '3,890 formations'), platformAll: spread('whole cover of a platform', 880, 1.13, 'm', '107 columns'),
  oldBody: spread('granite body, old crust', 607, 1.49, 'km2', '20 bodies'),
  lift: spread('rise of a colliding belt', 594e-6, .95, 'm/yr', '63 studies; erosion, taken as equal to rise'), liftWithin: .75, crash: spread('years since a collision began', 52e6, .6, 'yr', '12 belts'), belt: one('width of a colliding belt', 65e3, 350e3, 'm', '4 belts'),
  thrust: spread('length of a thrust', 93e3, .58, 'm', '78 thrusts, Zagros'), gap: spread('space between thrusts', 15e3, .9, 'm', 'Caucasus'), foldBed: spread('formation in a foreland', 50, 1.29, 'm', '546 formations'), oldBed: spread('formation in a folded belt', 49, 1.51, 'm', '2,616 formations'), oldAll: spread('whole column of a folded belt', 4250, .54, 'm', '64 columns'),
  arcLift: spread('rise of a volcanic arc', 69e-6, 1.23, 'm/yr', '31 studies, mostly Andes; erosion, taken as equal to rise'), vents: spread('mean gap between live volcanoes', 39e3, .57, 'm', '15 arcs'), band: spread('width of the volcano band', 59e3, .35, 'm', '15 arcs'), live: spread('life of one volcano', 1.5e6, .99, 'yr', '74 volcanoes'),
  arcBed: spread('formation in an arc', 195, 1.66, 'm', '801 formations'), arcAll: spread('whole column in an arc', 3165, .87, 'm', '83 columns'), arcBody: spread('granite body, arc', 288, 1.23, 'km2', '16 bodies'),
};
num('height of a volcano', 1160, 'm', 'drawn', '45: 404 cones, spread .45'); num('width of a volcano', 9100, 'm', 'drawn', '45: 404 cones, spread .54, goes with height at .69');

// Old, cold crust whose edge was torn open into a new sea.
export function riftedEdge(r, n) {
  const c = coast(r, n), high = M.edgeHigh(r), years = M.edgeAge(r);
  const base = basement(r, n, ['gneiss', 'gneiss', 'greenstone', 'quartzite', 'slate'], r.between(9e3, 22e3)), body = stocks(r, .52, M.oldBody, 1500);
  const cover = pile(r, { limestone: 42, sandstone: 19, shale: 26 }, M.platformBed, M.platformAll), tilt = r.between(-2, 3) / 1000, ta = r.between(0, 6.28);
  const depth = (x, y) => 300 + (x * Math.cos(ta) + y * Math.sin(ta)) * tilt + 250 * n(x, y, 12e4);
  return lay({ name: 'rifted edge of old crust', key: 'riftedEdge', Te: r.between(40e3, 90e3), years, ...c, high,
    first: (x, y) => { const u = c.inland(x, y); return u < 0 ? sea(u) : high * (1 - .25 * smooth(0, 3.5e5, u)) + 25 * n(x, y, 2e4) + 8 * n(x, y, 5e3); },
    riseAt: () => 0, depth, beds: cover, body, base, skin: ROCK.sandstone });
}
// Two pieces of crust pushing together now. The belt is a stack of thrusts, each lifting its own range:
// most where the fault slips most, in its middle, and less away from it.
export function collision(r, n) {
  const c = coast(r, n), years = Math.min(72e6, M.crash(r)), U = M.lift(r), wide = M.belt(r), from = r.between(5e3, 45e3), faults = [];
  for (let u = from; u < from + wide; u += M.gap(r)) for (let v = -5e5 + 1e5 * r.u(); v < 5e5;) { const L = M.thrust(r); faults.push([u, v + L / 2, L / 2, r.logn(1, M.liftWithin)]); v += L * r.between(.8, 1.1); }
  const reach = 15e3, lift = (x, y) => { const u = c.inland(x, y), v = c.along(x, y); let s = 0; for (const [a, b, l, k] of faults) { const d = (u - a) / reach, e = (v - b) / l; if (Math.abs(e) < 1 && d > -1.5 && d < 4) s += k * Math.sqrt(1 - e * e) * (d < 0 ? Math.exp(-((d / .25) ** 2)) : Math.exp(-d)); } return s; };
  let mean = 0, m = 0; for (let v = -2e5; v < 2e5; v += 9e3) for (let u = from; u < from + wide; u += 3e3) { const a = c.axis; mean += lift(a.x + u * a.c - v * a.s, a.y + u * a.s + v * a.c); m++; } mean /= m; // so the belt as a whole rises at the measured rate
  const beds = pile(r, { limestone: 30, sandstone: 20, shale: 39 }, M.oldBed, M.oldAll), body = stocks(r, .1, M.arcBody, 6000), base = basement(r, n, ['gneiss', 'slate', 'slate', 'quartzite', 'greenstone'], 1e4);
  const L = Math.max(6e3, 15.8e3 + 5.3e3 * r.normal()), fold = (x, y) => { const u = c.inland(x, y); return 750 * Math.sin(2 * Math.PI * (u / L + .35 * n(x, y, 5e4))) * (.6 + .6 * n(x + 1e5, y, 4e4)) * smooth(from - 2e4, from, u) * (1 - smooth(from + wide, from + wide + 6e4, u)); };
  return lay({ name: 'two crusts colliding', key: 'collision', Te: r.between(15e3, 30e3), years, ...c,
    first: (x, y) => { const u = c.inland(x, y); return u < 0 ? sea(u) : 15 + 60 * smooth(0, 4e5, u) + 12 * n(x, y, 2e4) + 5 * n(x, y, 5e3); },
    riseAt: (x, y) => U * lift(x, y) / mean, depth: fold, beds, body, base, skin: ROCK.youngSand });
}
// Sea floor sinking under the coast, and a line of volcanoes above it.
export function arc(r, n) {
  const c = coast(r, n), years = r.between(12e6, 30e6), U = M.arcLift(r), line = r.between(90e3, 190e3), ridge = r.between(15e3, 35e3), gap = M.vents(r), band = M.band(r);
  const beds = pile(r, { limestone: 2, youngSand: 32, clay: 31, lava: 26 }, M.arcBed, M.arcAll), base = basement(r, n, ['greenstone', 'slate', 'granite'], 12e3), body = stocks(r, .3, M.arcBody, 3000);
  const S = lay({ name: 'volcanic arc', key: 'arc', Te: r.between(12e3, 30e3), years, ...c, line,
    first: (x, y) => { const u = c.inland(x, y); return u < 0 ? sea(u) : 10 + 250 * smooth(5e4, 2e5, u) + 12 * n(x, y, 2e4) + 5 * n(x, y, 5e3); },
    riseAt: (x, y) => { const u = c.inland(x, y), v = c.along(x, y); return 2 * U * (1.1 * Math.exp(-(((u - ridge) / 17e3) ** 2)) + Math.exp(-(((u - line) / 45e3) ** 2))) * (.8 + .5 * n(v, 1e5, 7e4)) - U * .5 * Math.exp(-(((u - (ridge + line) / 2) / 25e3) ** 2)); },
    depth: (x, y) => c.inland(x, y) < line - 4e4 ? 0 : 1e5, beds, body, base, skin: ROCK.youngSand });
  // Volcanoes are born at random along the band, as studies of 16 arcs found, often enough that as many are
  // alive at once as in real arcs. What is left standing is up to the rivers.
  const long = 1e6, a = c.axis; let next = 0;
  S.burst = (t, span, h, lava, g) => {
    for (; next < t + span; next += -Math.log(1 - r.u()) * 1.5e6 * gap / long) {
      const v = (r.u() - .5) * long, u = line + r.normal() * band / 4, x0 = a.x + u * a.c - v * a.s, y0 = a.y + u * a.s + v * a.c, z1 = r.normal(), z2 = .69 * z1 + Math.sqrt(1 - .69 ** 2) * r.normal(), H = 1160 * Math.exp(.45 * z1), R = 9100 / 2 * Math.exp(.54 * z2);
      if (x0 < -g.margin || y0 < -g.margin || x0 > SHEET.w + g.margin || y0 > SHEET.h + g.margin) continue;
      for (let i = 0; i < g.N; i++) { const d = Math.hypot(g.X[i] - x0, g.Y[i] - y0) / R; if (d < 1) { const z = H * (1 - d) ** 1.5; h[i] += z; lava[i] += z; } }
    }
  };
  return S;
}
num('shapes of the rising ground, bend stiffness, coast wiggle, widths of old rock bands, depth of granite tops', 0, '', 'gap', 'chosen by eye in settings.mjs until sourced');
