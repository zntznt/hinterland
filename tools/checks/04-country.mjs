// Open country has something on it close up, in every kind of land, without changing its colour,
// its strips join both ways, and its walls, pens and flocks keep off roads, rivers and fields. From afar
// the land has the colours it has close up. usage: node tools/checks/04-country.mjs path/to/src
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { buildRelief, shadeRelief, growFields, rlEdge, rlField } = await import(pathToFileURL(resolve(process.argv[2] || "src", "relief.mjs")));
let failures = 0;
const say = (good, what) => { console.log((good ? "ok  : " : "FAIL: ") + what); if (!good) failures++; };

// a gentle plain under one climate at a time, far from its one town, with a river for the marsh to lie on
const g = Float32Array.from({ length: 97 * 97 }, (_, k) => 24 + 4 * Math.sin(k % 97 / 9) * Math.cos((k / 97 | 0) / 7));
const KINDS = { // rain, warmth, biome
  grass: [44, 60, "grassland"], steppe: [30, 60, "steppe"], moor: [40, 18, "moor"], marsh: [40, 60, "marsh"], desert: [2, 70, "badland"],
};
// the contrast and mean colour of each before open country was drawn; --print measures them
const BASE = {
  "grass0.3": [0.42,202.2,206.3,161.7],
  "grass0.08": [0.42,204.2,208,163.1],
  "steppe0.3": [0.33,221.1,212.9,175.1],
  "steppe0.08": [0.42,221.3,213.4,175.8],
  "moor0.3": [0.42,187.9,188.8,156.9],
  "moor0.08": [0.5,188.3,189.2,157.6],
  "marsh0.3": [0.42, 194, 203.5, 165.9],
  "marsh0.08": [0.42, 198.9, 203.4, 166],
  "desert0.3": [0.33,223.1,203.1,168.8],
  "desert0.08": [0.42,223.2,203.4,169.3],
};
const found = {};
for (const [kind, [rain, warm, biome]] of Object.entries(KINDS)) {
  const at = kind === "marsh" ? 525 : 560, river = [[100, at], [1500, at]], R = buildRelief({ seed: 7, WX: 1600, WY: 1000, seaLevel: 10, grid: { nx: 96, ny: 96, v: g }, seas: [], lakes: [], rivers: [river], streams: [river.map(p => [...p, 0.8])], dry: [], wind: [0.8, 0.6] });
  const town = [{ x: 200, y: 150, biome, rain, warm, till: 0, was: 0, town: 8, peak: 8, stood: 8 }], shot = (x, y, w, h, px) => shadeRelief(R, town, w, h, false, { x, y, w: w * px, h: h * px });
  for (const px of [0.3, 0.08]) {
    const W = 260, H = 200, d = Math.round(1.2 / px), mean = [0, 0, 0], diffs = []; let N = 0;
    for (const [x, y] of [[700, 480], [900, 575], [1100, 490], [1250, 580]]) {
      const im = shot(x, y, W, H, px), l = (k) => (im[k * 4] + im[k * 4 + 1] + im[k * 4 + 2]) / 3;
      for (let k = 0; k < W * H; k++) { N++; for (let c = 0; c < 3; c++) mean[c] += im[k * 4 + c]; }
      // how far each point is from the middle of its near surroundings; the typical one, so that trees do not count
      for (let j = d; j < H - d; j += 2) for (let i = d; i < W - d; i += 2) { const k = j * W + i; diffs.push(Math.abs(l(k) - (l(k - d) + l(k + d) + l(k - d * W) + l(k + d * W)) / 4)); }
    }
    found[kind + px] = [+diffs.sort((a, b) => a - b)[diffs.length >> 1].toFixed(2), ...mean.map(v => +(v / N).toFixed(1))];
    if (process.argv[3] === "--print") continue;
    const [c0, ...m0] = BASE[kind + px], [c1, ...m1] = found[kind + px], off = Math.max(...m0.map((v, k) => Math.abs(v - m1[k])));
    say(c1 >= 2 * c0, `${kind} at ${px}: contrast ${c1}, was ${c0}`); say(off < 3, `${kind} at ${px}: mean colour moved ${off.toFixed(1)}`);
    if (px < 0.1) { const all = shot(700, 480, 200, 120, px), low = shot(700, 480 + 60 * px, 200, 60, px); let bad = 0; for (let k = 0; k < low.length; k++) if (Math.abs(low[k] - all[200 * 60 * 4 + k]) > 1) bad++; const right = shot(700 + 90 * px, 480, 110, 120, px); for (let j = 0; j < 120; j++) for (let i = 0; i < 440; i++) if (Math.abs(right[j * 440 + i] - all[j * 800 + 360 + i]) > 1) bad++; say(!bad, `${kind}: strips join, one below another and side by side (${bad} values differ)`); }
  }
}
if (process.argv[3] === "--print") console.log(JSON.stringify(found));
else { // four farmed worlds, each with a river and two roads: every corner of whatever stands there, in the year with most under the plough
  const n = { wall: 0, pen: 0, flock: 0, peat: 0 }, on = { road: 0, river: 0, field: 0 };
  for (const seed of [7, 8, 9, 10]) for (const [rain, warm, biome] of [KINDS.grass, KINDS.moor]) {
    const river = [[0, 420], [800, 520], [1600, 440]], roads = [[[0, 300], [700, 330], [1600, 250]], [[300, 1000], [420, 600], [380, 0]]];
    const R = buildRelief({ seed, WX: 1600, WY: 1000, seaLevel: 10, grid: { nx: 96, ny: 96, v: g }, seas: [], lakes: [], rivers: [river], streams: [river.map(p => [...p, 0.8])], roads, dry: [], wind: [0.8, 0.6] });
    const S = [[250, 200], [600, 250], [1000, 300], [1350, 200], [250, 700], [650, 750], [1050, 700], [1400, 800]].map(([x, y]) => ({ x, y, biome, rain, warm, till: 0.9, was: 0.9, town: 8, peak: 8, stood: 8 }));
    let job = growFields(R, S), at = job.next(); while (!at.done) at = job.next();
    const F = at.value, off = (x, y) => Math.min(...roads.flatMap(l => l.slice(1).map((b, i) => { const a = l[i], X = b[0] - a[0], Y = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y))); return Math.hypot(x - a[0] - t * X, y - a[1] - t * Y); })));
    for (const q of (F.rare || []).filter(Boolean)) {
      n[q.kind]++; if (q.w) n.pen++;
      const pts = q.kind === "wall" ? [[q.lo, 0], [q.hi, 0], [(q.lo + q.hi) / 2, 0]].concat(q.w ? [[q.u - q.w, q.d], [q.u + q.w, q.d]] : []) : q.kind === "flock" ? [[-5, 0], [5, 0], [0, -3], [0, 3]] : [[-q.long, 0], [q.long, 0]];
      for (const [U, V] of pts) { const x = q.x + U * q.ca - V * q.sa, y = q.y + U * q.sa + V * q.ca; if (off(x, y) < 1.5) on.road++; if (rlEdge(R, x, y) < 1) on.river++; if (rlField(F, S, 1600, R.noise, x, y)) on.field++; }
    }
  }
  say(n.wall > 5 && n.pen > 1 && n.pen < 0.6 * n.wall && n.flock > 5 && !on.road && !on.river && !on.field, `${n.wall} walls (${n.pen} with a pen), ${n.flock} flocks and ${n.peat} peat cuttings: ends on a road ${on.road}, in a river ${on.river}, in a field ${on.field}`);
}
if (process.argv[3] !== "--print") { // real worlds: a field ends at its own edge, never along the coarse grid it was looked up in, and marsh water keeps off the plough
  const { world } = await import("./01-roads.mjs"), { cnHeld } = await import(pathToFileURL(resolve(process.argv[2] || "src", "country.mjs"))); let steps = 0, pools = 0, wet = 0;
  for (const hash of ["#seed=quay&regions=30&ep=10", "#seed=fresh12&regions=24&ep=10", "#seed=atlas-1&regions=24&ep=10", "#seed=atlas-19&regions=24&ep=10"]) {
    const { R, F, sites } = world(hash), field = (x, y) => rlField(F, sites, 1600, R.noise, x, y), id = (q) => (q ? q.crop + (q.wild ? 9 : 0) : -1), inner = (q) => !q || q.edge > 0.15;
    const along = (len, at) => { let run = 0; for (let t = 1; t < len; t++) { const [a, b] = at(t); run = id(a) !== id(b) && inner(a) && inner(b) ? run + 1 : 0; if (run === 4) steps++; } };
    for (let k = 1; k < 200; k++) along(1000, t => [field(8 * k - 0.02, t), field(8 * k + 0.02, t)]); for (let k = 1; k < 125; k++) along(1600, t => [field(t, 8 * k - 0.02), field(t, 8 * k + 0.02)]);
    for (let y = 3; y < 997; y += 0.8) for (let x = 3; x < 1597; x += 0.8) { const c = (y / 2 | 0) * R.W + (x / 2 | 0); if (F.open[c * 8 + 2] < 0.36 || R.water[c] || !cnHeld(R, F, x, y)) continue; pools++; if ([[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].some(([p, q]) => field(x + p, y + q))) wet++; }
  }
  say(!steps, `${steps} square steps in the fields`); say(pools > 1000 && !wet, `marsh water at ${pools} spots, ${wet} of them by ploughed ground`);
}
if (process.argv[3] !== "--print") { // the whole map (0.8 units to a pixel) against the painting (0.5), in patches of 20 units that are one kind of land, without its towns
  const { world } = await import("./01-roads.mjs"), { rlTimber } = await import(pathToFileURL(resolve(process.argv[2] || "src", "relief.mjs"))), got = {};
  for (const hash of ["#seed=quay&regions=30&ep=10", "#seed=atlas-7&regions=24&ep=10", "#seed=dust&regions=60&ep=10"]) {
    const { R, F, sites } = world(hash), timber = rlTimber(R, F, sites), here = {}; for (const S of sites) S.town = S.stood = 0;
    for (let y = 10; y < 970; y += 20) for (let x = 10; x < 1570; x += 20) {
      const kinds = new Set(); let n = 0;
      for (let v = 2; v < 20; v += 4) for (let u = 2; u < 20; u += 4) {
        const X = x + u, Y = y + v, c = (Y / 2 | 0) * R.W + (X / 2 | 0), i = (Y / 8 | 0) * F.cw + (X / 8 | 0), q = rlField(F, sites, 1600, R.noise, X, Y); if (R.toWater[c] < 6 || F.bank[c] < 6 || F.road[c] < 3) n = -99;
        n++; kinds.add(q ? (q.wild ? "fallow" : "farmland") : timber(X, Y) ? "planted wood" : R.h[c] > 0.4 ? "high" : F.bio[3][i] > 0.7 ? "forest" : F.kind[2][i] > 0.6 ? "marsh" : F.kind[1][i] > 0.6 ? "moor" : F.kind[0][i] > 0.6 ? "desert" : F.bio[3][i] < 0.2 ? "steppe" : "open wood");
      }
      if (n > 0 && kinds.size === 1) { const [k] = kinds; (here[k] = here[k] || []).push([x, y]); }
    }
    for (const [k, all] of Object.entries(here)) for (let i = 0; i < Math.min(10, all.length); i++) {
      const [x, y] = all[Math.floor((i + 0.5) * all.length / Math.min(10, all.length))], mean = (n) => { const o = shadeRelief(R, sites, n, n, false, { x, y, w: 20, h: 20 }), m = [0, 0, 0]; o.forEach((v, k) => { if (k % 4 < 3) m[k % 4] += v / n / n; }); return m; };
      const far = mean(25), near = mean(40); (got[k] = got[k] || []).push(near.map((v, c) => v - far[c]));
    }
  }
  for (const [k, all] of Object.entries(got)) { if (all.length < 5) continue; const off = [0, 1, 2].map(c => all.reduce((a, d) => a + d[c], 0) / all.length); say(Math.max(...off.map(Math.abs)) < 7, `${k}: from afar its colour is ${off.map(v => v.toFixed(1)).join(", ")} from the painting's (${all.length} patches)`); }
}
process.exit(failures ? 1 : 0);
