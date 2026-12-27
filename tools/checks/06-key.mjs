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
const track = inked(rdDraw([{ cls: "track", traffic: 5, pts: [[0, 0], [90, 0]] }], far)), minor = inked(kyBorders(D, "", 1)), rival = inked(kyBorders("", D, 1) + "<path stroke=\"#000000\"/>"), lane = inked(kySkylane("M0,0Q400,80 800,0", 1));
console.log(`      border ${say(minor)}\n      track  ${say(track)}`);
check(on(minor).length > 1 && Math.max(...on(minor)) > 5 * Math.min(...on(minor)), "a minor border is dash and dot");
check(Math.max(...on(minor)) >= 2.5 * Math.max(...on(track)), "its dash is at least 2.5 times a track's");
check(apart(minor.ink, track.ink) >= 30, `its hue is ${apart(minor.ink, track.ink).toFixed(0)} degrees from a track's`);
check(rival.ink === minor.ink && rival.dash.length > minor.dash.length, "a frontier is the same ink with a second dot");
check(lane.dash[0] > 5 * lane.dash[1], "a sky lane is long strokes with small gaps");

// every symbol the map can draw has a name, and the key shows it by that name
const names = Object.fromEntries([...readFileSync(resolve(src, "app.mjs"), "utf8").match(/const MARK_NAMES = \{(.*?)\};/s)[1].matchAll(/(\w+): "([^"]+)"/g)].map(m => [m[1], m[2]]));
const all = Object.keys(CT_SYM);
check(all.every(k => names[k]), `all ${all.length} symbols have a plain name`);
const key = (rail, marks) => { try { return kyLegend([["crown", "#c4566c"]], { roads: new Set(["highway", "road", "track"]), lumen: true, rail, sky: true, minor: true, rival: ["#c4566c", "#7a68b8"], towns: [], marks }, far); } catch (e) { return ""; } };
const full = key(true, all.map(k => [k, names[k], "#22303a"])), low = full.toLowerCase();
const missing = all.filter(k => !low.includes(`</svg>${names[k]}</span>`.toLowerCase()) || !full.includes(ctSymbol(k, "", 0, 0, 1, "#22303a").replace(/ class="[^"]*"/g, "")));
check(!missing.length, `the key draws and names every one${missing.length ? ", missing " + missing.join(" ") : ""}`);
check(["Highway", "Road", "Track", "Railway", "Lumen line", "Sky lane", "Frontier between powers", "Border within one power"].every(t => full.includes(`</svg>${t}</span>`)), "the key has every line");
check(full && !/railway/i.test(key(false, [])), "no railway in the key of a world without one");
check(/<details[^>]*><summary>/.test(full), "it opens from a native disclosure");
process.exit(bad ? 1 : 0);
