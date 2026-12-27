// Open country has something on it close up, in every kind of land, without changing its colour,
// and two strips of it join. usage: node tools/checks/04-country.mjs path/to/src
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { buildRelief, shadeRelief } = await import(pathToFileURL(resolve(process.argv[2] || "src", "relief.mjs")));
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
    if (px < 0.1) { const all = shot(700, 480, 200, 120, px), low = shot(700, 480 + 60 * px, 200, 60, px); let bad = 0; for (let k = 0; k < low.length; k++) if (Math.abs(low[k] - all[200 * 60 * 4 + k]) > 1) bad++; say(!bad, `${kind}: two strips join (${bad} values differ)`); }
  }
}
if (process.argv[3] === "--print") console.log(JSON.stringify(found));
process.exit(failures ? 1 : 0);
