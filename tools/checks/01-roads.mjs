// The roads close up, on numbers. node tools/checks/01-roads.mjs [path to a src folder]
// Four worlds are laid out as the app does it (see growCart), without a browser.
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as d3d from "d3-delaunay";
const src = resolve(process.argv[2] || resolve(dirname(fileURLToPath(import.meta.url)), "../../src")), load = (f) => import(pathToFileURL(resolve(src, f)));
globalThis.d3 = { Delaunay: d3d.Delaunay, Voronoi: d3d.Voronoi };
const eng = await load("engine/engine.mjs"), ct = await load("carto.mjs"), rl = await load("relief.mjs");
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }, WX = 1600, WY = 1000, flip = (p) => [p[0], WY - p[1]];
export function world(hash) {
  const S = eng.parseHash(hash), regions = eng.buildTopology(S), geo = eng.buildGeology(regions, S), m = eng.applyAttributes(regions, S, geo), rings = (q) => (q || []).map(s => [s.outer, ...s.holes].map(rg => rg.map(flip)));
  const rivers = ct.ctRivers(m.rivers.map(rv => ({ pts: (rv.trace || []).map(flip), into: rv.confluenceInto >= 0 ? rv.confluenceInto : undefined }))), brooks = ct.ctRivers(m.brooks.map(b => ({ pts: b.pts.map(flip) })));
  const ways = m.roadEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, traffic: e.traffic, pts: ct.ctSmooth(m.ways.get(e.a < e.b ? e.a + ":" + e.b : e.b + ":" + e.a).map(flip), 2, false) }));
  const hw = (l, f) => l.map((p, k) => [...p, 0.35 * f(k / (l.length - 1 || 1))]), last = m.epochSnaps[m.epochSnaps.length - 1];
  const sites = m.regions.map(r => { const town = last.pop[r.id] < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(last.pop[r.id])); return { x: r.c[0], y: WY - r.c[1], biome: r.biome, rain: r.rainfall, warm: r.temperature, till: town ? 1 : 0, was: town ? 1 : 0, town, peak: town, stood: town }; });
  const R = run(rl.growRelief({ seed: 5, WX, WY, seaLevel: m.seaLevel, grid: geo.reliefGrid, seas: rings(m.seaShapes), lakes: rings(m.lakeShapes), rivers, brooks, dry: sites.map(s => [s.x, s.y]), roads: ways.map(w => w.pts),
    streams: [...rivers.map((l, i) => hw(l, t => (0.4 + (0.1 + 1.9 * Math.sqrt(Math.min(1, m.rivers[i].flow / 100))) * t) * Math.min(1, 0.2 + 10 * t))), ...brooks.map((l, i) => hw(l, t => Math.min(0.65, 0.175 + Math.sqrt(m.brooks[i].area) / 76) * Math.min(1, 0.12 + 1.6 * t)))] }));
  R.ways = ways; run(rl.growFields(R, sites)); return { R, F: R.fields, sites, ways };
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let blocked = 0, blocks = 0, roads = 0, treed = 0, looked = 0, bad = 0; const wide = { highway: [], road: [], track: [] }, mid = (v) => v.sort((a, b) => a - b)[v.length >> 1] || 0;
  for (const hash of ["#seed=quay&regions=30&ep=10", "#seed=atlas-19&regions=24&ep=10", "#seed=fresh12&regions=40&ep=10", "#seed=atlas-3&regions=24&ep=10"]) {
    const { R, F, sites, ways } = world(hash), timber = rl.rlTimber(R, F, sites), px = 0.1, PW = 90;
    for (let y = 5; y < WY; y += 10) for (let x = 5; x < WX; x += 10) blocks += !!timber(x, y);
    for (const w of ways) for (let i = 1; i < w.pts.length; i++) for (let q = 0; q < 4; q++) { roads++; blocked += !!timber(w.pts[i - 1][0] + (w.pts[i][0] - w.pts[i - 1][0]) * q / 4, w.pts[i - 1][1] + (w.pts[i][1] - w.pts[i - 1][1]) * q / 4); }
    for (const w of ways) for (let i = 6; i < w.pts.length - 6; i += 14) {
      const [x, y] = w.pts[i], a = w.pts[i - 1], b = w.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x0 = x - PW * px / 2, y0 = y - PW * px / 2;
      if (rl.rlEdge(R, x, y) < 2 || sites.some(s => Math.hypot(s.x - x, s.y - y) < 60) || ways.some(o => o !== w && o.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < 5))) continue; // in the open, and alone
      const U = run(rl.growBuilt(R, F, sites, x0, y0, PW, PW, px)), at = (d) => { const u = Math.round((x - (b[1] - a[1]) / L * d - x0) / px) + U.M, v = Math.round((y + (b[0] - a[0]) / L * d - y0) / px) + U.M; return v * U.PW + u; };
      let l = 0, r = 0; const on = (d) => U.cover[at(d)] > (w.cls === "track" ? 0.12 : 0.85) && Math.abs(U.up[at(d)]) < 0.3; while (l < 3 && on(-l)) l += 0.05; while (r < 3 && on(r)) r += 0.05;
      wide[w.cls].push(l + r);
      for (const p of [0.1, 0.3]) { const n = 60, T = rl.rlTrees(R, F, sites, new Float32Array(n * n), n, n, x - n / 2 * p, y - n / 2 * p, p, 1, timber); looked++; treed += T.crown[(n / 2) * n + n / 2] > 0; }
    }
  }
  const [h, r, t] = ["highway", "road", "track"].map(c => mid(wide[c])), say = (ok, m) => { console.log((ok ? "ok  : " : "FAIL: ") + m); bad += !ok; };
  say(blocks > 60 && !blocked, `${blocked} of ${roads} road points lie in a timber block (${blocks} points of the country do)`);
  say(t > 0 && r >= 1.25 * t && h >= 1.25 * r, `measured widths: highway ${h.toFixed(2)}, road ${r.toFixed(2)}, track ${t.toFixed(2)} (${wide.highway.length}, ${wide.road.length}, ${wide.track.length} places)`);
  say(looked > 60 && !treed, `${treed} of ${looked} road points have a tree over them`);
  process.exit(bad ? 1 : 0);
}
