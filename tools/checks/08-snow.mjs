// Snowfields and springs: every brook ends in water (or over the frame),
// and a sunlit snowfield has something to see on it without getting darker.
//   node tools/checks/08-snow.mjs path/to/src
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as d3d from "d3-delaunay";

globalThis.d3 = { Delaunay: d3d.Delaunay, Voronoi: d3d.Voronoi };
const src = resolve(process.argv[2] || "src"), load = (f) => import(pathToFileURL(src + "/" + f).href);
const eng = await load("engine/engine.mjs"), rel = await load("relief.mjs"), ct = await load("carto.mjs"), app = readFileSync(src + "/app.mjs", "utf8");
// the app's own way of making a map, without its page: borders and the raster are left out
const part = (from, to) => { const a = app.indexOf(from), b = app.indexOf(to, a); if (a < 0 || b < 0) throw new Error("app.mjs has no " + from); return app.slice(a, b); };
const make = new Function("E", "L", "C", `const { WX, WY, hashStr, segInt, pointInRing } = E, { growRelief, growFields, rlReach } = L, { ctCurve, ctD, ctSmooth, ctBorders, ctRings, ctRivers, ctJoin } = C;
  let cart = null, geo, params, model, mapMode = "atlas"; const RELIEF_W = 0, RELIEF_H = 0; function* growBorders(R, s, b) { return b; } function* shadeTile() {} function tillFields() {} function* raLay() {}
  ${part("const flip =", "// Long work in short turns")} ${part("function routeOf", "// where the pylons")}
  return (g, p, m) => { geo = g; params = p; model = m; cart = buildCart(m); const job = growCart(m, cart); let r; do r = job.next(); while (!r.done); return r.value; };`)(eng, rel, ct);
export const world = (hash) => { const S = eng.parseHash("#seed=" + hash), regions = eng.buildTopology(S), geo = eng.buildGeology(regions, S), m = eng.applyAttributes(regions, S, geo); return { m, c: make(geo, S, m) }; };

const { WX, WY } = eng;
const gap = (p, l) => { let d = Infinity; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1])); } return d; };
// where each brook comes to: "water", "frame", or how it fails
export const ends = (c) => {
  const R = c.R, nr = c.rivers.length, all = [...c.rivers, ...c.brooks.map(b => b.pts)];
  const next = all.map((l, i) => {
    const e = l[l.length - 1]; if (!e || l.length < 2) return "none";
    if (e[0] < 3 || e[1] < 3 || e[0] > WX - 3 || e[1] > WY - 3) return "frame";
    if (rel.rlAt(R, R.toWater, e[0], e[1]) * R.cell < 1) return "water";
    const j = all.findIndex((o, j) => j !== i && o.length > 1 && gap(e, o) < 0.6); return j < 0 ? i < nr ? "water" : "INLAND" : j; // rivers are the engine's word
  });
  return all.slice(nr).map((l, i) => { let k = i + nr; for (let n = 0; n < 40; n++) { k = next[k]; if (typeof k === "string") return k === "INLAND" && n ? "water" : k; } return "ROUND"; });
};
// how many pairs of streams cross, a join at an end not counted
export const crossings = (all) => {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), box = all.map(l => [0, 1].flatMap(k => [Math.min(...l.map(p => p[k])), Math.max(...l.map(p => p[k]))]));
  const cross = (P, Q) => { for (let i = 1; i < P.length - 1; i++) for (let j = 1; j < Q.length - 1; j++) if (side(P[i - 1], P[i], Q[j - 1]) * side(P[i - 1], P[i], Q[j]) < 0 && side(Q[j - 1], Q[j], P[i - 1]) * side(Q[j - 1], Q[j], P[i]) < 0) return 1; return 0; };
  let n = 0; all.forEach((P, i) => { for (let j = 0; j < i; j++) { const A = box[i], B = box[j]; if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) n += cross(P, all[j]); } }); return n;
};
export const WORLDS = ["atlas-19&regions=24", "atlas-3&regions=24", "quay&regions=30", "fresh12&regions=40", ...[1, 2, 3, 4, 5, 6].map(n => `fix-${n}&regions=40`), "vale&regions=16", "mere&regions=24", "tarn&regions=30", "dust&regions=60"];

if (process.argv[1].endsWith("08-snow.mjs")) {
  let bad = 0; const say = (ok, m) => { console.log((ok ? "ok  : " : "FAIL: ") + m); if (!ok) bad++; };
  let lost = 0, brooks = 0, over = 0, apart = 0, unpainted = 0, high = null;
  for (const h of WORLDS) {
    const { c } = world(h), R = c.R, nr = c.rivers.length, how = ends(c); if (h.startsWith("fresh12")) high = c;
    brooks += how.length; lost += how.filter(k => k !== "water" && k !== "frame").length;
    over += crossings([...c.rivers, ...c.brooks.map(b => b.pts)]);
    c.brooks.forEach((b, i) => {
      const s = R.streams[nr + i]; if (s.length !== b.pts.length || s.some((p, k) => p[0] !== b.pts[k][0] || p[1] !== b.pts[k][1])) apart++;
      if (s.some(p => p[0] > 0 && p[1] > 0 && p[0] < WX && p[1] < WY && !(R.fields.bank[(p[1] / R.cell | 0) * R.W + (p[0] / R.cell | 0)] < 7))) unpainted++; // the painter looks for water only this near a bed
    });
  }
  say(!lost, `${lost} of ${brooks} brooks end inland, in ${WORLDS.length} worlds`);
  say(!over, `${over} places where one stream runs across another`);
  say(!apart && !unpainted, `the line and the painted water are the same course (${apart} apart, ${unpainted} painted only in part)`);

  // three sunlit fields of fresh12, at px 0.08; before the drifts their mean was 237.6 and a step from pixel to pixel 0.1
  const S = high.sites.map(s => ({ ...s, town: 0, peak: 0 })), shot = (x, y, h) => rel.shadeRelief(high.R, S, 120, h, false, { x, y, w: 9.6, h: h * 0.08 }), lum = (o, i) => 0.3 * o[i * 4] + 0.59 * o[i * 4 + 1] + 0.11 * o[i * 4 + 2];
  let mean = 0, step = 0, seam = 0;
  for (const [x, y] of [[836, 620], [848, 616], [836, 584]]) {
    const o = shot(x, y, 90), two = [...shot(x, y, 40), ...shot(x, y + 3.2, 50)]; o.forEach((v, i) => { seam = Math.max(seam, Math.abs(v - two[i])); });
    for (let i = 0; i < 120 * 90; i++) { mean += lum(o, i) / 32400; if (i % 120) step += Math.abs(lum(o, i) - lum(o, i - 1)) / 32130; }
  }
  say(step > 0.7, `sunlit snow changes by ${step.toFixed(2)} levels from pixel to pixel`);
  say(Math.abs(mean - 237.6) < 4, `and its brightness is ${mean.toFixed(1)}, where it was 237.6`);
  say(seam <= 2, `strips join within ${seam} levels`);
  // specks: a pixel that stands out by 6 levels from eight much alike, all of them snow in shade
  let specks = 0, shade = 0;
  for (const x of [840, 860, 880, 900]) for (const y of [580, 600, 620, 640]) {
    const w = 250, o = rel.shadeRelief(high.R, S, w, 250, false, { x, y, w: 20, h: 20 });
    for (let j = 1; j < 249; j++) for (let i = 1; i < w - 1; i++) {
      const c = j * w + i, at = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1].map(d => c + d); if (at.some(q => o[q * 4 + 2] <= o[q * 4] + 12)) continue;
      const ring = at.map(q => lum(o, q)), lo = Math.min(...ring), hi = Math.max(...ring), v = lum(o, c); if (hi > 185 || hi - lo > 12) continue;
      shade++; if (v < lo - 6 || v > hi + 6) specks++;
    }
  }
  say(shade > 5e4 && specks < shade / 8000, `${specks} specks on ${shade} pixels of snow in shade`);
  process.exit(bad ? 1 : 0);
}
