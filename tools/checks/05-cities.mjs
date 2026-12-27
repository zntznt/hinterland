// Towns from afar: four ranks told apart by size, and at most four symbols to a town, each with its name.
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
bad.forEach(b => console.error("FAIL: " + b)); console.log(bad.length ? "FAILED" : "ok"); process.exit(bad.length ? 1 : 0);
