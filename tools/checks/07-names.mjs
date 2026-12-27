// The names on the map: none on another, none cut, each by its own mark, rivers' names off the lines.
// node tools/checks/07-names.mjs WORKTREE [playwright folder] [unchanged map's folder]   builds the page's bundle and reads it in a browser.
import { createRequire } from "node:module"; import { globSync, writeFileSync, existsSync, mkdtempSync, readFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url";
const W = path.resolve(process.argv[2].replace(/\/src\/?$/, "")), PW = process.argv[3] || "/private/tmp/claude-501/s/236238535120/scratchpad/pw";
const { chromium } = createRequire(PW + "/package.json")("playwright-core"), exe = globSync(os.homedir() + "/Library/Caches/ms-playwright/chromium-*/**/{Google Chrome for Testing,Chromium}").find(p => /MacOS/.test(p) && !/Helper/.test(p));
execFileSync("node", [W + "/tools/bundle.mjs"]);
const OLD_DIR = process.argv[4] || path.join(W, "../base"), OLD = existsSync(OLD_DIR + "/index.html") && path.resolve(OLD_DIR) !== W ? pathToFileURL(path.resolve(OLD_DIR) + "/index.html").href : null;
// a railway that is not there yet: made up, across the south of the map, for the names to keep off
const dir = mkdtempSync(os.tmpdir() + "/names-"), page0 = pathToFileURL(W + "/index.html").href, src = readFileSync(W + "/index.html", "utf8"), stub = "R.rails = R.rails || []";
const railed = src.includes(stub) ? (writeFileSync(dir + "/rail.html", src.replace(stub, "R.rails = [{ pts: RAIL }]").replace("const raLines", "const RAIL = JSON.parse(decodeURIComponent(new URL(location).searchParams.get('rail')));\n    const raLines")), pathToFileURL(dir + "/rail.html").href) : null;

// runs in the page; everything in screen pixels
const read = () => {
  const svg = document.querySelector("#stage svg"), stage = document.querySelector("#stage").getBoundingClientRect(), q = (s) => [...svg.querySelectorAll(s)];
  const at = (e, x, y) => { const p = new DOMPoint(x, y).matrixTransform(e.getScreenCTM()); return [p.x, p.y]; };
  const names = q("text").map(t => { const bx = [], mid = [];
    for (let i = 0; i < t.getNumberOfChars(); i++) try { const e = t.getExtentOfChar(i), c = [[e.x, e.y + e.height * 0.25], [e.x + e.width, e.y + e.height * 0.8]].map(p => at(t, ...p)); bx.push([Math.min(c[0][0], c[1][0]), Math.min(c[0][1], c[1][1]), Math.max(c[0][0], c[1][0]), Math.max(c[0][1], c[1][1])]);
      const a = t.getStartPositionOfChar(i), b = t.getEndPositionOfChar(i); mid.push(at(t, (a.x + b.x) / 2 + (b.y - a.y) * 0.3, (a.y + b.y) / 2 - (b.x - a.x) * 0.5)); } catch {}
    return { s: t.textContent, cls: t.getAttribute("class"), bx, mid, on: bx.some(b => b[2] > stage.left && b[0] < stage.right && b[3] > stage.top && b[1] < stage.bottom) }; }).filter(n => n.bx.length && n.on);
  const k = svg.getScreenCTM().a, dots = q(".settle").map(e => { const [x, y] = at(e, 0, 0), c = new DOMPoint(e.cx.baseVal.value, e.cy.baseVal.value), p = c.matrixTransform(e.getScreenCTM());
    const cell = q("path[data-region]").find(d => d.isPointInFill(c)); return { cls: "town", x: p.x, y: p.y, r: e.r.baseVal.value * k, name: cell && cell.querySelector("title").textContent.split(":")[0] }; });
  const syms = q("g[transform]").filter(g => g.querySelector(":scope > .key")).map(g => { const [x, y] = at(g, 0, 0); return { cls: g.getAttribute("class").split(" ")[0], x, y, r: 5 * Math.abs(g.getScreenCTM().a || k) }; });
  const lines = (sel) => q(sel).flatMap(e => { const L = e.getTotalLength(), out = []; for (let s = 0; s <= L; s += 3 / k) { const p = e.getPointAtLength(s); out.push(at(e, p.x, p.y)); } return out; });
  // the course of each river and how broad it is there, from the two sides of its ribbon
  const rivers = q("path.river").map(e => { const p = e.getAttribute("d").match(/[-\d.]+,[-\d.]+/g).map(t => t.split(",").map(Number)); return p.slice(0, p.length >> 1).map(([x, y], i) => { const z = p[p.length - 1 - i]; return [...at(e, (x + z[0]) / 2, (y + z[1]) / 2), Math.hypot(x - z[0], y - z[1])]; }); });
  const zoom = document.querySelector(".hud-zoom").getBoundingClientRect();
  return { names, dots, syms, wires: lines("path.conduit"), roads: lines("path.road"), rivers, zoom: [zoom.left, zoom.top, zoom.right, zoom.bottom], stage: [stage.left, stage.top, stage.right, stage.bottom] };
};
const span = (n) => [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...n.bx.map(b => b[i])));
const gap = (b, m) => Math.hypot(Math.max(b[0] - m.x, m.x - b[2], 0), Math.max(b[1] - m.y, m.y - b[3], 0)) - m.r;
const clash = (A, B, by) => A.some(a => B.some(b => a[0] < b[2] + by && a[2] > b[0] - by && a[1] < b[3] + by && a[3] > b[1] - by));
// a town's own marks count as the town's
const OWN = ["port", "refinery", "skyport", "dominion", "sanctuary"];
const wrong = (V) => { // names nearer to another's mark than to their own
  const out = [];
  for (const n of V.names) {
    const b = span(n), pt = /relief-pt/.test(n.cls) ? "pass" : /minor/.test(n.cls) ? (/Refuge|Sanctuary/.test(n.s) ? "sanctuary" : "freeport") : null;
    if (!/placename/.test(n.cls) && !pt || / Still$/.test(n.s) || /n-cap/.test(n.cls)) continue; // country has no mark, and the capital is named whatever it costs
    const mine = pt ? V.syms.filter(m => m.cls === pt) : V.dots.filter(d => d.name === n.s); if (!mine.length) continue;
    const own = mine.sort((x, y) => gap(b, x) - gap(b, y))[0], d = gap(b, own);
    const others = V.dots.concat(V.syms).filter(m => m !== own && Math.hypot(m.x - own.x, m.y - own.y) > 6 && !(!pt && OWN.includes(m.cls) && V.dots.slice().sort((x, y) => Math.hypot(x.x - m.x, x.y - m.y) - Math.hypot(y.x - m.x, y.y - m.y))[0] === own));
    const o = others.find(m => gap(b, m) < Math.min(d, 6)); if (o) out.push(`${n.s} by ${o.name || o.cls} (${gap(b, o).toFixed(1)} px, own ${d.toFixed(1)})`);
  }
  return out;
};
const over = (mid, pts, by) => pts.some(p => mid.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < by));
const riverOf = (V, n) => V.rivers.map(r => [r, Math.min(...r.map(p => Math.min(...n.mid.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])))))]).sort((a, b) => a[1] - b[1])[0][0];
const full = (r) => Math.max(...r.map(p => p[2]));
// how broad its river is beside a name, as a share of its full width
const share = (V, n) => { const r = riverOf(V, n), c = n.mid[n.mid.length >> 1], d = (p) => Math.hypot(p[0] - c[0], p[1] - c[1]); return r.reduce((a, p) => d(p) < d(a) ? p : a)[2] / full(r); };
// is there a stretch of its river, at least half its full width, where a name this long would lie clear of these lines, and of all else?
const room = (V, n, pts) => { const w = n.bx.length && Math.hypot(n.mid[n.mid.length - 1][0] - n.mid[0][0], n.mid[n.mid.length - 1][1] - n.mid[0][1]) + 12;
  const rv = riverOf(V, n), half = full(rv) / 2;
  for (let i = 0; i < rv.length; i++) { let j = i, L = 0; while (j < rv.length - 1 && L < w) { L += Math.hypot(rv[j + 1][0] - rv[j][0], rv[j + 1][1] - rv[j][1]); j++; } if (L < w) return false;
    const S = rv.slice(i, j + 1); if (S.some(p => p[2] < half) || Math.hypot(S[S.length - 1][0] - S[0][0], S[S.length - 1][1] - S[0][1]) < 0.97 * L) continue;
    if (S.some(p => p[0] < V.stage[0] + 24 || p[0] > V.stage[2] - 24 || p[1] < V.stage[1] + 24 || p[1] > V.stage[3] - 24)) continue;
    const near = (x, y) => S.some(p => Math.hypot(p[0] - x, p[1] - y) < 26); if (pts.some(p => near(...p)) || V.dots.concat(V.syms).some(m => near(m.x, m.y)) || V.names.some(m => m !== n && m.mid.some(p => near(...p)))) continue;
    return true; }
  return false; };

const worlds = ["seed=quay&regions=30", "seed=p5&regions=24", "seed=fresh12&regions=40", "seed=atlas-19&regions=24", ...Array.from({ length: 10 }, (_, i) => `seed=atlas-${i}&regions=24`)];
const b = await chromium.launch({ executablePath: exe }), bad = { overlap: [], cut: [], wrong: [], crossed: [], thin: [], lost: [], bare: [] }, count = {}, errs = []; let named = 0;
const open = async (page, h, vp) => { const p = await b.newPage({ viewport: vp }); p.on("pageerror", e => errs.push(h + " " + e.message)); await p.goto(page + "#" + h + "&ep=10&mode=atlas"); await p.waitForSelector("#map.lit", { timeout: 120000 }); await p.waitForTimeout(400); const V = await p.evaluate(read); return [V, p]; };
for (const vp of [{ width: 393, height: 760 }, { width: 1500, height: 950 }]) for (const h of worlds) {
  const [V, p] = await open(page0, h, vp), tag = `${h.match(/=([^&]+)/)[1]}@${vp.width}: `; await p.close(); named += V.names.length;
  for (const n of V.names) { const c = n.cls.match(/n-(\w+)$/)?.[1] || n.cls; count[c] = (count[c] || 0) + 1; }
  V.names.forEach((n, i) => { for (const m of V.names.slice(i + 1)) if (clash(n.bx, m.bx, -1)) bad.overlap.push(tag + n.s + " x " + m.s);
    const s = V.stage; if (n.bx.some(b => b[0] < s[0] - 1 || b[1] < s[1] - 1 || b[2] > s[2] + 1 || b[3] > s[3] + 1) || clash(n.bx, [V.zoom], -1)) bad.cut.push(tag + n.s);
    if (/n-river/.test(n.cls) && over(n.mid, V.wires.concat(V.roads), 7) && room(V, n, V.wires.concat(V.roads))) bad.crossed.push(tag + n.s);
    if (/n-river/.test(n.cls) && share(V, n) < 0.5 && room(V, n, [])) bad.thin.push(tag + n.s); });
  // a city or works-town the unchanged map names is not left bare
  if (OLD) { const [Q, q] = await open(OLD, h, vp); await q.close(); for (const n of Q.names) if (/n-(cap|city|town)$/.test(n.cls) && !V.names.some(m => m.s === n.s)) bad.lost.push(tag + n.s); }
  bad.wrong.push(...wrong(V).map(s => tag + s));
}
// on a big window the whole map is still the whole map: towns by their shapes, roads in map ink
for (const [width, height, deviceScaleFactor] of [[1920, 1080, 2], [2560, 1440, 2], [3840, 2160, 1]]) {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }); await p.goto(page0 + "#seed=quay&regions=30&ep=10&mode=atlas"); await p.waitForSelector("#map.lit", { timeout: 120000 });
  if (!await p.evaluate(() => (document.querySelector("#stage svg path.cities")?.getAttribute("d") || "").length > 500)) bad.bare.push(`${width} at ${deviceScaleFactor}x: no town shapes`); await p.close();
}
// the made-up railway runs straight down every river in the base picture where its name stood: the name must move off it
let rail = "no railways to read";
if (railed) { rail = 0;
  for (const h of ["seed=quay&regions=30", "seed=atlas-3&regions=24", "seed=fresh12&regions=40"]) {
    const vp = { width: 1500, height: 950 }, [V, p] = await open(page0, h, vp), n = V.names.find(n => /n-river/.test(n.cls));
    const line = await p.evaluate(m => { const M = document.querySelector("#stage svg").getScreenCTM().inverse(); return m.map(([x, y]) => { const q = new DOMPoint(x, y).matrixTransform(M); return [q.x, q.y]; }); }, n.mid); await p.close();
    const [V2, p2] = await open(railed + "?rail=" + encodeURIComponent(JSON.stringify(line)), h, vp); await p2.close();
    const m = V2.names.find(q => q.s === n.s); if (m && !over(m.mid, n.mid, 7)) rail++; else if (!m || room(V2, m, V2.wires.concat(V2.roads, n.mid))) bad.crossed.push(`${h}: ${n.s} stays on a railway`);
  } }
// steady: after a small pan and after one zoom step most town names keep their side of the mark.
// A name whose mark comes up against the frame has to move, so those are not counted
let kept = 0, all = 0; const moved = [];
for (const h of worlds.slice(0, 8)) {
  const side = (V) => new Map(V.names.filter(n => /placename/.test(n.cls)).flatMap(n => { const d = V.dots.find(d => d.name === n.s), b = span(n); return d && d.x > V.stage[0] + 110 && d.x < V.stage[2] - 110 && d.y > V.stage[1] + 30 && d.y < V.stage[3] - 30 ? [[n.s, [(b[0] + b[2]) / 2 - d.x, (b[1] + b[3]) / 2 - d.y]]] : []; }));
  const S = []; for (const cam of ["400,250,2", "440,270,2", "480,310,2.4"]) { const [V, p] = await open(page0, h + "&cam=" + cam, { width: 1500, height: 950 }); S.push(side(V)); await p.close(); }
  for (const T of S.slice(1)) for (const [s, a] of S[0]) if (T.has(s)) { all++; const c = T.get(s); if (Math.hypot(c[0] - a[0], c[1] - a[1]) < 24) kept++; else moved.push(s); }
}
await b.close();
const BASE = 520; // names on the unchanged map, the same worlds and windows
console.log(`names ${named} (${JSON.stringify(count)}), steady ${kept}/${all}, moved off a made-up railway: ${rail}`);
const fails = Object.entries(bad).filter(([, v]) => v.length).map(([k, v]) => `${k} ${v.length}: ${v.join(" | ")}`);
if (named < BASE) fails.push(`only ${named} names, ${BASE} before`);
if (kept < 0.9 * all) fails.push(`names reshuffle: ${kept}/${all} stay, not ${moved.join(", ")}`);
if (errs.length) fails.push("page errors: " + errs.join(" | "));
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "ok"); process.exit(fails.length ? 1 : 0);
