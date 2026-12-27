// Towns from afar: four ranks told apart by size, and at most four symbols to a town, each with its name; hollow marks that
// can be read close up, and villages that can be seen from afar.
// node tools/checks/05-cities.mjs /path/to/worktree/src     (reads the index.html beside src, so bundle first)
import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const root = resolve(process.argv[2] || new URL("../../src", import.meta.url).pathname, "..");
const { gen, settlesOf } = await import(pathToFileURL(root + "/tools/lib.mjs"));
const RANKS = ["metropolis", "city", "works-town", "frontier-post"], bad = [], num = (e, k) => +e.getAttribute(k);
for (const w of ["quay&regions=30", "atlas-3&regions=24", "fresh12&regions=40", "atlas-19&regions=24", "p5&regions=24", "kelp&regions=30"]) {
  const { gj, doc, window } = await gen(`#seed=${w}&ep=10&mode=atlas`, true), svg = () => doc.querySelector("#stage svg");
  const rings = [...svg().querySelectorAll("circle")], size = {}; // a mark is as big as its outermost ring
  for (const t of settlesOf(gj)) {
    const [x, y] = t.geometry.coordinates, on = rings.filter(c => Math.hypot(num(c, "cx") - x, num(c, "cy") - (1000 - y)) < 0.2);
    if (on.filter(c => c.getAttribute("class") === "settle").length !== 1) bad.push(`${w}: ${t.properties.name} has no dot of its own`);
    (size[t.properties.tier] ||= []).push(Math.max(...on.map(c => num(c, "r") + num(c, "stroke-width") / 2)));
  }
  const have = RANKS.filter(k => size[k]);
  have.slice(1).forEach((k, i) => { const r = Math.min(...size[have[i]]) / Math.max(...size[k]); if (!(r >= 1.25)) bad.push(`${w}: ${have[i]} is only ${r.toFixed(2)} of ${k}`); });
  for (let i = 0; i < 2; i++) doc.getElementById("camZoomIn").click();
  const rows = {}; let most = 0, bare = 0, all = 0;
  svg().querySelectorAll("g.fac, g.gar, g.struct, g.camp, g.still, g.evt").forEach(g => { // one town's symbols are neighbours on one line
    const [x, y] = g.getAttribute("transform").match(/-?[\d.]+/g).map(Number), row = (rows[y] ||= []), z = +g.getAttribute("transform").match(/scale\(([\d.]+)/)[1];
    row.push([x, z]); all++; if (!g.querySelector("title")?.textContent.trim()) bare++;
  });
  for (const row of Object.values(rows)) { row.sort((a, b) => a[0] - b[0]); let run = 0; row.forEach(([x, z], i) => { run = i && x - row[i - 1][0] < 17 * z ? run + 1 : 1; most = Math.max(most, run); }); }
  if (!all) bad.push(`${w}: no symbols at all`);
  if (most > 4) bad.push(`${w}: a town shows ${most} symbols`);
  if (bare) bad.push(`${w}: ${bare} of ${all} symbols have no title`);
  console.log(`${w}: ${have.map(k => `${k} ${Math.min(...size[k]).toFixed(1)}-${Math.max(...size[k]).toFixed(1)}`).join(", ")}; ${all} symbols, at most ${most} to a town, ${bare} without a title`);
  window.close();
}
// close up: the hole in a hollow mark must be wide enough to see, and the ranks still in order
const src = (f) => import(pathToFileURL(`${root}/src/${f}.mjs`)), { ciDraw, ciMark } = await src("cities"), { buildRelief, growFields } = await src("relief");
if (!ciMark) bad.push("no sizes for the marks close up");
else {
  const near = RANKS.map(k => ciMark(k, true)); console.log(`close up: ${near.map(r => r.toFixed(1)).join(", ")} px`);
  if (near[3] < 2.3) bad.push(`close up an outpost is ${near[3]} px, too small to see that it is hollow`);
  near.slice(1).forEach((r, i) => { if (near[i] < 1.15 * r) bad.push(`close up ${RANKS[i]} is hardly larger than ${RANKS[i + 1]}`); });
}
// the whole map: a village stands out from green and from dry ground, and under a town's edge
{
  const site = { x: 800, y: 500, biome: "steppe", rain: 45, warm: 50, town: 30, peak: 32, stood: 30, till: 1, was: 1 };
  const R = buildRelief({ seed: 5, WX: 1600, WY: 1000, seaLevel: 10, grid: { nx: 96, ny: 96, v: new Float32Array(9216).fill(16) }, seas: [], lakes: [], rivers: [], dry: [] });
  const job = growFields(R, [site]); let r; do r = job.next(); while (!r.done); R.fields = r.value;
  const paths = ciDraw({ R, sites: [site] }, "k", { u: 1.1, atlas: true }).match(/<path[^>]*>/g), of = (p, k) => p?.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
  const village = paths.find(p => of(p, "class") === "village"), edge = paths.filter(p => of(p, "stroke") && of(p, "fill") === "none").pop(), rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), sum = (c) => c[0] + c[1] + c[2];
  if (!of(village, "d")) bad.push("villages are not drawn apart from towns");
  else {
    const over = (ink, a, g) => Math.hypot(...rgb(ink).map((v, i) => a * (v - g[i])));
    for (const [name, g] of [["green", [150, 178, 130]], ["dry", [228, 206, 170]]]) {
      const fill = over(of(village, "fill"), +of(village, "fill-opacity"), g), line = over(of(village, "stroke"), +of(village, "stroke-opacity"), g); console.log(`village on ${name} ground: fill ${fill.toFixed(0)}, edge ${line.toFixed(0)} levels away`);
      if (fill < 25 || line < 60) bad.push(`villages are lost on ${name} ground`);
    }
    if (!(+of(village, "stroke-width") < +of(edge, "stroke-width") && sum(rgb(of(village, "stroke"))) > sum(rgb(of(edge, "stroke"))))) bad.push("a village's edge is as strong as a town's");
  }
}
// The printed ink fades over the painting by the reader's pixel, whatever the screen's: drawn in a page 1000 wide on
// a canvas that keeps nothing, for the lines are set before the painting is done
{
  const { JSDOM } = await import("jsdom"), d3 = await import("d3-delaunay"), { readFileSync } = await import("node:fs"), html = readFileSync(root + "/index.html", "utf8"), seen = {};
  for (const dpr of [1, 2]) {
    const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://h.test/#seed=quay&regions=30&ep=10&mode=atlas", beforeParse(w) {
      w.d3 = { Delaunay: d3.Delaunay, Voronoi: d3.Voronoi }; w.devicePixelRatio = dpr; w.ResizeObserver = class { observe() {} };
      w.ImageData = class { constructor(data, width) { Object.assign(this, { data, width }); } }; w.Path2D = w.CanvasRenderingContext2D = class {};
      w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (_, k) => k === "measureText" ? (s) => ({ width: 7 * s.length }) : () => {}, set: () => true });
      w.Element.prototype.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 1050, bottom: 656, width: 1050, height: 656 });
    } }), w = dom.window, doc = w.document;
    for (let t = 0; t < 1200 && !doc.querySelector("#map.lit"); t++) await new Promise(r => setTimeout(r, 100));
    for (const u of [0.7, 0.5, 0.35, 0.25]) {
      const wheel = new w.Event("wheel", { cancelable: true }); wheel.deltaY = Math.log(u * 1050 / +doc.querySelector("#map").getAttribute("viewBox").split(" ")[2]) / 0.0015; doc.querySelector("#map").dispatchEvent(wheel); await new Promise(r => setTimeout(r, 1500));
      const svg = doc.querySelector("#map"), at = +svg.getAttribute("viewBox").split(" ")[2] / 1050;
      if (Math.abs(at - u) > 0.01) { bad.push(`the view for ${u} is at ${at}`); continue; }
      // what shows over the painting: whatever is not under the clip that keeps lines off it
      const over = (sel) => { const shows = (e) => { let o = 1; for (; e && e !== svg; e = e.parentElement) { if (/wetClip/.test(e.getAttribute("clip-path"))) return 0; o *= +(e.getAttribute("opacity") ?? 1); } return o; };
        const e = svg.querySelector(sel); if (!e) return 0; const own = shows(e), used = [...svg.querySelectorAll("use")].filter(q => svg.querySelector(q.getAttribute("href"))?.contains(e)); return Math.max(own, ...used.map(shows), 0) * +(e.getAttribute("stroke-width")) / u; };
      const ink = [over("path.road"), over("path.rail")]; (seen[u] ||= []).push(ink.map(v => v.toFixed(2)).join(" and "));
      if (u > 0.3 ? ink.some(v => !(v > 0.2)) : ink.some(v => v > 0)) bad.push(`at ${u} units to the pixel, on a screen of ${dpr}, roads and railways have ${ink.map(v => v.toFixed(2)).join(" and ")} px of ink over the painting`);
    }
    w.close();
  }
  for (const u in seen) { console.log(`at ${u} units to the pixel, roads and railways over the painting: ${seen[u].join(" px; ")} px`); if (new Set(seen[u]).size > 1) bad.push(`at ${u} the two kinds of screen show different maps`); }
}
// close up, in every year: works, landing fields and mines stand clear of plots, roads and rivers and never move; a road
// leaves no sliver of a house beside it; no barge on a weir, no bridge on another
{
  const { world } = await import("./01-roads.mjs"), { rlTown, rlEdge, rlPlant, rlAerie, rlMine, rlRiverworks, rlBridges } = await src("relief"), { rdClear } = await src("roads"), n = { big: 0, plots: 0, roads: 0, rivers: 0, moved: 0, blocks: 0, slivers: 0, barges: 0, bridges: 0 };
  for (const [w, k] of [["quay", 30], ["fresh12", 24], ["atlas-1", 24], ["atlas-3", 24], ["atlas-19", 24], ["ember", 50]]) {
    const { R, F, sites, m } = world(`#seed=${w}&regions=${k}&ep=10`), snaps = m.epochSnaps, size = (q, r) => (q.pop[r.id] < 60 ? 0 : Math.round(4 + 0.3 * Math.sqrt(q.pop[r.id]) + (r.isCapital ? 6 : 0))), first = new Map(), over = { plots: new Set(), roads: new Set(), rivers: new Set() };
    R.wind = [Math.cos(m.windDeg * Math.PI / 180), -Math.sin(m.windDeg * Math.PI / 180)]; sites.forEach((S, i) => { S.peak = Math.max(...snaps.map(q => size(q, m.regions[i]))); S.aerie = m.regions[i].isSkyport === 1; });
    snaps.forEach((snap, e) => {
      sites.forEach((S, i) => { S.town = size(snap, m.regions[i]); S.stood = Math.max(0, ...snaps.slice(Math.max(0, e - 3), e).map(q => size(q, m.regions[i]))); });
      sites.forEach((S, i) => { if (S.peak) for (const [what, P, parts] of [["works", rlPlant(R, S), [[0, 0, 10]]], ["landing field", S.aerie && rlAerie(R, S), [[0, 0, 5], [6.8, 2.6, 2.4], [2.4, 6.8, 2.4], [-6.4, 3, 2]]], ["mine", rlMine(R, S), [[0, 0, 10]]]]) {
        if (!P) continue; const id = what + i, at = P.x + "," + P.y; if (!first.has(id)) { first.set(id, at); n.big++; } else if (first.get(id) !== at) n.moved++;
        for (const [u, v, r] of parts) for (let y = -r; y <= r; y += 1.3) for (let x = -r; x <= r; x += 1.3) { if (x * x + y * y > r * r) continue; const X = P.x + u + x, Y = P.y + v + y, T = rlTown(R, F, sites, X, Y); if (T && T.kind !== "gone") over.plots.add(id); if (rdClear(R, X, Y, 1) < 0) over.roads.add(id); if (rlEdge(R, X, Y) < 0) over.rivers.add(id); }
      } });
      const at = rlRiverworks(R, F, sites), weirs = at.filter(q => q.kind === "weir"), spans = rlBridges(R, sites), close = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < 4;
      n.barges += at.filter(q => q.kind === "barge" && weirs.some(p => close(p, q))).length; spans.forEach(([x, y], i) => { if (spans.some(([X, Y], j) => j < i && close({ x, y }, { x: X, y: Y }))) n.bridges++; });
    });
    for (const q in over) n[q] += over[q].size;
    if (["quay", "atlas-19", "fresh12"].includes(w)) for (const S of sites) { // what is built within 3 of a road, piece by piece; two spots of the grid are only the tip of a corner
      S.town = S.peak; S.stood = 0; if (!S.town) continue; const G = 460, D = 0.2, on = new Uint8Array(G * G);
      for (let v = 0; v < G; v++) for (let u = 0; u < G; u++) { const x = S.x + (u - G / 2) * D, y = S.y + (v - G / 2) * D, e = rdClear(R, x, y, 1); if (e < 0 || e > 3 || Math.hypot(x - S.x, y - S.y) < 17) { on[v * G + u] = e < 0 ? 0 : 3; continue; } const T = rlTown(R, F, sites, x, y); if (T && (T.kind === "roof" || T.kind === "yard")) on[v * G + u] = e < 1 ? 2 : 1; }
      for (let c = 0; c < G * G; c++) if (on[c] === 2) { let whole = false, area = 0; const heap = [c]; on[c] = 0; while (heap.length) { const k = heap.pop(); area++; if (rlEdge(R, S.x + (k % G - G / 2) * D, S.y + ((k / G | 0) - G / 2) * D) < 1.2) whole = true; for (const o of [k - 1, k + 1, k - G, k + G]) { if (on[o] === 3 || o < G || o >= G * G - G || o % G === 0) whole = true; else if (on[o]) { on[o] = 0; heap.push(o); } } } if (whole || area < 3) continue; n.blocks++; if (area * D * D < 0.5) n.slivers++; }
    }
  }
  console.log(`close up: ${n.big} works, landing fields and mines, on plots ${n.plots}, on roads ${n.roads}, on rivers ${n.rivers}, moved ${n.moved}; ${n.blocks} houses and blocks by a road, ${n.slivers} slivers; barges on a weir ${n.barges}, bridges on another ${n.bridges}`);
  if (n.big < 100 || n.plots + n.roads + n.rivers + n.moved) bad.push("a works, landing field or mine stands on something, or moves"); if (n.blocks < 500 || n.slivers) bad.push("a road leaves slivers of houses"); if (n.barges) bad.push("a barge lies on a weir"); if (n.bridges) bad.push("two bridges stand on each other");
}
bad.forEach(b => console.error("FAIL: " + b)); console.log(bad.length ? "FAILED" : "ok"); process.exit(bad.length ? 1 : 0);
