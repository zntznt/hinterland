// Everything the ground was dug, drilled, cut and dammed for around 1912. Nothing is placed: each thing can only be where its
// rock, heat or weather is, as often and as large as measured. Research/26-resources.md, 48-materials.md.
import { stream, bumps } from './rng.mjs';
import { SHEET } from './land.mjs';
import { num } from './numbers.mjs';
const MS = 'Macrostrat, 19,692 beds in 949 rock columns of North America, counted 28 December 2026', K = 'general knowledge';
// How many beds in a hundred hold it.
const BEDS = { coal: num('beds with coal', .0307, '', 'measured', MS), salt: num('beds with rock salt', .0085, '', 'measured', MS), gypsum: num('beds with gypsum', .0301, '', 'measured', MS), phosphate: num('beds with phosphate', .0015, '', 'measured', MS), ironstone: num('beds with ironstone', .0020, '', 'measured', MS), chalk: num('beds with chalk', .0060, '', 'measured', MS), red: num('red beds', .0444, '', 'measured', MS) };
// How far a bed carries on. In 949 rock columns: if one holds the thing, how often does another hold it in rock of the same age,
// a given distance away? Those curves were fitted with likeness = exp(-(distance / a)^b) under a hidden smooth field cut at the
// measured share (truncated Gaussian simulation, the usual method for ore bodies and beds). b also sets how ragged the edges are.
// Below: the same curves as shares of bumps 2,560, 1,280 ... 20 km wide. research/scripts/beds, research/48-materials.md.
const LIKE = {
  coal: [.748, 0, .488, .279, .229, .211, .112, .127], salt: [.539, .538, .464, .319, .231, .175, .095, .103], gypsum: [.496, .441, .477, .371, .295, .241, .162, .154], phosphate: [.12, .387, .514, .485, .391, .312, .222, .193],
  ironstone: [.377, .347, .444, .408, .369, .328, .261, .249], chalk: [.423, .621, .486, .325, .23, .16, .083, .094], red: [.576, .426, .473, .338, .262, .214, .132, .132] };
for (const [k, a, b, miss] of [['coal', 1144, .8, .03], ['salt', 862, 1, .08], ['gypsum', 649, .8, .05], ['phosphate', 293, .85, .07], ['ironstone', 311, .6, .07], ['chalk', 769, 1.1, .05], ['red', 814, .85, .02]]) num(`reach of ${k} beds, with power ${b}`, a, 'km', 'measured', `${MS}; the fit misses by ${miss}`);
const NUMS = {
  coal: num('coal under coal land', 2.5, 'Mt/km2', 'derived', '26: United States, to 1,800 m; here for each coal bed of middling thickness'), coalBed: num('middling thickness of a coal-bearing bed', 99, 'm', 'measured', MS),
  heat: num('warming with depth', 27, 'C/km', 'gap', K + ': 25 to 30'), deep: num('deepest digging', 1775, 'm', 'measured', '26: deepest mine, 1915'), drill: num('deepest drilling', 2240, 'm', 'measured', '26: deepest hole, 1914'),
  bear: num('chance that a petroleum province holds any', .43, '', 'measured', '26: 406 of 937 provinces'), thin: num('how finds thin out with distance, beyond 15 km', .83, '', 'measured', '26: Carlson 1991; 33: so fit ground L km wide holds any with a chance of (L/1000)^.83'),
  oil: num('oil in a cubic kilometre of sediment', 50000 / 4.168, 'barrels', 'measured', '26: usual assumption, 10,000 to 2,000,000 a cubic mile'), oilSpread: num('spread of oil between provinces, log10', .81, '', 'derived', '26: 275 provinces'), field: num('spread of field sizes, natural log', 2.62, '', 'measured', '26'), fields: num('oil fields on 1,000 km2 of bearing ground', 6.7, '', 'derived', '26: Powder River 6.3, Illinois 7.2'),
  alkaline: num('share of deep bodies that are alkaline', 66 / 1535, '', 'measured', MS + ': syenite and carbonatite among all bodies'), ring: num('reach of thorium veins around an alkaline body', 16e3, 'm', 'measured', '26'),
  ultra: num('share of old sea-floor rock that is ultramafic', 73 / 298, '', 'measured', MS + ': peridotite and serpentinite against greenstone, amphibolite and metabasalt'),
  pipe: num('kimberlite pipes on old shield', 1.2e-5, '1/km2', 'measured', '26'), wood: num('wood cut for each tonne of growth', .22, 'm3', 'derived', '25: Europe 1948, a third of Denmark\'s .65'),
  near: num('how far veins reach from the granite that fed them', 5e3, 'm', 'gap', K),
};
// Ores: middle size (million t), its spread (log10), middle grade (share), what it is dug for, and the colour group it is drawn in. 26, table 2B.
export const ORES = {
  bandedIron: [165, .91, .51, 'iron'], ironSkarn: [7.2, 1.04, .50, 'iron'], porphyry: [144, .69, .0054, 'copper'], beddedCopper: [22, .92, .021, 'copper'], massive: [1.5, .85, .013, 'copper'],
  shaleZinc: [15, .73, .084, 'lead and zinc'], limeZinc: [35, .93, .053, 'lead and zinc'], leadSilver: [.0076, 1.11, 870e-6, 'silver'], goldVein: [.030, 1.16, 16e-6, 'gold'], comstock: [.77, .84, 115e-6, 'silver'], placer: [1.1, 1.31, .2e-6, 'gold'],
  tin: [.24, 1, .013, 'tin'], tungsten: [.56, .86, .009, 'tungsten'], manganese: [7.3, 1.24, .31, 'manganese'], nickel: [1.7, .73, .015, 'nickel'], nickelSoil: [44, .59, .014, 'nickel'], chromite: [.00013, .93, .42, 'chrome'],
  bauxite: [25, 1.14, .45, 'aluminium ore'], karstBauxite: [23, .68, .49, 'aluminium ore'], mercury: [.028, 1.04, .0039, 'mercury'], antimony: [.00018, 1.12, .35, 'antimony'], asbestos: [26, .59, .046, 'asbestos'], aetherstone: [.18, 1.09, .0039, 'aetherstone'],
};
export const count = (km2, size, r) => Math.pow(10, -.679 + .563 * Math.log10(km2) - .434 * Math.log10(size) + (r ? .29 * r.normal() : 0)); // 26: 19 tracts, R2 .89
export const rank = T => { const ro = Math.exp(.0124 * T - 1.68); return ro < .4 ? 1 : ro < .6 ? 2 : ro < 2 ? 3 : 4; }; // brown, dull, bituminous, anthracite. Reflectance of the ranks: general knowledge
const poisson = (r, m) => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * r.normal())); let k = 0, p = Math.exp(-m), s = p, u = r.u(); while (u > s && k < 400) { p *= m / ++k; s += p; } return k; };

export function ores(f, W, soil, seed) {
  const { g, L, lem } = f, { N, nx, dx } = g, B = L.ground.book(), land = i => !lem.wet[i], n = bumps(seed ^ 0x5eed), R = name => stream(seed, 'ore ' + name), km2 = dx * dx / 1e6, F = () => new Float32Array(N);
  const inside = i => g.X[i] > 0 && g.Y[i] > 0 && g.X[i] < SHEET.w && g.Y[i] < SHEET.h;
  // --- beds. Whether a bed holds coal, salt and so on is decided for ground as wide as one measured column.
  const lap = (w, x, y) => { let v = 0; for (let k = 0, l = 2560e3; k < 8; k++, l /= 2) if (w[k]) v += w[k] * n(x + k * 7e6, y, l); return v; };
  const s0 = {}; { const r = R('scale'); for (const k in LIKE) { const a = s0[k] = []; for (let q = 0; q < 20000; q++) a.push(lap(LIKE[k], r.between(0, 4e9), r.between(0, 4e9))); a.sort((x, y) => x - y); } }
  const cut = k => s0[k][Math.floor(20000 * (1 - BEDS[k]))], keys = Object.keys(BEDS), LX = 118, LY = 86, sx = (SHEET.w + 2 * g.margin) / (LX - 1), sy = (SHEET.h + 2 * g.margin) / (LY - 1);
  const young = (() => { const r = R('young'), l = []; let z = 0; while (z < 6000) l.push([z += 14 * Math.exp(1.48 * r.normal())]); return l; })();
  const tags = (list, pile) => list.map((_, b) => keys.map((k, q) => { if (pile === 2 && k !== 'coal') return null; const a = new Float32Array(LX * LY), t = cut(k), w = LIKE[k]; let any = false; const o = 1e7 * (1 + b + 700 * pile), o2 = 1e7 * (1 + q); for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) { const v = lap(w, x * sx + o, y * sy + o2) - t; a[y * LX + x] = v; if (v > 0) any = true; } return any ? a : null; }));
  const piles = [[B.cover, tags(B.cover, 0)], [B.fold, tags(B.fold, 1)], [young, tags(young, 2)]];
  const look = (a, i) => { const u = (g.X[i] + g.margin) / sx, v = (g.Y[i] + g.margin) / sy, x = Math.max(0, Math.min(LX - 2, u | 0)), y = Math.max(0, Math.min(LY - 2, v | 0)), p = u - x, q = v - y, c = y * LX + x; return (a[c] * (1 - p) + a[c + 1] * p) * (1 - q) + (a[c + LX] * (1 - p) + a[c + LX + 1] * p) * q; };
  const o = {}, bed = {}; for (const k of keys) { o[k] = F(); bed[k] = F().fill(-1); } // thickness of beds that hold it, and the depth to the first
  const coal = F(), coalRank = F(), coalDeep = F().fill(-1), sedi = F(), hot = F(), floorKey = new Array(N), over = F(), limeNear = new Uint8Array(N), shaleNear = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    if (!land(i)) continue; const gone = L.gone[i], loose = Math.max(0, L.loose[i]), up = loose + L.lava[i], lid = B.lid[i], from = Math.max(gone, lid), folded = B.old[i] > .1 && B.fo[i] + from < 8800;
    over[i] = Math.max(0, lid - gone) + up; sedi[i] = Math.max(0, lid - gone) + loose; hot[i] = W.temp[i] + NUMS.heat * (Math.max(0, lid) + loose) / 1000; floorKey[i] = L.ground.rock(i, from).key;
    const see = (pile, b, top, thick, peak) => { // top: metres down to it now; peak: deepest it has ever been
      if (top > NUMS.deep || thick <= 0) return; const t = piles[pile][1][b];
      for (let q = 0; q < keys.length; q++) if (t[q] && !(pile === 2 && W.rain[i] < W.thirst[i]) && look(t[q], i) > 0) { // young river mud: no sea salts or chalk, and coal only where it is wet enough for a swamp
         const k = keys[q]; o[k][i] += thick; if (bed[k][i] < 0 || top < bed[k][i]) bed[k][i] = Math.max(0, top); if (k === 'coal') { const m = NUMS.coal * thick / NUMS.coalBed; coal[i] += m; const a = rank(W.temp[i] + NUMS.heat * peak / 1000); if (a > coalRank[i]) coalRank[i] = a; if (coalDeep[i] < 0 || top < coalDeep[i]) coalDeep[i] = Math.max(0, top); } }
    };
    for (let b = 0, z = 0; b < B.cover.length && z < lid; z = B.cover[b++][0]) { const e = Math.min(lid, B.cover[b][0]); if (e > gone) { see(0, b, z - gone + up, e - Math.max(z, gone), e + loose); const k = B.cover[b][1].key, t = z - gone + up; if (t < 1000) { if (k === 'limestone') limeNear[i] = 1; if (k === 'shale') shaleNear[i] = 1; } } }
    if (folded && over[i] < NUMS.deep) for (let b = 0, z = 0; b < B.fold.length; z = B.fold[b++][0]) { const e = B.fold[b][0], t0 = B.fo[i] + from; if (e <= t0) continue; const t = z - t0 + over[i]; if (t > NUMS.deep || z > 8800 || z - B.fo[i] > B.top[i]) break; see(1, b, t, e - Math.max(z, t0), Math.max(e, lid)); if (t < 1000) { const k = B.fold[b][1].key; if (k === 'limestone') limeNear[i] = 1; if (k === 'shale') shaleNear[i] = 2; } }
    if (loose > 5) for (let b = 0, z = 0; b < young.length && z < loose; z = young[b++][0]) see(2, b, loose - Math.min(loose, young[b][0]), Math.min(loose, young[b][0]) - z, loose - z); // laid from the bottom up
  }
  // --- where each ore could be: right rock within 1,000 m of the surface, the depth to which the counted tracts were searched
  const granite = i => { const d = Math.max(L.gone[i], B.lid[i]) - B.top[i]; return d > -1000 ? d : null; }; // metres into the granite, or under its roof when below 0
  const step = Math.max(1, Math.round(NUMS.near / dx)), byGranite = new Uint8Array(N); for (let i = 0; i < N; i++) { if (granite(i) === null) continue; const x = i % nx, y = i / nx | 0; for (let b = -step; b <= step; b++) for (let a = -step; a <= step; a++) if (a * a + b * b <= step * step) { const p = x + a, q = y + b; if (p >= 0 && q >= 0 && p < nx && q < N / nx) byGranite[q * nx + p] = 1; } }
  const s1 = []; { const r = R('ultra'); for (let k = 0; k < 8000; k++) s1.push(n(r.between(0, 4e8), r.between(0, 4e8), 12e3)); s1.sort((a, b) => a - b); } const uc = s1[Math.floor(8000 * (1 - NUMS.ultra))];
  const is = (i, ...k) => k.includes(floorKey[i]), old = i => is(i, 'greenstone'), ultra = i => old(i) && n(g.X[i] + 3e8, g.Y[i], 12e3) > uc, open = i => over[i] < 1 && soil.steep[i] < 5, hotwet = i => W.temp[i] > 20 && soil.leach[i] > 300; // laterite: general knowledge, warm and well washed
  const could = {
    bandedIron: old, massive: old, nickel: old, goldVein: i => is(i, 'greenstone', 'slate'), antimony: i => is(i, 'slate'), ironSkarn: i => byGranite[i] && limeNear[i], tin: i => { const d = granite(i); return d !== null && d < 1000; }, tungsten: i => could.tin(i),
    leadSilver: i => byGranite[i] && !is(i, 'granite'), porphyry: i => B.volcanic[i], comstock: i => B.volcanic[i] && L.lava[i] > 1, beddedCopper: i => o.red[i] > 0 && bed.red[i] < 1000, shaleZinc: i => shaleNear[i] === 2, limeZinc: i => limeNear[i], manganese: i => shaleNear[i],
    chromite: ultra, asbestos: ultra, mercury: i => ultra(i) || (B.volcanic[i] && L.lava[i] > 1), nickelSoil: i => ultra(i) && open(i) && hotwet(i), bauxite: i => open(i) && hotwet(i) && !is(i, 'quartzite'), karstBauxite: i => W.temp[i] > 15 && L.kind(i).key === 'limestone' && soil.leach[i] > 300,
  };
  const list = [], spots = {};
  // Finds cluster at every scale: density falls as r^-1.17 out to 15 km and as r^-.83 beyond (4,775 gold and silver finds, Carlson 1991).
  const jump = r => { const a = Math.pow(15, .83) / .83, b = (Math.pow(1000, 1.17) - Math.pow(15, 1.17)) / 1.17 * Math.pow(15, -.34), u = r.u() * (a + b); return 1e3 * (u < a ? Math.pow(u * .83, 1 / .83) : Math.pow((u - a) * 1.17 * Math.pow(15, .34) + Math.pow(15, 1.17), 1 / 1.17)); };
  const place = (type, mask, cells, m, r) => {
    const [size, sd, grade, metal] = ORES[type], here = []; for (let k = 0; k < m; k++) {
      let c = -1; for (let t = 0; here.length && t < 60; t++) { const p = here[here.length * r.u() | 0], d = jump(r), a = 2 * Math.PI * r.u(), x = Math.floor((g.X[p] + d * Math.cos(a) + g.margin) / dx), y = Math.floor((g.Y[p] + d * Math.sin(a) + g.margin) / dx), j = y * nx + x; if (x >= 0 && x < nx && j >= 0 && j < N && mask[j]) { c = j; break; } }
      if (c < 0) c = cells[cells.length * r.u() | 0]; here.push(c); const cover = type === 'placer' || /Soil|auxite/.test(type) ? 0 : over[c];
      if (inside(c)) list.push({ type, metal, x: Math.round(g.X[c]), y: Math.round(g.Y[c]), mt: size * Math.pow(10, sd * r.normal()), grade, deep: Math.round(cover), hidden: cover > 10 });
    } spots[type] = here;
  };
  const run = (type, test) => { const r = R(type), mask = new Uint8Array(N), cells = []; for (let i = 0; i < N; i++) if (land(i) && (/Soil|auxite|placer/.test(type) || over[i] < 1000) && test(i)) { mask[i] = 1; cells.push(i); } const bears = r.u() < Math.pow(Math.sqrt(cells.length * km2) / 1000, NUMS.thin); if (!cells.length || !bears) { spots[type] = []; return; } place(type, mask, cells, poisson(r, Math.min(3000, count(cells.length * km2, ORES[type][0], r))), r); };
  for (const t in could) run(t, could[t]);
  { // gold washed out of its veins, along the rivers below them
    const m = new Uint8Array(N); for (const s of spots.goldVein) { if (over[s] > 10) continue; let i = s; for (let k = 0; k < 400 && land(i) && lem.down[i] !== i; k++) { if (L.loose[i] > 1 || k > 3) m[i] = 1; i = lem.down[i]; } }
    if (spots.goldVein.length) { const r = R('placer'), cells = []; for (let i = 0; i < N; i++) if (m[i]) cells.push(i); if (cells.length) place('placer', m, cells, poisson(r, count(cells.length * km2, ORES.placer[0], r)), r); } }
  { // aetherstone: veins in a ring around the few deep bodies of alkaline rock
    const r = R('aetherstone'), seen = new Uint8Array(N), mask = new Uint8Array(N), cells = []; for (let s = 0; s < N; s++) { if (seen[s] || B.top[s] > 1e8) continue; const body = [], todo = [s]; seen[s] = 1; while (todo.length) { const i = todo.pop(); body.push(i); const x = i % nx; for (const j of [x ? i - 1 : i, x < nx - 1 ? i + 1 : i, i >= nx ? i - nx : i, i + nx < N ? i + nx : i]) if (!seen[j] && B.top[j] < 1e8) { seen[j] = 1; todo.push(j); } } if (r.u() >= NUMS.alkaline) continue; let X = 0, Y = 0; for (const i of body) { X += g.X[i] / body.length; Y += g.Y[i] / body.length; } const a = Math.sqrt(body.length * dx * dx / Math.PI) + NUMS.ring; for (let i = 0; i < N; i++) if (land(i) && over[i] < 1000 && B.top[i] > Math.max(L.gone[i], B.lid[i]) && Math.hypot(g.X[i] - X, g.Y[i] - Y) < a && !mask[i]) { mask[i] = 1; cells.push(i); } }
    if (cells.length) place('aetherstone', mask, cells, poisson(r, count(cells.length * km2, ORES.aetherstone[0], r)), r); }
  // --- oil and gas: from sediment that has been hot enough, 60 C or more, in the provinces that were filled at all
  { const r = R('oil'), cells = []; let vol = 0; for (let i = 0; i < N; i++) if (land(i) && hot[i] >= 60 && sedi[i] > 300) { cells.push(i); vol += sedi[i] / 1000 * km2; }
    if (cells.length && r.u() < NUMS.bear) { const all = vol * NUMS.oil * Math.pow(10, NUMS.oilSpread * r.normal()), m = Math.max(1, poisson(r, cells.length * km2 / 1000 * NUMS.fields)), s = Array.from({ length: Math.min(m, 6000) }, () => Math.exp(NUMS.field * r.normal())), t = s.reduce((a, b) => a + b, 0), mask = new Uint8Array(N); for (const i of cells) mask[i] = 1; const here = [];
      for (const v of s) { let c = -1; for (let q = 0; here.length && q < 40; q++) { const p = here[here.length * r.u() | 0], d = jump(r), a = 2 * Math.PI * r.u(), x = Math.floor((g.X[p] + d * Math.cos(a) + g.margin) / dx), y = Math.floor((g.Y[p] + d * Math.sin(a) + g.margin) / dx), j = y * nx + x; if (x >= 0 && x < nx && j >= 0 && j < N && mask[j]) { c = j; break; } } if (c < 0) c = cells[cells.length * r.u() | 0]; here.push(c); const deep = Math.round(Math.min(sedi[c], 300 + r.u() * (sedi[c] - 300))); if (inside(c)) list.push({ type: hot[c] > 150 ? 'gas' : 'oil', metal: hot[c] > 150 ? 'gas' : 'oil', x: Math.round(g.X[c]), y: Math.round(g.Y[c]), mbbl: v / t * all / 1e6, deep, hidden: true }); } } }
  { const r = R('diamond'), cells = []; for (let i = 0; i < N; i++) if (land(i) && B.firm[i] > .5 && over[i] < 1000 && !B.old[i]) cells.push(i); if (cells.length) for (let k = poisson(r, cells.length * km2 * NUMS.pipe); k--;) { const c = cells[cells.length * r.u() | 0]; if (inside(c)) list.push({ type: 'diamond pipe', metal: 'diamonds', x: Math.round(g.X[c]), y: Math.round(g.Y[c]), deep: Math.round(over[c]), hidden: over[c] > 10 }); } }
  // --- what lies at the surface over whole districts, best use first
  // 1 salt pans 2 sulphur 3 rock salt 4 gypsum 5 phosphate 6 ironstone 7 chalk 8 china clay 9 limestone 10 slate 11 granite 12 glass sand 13 building sandstone 14 brick clay 15 peat 16 gravel 17 lava stone
  const dig = F(), power = F(), wood = F(), pit = 100; // pit: an open quarry, general knowledge
  const shallow = Object.fromEntries(keys.map(k => [k, i => bed[k][i] >= 0 && bed[k][i] < pit])); const saltDeep = i => bed.salt[i] >= 0 && bed.salt[i] < 1000;
  for (let i = 0; i < N; i++) { if (!land(i) || W.lake[i]) continue; const k = L.kind(i).key;
    dig[i] = W.brine[i] ? 1 : B.volcanic[i] && L.lava[i] > 200 ? 2 : saltDeep(i) ? 3 : W.marsh[i] && W.temp[i] < 10 ? 15 : shallow.phosphate(i) ? 5 : shallow.ironstone(i) ? 6 : shallow.gypsum(i) ? 4 : shallow.chalk(i) ? 7 : k === 'granite' ? (soil.leach[i] > 500 && soil.steep[i] < 10 ? 8 : 11) : { limestone: 9, slate: 10, gneiss: 11, greenstone: 11, quartzite: 12, sandstone: 13, youngSand: 13, shale: 14, clay: 14, lava: 17, loose: soil.steep[i] < .5 ? 14 : 16 }[k] || 0;
    const d = lem.down[i]; if (d !== i && !W.lake[i]) power[i] = Math.max(0, 9.81 * .75 * W.flow[i] * (f.h[i] - Math.max(0, f.h[d]))); // kW, 24: works of 1912 kept three quarters
    wood[i] = soil.tree[i] * soil.grow[i] * NUMS.wood; // m3 a hectare a year
  }
  return { list, coal, coalRank, coalDeep, dig, power, wood, salt: bed.salt, gypsum: bed.gypsum, phosphate: bed.phosphate, ironstone: bed.ironstone };
}
