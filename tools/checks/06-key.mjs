// (reads the index.html beside src, so bundle first)
// The lines of the key are told apart by rhythm and hue, and the key names every mark.
// Usage: node tools/checks/06-key.mjs /path/to/src
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const src = resolve(process.argv[2] || "src"), load = (f) => import(pathToFileURL(resolve(src, f)).href);
const { kyBorders, kySkylane, kyLegend } = await load("key.mjs"), { rdDraw } = await load("roads.mjs"), { CT_SYM, ctSymbol } = await load("carto.mjs");
let bad = 0;
const check = (ok, what) => { console.log((ok ? "ok    " : "FAIL  ") + what); if (!ok) bad++; };
const hue = (hex) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), M = Math.max(r, g, b), d = M - Math.min(r, g, b) || 1; return (60 * (M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 360) % 360; };
const apart = (a, b) => { const d = Math.abs(hue(a) - hue(b)); return Math.min(d, 360 - d); };
// the inked stroke of a drawing: its colour and its dash as [on, off, on, off ...]
const inked = (svg) => { const p = svg.match(/<path[^>]*>/g).filter(q => /stroke-dasharray/.test(q)).pop(); return { ink: p.match(/stroke="(#\w+)"/)[1], dash: p.match(/stroke-dasharray="([^"]*)"/)[1].split(" ").map(Number) }; };
const on = (l) => l.dash.filter((_, i) => i % 2 === 0), say = (l) => `${l.ink} hue ${hue(l.ink).toFixed(0)} dash ${l.dash.join(" ")}`;

const far = { u: 1, atlas: true, inTown: false }, D = "M0,0L90,0";
const track = inked(rdDraw([{ cls: "track", traffic: 5, pts: [[0, 0], [90, 0]] }], far)), minor = inked(kyBorders(D, "", 1)), rival = inked(kyBorders("", D, 1) + "<path stroke=\"#000000\"/>"), lane = kySkylane("M0,0Q400,80 800,0", 1).match(/<path class="skylane"[^>]*>/)[0];
console.log(`      border ${say(minor)}\n      track  ${say(track)}`);
check(on(minor).length > 1 && Math.max(...on(minor)) > 5 * Math.min(...on(minor)), "a minor border is dash and dot");
check(Math.max(...on(minor)) >= 2.5 * Math.max(...on(track)), "its dash is at least 2.5 times a track's");
check(apart(minor.ink, track.ink) >= 30, `its hue is ${apart(minor.ink, track.ink).toFixed(0)} degrees from a track's`);
check(rival.ink === minor.ink && rival.dash.length > minor.dash.length, "a frontier is the same ink with a second dot");
const sky = lane.match(/stroke="(#\w+)"/)[1]; check(!/dasharray/.test(lane) && apart(sky, minor.ink) >= 60, `a sky lane is one unbroken line, its hue ${apart(sky, minor.ink).toFixed(0)} degrees from a border's`);

// every symbol the map can draw has a name, and the key shows it by that name
const names = Object.fromEntries([...readFileSync(resolve(src, "app.mjs"), "utf8").match(/const MARK_NAMES = \{(.*?)\};/s)[1].matchAll(/(\w+): "([^"]+)"/g)].map(m => [m[1], m[2]]));
const all = Object.keys(CT_SYM);
check(all.every(k => names[k]), `all ${all.length} symbols have a plain name`);
const key = (rail, marks) => { try { return kyLegend([["crown", "#c4566c"]], { roads: new Set(["highway", "road", "track"]), lumen: true, rail, sky: true, minor: true, rival: ["#c4566c", "#7a68b8"], towns: [], marks }, far); } catch (e) { return ""; } };
const full = key(true, all.map(k => [k, names[k], "#22303a"])), low = full.toLowerCase();
const missing = all.filter(k => !low.includes(`</svg>${names[k]}</span>`.toLowerCase()) || !full.includes(ctSymbol(k, "", 0, 0, 1, "#22303a").replace(/ class="[^"]*"/g, "")));
check(!missing.length, `the key draws and names every one${missing.length ? ", missing " + missing.join(" ") : ""}`);
check(["Highway", "Road", "Track", "Railway", "Station", "Lumen line", "Sky lane", "Frontier between powers", "Border within one power"].every(t => full.includes(`</svg>${t}</span>`)), "the key has every line");
check(full && !/railway/i.test(key(false, [])), "no railway in the key of a world without one");
check(/<details[^>]*><summary>/.test(full), "it opens from a native disclosure");

// what the key shows is what the map draws: the same shapes, inks and widths
{
  const root = resolve(src, ".."), { gen, settlesOf } = await import(pathToFileURL(root + "/tools/lib.mjs")), { raDraw } = await load("rails.mjs");
  const of = (t, k) => t.match(new RegExp(` ${k}="([^"]*)"`))?.[1], shape = (html) => (html.match(/<(circle|path)[^>]*>/g) || []).map(t => ["r", "fill", "stroke", "stroke-width", "stroke-dasharray", "opacity"].map(k => of(t, k)).join()).join(" ");
  for (const w of ["quay&regions=30", "atlas-3&regions=24"]) {
    const { gj, doc, window } = await gen(`#seed=${w}&ep=10&mode=atlas`, true), svg = doc.querySelector("#stage svg"), pic = (n) => [...doc.querySelectorAll("#legendBar .mapkey .swatch")].find(e => e.textContent.trim() === n)?.querySelector("svg")?.innerHTML || "";
    for (const [tier, n] of [["metropolis", "Capital"], ["city", "City"], ["works-town", "Works town"], ["frontier-post", "Outpost"]]) {
      const drawn = settlesOf(gj).filter(t => t.properties.tier === tier).map(t => { const [x, y] = t.geometry.coordinates; return shape([...svg.querySelectorAll("circle")].filter(c => Math.hypot(c.getAttribute("cx") - x, c.getAttribute("cy") - 1000 + y) < 0.2).map(c => c.outerHTML).join("")); });
      if (drawn.length) check(drawn.includes(shape(pic(n).replace(/<path[^>]*>/g, ""))), `${w}: ${n} in the key is as the map draws it`);
    }
    const cls = Object.fromEntries(gj.features.filter(f => f.properties.kind === "road").map(f => [f.properties.class, 1])), inks = (q) => new Set([...svg.querySelectorAll(q)].map(p => p.getAttribute("stroke") + " " + p.getAttribute("stroke-dasharray") + " " + p.getAttribute("opacity")));
    for (const [n, q] of [["Highway", "path.road"], ["Road", "path.road"], ["Track", "path.road"], ["Lumen line", "path.conduit"]]) if (pic(n)) check((pic(n).match(/<path[^>]*>/g) || []).some(t => inks(q).has(`${of(t, "stroke")} ${of(t, "stroke-dasharray") ?? null} ${of(t, "opacity") ?? null}`)), `${w}: ${n} in the key is in the ink of the map's`);
    window.close();
  }
  const line = { pts: [[2, 8], [20, 8], [38, 8]] }, R = { sites: [{ peak: 1, town: 1 }], fields: {}, ways: [], railsKey: 1, rails: [line], halts: [{ j: 0, k: 1, x: 20, y: 8, line }] }, of2 = (n) => full.match(new RegExp(`<span class="swatch"><svg[^>]*>([^]*?)</svg>${n}</span>`, "g"))?.pop().split('<span class="swatch">').pop() || "";
  check(shape(raDraw(R, far)) === shape(of2("Station")), "the railway and its station in the key are the map's own");
  // close up: against the painted road itself, about zoom 6
  const M = await load("relief.mjs"), px = 0.25, G = M.buildRelief({ seed: 7, WX: 1600, WY: 1000, seaLevel: 10, grid: { nx: 96, ny: 96, v: new Float32Array(97 * 97).fill(40) }, seas: [], lakes: [], rivers: [], dry: [] });
  G.ways = ["highway", "road", "track"].map((cls, i) => ({ a: 0, b: 1, cls, traffic: 50, pts: [[700, 400 + 40 * i], [900, 400 + 40 * i]] })); G.sites = [{ x: 200, y: 200, biome: "steppe", rain: 45, warm: 50, town: 0, stood: 0, peak: 0, till: 0, was: 0 }]; G.wires = [];
  const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }; G.fields = run(M.growFields(G, G.sites)); const B = run(M.growBuilt(G, G.fields, G.sites, 780, 380, 160, 480, px));
  const near = (() => { try { return kyLegend([], { roads: new Set(["highway", "road", "track"]), rail: true, lumen: true, sky: true, towns: [], marks: [] }, { ...far, inTown: true, close: true }); } catch { return ""; } })();
  ["Highway", "Road", "Track"].forEach((n, i) => {
    const rows = Array.from({ length: 41 }, (_, k) => { const c = (Math.round((400 + 40 * i - 380) / px) - 20 + k + B.M) * B.PW + 80 + B.M; return B.cover[c] > 0.5 && [0, 1, 2].map(z => B.rgb[c * 3 + z]); }).filter(Boolean);
    const t = (near.match(new RegExp(`(<path[^>]*>)</svg>${n}</span>`)) || [])[1] || "", rgb = [1, 3, 5].map(k => parseInt((of(t, "stroke") || "#000000").slice(k, k + 2), 16)), all = near.split(`</svg>${n}</span>`)[0].split("<svg").pop(), wide = Math.max(...[...all.matchAll(/stroke-width="([^"]*)"/g)].map(m => +m[1]));
    const far1 = Math.min(...rows.map(C => Math.hypot(...C.map((v, k) => v - rgb[k])))); check(far1 < 24 && Math.abs(wide - rows.length) <= 1.5, `close up, ${n} in the key is ${far1.toFixed(0)} levels from the painted one and ${wide} px wide (painted ${rows.length})`);
  });
  // and the railway, station, lumen line and airship: every ink of a sample is one the painting uses there
  const long = (y) => Array.from({ length: 41 }, (_, i) => [700 + 5 * i, y]), rail = { a: 0, b: 1, pts: long(460), live: [false, false], road: long(460) };
  G.sites = [{ ...G.sites[0], x: 780, y: 440, town: 9, stood: 9, peak: 9, aerie: true }, { ...G.sites[0], x: 1100, y: 800, town: 9, stood: 9, peak: 9, aerie: true }]; G.ways = []; G.luWays = G.track = G.railNear = null; G.rails = [rail]; G.halts = [{ j: 0, k: 24, x: 820, y: 460, line: rail, side: 1, lane: [[820, 460], [815, 455]] }];
  G.wires = [{ cls: "road", pts: long(560) }]; G.wind = [1, 0]; G.fields = run(M.growFields(G, G.sites));
  const inks = (x, y, w, h) => { const q = 0.1, B = run(M.growBuilt(G, G.fields, G.sites, x, y, w / q, h / q, q)); return Array.from(B.cover, (c, k) => c > 0.5 && [0, 1, 2].map(z => B.rgb[k * 3 + z])).filter(Boolean); }, A = M.rlAerie(G, G.sites[0]);
  for (const [n, C] of [["Railway", inks(870, 455, 12, 10)], ["Station", inks(810, 450, 20, 20)], ["Lumen line", inks(840, 550, 60, 20)], ["Sky lane", inks(A.x - 6, A.y - 6, 12, 12)]]) {
    const pic = near.split(`</svg>${n}</span>`)[0].split("<svg").pop(), own = [...new Set([...pic.replace(/<path class="skylane[^>]*>|<path d="[^"]*" fill="none" stroke="#52608f[^>]*>|<path[^>]*opacity="0.3"[^>]*>/g, "").matchAll(/"#(\w{6})"/g)].map(m => m[1]))], off = own.map(h => { const c = [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); return Math.min(...C.map(q => Math.hypot(...q.map((v, z) => v - c[z])))); });
    check(own.length > 1 && Math.max(...off) < 40, `close up, ${n} in the key has the painted one's ${own.length} inks, the farthest ${Math.max(...off).toFixed(0)} levels away`);
  }
}
process.exit(bad ? 1 : 0);
