// usage: node tools/checks/03-lumen.mjs /path/to/worktree/src
import * as d3 from "d3-delaunay"; import { resolve } from "node:path"; import { pathToFileURL } from "node:url";
globalThis.d3 = { Delaunay: d3.Delaunay };
const src = resolve(process.argv[2] || "src"), load = (f) => import(pathToFileURL(src + "/" + f).href);
const E = await load("engine/engine.mjs"), M = await load("relief.mjs"), L = await load("lumen.mjs"), D = await load("roads.mjs"), C = await load("carto.mjs");
const RA = await load("rails.mjs"); let bad = 0, railed = 0, crowded = 0, milled = 0, tight = 0; const say = (good, text) => { console.log((good ? "ok  : " : "FAIL: ") + text); if (!good) bad++; };
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };

// the ink of a drawing, for each unit of its length: width x opacity x contrast with green ground
const GROUND = [150, 180, 125], hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function ink(svg, len) {
  let t = 0, group = 1;
  for (const [tag] of svg.matchAll(/<g[^>]*>|<\/g>|<path[^>]*>/g)) {
    const at = (k, d) => { const m = tag.match(new RegExp(` ${k}="([^"]*)"`)); return m ? m[1] : d; };
    if (tag === "</g>") { group = 1; continue; } if (tag.startsWith("<g")) { group = +at("opacity", 1); continue; }
    if (at("stroke", "none") === "none") continue;
    const runs = at("d", "").split("M").filter(Boolean).map(q => q.split("L").map(p => p.split(",").map(Number)));
    const long = runs.reduce((s, q) => s + q.slice(1).reduce((v, p, i) => v + Math.hypot(p[0] - q[i][0], p[1] - q[i][1]), 0), 0);
    const dash = at("stroke-dasharray", "").split(" ").map(Number), full = dash.length > 1 ? dash[0] / (dash[0] + dash[1]) : 1;
    t += long * full * +at("stroke-width") * +at("opacity", 1) * group * Math.hypot(...hex(at("stroke")).map((v, i) => v - GROUND[i]));
  }
  return t / len;
}
const length = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const pylons = (p) => p.flatMap((a, i) => { const b = p[i + 1]; if (!b) return [a]; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 17)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
const o = { u: 1.5, atlas: true, inTown: false }; let loud = 0, road = Infinity, faint = Infinity, trunk = Infinity, plain = 0, loose = 0, count = 0; const worlds = [];
for (const h of ["atlas-3&regions=24", "fresh12&regions=40", "quay&regions=30", "atlas-19&regions=24"]) {
  const S = E.parseHash(`#seed=${h}&ep=10`), T = E.buildTopology(S), m = E.applyAttributes(T, S, E.buildGeology(T, S)), flip = (p) => [p[0], 1000 - p[1]];
  const wires = m.conduitEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, pts: pylons(m.wire(e.a, e.b).map(flip)) })); count += wires.length;
  for (const e of m.roadEdges.filter(e => e.cls === "road")) { const pts = m.ways.get(e.a < e.b ? e.a + ":" + e.b : e.b + ":" + e.a).map(flip); road = Math.min(road, ink(D.rdDraw([{ ...e, pts }], o), length(pts))); }
  for (const e of wires) { const q = ink(L.luDraw([e], [], o), length(e.pts)); loud = Math.max(loud, q); if (e.cls === "trunk") trunk = Math.min(trunk, q); else plain = Math.max(plain, q); faint = Math.min(faint, ink(L.luDraw([e], [], { ...o, atlas: false }), length(e.pts)) / q); }
  worlds.push({ m, wires, flip, S });
  // every wire is one path.conduit, from the one town to the other
  const drawn = [...L.luDraw(wires, [], o).matchAll(/<path class="conduit" d="([^"]*)"/g)].map(q => q[1].match(/[-\d.]+,[-\d.]+/g).map(p => p.split(",").map(Number)));
  const at = (i) => { const r = m.regions[i]; return [r.c[0], 1000 - r.c[1]]; }, by = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1;
  wires.forEach((e, i) => { const d = drawn[i], A = at(e.a), B = at(e.b); if (!d || !(by(d[0], A) && by(d[d.length - 1], B) || by(d[0], B) && by(d[d.length - 1], A))) loose++; });
}
// 1.5 was too thin to follow through woods and beside a river
say(loud <= 1.8 * road, `the strongest wire lays down ${loud.toFixed(0)} of ink, ${(loud / road).toFixed(2)} of the weakest road's (at most 1.8)`);
say(trunk > plain, `a trunk line is stronger than the others (${trunk.toFixed(0)} against ${plain.toFixed(0)})`);
say(faint > 1.5, `where the grid is the subject it is drawn at least ${faint.toFixed(1)} times as strong`);
say(count > 80 && !loose, `${count} wires in 4 worlds, ${loose} of them short of a town`);

// two towns with a river and a bay between them: a pier under every pylon in the water, a tower at each end
const bay = [[700, 380], [840, 380], [840, 1000], [700, 1000]], river = Array.from({ length: 120 }, (_, k) => [560, 200 + 4 * k, 1.2]);
const R = M.buildRelief({ seed: 7, WX: 1600, WY: 1000, seaLevel: 10, grid: { nx: 96, ny: 96, v: new Float32Array(97 * 97).fill(40) }, seas: [[bay]], lakes: [], rivers: [river.map(p => p.slice(0, 2))], dry: [] });
R.streams = [river]; const town = (x, y) => ({ x, y, biome: "steppe", rain: 45, warm: 50, town: 16, stood: 16, peak: 16, till: 0, was: 0 }), sites = [town(458, 500), town(1000, 500)];
const F = run(M.growFields(R, sites)), wire = { a: 0, b: 1, cls: "road", pts: pylons([[458, 500], [1000, 500]]) }; R.wires = [wire];
const px = 0.2, B = run(M.growBuilt(R, F, sites, 440, 480, 2900, 200, px)), pix = (x, y) => (Math.round((y - 480) / px) + B.M) * B.PW + Math.round((x - 440) / px) + B.M;
const wet = wire.pts.filter(([x, y]) => M.rlAt(R, R.water, x, y) > 0.5 || M.rlEdge(R, x, y) < 0), dryOut = wet.filter(([x, y]) => { let n = 0; for (let k = 0; k < 24; k++) { const c = pix(x + 0.95 * Math.cos(k * 0.262), y + 0.95 * Math.sin(k * 0.262)); if (B.cover[c] > 0.95 && B.up[c] > 0.3 && B.wet[c]) n++; } return n < 18; });
say(wet.length >= 6 && !dryOut.length, `${wet.length} pylons over water, ${dryOut.length} of them without a pier`);
const stand = L.luStand ? L.luStand(R, F, sites, wire) : [], ends = [stand[0], stand[stand.length - 1]].map((q, i) => q && q.kind === "tower" ? Math.hypot(q.x - sites[i].x, q.y - sites[i].y) : 99);
say(ends.every(d => d > 5 && d < 26), `the line ends in a receiving tower at the edge of each town (${ends.map(d => d.toFixed(0)).join(" and ")} units from the square)`);
let gap = 0; for (let i = 1; i < stand.length; i++) { const a = stand[i - 1], b = stand[i]; for (let t = 0.05; t < 1; t += 0.05) { let c = 0; for (let v = -1.5; v <= 1.5; v += px) c = Math.max(c, B.cover[pix(a.x + t * (b.x - a.x), a.y + t * (b.y - a.y) + v)]); if (c < 0.4) gap++; } }
say(stand.length > 20 && !gap, `the cable is whole from tower to tower (${stand.length} masts, ${gap} gaps)`);
// on the real ground of those worlds, no mast stands on a house, in a road or in an aetherworks
let masts = 0, house = 0, inRoad = 0, works = 0, towers = 0, paved = 0, stray = 0, roofs = 0, gantries = 0, bow = 0, bent = ""; const where = [];
for (const { m, wires, flip, S } of worlds) {
  const rings = (Q) => (Q || []).map(s => [s.outer, ...s.holes].map(r => r.map(flip))), geo = E.buildGeology(E.buildTopology(S), S), snaps = m.epochSnaps, last = snaps[snaps.length - 1];
  const ways = m.roadEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, traffic: e.traffic, pts: C.ctSmooth(m.ways.get(e.a < e.b ? e.a + ":" + e.b : e.b + ":" + e.a).map(flip), 2, false) }));
  const rivers = C.ctRivers(m.rivers.map(r => ({ pts: (r.trace || []).map(flip), into: r.confluenceInto >= 0 ? r.confluenceInto : undefined }))), wind = m.windDeg * Math.PI / 180;
  const reach = (p, cap) => p < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(p) + (cap ? 6 : 0));
  const at = m.regions.map(r => { const town = reach(last.pop[r.id], r.isCapital), sizes = snaps.map(s => reach(s.pop[r.id], r.isCapital)); return { x: r.c[0], y: 1000 - r.c[1], biome: r.biome, rain: r.rainfall, warm: r.temperature, till: 0.8, was: 0.8, town, peak: Math.max(...sizes), stood: Math.max(...sizes.slice(town ? -4 : 0)), works: r.refining > 0 && town > 0, aerie: r.isSkyport === 1, mine: town > 0 && last.E[r.id] >= 55, port: r.isPort === 1 }; });
  const G = M.buildRelief({ seed: E.hashStr ? E.hashStr(String(S.seed)) : 7, WX: 1600, WY: 1000, seaLevel: m.seaLevel, grid: geo.reliefGrid, seas: rings(m.seaShapes), lakes: rings(m.lakeShapes), rivers, brooks: [], streams: rivers.map(p => p.map(q => [...q, 0.6])), dry: at.map(s => [s.x, s.y]), roads: ways.map(w => w.pts), wind: [Math.cos(wind), -Math.sin(wind)] });
  G.ways = ways; G.sites = at; const F = run(M.growFields(G, at)); G.wires = wires; RA.raLines(G); const inns = D.rdInns(G, F, at), mills = M.rlRiverworks(G, F, at).filter(q => q.kind === "weir").map(q => { const v = (q.w + 2) * q.side; return [q.x + 0.4 * q.ux - v * q.uy, q.y + 0.4 * q.uy + v * q.ux]; }), rail = [...RA.raTrack(G), ...(RA.raSidings || (() => []))(G)].flatMap(t => t.P.slice(1).map((b, i) => [t.P[i], b]));
  const segs = ways.flatMap(w => w.pts.slice(1).map((b, i) => [w.pts[i], b])), off = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
  const plants = at.filter(s => s.works).map(s => M.rlPlant(G, s)).filter(Boolean);
  for (const e of wires) {
    const line = L.luStand ? L.luStand(G, F, at, e) : e.pts.map(([x, y], i) => ({ x, y, kind: !i || i === e.pts.length - 1 ? "tower" : "pylon" }));
    railed += line.filter(q => RA.raClear(G, q.x, q.y) < 0).length;
    if (L.luStand) for (const p of e.pts) { const d = Math.min(...line.slice(1).map((b, i) => off(p[0], p[1], [line[i].x, line[i].y], [b.x, b.y]))); if (Math.min(...[line[0], line[line.length - 1]].map(q => Math.hypot(q.x - p[0], q.y - p[1]))) > d + 0.01 && d > bow) { bow = d; bent = `${S.seed} ${p.map(v => v.toFixed(0))}`; } }
    for (const q of line) {
      const m = q.kind === "tower" ? 1.2 : 0.8; if (q.kind === "pylon" || q.kind === "tower") crowded += inns.some(p => Math.hypot(p.x - q.x, p.y - q.y) < 2.4 + m), milled += mills.some(p => Math.hypot(p[0] - q.x, p[1] - q.y) < 3.5); if (q.kind === "tower") tight += rail.some(([a, b]) => off(q.x, q.y, a, b) < 2.8);
      const near = Math.min(...segs.map(([a, b]) => off(q.x, q.y, a, b))), say2 = (k) => where.push(`${S.seed} ${k} ${q.x.toFixed(0)},${q.y.toFixed(0)}`);
      stray = Math.max(stray, Math.min(...e.pts.slice(1).map((b, i) => off(q.x, q.y, e.pts[i], b))));
      if (plants.some(P => Math.hypot(P.x - q.x, P.y - q.y) < 14.5)) { works++; say2("works"); }
      if (q.kind === "tower") { towers++; if (near < 1.5) { paved++; say2("tower in road"); } continue; }
      if (q.kind === "roof") { roofs++; continue; }
      if (q.kind === "gantry") { gantries++; for (const z of [-1.9, 1.9]) if (Math.min(...segs.map(([a, b]) => off(q.x - z * q.uy, q.y + z * q.ux, a, b))) < 0.9) { inRoad++; say2("gantry foot in road"); } continue; }
      masts++; if (near < 1.45) { inRoad++; say2("road"); }
      if (M.rlTown && M.rlTown(G, F, at, q.x, q.y)) { house++; say2("house"); }
    }
  }
}
if (where.length) console.log("      " + where.slice(0, 12).join("; "));
say(M.rlTown && masts > 300 && !house, `${masts} masts, ${M.rlTown ? house : "unknown how many"} on houses (and at turns without room ${roofs} roof brackets, ${gantries} gantries over a road)`);
say(!crowded && !milled, `${crowded} stands at an inn, a tollhouse or a depot, and ${milled} at a mill`); say(!tight, `${tight} towers within 2.8 units of a rail`);
say(!railed, `${railed} stands on a track, a station or its yard`);
say(!inRoad && !paved, `${inRoad} masts and ${paved} of ${towers} towers in a road`);
say(!works, `${works} stands in an aetherworks or its spoil`);
say(stray < 0.01, `every stand is on its own line (at most ${stray.toFixed(2)} off)`);
say(bow < 2, `the cable keeps to its line where it turns (at most ${bow.toFixed(1)} off${bent && ", at " + bent})`);
process.exit(bad ? 1 : 0);
