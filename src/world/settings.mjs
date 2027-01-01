import {bolivia} from './bolivia.mjs';
import {metricLine} from './distance.mjs';
import {matchMarker} from './marker.mjs';
import {buildCone} from './edifice.mjs';
import {totals} from './records.mjs';
import {reservoir} from './supply.mjs';
import {section,budget} from './shortening.mjs';
// What each kind of crust does. A setting says how fast rock rises where and when, what lies under
// the ground, and what the surface looked like when the story begins. It never says what the land looks like now.
// Numbers marked gap are stand-ins until research/45-crust-numbers.md has them.
import { SHEET, CN, CDX } from './land.mjs';
import { ROCK, NUM, num } from './numbers.mjs';
import { stream } from './rng.mjs';
import { strata, field, sag, floor, DEEPEST } from './beds.mjs';

// A measured table: median and spread (standard deviation of the natural log), from research/45.
const spread = (name, median, s, unit, places) => { num(name, median, unit, 'drawn', `45: ${places}; spread ${s}`); return r => r.logn(median, s); };
const one = (name, lo, hi, unit, places) => { num(name, (lo + hi) / 2, unit, 'drawn', `45: only a range, ${lo} to ${hi}, ${places}`); return r => r.between(lo, hi); };

// A pile of beds: thickness of each formation, share of each rock and depth of the whole pile, as measured.
function pile(r, shares, bed, whole) {
  const all = Object.values(shares).reduce((a, b) => a + b), beds = [], total = whole(r); let z = 0;
  while (z < total) { let u = r.u() * all, k; for (k in shares) if ((u -= shares[k]) <= 0) break; beds.push([z += bed(r), ROCK[k]]); }
  const at = d => { let a = 0, b = beds.length - 1; if (d >= beds[b][0]) return null; while (a < b) { const m = (a + b) >> 1; if (beds[m][0] > d) b = m; else a = m + 1; } return beds[a][1]; };
  at.list = beds; return at;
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
  liftWithin: .75, crash: spread('years since a collision began', 52e6, .6, 'yr', '12 belts'), belt: one('width of a colliding belt', 65e3, 350e3, 'm', '4 belts'),
  thrust: spread('length of a thrust', 93e3, .58, 'm', '78 thrusts, Zagros'), gap: spread('space between thrusts', 15e3, .9, 'm', 'Caucasus'), foldBed: spread('formation in a foreland', 50, 1.29, 'm', '546 formations'), oldBed: spread('formation in a folded belt', 49, 1.51, 'm', '2,616 formations'), oldAll: spread('whole column of a folded belt', 4250, .54, 'm', '64 columns'),
  vents: spread('mean gap between live volcanoes', 39e3, .57, 'm', '15 arcs'), band: spread('width of the volcano band', 59e3, .35, 'm', '15 arcs'), live: spread('life of one volcano', 1.5e6, .99, 'yr', '74 volcanoes'),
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
  const c = coast(r, n), years = Math.min(72e6, M.crash(r)), skip = r.normal(), wide = M.belt(r), from = r.between(5e3, 45e3), faults = [];
  for (let u = from; u < from + wide; u += M.gap(r)) for (let v = -5e5 + 1e5 * r.u(); v < 5e5;) { const L = M.thrust(r); faults.push([u, v + L / 2, L / 2, r.logn(1, M.liftWithin)]); v += L * r.between(.8, 1.1); }
  const reach = 15e3, lift = (x, y) => { const u = c.inland(x, y), v = c.along(x, y); let s = 0; for (const [a, b, l, k] of faults) { const d = (u - a) / reach, e = (v - b) / l; if (Math.abs(e) < 1 && d > -1.5 && d < 4) s += k * Math.sqrt(1 - e * e) * (d < 0 ? Math.exp(-((d / .25) ** 2)) : Math.exp(-d)); } return s; };
  const beds = pile(r, { limestone: 30, sandstone: 20, shale: 39 }, M.oldBed, M.oldAll), body = stocks(r, .1, M.arcBody, 6000), base = basement(r, n, ['gneiss', 'slate', 'slate', 'quartzite', 'greenstone'], 1e4);
  const L = Math.max(6e3, 15.8e3 + 5.3e3 * r.normal()), fold = (x, y) => { const u = c.inland(x, y); return 750 * Math.sin(2 * Math.PI * (u / L + .35 * n(x, y, 5e4))) * (.6 + .6 * n(x + 1e5, y, 4e4)) * smooth(from - 2e4, from, u) * (1 - smooth(from + wide, from + wide + 6e4, u)); };
  // The simple setting uses elliptical tips rather than triangular slip.
  const cap=budget(stream(r.seed,'belt budget'));
  const draw=stream(r.seed,'restoration fallback');
  const speed=Math.min(cap.rate,1000*draw.between(...draw.pick(Object.values(totals)))/years);
  const scale=v=>{
    let vertical=0;
    for(const [,m,l,k] of faults){
      const e=(v-m)/l;
      if(Math.abs(e)<1)vertical+=k*Math.sqrt(1-e*e);
    }
    return vertical?speed*DIP/Math.sqrt(1-DIP*DIP)/vertical:0;
  };
  return lay({ cap, name: 'two crusts colliding', key: 'collision', Te: r.between(15e3, 30e3), years, ...c,
    first: (x, y) => { const u = c.inland(x, y); return u < 0 ? sea(u) : 15 + 60 * smooth(0, 4e5, u) + 12 * n(x, y, 2e4) + 5 * n(x, y, 5e3); },
    riseAt: (x, y) => lift(x, y) * scale(c.along(x,y)), depth: fold, beds, body, base, skin: ROCK.youngSand });
}
// Sea floor sinking under the coast, and a line of volcanoes above it.
export function arc(r, n) {
  const c = coast(r, n), years = r.between(12e6, 30e6);
  // Keep the random positions of vents and rock draws after retiring free uplift.
  r.normal();
  const line = r.between(90e3, 190e3);
  r.u(); // retired ridge offset
  const gap = M.vents(r), band = M.band(r);
  const beds = pile(r, { limestone: 2, youngSand: 32, clay: 31, lava: 26 }, M.arcBed, M.arcAll), base = basement(r, n, ['greenstone', 'slate', 'granite'], 12e3), body = stocks(r, .3, M.arcBody, 3000);
  const S = lay({ name: 'volcanic arc', key: 'arc', Te: r.between(12e3, 30e3), years, ...c, line,
    first: (x, y) => { const u = c.inland(x, y); return u < 0 ? sea(u) : 10 + 250 * smooth(5e4, 2e5, u) + 12 * n(x, y, 2e4) + 5 * n(x, y, 5e3); },
    riseAt: () => 0,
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

// ---- A land with a past -------------------------------------------------------------------------
// No region has had one thing happen to it. Each land gets a run of events, oldest first, each with its own
// direction, place and age; later ones break, bury and lift what earlier ones left:
//   an old belt, long worn down > a rift that failed > the tearing open of the sea > what is going on today.
// Swells and sags of the plate decide where the old rocks are bared and where they lie under flat beds.
const H = {
  // How high a belt can stand is set by the push that holds it up: about 1 km of broad height for each TN/m (Dielforder and Hampel 2021).
  pushMeet: spread('push behind colliding crusts', 2.29, 0.50, 'TN/m', 'Dielforder and Hampel 2021: 2.6, give or take 1.4, worked out from friction and depth of the fault, not from heights'),
  swell: num('width of the mantle\'s swells', 1e6, 'm', 'measured', 'Hoggard and others 2016, 2,120 places at sea: about 1,000 km'), heave: num('height of the mantle\'s swells, standard deviation', 650 * (1 - NUM.water / NUM.mantle), 'm', 'derived', 'Hoggard and others 2017: 650 to 710 m at sea, where water weighs the floor down; on land the same push gives this'),
  seaOld: num('sea level 80 million years ago', 170, 'm', 'measured', 'Muller and others 2008: 170 m, range 85 to 270; New Jersey alone gives 75 to 110'), oldStands: num('how much higher an old folded belt floats', (39.7 - 38.8) * 1e3 * (1 - NUM.crust / NUM.mantle), 'm', 'derived', '22: its crust is 39.7 km thick against 38.8'),
  broad: one('rise of the ground between belts, in a pulse', 30e-6, 60e-6, 'm/yr', 'Roberts and others 2012, Colorado Plateau; Westaway 2002 gives hundreds of metres since the middle Pliocene elsewhere'), pulse: one('length of a pulse', 5e6, 30e6, 'yr', 'Roberts and others 2012: 30, 20 and 5 million years'),
  oldCrust: num('share of land on old still crust', .49, '', 'measured', '22: shield and platform; little uplift there, Bridgland and Westaway 2008'),
  oldAge: spread('years since the old belt formed', 380e6, .35, 'yr', '30 belts'), oldWide: one('width of the old belt', 160e3, 400e3, 'm', '3 belts, cut to the sheet'),
  riftLong: one('length of one stretch of a rift', 120e3, 260e3, 'm', '4 rifts'), riftWide: one('width of a rift', 30e3, 52e3, 'm', '3 rifts'), fault: spread('length of a normal fault', 38e3, .85, 'm', '619 faults'), faultGap: spread('space between normal faults', 25e3, .78, 'm', 'East Africa, Basin and Range'), slip: spread('slip of a normal fault', .17e-3, .88, 'm/yr', '174 faults'),
};
num('of shores with something colliding, share where crusts meet and not sea floor', .4, '', 'derived', '22: active collision 4% of continental crust, arcs 6%');
num('drop of a fault for its length', .03, 'm', 'measured', '45: .03 L^.92, 4,035 faults, R2 .85'); num('years a rift is active', 32e6, 'yr', 'drawn', '45: one case'); num('share of shores with nothing colliding', .66, '', 'gap', 'about 105,000 km of quiet shore against 55,000 km of active; general knowledge');
num('faults outside rifts as closely set as inside them, half of them following the old grain', 0, '', 'gap', '45 has no count for plains'); num('turn of one event against the last; share of slip that lifts', 0, '', 'gap', 'chosen until sourced');

num('how fault wiggles shrink with their length: half as long, 2^-.8 as wide', .8, '', 'measured', 'Candela and others 2009, 2012: exponent .8 across the slip, the same for the ground breaks of earthquakes; the width at the longest wiggle is still a gap');
const rough = (n, x, y, wide, long) => { let s = 0; for (; long > 2e3; long /= 2, wide *= 2 ** -.8) s += wide * n(x, y, long); return s; };
const DIP = num('lift of a thrust for each metre it slips', .5, '', 'derived', 'sine of 30 degrees, the angle at which rock with ordinary friction breaks when pushed (Anderson)'); num('slip of a thrust for its length', .03, 'm', 'measured', 'the law of pulled-apart faults, .03 L^.92; thrusts measured one by one give 1% to 2.3% of their length, the same range');
// Slip fades evenly from the middle of a fault to its tips (Manighetti and others 2001, Afar: a linear taper, not the ellipse of theory).
const fade = e => Math.max(0, 1 - Math.abs(e));
const crosses = (a, b) => { const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), [p, q] = a, [u, v] = b; return side(p, q, u) !== side(p, q, v) && side(u, v, p) !== side(u, v, q); };

// A line across the sheet that bends as real belts do. across: metres to its right; along: metres down it.
function belt(r, n, angle, off) {
  const c = Math.cos(angle), s = Math.sin(angle), x0 = SHEET.w / 2 + off * c, y0 = SHEET.h / 2 + off * s, k = r.normal() / 1.6e6, o = r.u() * 1e7;
  return (x, y) => { const a = (x - x0) * c + (y - y0) * s, v = -(x - x0) * s + (y - y0) * c; return [a + k * v * v + 34e3 * n(v + o, o, 1.7e5) + rough(n, v + o, a + o, 9e3, 5e4), v]; };
}
// The first setting draw on a planned active margin is its inherited age.
export const marginYears=seed=>Math.min(140e6,M.edgeAge(stream(seed,'setting')));
export function past(r, n, place, plan, distances=plan?.coastal?'all':'legacy') {
  const cap=budget(stream(plan?.seed??r.seed,'belt budget'));
  const shortening=plan?.uncappedControl?null:(plan?.shortening??cap.rate);
  const marginAngle=plan?.margin?stream(plan.seed,'margin orientation').between(-.75,.75):undefined;
  const turn = () => r.between(0, Math.PI), oldA = marginAngle === undefined ? turn() : marginAngle + (plan.angles?.interior ?? 0)*Math.PI/180, wide = SHEET.w, eps = [], inheritedAge = Math.min(140e6, M.edgeAge(r)), years = plan?.coastal ? plan.minimumYears : Math.max(plan?.minimumYears ?? 0, inheritedAge), names = [], widths = [];
  // 1. the old belt, its folds and granites
  const OB = belt(r, n, oldA, (plan?.margin ? r.between(.05,.5) : r.between(-.45, .45)) * wide), oldW = H.oldWide(r), fL = 14.5e3 * r.between(.76, 1.24);
  const inOld = (x, y) => { const [a] = OB(x, y); return Math.abs(a) < oldW / 2 ? Math.min(1, (oldW / 2 - Math.abs(a)) / 15e3) : 0; };
  const own = stream(oldW | 0, 'beds'), foldBeds = strata(own, 'fold', 9000); pile(r, { limestone: 30, sandstone: 20, quartzite: 9, shale: 39, lava: 1 }, M.oldBed, r => 9000); // ponytail: the old draws are still made, so each land keeps its shape
  const fold = (x, y) => { const [a, v] = OB(x, y), w = inOld(x, y), core = Math.exp(-((a / (oldW * .22)) ** 2)); return 4200 + w * (3000 * Math.sin(2 * Math.PI * (a / fL + .5 * n(v, a, 9e4))) * (.55 + .5 * n(x, y, 6e4)) + 7000 * core); }; // deep rocks bared in its middle
  // 2. the ground under everything: blocks of old crust, each with its own grain
  const kinds = Array.from({ length: 4 }, () => [0, 0, 0].map(() => floor(own))), bases = kinds.map(k => basement(r, n, k, r.between(5e3, 16e3)));
  const seeds = Array.from({ length: 14 }, () => [r.between(-1e5, wide + 1e5), r.between(-1e5, SHEET.h + 1e5), r.u() * 4 | 0]);
  const block = (x, y) => { const X = x + 3e4 * n(x, y, 8e4), Y = y + 3e4 * n(x + 5e5, y, 8e4); let b = 1e18, k = 0; for (const [a, c, q] of seeds) { const d = (X - a) ** 2 + (Y - c) ** 2; if (d < b) { b = d; k = q; } } return k; };
  const oldBody = stocks(r, .31, M.oldBody, 3000);
  // 3. flat beds laid over the worn stump, thick in the sags, absent on the swells
  pile(r, { limestone: 42, sandstone: 19, shale: 26 }, M.platformBed, r => 4000); M.platformAll(r);
  const cover = strata(own, 'flat', DEEPEST), swell = field(n, own, 'thick'), lid = (x, y) => sag(swell.share(swell.at(x, y)));
  // rifts: stretches set side by side, each a set of tilted blocks
  const rift = (angle, off, from, to, label, random = r, axis) => {
    const r = random, B = axis ?? belt(r, n, angle, off), F = [], w = H.riftWide(r); names.push(label);
    for (let v = -4e5; v < 4e5;) { const L = H.riftLong(r), step = r.normal() * 22e3, side = r.u() < .5 ? 1 : -1; for (let a = -w / 2; a < w / 2; a += Math.max(7e3, H.faultGap(r))) for (let q = 0; q < L;) { const l = Math.min(L, H.fault(r)); F.push([a + step, v + q + l / 2, l / 2, Math.min(H.slip(r), .03 * l ** .92 / (to - from)), side]); // a fault stops at the drop its length allows
      q += l * .9; } v += L; }
    eps.push({ faults: true, from, to, U: (x, y) => { const [a, v] = B(x, y); let s = 0; for (const [b, m, l, k, side] of F) { const e = (v - m) / l, d = (a - b) * side; if (Math.abs(e) < 1) s += k * fade(e) * (d > 0 ? .3 * Math.exp(-d / 9e3) : -.7 * Math.exp(d / 11e3)); } return s; } });
    return B;
  };
  // 4. the sea tears open, along stretches of rift thrown sideways from each other
  const shoreA = marginAngle ?? r.between(-.75, .75), xs = r.between(.1, .42) * wide, cs = Math.cos(shoreA), ss = Math.sin(shoreA), cuts = []; { let v = -6e5; while (v < 6e5) { const L = H.riftLong(r) * r.between(.4, 1); cuts.push([v, r.normal() * 26e3, r.normal() * .16]); v += L; } }
  const label = (x, y) => {
    const a = (x - xs) * cs + (y - SHEET.h / 2) * ss, v = -(x - xs) * ss + (y - SHEET.h / 2) * cs + 9e3 * n(x, y, 4e4); let k = 0; while (k < cuts.length - 1 && cuts[k + 1][0] < v) k++;
    const at = q => { const c = cuts[Math.max(0, Math.min(cuts.length - 1, q))]; return c[1] + (v - c[0]) * c[2]; }, e = k < cuts.length - 1 ? smooth(cuts[k + 1][0] - 14e3, cuts[k + 1][0], v) : 0;
    return a - (at(k) * (1 - e) + at(k + 1) * e) + rough(n, x, y, 10e3, 6e4);
  };
  // The zero line is inherited. Only its metric, not the random draws,
  // changes. Extend the line past both the land and the weather grid.
  const shore = distances==='all' ? metricLine(label,wide/2,SHEET.h/2,CN*CDX,604,0) : null;
  const inland = !shore ? label : (x,y)=>Math.sign(label(x,y))*shore(x,y);
  M.edgeHigh(r); // ponytail: old draw kept, so the rest of the land stays the same
  if (!plan?.margin) rift(oldA + .35 * r.normal(), r.between(-.1, .55) * wide, years * .02, Math.min(years * .8, 32e6), 'a failed rift'); // rifts follow old belts
  // Crust under strain breaks into blocks: faults of measured length and spacing, each dropping or lifting as much as its length allows,
  // most of them along the old grain. Pulled apart, one side mostly drops; pushed, one side mostly climbs.
  const breaks = (from, to, firm) => {
    const F = [], pulled = r.u() < .5, main = r.u() < .5 ? oldA : turn(), space = H.faultGap(r), m = 1e5, count = (wide + 2 * m) * (SHEET.h + 2 * m) / (Math.max(8e3, space) * 38e3);
    for (let q = 0; q < count; q++) { const l = Math.min(H.riftLong(r), H.fault(r)), a = main + .35 * r.normal(), side = r.u() < .5 ? 1 : -1; F.push([r.between(-m, wide + m), r.between(-m, SHEET.h + m), Math.cos(a) * side, Math.sin(a) * side, l / 2, Math.min(H.slip(r), .03 * l ** .92 / (to - from))]); }
    // a break relieves the strain around it, so breaks of one age stop at each other and do not cross: the longest come first, the rest find room
    const again = stream(F.length * 1000 + F[0][4] | 0, 'room'), ends = ([x, y, c, d, l]) => [[x + d * l, y - c * l], [x - d * l, y + c * l]], set = [];
    F.sort((a, b) => b[4] - a[4]); const placed = F.filter(f => { for (let t = 0; t < 30; t++) { const e = ends(f); if (!set.some(o => crosses(e, o))) { set.push(e); return true; } f[0] = again.between(-m, wide + m); f[1] = again.between(-m, SHEET.h + m); } return false; });
    const up = pulled ? .3 : .7;
    eps.push({ faults: true, from, to, U: (x, y) => { const X = x + rough(n, x, y, 5e3, 4e4), Y = y + rough(n, x + 3e5, y, 5e3, 4e4); let s = 0;
      for (const [fx, fy, c, d, l, k] of placed) { const p = X - fx, q = Y - fy, v = (q * c - p * d) / l; if (v > 1 || v < -1) continue; const a = (p * c + q * d) / l; if (a > 3 || a < -3) continue; s += k * fade(v) * (a > 0 ? up * Math.exp(-a * 1.5) : (up - 1) * Math.exp(a * 1.5)); }
      return s ? s * (1 - firm(x, y)) : 0; } });
  };
  // The ground between the belts rises too, in pulses, broadest waves strongest; the oldest crust hardly moves.
  const still = Array.from({ length: 14 }, () => r.u() < H.oldCrust), firm = (x, y) => { const X = x + 3e4 * n(x, y, 8e4), Y = y + 3e4 * n(x + 5e5, y, 8e4); let s = 0, a = 0; seeds.forEach(([p, q], k) => { const w = Math.exp(-((X - p) ** 2 + (Y - q) ** 2) / 5e9); s += w; a += still[k] ? w : 0; }); return s ? a / s * (1 - inOld(x, y)) : 0; };
  // The mantle below holds the land up here and lets it down there, in swells about 1,000 km across that come and go: over time as
  // much sinks as rises, so there is low country to flood and to fill with mud. Old crust rides it like any other.
  const heave = () => { const o = own.u() * 1e8, raw = (x, y) => n(x + o, y + o / 3, H.swell / 2) + .5 * n(x + o / 2, y + o, H.swell / 4), a = Array.from({ length: 4000 }, () => raw(own.between(0, 4e9), own.between(0, 4e9))), sd = Math.sqrt(a.reduce((p, q) => p + q * q, 0) / 4000); return (x, y) => H.heave * raw(x, y) / sd; };
  const heave0 = heave(), seaFell = Math.min(years, 80e6); let stood = heave0; eps.push({ wide: true, from: years - seaFell, to: years, U: () => H.seaOld / 80e6 }); // the sea draws back from the land
  for (let t = 0; t < years;) {
    const L = H.pulse(r); H.broad(r); r.u(); const from = stood, to = stood = heave(); eps.push({ wide: true, from: t, to: Math.min(years, t + L), U: (x, y) => (to(x, y) - from(x, y)) / L });
    breaks(t, Math.min(years, t + L), firm); t += L;
  }
  // 5. today
  const arcs = [], bursts = [], sources = [];
  function episode(r, own, act, begin, until, angle = shoreA, axis, last, restored) {
    let vents = null, tag;
    if (act < .4) { tag = 'quiet shore'; if (r.u() < .6) rift(turn(), r.between(-.1, .5) * wide, years - Math.min(last, 12e6), years, 'young faulted hills'); }
    else if (act < .7) { // crusts colliding, inland of the shore, following the old grain where it can
      tag = 'collision'; const B = axis ?? belt(r, n, r.u() < .5 ? oldA + .3 * r.normal() : turn(), r.between(.05, .5) * wide), W = M.belt(r), skipped = r.normal(), most = 1e3 * H.pushMeet(own), end = r.between(-2e5, 1.5e5), dir = r.u() < .5 ? 1 : -1;
      widths.push(W);
      for (let a = -W / 2; a < W / 2; a += Math.max(5e3, M.gap(r))) for (let v = -5e5; v < 5e5;) { const L = M.thrust(r); r.logn(1, M.liftWithin); v += L * .95; } // ponytail: the old draws are still made, so the rest of the land stays the same
      const share = v => smooth(-6e4, 9e4, (v - end) * dir); // a belt ends somewhere
      // One cumulative fault field per observed phase. Partition the section
      // budget in proportion to tip-tapered horizontal displacement.
      const turnOf = () => { const F = []; for (let a = -W / 2 + 1e4 * own.u(); a < W / 2; a += Math.max(5e3, M.gap(own))) for (let v = -5e5 - 9e4 * own.u(); v < 5e5;) { const L = M.thrust(own); F.push([a, v + L / 2, L / 2, DIP * .03 * L ** .92]); v += L; } return F; };
      const stack = (F, a, v) => { let s = 0; for (const [b, m, l, k] of F) { const d = (a - b) / 14e3; if (d <= -1 || d >= 4) continue; const e = (v - m) / l; if (e < 1 && e > -1) s += k * fade(e) * (d < 0 ? Math.exp(-((d / .25) ** 2)) : Math.exp(-d)); } return s; };
      const F=turnOf(), slip=section([F],1,DIP);
      const km=restored??own.between(...own.pick(Object.values(totals)));
      const demand=1000*km/(until-begin);
      const heave=(x,y)=>{const v=B(x,y)[1]; return slip.at(v)>0 ? share(v)*demand : 0;};
      eps.push({heave,peak:demand,held:most,from:begin,to:until,U:(x,y)=>{
        const [a,v]=B(x,y),sum=slip.at(v);
        return sum>0 && Math.abs(a)<=W ? stack(F,a,v)*share(v)*demand/sum : 0;
      }});
    } else { // sea floor going down under the shore
      // Rotate the inherited margin about the map centre into the palaeo-arc frame.
      const cs = Math.cos(angle), ss = Math.sin(angle), c = Math.cos(shoreA - angle), s = Math.sin(shoreA - angle);
      const distance = angle === shoreA ? inland : (x, y) => {
        const u = x - wide / 2, v = y - SHEET.h / 2;
        return inland(wide / 2 + c * u - s * v, SHEET.h / 2 + s * u + c * v);
      };
      tag = 'volcanic coast';
      // Preserve subsequent draws, including eruption geometry. No regional
      // uplift from erosion rates. Eruptions still deposit their own rock.
      r.normal(); own.normal();
      const line = r.between(90e3, 190e3);
      r.u(); // retired ridge offset
      const gap = M.vents(r), band = M.band(r);

      arcs.push((x, y) => Math.abs(distance(x, y) - line) < band / 2 ? 1 : 0);
      vents = { from:begin,to:until,line,band,angle,distance,weight:(x,y)=>{ const d=Math.abs(distance(x,y)-line)/band;return d>=.5?0:Math.cos(Math.PI*d)**2; },rate: 1.5e6 * gap / 1e6, place: () => { for (let q = 0; q < 60; q++) { const x = r.between(-7e4, wide + 7e4), y = r.between(-7e4, SHEET.h + 7e4); if (Math.abs(distance(x, y) - line) < band / 2) return [x, y]; } } };
    }
    names.unshift(tag);
    if (vents) {
      let next = begin;
      bursts.push((t, span, h, lava, g, sparse, exposed) => {
        for (; next < t + span && (!plan || next < until); next += -Math.log(1 - r.u()) * vents.rate) {
          const p = vents.place(); if (p) cone(r, p, h, lava, g, sparse, exposed);
        }
      });
      sources.push({...vents,emit:bursts.at(-1)});
    }
  }
  if (!plan) {
    const draw = r.u(), act = draw < .66 ? 0 : draw < .66 + .34 * 4 / 10 ? .5 : .9, last = Math.min(years * .6, 25e6), begin = years - last;
    episode(r, own, act, begin, years, shoreA, undefined, last);
  } else {
    // Ages in Ma before present. Separate streams keep the shared event identical
    // when an earlier event is inserted. Equal axis names reuse one curved trace.
    const axes = new Map(), ids = new Set();
    let oldest = Infinity;
    for (const { id, type, start, end, strike, km, datedRate, trace = id } of plan.events) {
      if (!id || ids.has(id) || !(start <= oldest && start > end && end >= 0 && start * 1e6 <= years) ||
          !Number.isFinite(strike) || !['arc', 'collision', 'rift'].includes(type)) throw Error('Invalid episode ' + id);
      ids.add(id); oldest = start;
      const angle = (marginAngle??0) + strike * Math.PI / 180, begin = years - start * 1e6, until = years - end * 1e6;
      const random = stream(plan.seed, 'event ' + id);
      if (type !== 'arc' && !axes.has(trace)) {
        const a = stream(plan.seed, 'axis ' + trace);
        axes.set(trace, { angle, line: plan.margin && trace==="interior" ? OB : belt(a, n, angle, a.between(.05, .5) * wide) });
      }
      const axis = axes.get(trace);
      if (axis && axis.angle !== angle) throw Error('Inconsistent trace ' + trace);
      if (type === 'rift') rift(angle, 0, begin, until, id, random, axis.line);
      else episode(random, stream(plan.seed, 'slip ' + id), type === 'collision' ? .5 : .9, begin, until, angle, axis?.line, undefined, km);
      if(type==='collision' && plan.useDated!==false && datedRate)eps.at(-1).dated=true;
      if(type==='collision' && trace==='backarc' && plan.younger==='Central Andes' && datedRate)eps.at(-1).retroarc=true;
    }
  }
  let locate;
  if(plan?.coastal){
    const q=plan.coastal;
    // Centre on the segment of the inherited margin crossing the sheet.
    // Sample along local strike, retaining the existing bends.
    const along=(x,y)=>-(x-xs)*ss+(y-SHEET.h/2)*cs;
    const candidates=[];
    for(let y=0;y<=SHEET.h;y+=1000){
      let best=Infinity,at=0;
      for(let x=0;x<=SHEET.w;x+=1000){
        const a=Math.abs(inland(x,y));
        if(a<best){best=a;at=x;}
      }
      if(best<1500)candidates.push(along(at,y));
    }
    if(!candidates.length)throw Error('No inherited shore');
    const centre=candidates[Math.floor(q.fraction*candidates.length)];
    let anchor,cross;
    const onset=years-q.windows[0][0]*1e6;
    const field=(x,y)=>!anchor?0:(q.end-anchor.start)/(q.active*1e6)*
      (1-smooth(0,500*q.width,cross(x,y)))*
      (1-smooth(0,500*q.length,Math.abs(along(x,y)-anchor.v)));
    locate=(ground,g,h,t,dt)=>{
      if(S.datum||t+dt<=onset||t>onset+1e-4)return false;
      anchor=matchMarker(g,h,SHEET.w,SHEET.h,q.range,q.start,
        (x,y)=>Math.hypot(inland(x,y)/q.width,(along(x,y)-centre)/q.length));
      if(!anchor){S.datum={omitted:true};return false;}
      anchor.u=inland(anchor.x,anchor.y);anchor.v=along(anchor.x,anchor.y);
      // Follow the actual inherited contour through the matched point.
      // Its along coordinate remains a projection on the unit strike.
      cross=distances==='legacy' ? (x,y)=>Math.abs(label(x,y)-anchor.u)
        : metricLine(label,anchor.x,anchor.y,Math.hypot(SHEET.w,SHEET.h)+500*q.width);
      S.bandDistance=cross;
      for(const e of ground.rises)if(e.marker)
        for(let i=0;i<g.N;i++)e.U[i]=field(g.X[i],g.Y[i]);
      S.datum={...anchor,dx:g.dx,earlyYears:onset-t,forcing:field(anchor.x,anchor.y)*q.active*1e6};
      return false; // neither terrain nor routing changed at placement
    };
    for(const [old,young] of q.windows)
      eps.push({marker:true,from:years-old*1e6,to:years-young*1e6,U:field});
  }
  // For parallel traces belt() uses the same along-strike coordinate regardless of offset.
  // For nonparallel belts use the sum of peak demands as a conservative bound.
  const parallel = new Set(plan?.events.filter(e=>e.type==='collision').map(e=>e.strike)).size <= 1;
  const volcanic = (x, y) => +arcs.some(test => test(x, y));
  const S = { name: names.join(', '), key: 'past', Te: r.between(18e3, 55e3), years, inland, marginLabel:label,
    // Flat beds were laid at sea level or just under it, so the land begins there, on whatever swell the mantle then held up.
    first: (x, y) => { const u = inland(x, y); return heave0(x, y) + (u < 0 ? sea(u) : H.oldStands * inOld(x, y) * smooth(-2e3, 2.5e4, u) + 12 + 25 * n(x, y, 2e4) * smooth(0, 3e4, u) + 6 * n(x, y, 5e3)); },
    on: (g, still, since = 0) => { // still: the ground has finished moving; since: nothing that ended before is needed
      const N = g.N, f = () => new Float64Array(N), lidT = f(), fo = f(), old = f(), top = f(), inl = f(), base = [], rises = eps.map((e, k) => ({ k, marker:e.marker, retroarc:e.retroarc, dated:e.dated, peak:e.peak, rate:!still && parallel && e.heave && e.to>=since ? f() : null, wide: e.wide, held: e.held, faults: e.faults, from: e.from, to: e.to, U: e.to < since ? null : f() }));
      for (let i = 0; i < N; i++) { const x = g.X[i], y = g.Y[i]; lidT[i] = lid(x, y); fo[i] = fold(x, y); old[i] = inOld(x, y); top[i] = oldBody(x, y); inl[i] = inland(x, y); base[i] = bases[block(x, y)](x, y); if (!still) eps.forEach((e, k) => { if (rises[k].U) rises[k].U[i] = e.U(x, y); if(rises[k].rate) rises[k].rate[i]=e.heave(x,y); }); }
      const book = () => ({ cover: cover.list, fold: foldBeds.list, lid: lidT, fo, old, top, base, firm: Float32Array.from({ length: N }, (_, i) => firm(g.X[i], g.Y[i])), volcanic: Uint8Array.from({ length: N }, (_, i) => volcanic(g.X[i], g.Y[i])) }); // what lies where, for the search for ores
      return { shortening, rises: rises.filter(e => e.U), inland: inl, book, rock: (i, d) => d < lidT[i] ? cover(d) || ROCK.shale : d > top[i] ? ROCK.granite : old[i] > .1 && fo[i] + d < 8800 ? foldBeds(Math.max(0, fo[i] + d)) || base[i] : base[i] };
    } };
  S.widths = widths;
  S.cap = {rate:shortening,source:plan?.shortening ? plan.source??'specified' : shortening?cap.source:'control'};
  if(plan?.production && sources.length){
    S.locate=locate;
    if(plan.younger==='Central Andes' && plan.useDated!==false && plan.events.some(e=>e.datedRate)){
      const active=sources.at(-1);
      S.root=bolivia(years,plan.events,active.distance,active.line);
    }
    const res=reservoir(sources,plan.production);
    S.burst=res.burst;S.magma=res.ledger;S.reach=sources.at(-1).line;
  } else if (bursts.length) S.burst = (...args) => { for (const burst of bursts) burst(...args); };
  return S;
}
function cone(r, [x0, y0], h, lava, g, sparse, exposed) {
  const z1 = r.normal(), z2 = .69 * z1 + Math.sqrt(1 - .69 ** 2) * r.normal(), top = 1160 * Math.exp(.45 * z1), R = 9100 / 2 * Math.exp(.54 * z2);
  const placed=sparse??new Map();
  buildCone(g,x0,y0,top,R,exposed,placed);
  if(!sparse)for(const [i,v] of placed){h[i]+=v;lava[i]+=v;}
}
num('shapes of the rising ground, bend stiffness, coast wiggle, widths of old rock bands, depth of granite tops', 0, '', 'gap', 'chosen by eye in settings.mjs until sourced');
