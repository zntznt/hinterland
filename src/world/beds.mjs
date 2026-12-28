// Flat beds and folded beds as they lie in the real ground: how thick, what lies under what, what each kind holds, and how far
// anything carries on sideways. All counted from one source, so the parts agree. research/48-materials.md, research/scripts/beds.
import { ROCK, num } from './numbers.mjs';
export const MS = 'Macrostrat, 949 rock columns of North America, counted 28 December 2026';
// L limestone, S sandstone, H shale, Q quartzite, E salt and gypsum. ponytail: E wears and leaks as shale does, own numbers when salt country needs them
const KIND = 'LSHQE', AS = { L: ROCK.limestone, S: ROCK.sandstone, H: ROCK.shale, Q: ROCK.quartzite, E: ROCK.shale };
// Going down a column, the chance of each kind under each kind (a Markov chain, the usual model for the order of beds), and the kind on top.
const DOWN = {
  flat: { top: [.39, .25, .342, 0, .018], L: [.589, .126, .263, 0, .022], S: [.199, .338, .454, 0, .009], H: [.324, .299, .363, 0, .014], E: [.534, .129, .18, 0, .157], thick: { L: [36, 1.55], S: [50, 1.61], H: [45, 1.73], E: [50, 1.4] } },
  fold: { top: [.345, .298, .326, .021, .01], L: [.588, .141, .238, .025, .008], S: [.179, .388, .412, .008, .013], H: [.286, .309, .377, .018, .009], Q: [.437, .127, .31, .127, 0], E: [.245, .264, .283, .019, .189], thick: { L: [75, 1.47], S: [120, 1.63], H: [100, 1.51], Q: [90, 1.21], E: [91.5, 1.21] } },
};
num('order of beds, going down', 0, '', 'measured', MS + ': 17,496 beds, 16 degrees of freedom, chi squared 1,492 flat and 1,015 folded'); num('thickness of a bed, by kind and country', 45, 'm', 'drawn', MS + ': middles 36 to 120, spread 1.2 to 1.7');
export function strata(r, country, total, only = KIND) {
  const D = DOWN[country], beds = [], next = row => { let u = 0; for (const k of only) u += row[KIND.indexOf(k)]; u *= r.u(); for (const k of only) if ((u -= row[KIND.indexOf(k)]) <= 0) return k; return only[0]; };
  for (let z = 0, k = next(D.top); z < total; k = next(D[k])) beds.push([z += r.logn(...D.thick[k]), AS[k], k]);
  const at = d => { let a = 0, b = beds.length - 1; if (d >= beds[b][0]) return null; while (a < b) { const m = (a + b) >> 1; if (beds[m][0] > d) b = m; else a = m + 1; } return beds[a][1]; };
  at.list = beds; return at;
}
// How many beds of each kind hold it: coal lies among sandstone and shale, salt and gypsum among their own.
export const HOLDS = {
  coal: { L: .0017, S: .0587, H: .0432, Q: 0, E: 0 }, salt: { L: .0046, S: .0011, H: .0022, Q: 0, E: .4542 }, gypsum: { L: .0375, S: .0075, H: .0168, Q: 0, E: .7557 }, phosphate: { L: .0012, S: .0004, H: .0027, Q: 0, E: 0 },
  ironstone: { L: .0006, S: .0028, H: .0031, Q: 0, E: 0 }, chalk: { L: .0127, S: .0011, H: .0048, Q: 0, E: 0 }, red: { L: .0119, S: .0615, H: .0727, Q: .0214, E: .0878 } };
for (const k in HOLDS) num(`beds with ${k}, most in one kind`, Math.max(...Object.values(HOLDS[k])), '', 'measured', MS);
// How far a thing carries on. In the rock columns: if one place has it, how alike is another a given distance away? Those curves were
// fitted with likeness = exp(-(distance / a)^b) under a hidden smooth field cut at the measured share (truncated Gaussian
// simulation, the usual method for ore bodies and beds). b also sets how ragged the edges are.
// Below: the same curves as shares of bumps 2,560, 1,280 ... 20 km wide.
export const LIKE = {
  coal: [.748, 0, .488, .279, .229, .211, .112, .127], salt: [.539, .538, .464, .319, .231, .175, .095, .103], gypsum: [.496, .441, .477, .371, .295, .241, .162, .154], phosphate: [.12, .387, .514, .485, .391, .312, .222, .193],
  ironstone: [.377, .347, .444, .408, .369, .328, .261, .249], chalk: [.423, .621, .486, .325, .23, .16, .083, .094], red: [.576, .426, .473, .338, .262, .214, .132, .132], thick: [.372, .363, .45, .411, .366, .321, .252, .239] };
for (const [k, a, b, miss] of [['coal', 1144, .8, .03], ['salt', 862, 1, .08], ['gypsum', 649, .8, .05], ['phosphate', 293, .85, .07], ['ironstone', 311, .6, .07], ['chalk', 769, 1.1, .05], ['red', 814, .85, .02], ['thick', 331, .62, .03]]) num(`reach of ${k} beds, with power ${b}`, a, 'km', 'measured', `${MS}; the fit misses by ${miss}`);
// A field that is alike over distance as measured, and its own scale from low to high, so that a share of it can be cut off.
export function field(n, r, key) {
  const w = LIKE[key], at = (x, y) => { let v = 0; for (let k = 0, l = 2560e3; k < 8; k++, l /= 2) if (w[k]) v += w[k] * n(x + k * 7e6, y, l); return v; }, all = Float64Array.from({ length: 20000 }, () => at(r.between(0, 4e9), r.between(0, 4e9))).sort();
  return { at, cut: share => share > 0 ? all[Math.floor(20000 * (1 - share))] : Infinity, share: v => { let a = 0, b = 20000; while (a < b) { const m = (a + b) >> 1; if (all[m] < v) a = m + 1; else b = m; } return a / 20000; } };
}
// All the flat beds together: swells of the crust carry none, sags carry kilometres. Share of flat country with less than this.
const SAG = [[.288, 0], [.3, 16], [.4, 409], [.5, 758], [.6, 1462], [.7, 2375], [.8, 3505], [.9, 5768], [.95, 8202], [.99, 12610]]; num('flat beds since 541 million years ago, middle column', 758, 'm', 'drawn', MS + ': 521 columns of flat country; none on 29% of it');
export const DEEPEST = SAG.at(-1)[1];
export const sag = p => { if (p <= SAG[0][0]) return 0; for (let k = 1; k < SAG.length; k++) if (p <= SAG[k][0]) { const [a, u] = SAG[k - 1], [b, v] = SAG[k]; return u + (v - u) * (p - a) / (b - a); } return DEEPEST; };
// The old floor under the beds, by area. A third of the granite bodies already stand in it on their own, so fewer bands of it are needed.
export const FLOOR = { granite: .384, gneiss: .235, slate: .147, greenstone: .136, quartzite: .098 }; for (const k in FLOOR) num(`${k} in the old floor`, FLOOR[k], '', 'measured', MS + ': rock older than 541 million years, by area');
const BODIES = .31 / 3, bands = { ...FLOOR, granite: (FLOOR.granite - BODIES) / (1 - BODIES) };
export const floor = r => { let u = r.u() * Object.values(bands).reduce((a, b) => a + b), k; for (k in bands) if ((u -= bands[k]) <= 0) break; return k; };
