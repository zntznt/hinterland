// Railways: node tools/checks/02-rails.mjs /path/to/worktree/src
import { resolve } from "node:path"; import { pathToFileURL } from "node:url"; import * as d3 from "d3-delaunay";
globalThis.d3 = d3;
const from = (f) => import(pathToFileURL(resolve(process.argv[2] || "src", f)).href), eng = await from("engine/engine.mjs"), { buildRelief, growFields, rlTown } = await from("relief.mjs"), { ctRivers, ctJoin, ctSmooth } = await from("carto.mjs"), { raLines, raTrack } = await from("rails.mjs");
let bad = 0; const say = (good, m) => { console.log((good ? "ok  : " : "FAIL: ") + m); if (!good) bad++; };
const flat = (p) => [p[0], 1000 - p[1]], run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };

// the ground, roads and towns as app.mjs hands them to the drawing; `year` is one of its epochs
function world(seed, regions, year) {
  const S = eng.parseHash(`#seed=${seed}&regions=${regions}&ep=10`), T = eng.buildTopology(S), geo = eng.buildGeology(T, S), m = eng.applyAttributes(T, S, geo), shapes = (q) => (q || []).map(s => [s.outer, ...s.holes].map(rg => rg.map(flat)));
  const half = (flow, t) => (0.4 + (0.1 + 1.9 * Math.sqrt(Math.min(1, flow / 100))) * t) * Math.min(1, 0.2 + 10 * t), rivers = ctRivers(m.rivers.map(rv => ({ pts: (rv.trace || []).map(flat), into: rv.confluenceInto >= 0 ? rv.confluenceInto : undefined }))), brooks = ctRivers(m.brooks.map(b => ({ pts: b.pts.map(flat) })));
  const snaps = m.epochSnaps, size = (q, r) => { const p = q.pop[r.id]; return p < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(p) + (r.isCapital ? 6 : 0)); };
  const sites = m.regions.map(r => ({ x: r.c[0], y: 1000 - r.c[1], biome: r.biome, rain: r.rainfall, warm: r.temperature, name: r.id, town: size(snaps[year], r), peak: Math.max(...snaps.map(q => size(q, r))), port: r.isPort === 1, aerie: r.isSkyport === 1, works: r.refining > 0, till: 0.5 }));
  const ways = m.roadEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, traffic: e.traffic, pts: ctSmooth(geo.ways.get(Math.min(e.a, e.b) + ":" + Math.max(e.a, e.b)).map(flat), 2, false) }));
  const R = buildRelief({ seed: [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), WX: 1600, WY: 1000, seaLevel: m.seaLevel, grid: geo.reliefGrid, seas: shapes(m.seaShapes), lakes: shapes(m.lakeShapes), rivers, brooks, dry: sites.map(s => [s.x, s.y]), roads: ways.map(w => w.pts), wind: [Math.cos(m.windDeg * Math.PI / 180), -Math.sin(m.windDeg * Math.PI / 180)],
    streams: [...rivers.map((p, i) => p.map((q, k) => [...q, 0.35 * half(m.rivers[i].flow, k / (p.length - 1 || 1))])), ...brooks.map((p, i) => p.map((q, k) => [...q, 0.35 * Math.min(0.65, 0.175 + Math.sqrt(m.brooks[i].area) / 76) * Math.min(1, 0.12 + 1.6 * k / (p.length - 1 || 1))]))] });
  R.ways = ways; R.sites = sites; run(growFields(R, sites));
  return { R, sites, ways };
}

let lines = 0, astray = 0, wet = 0, tight = 1e9, over = 0, bare = 0, moved = 0, housed = 0, held = 0;
const worlds = [["quay", 30], ["atlas-3", 24], ["fresh12", 40], ["atlas-19", 24], ["land-3", 60], ["bord-1", 40]], empty = [];
for (const [seed, n] of worlds) {
  const { R, sites } = world(seed, n, 10), L = raLines(R), early = world(seed, n, 0), side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  if (!L.length) { empty.push(seed); continue; } const grown = sites.map(S => ({ ...S, town: S.peak })); lines += L.length;
  if (JSON.stringify(L) !== JSON.stringify(raLines(early.R))) moved++;
  const tracks = raTrack(R), by = (p, j) => Math.hypot(p[0] - sites[j].x, p[1] - sites[j].y) < 1.7 * sites[j].peak + 36;
  L.forEach((l, n) => { const P = l.pts;
    if (l.a === l.b || !by(P[0], l.a) || !by(P[P.length - 1], l.b)) astray++;
    P.forEach(([x, y], i) => { if (R.water[(y / R.cell | 0) * R.W + (x / R.cell | 0)]) wet++;
      const a = P[i - 2], b = P[i], c = P[i + 2]; if (a && c) tight = Math.min(tight, Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) * Math.hypot(c[0] - a[0], c[1] - a[1]) / (2 * Math.abs(side(a, b, c)) || 1e-9)); });
    const T = tracks[n].P; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      for (const v of [-0.7, 0, 0.7]) { held++; if (rlTown(R, R.fields, grown, a[0] - (b[1] - a[1]) / w * v, a[1] + (b[0] - a[0]) / w * v)) housed++; }
      for (const s of R.streams) for (let k = 1; k < s.length; k++) { const c = s[k - 1], d = s[k], p = side(c, d, a), q = side(c, d, b); if (p * q >= 0 || side(a, b, c) * side(a, b, d) >= 0) continue; over++; const at = a[2] + (b[2] - a[2]) * p / (p - q); if (!tracks[n].spans.some(z => at > z[0] && at < z[1])) bare++; } }
  });
}
say(!empty.length, `a railway in every world (${lines} lines in ${worlds.length})${empty.length ? ", none in " + empty.join() : ""}`);
say(lines && !astray, `every line joins two towns (${astray} astray)`);
say(lines && !wet, `no point of a line lies in the sea or a lake (${wet} do)`);
say(lines && tight >= 12 && tight < 1e9, `no curve is tighter than 12 units (tightest ${tight.toFixed(1)})`);
say(over && !bare, `every river crossing has its viaduct (${over} crossings, ${bare} without)`);
say(lines && !moved, `the lines are the same in the first year and the last (${moved} worlds differ)`);
say(lines && housed / held < 0.005, `the track keeps off the houses of the largest town there ever was (${housed} of ${held} spots on one)`);
process.exit(bad ? 1 : 0);
