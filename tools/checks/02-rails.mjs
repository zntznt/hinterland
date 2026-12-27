// Railways: node tools/checks/02-rails.mjs /path/to/worktree/src
import { resolve } from "node:path"; import { pathToFileURL } from "node:url"; import * as d3 from "d3-delaunay";
globalThis.d3 = d3;
const from = (f) => import(pathToFileURL(resolve(process.argv[2] || "src", f)).href), eng = await from("engine/engine.mjs"), { buildRelief, growFields, growBuilt, rlTown, rlPlant, rlAerie, rlMine, rlEdge, rlAt } = await from("relief.mjs"), { ctRivers, ctJoin, ctSmooth } = await from("carto.mjs"), { raLines, raLay, raKey, raTrack, raSidings = () => [] } = await from("rails.mjs"), { rdNet } = await from("roads.mjs");
let bad = 0; const say = (good, m) => { console.log((good ? "ok  : " : "FAIL: ") + m); if (!good) bad++; };
const flat = (p) => [p[0], 1000 - p[1]], run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };

// the ground, roads and towns as app.mjs hands them to the drawing; `year` is one of its epochs
function world(seed, regions, year, more = "") {
  const S = eng.parseHash(`#seed=${seed}&regions=${regions}&ep=10${more}`), T = eng.buildTopology(S), geo = eng.buildGeology(T, S), m = eng.applyAttributes(T, S, geo), shapes = (q) => (q || []).map(s => [s.outer, ...s.holes].map(rg => rg.map(flat)));
  const half = (flow, t) => (0.4 + (0.1 + 1.9 * Math.sqrt(Math.min(1, flow / 100))) * t) * Math.min(1, 0.2 + 10 * t), rivers = ctRivers(m.rivers.map(rv => ({ pts: (rv.trace || []).map(flat), into: rv.confluenceInto >= 0 ? rv.confluenceInto : undefined }))), brooks = ctRivers(m.brooks.map(b => ({ pts: b.pts.map(flat) })));
  const snaps = m.epochSnaps, size = (q, r) => { const p = q.pop[r.id]; return p < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(p) + (r.isCapital ? 6 : 0)); };
  const sites = m.regions.map(r => ({ x: r.c[0], y: 1000 - r.c[1], biome: r.biome, rain: r.rainfall, warm: r.temperature, name: r.id, town: size(snaps[year], r), peak: Math.max(...snaps.map(q => size(q, r))), port: r.isPort === 1, aerie: r.isSkyport === 1, works: r.refining > 0, till: 0.5 }));
  const ways = m.roadEdges.map(e => ({ a: e.a, b: e.b, cls: e.cls, traffic: e.traffic, pts: ctSmooth(geo.ways.get(Math.min(e.a, e.b) + ":" + Math.max(e.a, e.b)).map(flat), 2, false) }));
  const R = buildRelief({ seed: [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261), WX: 1600, WY: 1000, seaLevel: m.seaLevel, grid: geo.reliefGrid, seas: shapes(m.seaShapes), lakes: shapes(m.lakeShapes), rivers, brooks, dry: sites.map(s => [s.x, s.y]), roads: ways.map(w => w.pts), wind: [Math.cos(m.windDeg * Math.PI / 180), -Math.sin(m.windDeg * Math.PI / 180)],
    streams: [...rivers.map((p, i) => p.map((q, k) => [...q, 0.35 * half(m.rivers[i].flow, k / (p.length - 1 || 1))])), ...brooks.map((p, i) => p.map((q, k) => [...q, 0.35 * Math.min(0.65, 0.175 + Math.sqrt(m.brooks[i].area) / 76) * Math.min(1, 0.12 + 1.6 * k / (p.length - 1 || 1))]))] });
  R.ways = ways; R.sites = sites; run(growFields(R, sites));
  return { R, sites, ways };
}

// a setting moves the roads' rank and the towns' size: laid again on a copy of the ground, the railways are those of a fresh world, and the old ones stand until then
for (const [seed, n] of [["quay", 30], ["atlas-3", 24]]) {
  const was = world(seed, n, 10), fresh = world(seed, n, 10, "&db=10"), old = JSON.stringify(raLines(was.R)), N = { ...was.R, ways: fresh.ways, sites: fresh.sites, fields: { ...was.R.fields, towns: fresh.sites }, laid: null, wayBins: null, luWays: null };
  const moved = raKey(N) !== was.R.railsKey; run(raLay(N));
  say(moved && N.railsKey === raKey(fresh.R) && JSON.stringify(raLines(N)) === JSON.stringify(raLines(fresh.R)) && JSON.stringify(raLines(was.R)) === old, `${seed}: after a setting the railways are laid as in a fresh world`);
}

const worlds = [["quay", 30], ["fresh12", 40], ["atlas-1", 24], ["atlas-3", 24], ["atlas-7", 24], ["p5", 24], ["atlas-19", 24], ["atlas-12", 30], ["land-3", 60], ["bord-1", 40], ["harbor", 24], ["mist-4", 36], ["ember", 50], ["vale-2", 24]];
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const near = (P, x, y) => { let best = 1e9, k = 1; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], dx = P[i][0] - a, dy = P[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - a - t * dx, y - b - t * dy); if (d < best) { best = d; k = i; } } if (k < P.length - 1 && far(P[k], [x, y]) < far(P[k - 1], [x, y])) k++; const a = P[Math.max(0, k - 2)], b = P[k]; return { d: best, h: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
const no = {}, fail = (k, why) => (no[k] = no[k] || []).push(why); let lines = 0, stations = 0, tight = 1e9, over = 0, housed = 0, held = 0, short = 1e9, off = 0, least = 1, joins = 0, back = 0, round = 0, level = 0, under = 0, sided = 0;
for (const [seed, n] of worlds) {
  const { R, sites, ways } = world(seed, n, 10), L = raLines(R), halts = R.halts || [], grown = sites.map(S => ({ ...S, town: S.peak })), long = (P) => P.reduce((s, p, i) => s + (i ? far(p, P[i - 1]) : 0), 0);
  if (!L.some(l => long(l.pts) > 180)) fail("main", seed); if (!L.length || !halts.length) { fail("bare", seed); continue; }
  const first = world(seed, n, 0).R; if (JSON.stringify(L) !== JSON.stringify(raLines(first)) || JSON.stringify(halts.map(h => [h.j, h.x, h.y])) !== JSON.stringify(first.halts.map(h => [h.j, h.x, h.y]))) fail("years", seed);
  lines += L.length; stations += halts.length; console.log(`      ${seed}: ${L.length} lines, ${Math.round(L.reduce((s, l) => s + long(l.pts), 0))} units, ${halts.length} towns`);
  halts.forEach((h, i) => { const S = sites[h.j]; if (halts.some((o, k) => k < i && o.j === h.j)) fail("two", seed + " " + h.j); if (halts.some((o, k) => k < i && far([o.x, o.y], [h.x, h.y]) < 30)) fail("bunch", seed + " " + h.j);
    let d = 99; for (let v = -14; v <= 14; v += 0.7) for (let u = -14; u <= 14; u += 0.7) { const x = h.x + u, y = h.y + v, c = (y / R.cell | 0) * R.W + (x / R.cell | 0), q = Math.hypot(u, v); if (q < d && R.fields.who[c] === h.j) { const b = rlTown(R, R.fields, grown, x, y); if (b && b.kind !== "street") d = q; } } if (d > 12) fail("field", `${seed} ${h.j}`); });
  // the body of a town: its ground less what is within 6 units of its edge (or half its depth), as far as that hangs together from its square
  const W = R.W, inside = (c, j) => R.fields.who[c] === j && R.fields.eff[c] < sites[j].peak;
  for (const h of halts) { const S = sites[h.j], n = 60, X = S.x / R.cell | 0, Y = S.y / R.cell | 0, m = Math.ceil(1.8 * S.peak / R.cell), all = [], out = []; for (let v = -m; v <= m; v++) for (let u = -m; u <= m; u++) (inside((Y + v) * W + X + u, h.j) ? all : out).push([u, v]);
    const deep = new Map(all.map(p => [p + "", R.cell * Math.min(...out.map(q => far(p, q)))])), wear = Math.min(6, 0.5 * Math.max(...deep.values())), body = new Set(["0,0"]), go = [[0, 0]]; for (const [u, v] of go) for (const q of [[u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]]) if (!body.has(q + "") && (deep.get(q + "") >= wear || far(q, [0, 0]) < 2.5 && deep.has(q + ""))) { body.add(q + ""); go.push(q); }
    const d = Math.min(...go.map(([u, v]) => far([(X + u) * R.cell, (Y + v) * R.cell], [h.x, h.y]))) - wear; if (d > 10) fail("beside", `${seed} ${h.j} ${d.toFixed(0)}`);
    const P = h.line.pts, k = P.reduce((b, p, i) => far(p, [h.x, h.y]) < far(P[b], [h.x, h.y]) ? i : b, 0), dir = (i) => Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]), k0 = Math.min(k, P.length - 2); let lo = 0, hi = 0; // how far the line swings about within 90 units of it
    for (const z of [1, -1]) { let t = 0, s = 0; for (let i = k0 + z; P[i] && P[i + 1] && s < 90; i += z) { const q = dir(i) - dir(i - z); t += Math.atan2(Math.sin(q), Math.cos(q)); s += far(P[i], P[i + 1]); lo = Math.min(lo, t); hi = Math.max(hi, t); } } if (hi - lo > 2.27) fail("hook", `${seed} ${h.j} ${(57.3 * (hi - lo)).toFixed(0)}`);
    // the road from its door
    const l = h.lane, e = l && l[l.length - 1], own = rdNet(R).filter(q => !q.lane); if (!l || far(l[0], [h.x, h.y]) > 5 || !own.some(q => near(q, ...e).d < 0.6)) { fail("door", `${seed} ${h.j}`); continue; }
    for (let i = 1; i < l.length; i++) for (let t = 0; t < 1; t += 0.25) { const x = l[i - 1][0] + t * (l[i][0] - l[i - 1][0]), y = l[i - 1][1] + t * (l[i][1] - l[i - 1][1]), b = rlTown(R, R.fields, grown, x, y); if (b && b.kind !== "street" || rlEdge(R, x, y) < -0.35 || R.water[(y / R.cell | 0) * W + (x / R.cell | 0)] || [...raTrack(R), ...raSidings(R)].some(q => near(q.P, x, y).d < 0.9)) { fail("lane", `${seed} ${h.j}`); i = 1e9; break; } } }
  // where a road or a track crosses: level with the rails, unless it goes under a bridge
  for (const t of raTrack(R)) for (const q of rdNet(R)) for (let i = 1; i < q.length; i++) { const c = q[i - 1], d = q[i], P = t.P; if (near(P, ...c).d > far(c, d) + 1) continue; for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], p = side(a, b, c), r = side(a, b, d); if (p * r >= 0 || side(c, d, a) * side(c, d, b) >= 0) continue; const f = p / (p - r), x = c[0] + f * (d[0] - c[0]), y = c[1] + f * (d[1] - c[1]), s = a[2] + far(a, [x, y]); level++;
    if (t.spans.some(z => s > z[0] && s < z[1])) { under++; // the deck is not paved: no pixel of it has the road's colour
      const px = 0.1, B = run(growBuilt(R, R.fields, sites, x - 2, y - 2, 40, 40, px)), o = B.M + 20, at = (o * B.PW + o) * 3; if ([[228, 219, 198], [212, 199, 168], [172, 146, 108]].some(C => C.every((v, n) => Math.abs(v - B.rgb[at + n]) < 14)) ) fail("deck", `${seed} ${x.toFixed(0)},${y.toFixed(0)}`);
    } else if (Math.abs(a[3] - rlAt(R, R.h, x, y)) > 0.5 * 0.0052) fail("level", `${seed} ${x.toFixed(0)},${y.toFixed(0)}`); } }
  // a siding starts at the height of the track it leaves
  for (const t of raSidings(R)) { sided++; const a = t.P[0], m = raTrack(R).flatMap(q => q.P).reduce((b, p) => far(p, a) < far(b, a) ? p : b); if (Math.abs(m[3] - a[3]) > 0.3 * 0.0052) fail("height", `${seed} ${a[0].toFixed(0)},${a[1].toFixed(0)}`); }
  const roads = ways.filter(w => w.cls === "highway"), tracks = raTrack(R), works = sites.flatMap(S => S.peak ? [[rlPlant(R, S), 10], [S.aerie && rlAerie(R, S), 7], [rlMine(R, S), 9]].filter(q => q[0]) : []);
  const meets = (l) => [0, 1].map(z => { const P = z ? l.pts : l.pts.slice().reverse(), e = P[P.length - 1], has = (o) => halts.some(h => h.line === o && h.j === (z ? l.b : l.a)); for (const o of [...L].sort((p, q) => has(q) - has(p))) if (o !== l && !has(l)) { // the line that has the station first, for two may turn out at one point; none where its own station is on it, for there another only goes on from it
      const i = o.pts.findIndex(p => far(p, e) < 0.1); if (i >= 0) return { o, i, e, d: P[P.length - 2], j: z ? l.b : l.a }; } }), met = new Set();
  for (const l of L) for (const q of meets(l)) if (q) { // which way it turns into the other track, and whether the station lies that way
    met.add(l); met.add(q.o); joins++; const M = q.o.pts, a = M[q.i + 1] || q.e, b = M[q.i - 1] || q.e, z = (a[0] - b[0]) * (q.e[0] - q.d[0]) + (a[1] - b[1]) * (q.e[1] - q.d[1]) > 0 ? 1 : -1; if (!halts.some(h => h.line === q.o && h.j === q.j && (h.k - q.i) * z >= 0)) back++; }
  for (const l of L) if (!met.has(l)) { const [i, j] = [l.pts[0], l.pts[l.pts.length - 1]].map(e => l.road.reduce((b, p, k) => far(p, e) < far(l.road[b], e) ? k : b, 0)), r = long(l.pts) / long(l.road.slice(Math.min(i, j), Math.max(i, j) + 1)); round = Math.max(round, r); if (r > 1.46) fail("round", `${seed} ${l.a}-${l.b}`); }
  L.forEach((l, n) => { const P = l.pts, e = P.length - 1; short = Math.min(short, long(P)); if (long(P) < 60) fail("short", seed);
    for (const [i, j] of [[0, 1], [e, e - 1]]) { const h = Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]); if (halts.some(q => q.line === l && far([q.x, q.y], P[i]) < 9)) continue; if (!L.some(o => { if (o === l) return false; const q = near(o.pts, ...P[i]); return q.d < 0.5 && Math.abs(Math.sin(q.h - h)) < 0.25; })) fail("end", `${seed} ${l.a}-${l.b}`); }
    let open = 0, by = 0; P.forEach(([x, y], i) => { if (R.water[(y / R.cell | 0) * R.W + (x / R.cell | 0)]) fail("wet", seed); if (works.some(([q, r]) => far([q.x, q.y], [x, y]) < r)) fail("works", seed);
      if (!sites.some(S => S.peak && far([S.x, S.y], [x, y]) < 1.45 * S.peak + 28)) { const d = Math.min(...roads.map(w => near(w.pts, x, y).d)); open++; if (d <= 12) by++; off = Math.max(off, d); }
      const a = P[i - 2], b = P[i], c = P[i + 2]; if (a && c) tight = Math.min(tight, far(a, b) * far(b, c) * far(a, c) / (2 * Math.abs(side(a, b, c)) || 1e-9)); });
    if (open > 9) { least = Math.min(least, by / open); if (by / open < 0.8) fail("road", `${seed} ${l.a}-${l.b}`); }
    const T = tracks[n].P; for (let i = 1; i < T.length; i++) { const a = T[i - 1], b = T[i], w = far(a, b) || 1;
      for (const v of [-0.7, 0, 0.7]) { held++; if (rlTown(R, R.fields, grown, a[0] - (b[1] - a[1]) / w * v, a[1] + (b[0] - a[0]) / w * v)) housed++; }
      for (const s of R.streams) for (let k = 1; k < s.length; k++) { const c = s[k - 1], d = s[k], p = side(c, d, a), q = side(c, d, b); if (p * q >= 0 || side(a, b, c) * side(a, b, d) >= 0) continue; over++; const at = a[2] + (b[2] - a[2]) * p / (p - q); if (!tracks[n].spans.some(z => at > z[0] && at < z[1])) fail("bridge", seed); } } });
  sites.forEach((S, j) => { const q = S.works && R.siding(j); if (q) for (const [x, y] of q.pts) if (rlTown(R, R.fields, grown, x, y)) { fail("siding", seed + " " + j); break; } });
}
const none = (k, m) => say(lines && !no.bare && !no[k], m + (no[k] ? `: ${no[k].length} not, ${[...new Set(no[k])].slice(0, 6).join(", ")}` : ""));
none("main", `every world has a main line (${lines} lines and ${stations} stations in ${worlds.length} worlds)`);
none("two", "no town has two stations"); none("end", "every end of a line is at a station, or on another line and in line with it"); none("field", "every station is within 12 units of its own town's houses"); none("bunch", "no two stations are closer than 30 units");
none("short", `no line is shorter than 60 units (shortest ${short.toFixed(0)})`); none("road", `away from towns at least 80% of each line is within 12 units of a highway (least ${(100 * least).toFixed(0)}%)`); say(lines && off <= 25, `and none of it is over 25 from one (furthest ${off.toFixed(1)})`);
say(lines && tight >= 12 && tight < 1e9, `no curve is tighter than 12 units (tightest ${tight.toFixed(1)})`); none("round", `no line on its own goes far round (longest ${round.toFixed(2)} times its road between the two stations)`); say(joins && back <= 0.1 * joins, `at least nine lines in ten turn in towards the station (${back} of ${joins} turnouts face away from it)`); none("wet", "no line lies in the sea or a lake"); none("works", "no line runs through an aetherworks, a landing field or a mine"); none("bridge", `every river crossing has its viaduct (${over} crossings)`);
none("years", "the lines and stations are the same in the first year and the last"); say(lines && housed / held < 0.002, `the track keeps off the houses of the largest town there ever was (${housed} of ${held} spots on one)`); none("siding", "no siding runs between houses");
none("beside", "every station stands within 10 units of the main body of its town"); none("hook", "no line swings through more than 130 degrees within 90 units of a station");
none("door", "every station has a road from its door to a road or a track"); none("lane", "and it crosses no house, river or track, though it may bridge a brook"); none("level", `roads and tracks cross on the level (${level} crossings, ${under} under a bridge)`); none("deck", "no bridge is paved for a road beneath it"); none("height", `every siding starts at the height of its main line (${sided} sidings)`);
process.exit(bad ? 1 : 0);
