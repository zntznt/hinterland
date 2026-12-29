// Grows one land and writes it for drawing. node grow.mjs <seed> <setting> <place> <outdir> [--forward-only]
import fs from 'node:fs';
import { runtime, terrainRevision } from './runtime.mjs';
import * as settings from '../../src/world/settings.mjs';
import v8 from 'node:v8';
import { growLand, regionalCorrections, finish, keep, revive, SHEET } from '../../src/world/land.mjs';
import { raster, nearest } from '../../src/world/raster.mjs';
import { rlNoise } from '../../src/relief.mjs';
import { water } from '../../src/world/water.mjs';
import { soils } from '../../src/world/soil.mjs';
import { groundwater, reach } from '../../src/world/groundwater.mjs';
import { ores } from '../../src/world/ores.mjs';
const [, , seed, set, key, out] = process.argv, places = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url)));
const place = places.find(p => p.key === key), log = m => console.log(' ', m);
// The optional forward-only flag now controls the parent. New regional
// solves always enforce forward incision alongside the other corrections.
// Grown once, then read back until the code that shapes the ground changes.
const forwardOnly = process.argv.slice(6).includes('--forward-only');
const DX = +(process.env.DX || 604), revision = terrainRevision() + (forwardOnly ? '-forward' : '');
const store = new URL('../../../grown/', import.meta.url), file = new URL(`${set}-${key}-${seed}-${DX}-${revision}`, store); let f;
if (fs.existsSync(file)) { f = revive(+seed, place, settings[set], DX, v8.deserialize(fs.readFileSync(file))); log('read back'); }
else { f = finish(growLand(+seed, place, settings[set], { log, forwardOnly }), DX, { log, ...regionalCorrections }); fs.mkdirSync(store, { recursive: true }); fs.writeFileSync(file, v8.serialize(keep(f))); }
const t = Date.now(), W = water(f); log(`water in ${Date.now() - t} ms`);
{ let up = 0, n = 0; for (let i = 0; i < f.g.N; i++) { const d = f.lem.down[i]; if (f.lem.wet[i] || W.flow[i] < .5 || W.lake[i] > 0) continue; n++; if (f.h[d] - f.h[i] > 30) up++; } log(`rivers: ${up} of ${n} cells climb over 30 m`); }
const dir = `${out}/${set}-${key}-${seed}`, PW = 2400, PH = 1500; fs.mkdirSync(dir, { recursive: true });
const save = (n, a) => fs.writeFileSync(`${dir}/${n}.f32`, Buffer.from(raster(f.g, a, PW, PH, SHEET.w, SHEET.h).buffer));
const kinds = ['granite', 'gneiss', 'slate', 'quartzite', 'greenstone', 'lava', 'limestone', 'sandstone', 'shale', 'youngSand', 'clay', 'loose'];
save('h', f.h); save('rain', W.rain); save('temp', W.temp); save('thirst', W.thirst); save('lake', W.lake); save('sea', f.lem.wet); save('warm', W.warm); save('firn', W.firn); save('loose', f.L.loose); save('brine', W.brine);
{ const t = Date.now(), G = groundwater(f, W); let into = 0; for (let i = 0; i < f.g.N; i++) into += G.soak[i] * f.g.dx ** 2; log(`groundwater in ${Date.now() - t} ms, not settled ${(100 * G.astray / into).toFixed(1)}%`); save('table', G.deep); save('strong', G.strong); save('buried', G.buried); save('spring', G.spring); save('low', G.low); save('flow', W.flow); save('soak', G.soak); save('marsh', W.marsh); fs.writeFileSync(`${dir}/reach.f32`, Buffer.from(nearest(f.g, Float32Array.from(reach(f, W, G)), PW, PH, SHEET.w, SHEET.h, () => 0).buffer)); }
const s = soils(f, W); for (const k in s) save(k, s[k]);
{ const t = Date.now(), O = ores(f, W, s, +seed), by = {}; for (const k of ['coal', 'power', 'wood']) save(k, O[k]); const sharp = (k, a) => fs.writeFileSync(`${dir}/${k}.f32`, Buffer.from(nearest(f.g, a, PW, PH, SHEET.w, SHEET.h).buffer)); for (const k of ['coalRank', 'coalDeep', 'dig', 'salt', 'gypsum', 'phosphate', 'ironstone']) sharp(k, O[k]);
  fs.writeFileSync(`${dir}/finds.json`, JSON.stringify(O.list)); for (const d of O.list) by[d.type] = (by[d.type] || 0) + 1; let c = 0, m = 0, kw = 0; for (let i = 0; i < f.g.N; i++) if (f.g.X[i] > 0 && f.g.Y[i] > 0 && f.g.X[i] < SHEET.w && f.g.Y[i] < SHEET.h) { if (O.coal[i] > 0) { c++; m += O.coal[i] * f.g.dx ** 2 / 1e6; } kw += O.power[i]; } log(`ores in ${Date.now() - t} ms; coal under ${(c * f.g.dx ** 2 / 1e6).toFixed(0)} km2, ${(m / 1000).toFixed(1)} Gt; falling water ${(kw / 1e6).toFixed(1)} GW; ${JSON.stringify(by)}`); }
const nn = rlNoise(5), rockOf = Float32Array.from({ length: f.g.N }, (_, i) => kinds.indexOf(f.L.ground.rock(i, f.L.gone[i]).key));
fs.writeFileSync(`${dir}/rock.f32`, Buffer.from(nearest(f.g, rockOf, PW, PH, SHEET.w, SHEET.h, (x, y) => 2600 * nn(x * .011, y * .011) + 1100 * nn(x * .035, y * .035) + 260 * nn(x * .13, y * .13)).buffer));
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ W: PW, H: PH, seed: +seed, generation: {runtime, revision, dx: DX, forwardOnly: regionalCorrections.forwardOnly, coarseForwardOnly: forwardOnly, regionalCorrections}, setting: f.S.name, place: place.name, years: f.S.years, kinds, rivers: W.rivers }));
const L = []; let all = 0; for (let i = 0; i < f.g.N; i++) { const x = f.g.X[i], y = f.g.Y[i]; if (x > 0 && y > 0 && x < SHEET.w && y < SHEET.h) { all++; if (!f.lem.wet[i]) L.push(f.h[i]); } }
L.sort((a, b) => a - b); const q = p => L[L.length * p | 0] | 0;
let worn = 0, m = 0; for (let i = 0; i < f.g.N; i++) if (!f.lem.wet[i]) { worn += f.L.gone[i]; m++; }
log(`worn ${(worn / m / f.S.years * 1e6).toFixed(1)} m per million years; lakes ${W.lakes.length}, salt ${W.lakes.filter(l => l.salt).length}`);
{ const a = [0, 0, 0, 0, 0], c = [0, 0, 0, 0, 0]; for (let i = 0; i < f.g.N; i++) if (!f.lem.wet[i]) { const k = Math.min(4, f.h[i] / 1000 | 0); a[k] += W.warm[i]; c[k]++; } log(`warm season by height, each 1,000 m: ${a.map((v, k) => c[k] ? (v / c[k]).toFixed(1) : '-').join(' ')} C`); }
log(`land ${(100 * L.length / all) | 0}%, heights 10/50/90/top ${q(.1)}/${q(.5)}/${q(.9)}/${q(.99999)} m, years ${(f.S.years / 1e6).toFixed(0)} My`);
