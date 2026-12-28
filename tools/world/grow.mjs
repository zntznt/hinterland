// Grows one land and writes it for drawing. node grow.mjs <seed> <setting> <place> <outdir>
import fs from 'node:fs';
import * as settings from '../../src/world/settings.mjs';
import { growLand, finish, SHEET } from '../../src/world/land.mjs';
import { raster, nearest } from '../../src/world/raster.mjs';
import { rlNoise } from '../../src/relief.mjs';
import { water } from '../../src/world/water.mjs';
import { soils } from '../../src/world/soil.mjs';
import { groundwater, reach } from '../../src/world/groundwater.mjs';
const [, , seed, set, key, out] = process.argv, places = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url)));
const place = places.find(p => p.key === key), log = m => console.log(' ', m);
const w = growLand(+seed, place, settings[set], { log }), f = finish(w, +(process.env.DX || 604), { log });
const t = Date.now(), W = water(f); log(`water in ${Date.now() - t} ms`);
const dir = `${out}/${set}-${key}-${seed}`, PW = 2400, PH = 1500; fs.mkdirSync(dir, { recursive: true });
const save = (n, a) => fs.writeFileSync(`${dir}/${n}.f32`, Buffer.from(raster(f.g, a, PW, PH, SHEET.w, SHEET.h).buffer));
const kinds = ['granite', 'gneiss', 'slate', 'quartzite', 'greenstone', 'lava', 'limestone', 'sandstone', 'shale', 'youngSand', 'clay', 'loose'];
save('h', f.h); save('rain', W.rain); save('temp', W.temp); save('thirst', W.thirst); save('lake', W.lake); save('sea', f.lem.wet); save('warm', W.warm); save('firn', W.firn); save('loose', f.L.loose); save('marsh', W.marsh); save('brine', W.brine);
{ const t = Date.now(), G = groundwater(f, W); let into = 0; for (let i = 0; i < f.g.N; i++) into += G.soak[i] * f.g.dx ** 2; log(`groundwater in ${Date.now() - t} ms, not settled ${(100 * G.astray / into).toFixed(1)}%`); save('table', G.deep); save('strong', G.strong); save('buried', G.buried); save('spring', G.spring); save('low', G.low); save('flow', W.flow); save('soak', G.soak); fs.writeFileSync(`${dir}/reach.f32`, Buffer.from(nearest(f.g, Float32Array.from(reach(f, W, G)), PW, PH, SHEET.w, SHEET.h, () => 0).buffer)); }
{ const s = soils(f, W); for (const k in s) save(k, s[k]); }
const nn = rlNoise(5), rockOf = Float32Array.from({ length: f.g.N }, (_, i) => kinds.indexOf(f.L.ground.rock(i, f.L.gone[i]).key));
fs.writeFileSync(`${dir}/rock.f32`, Buffer.from(nearest(f.g, rockOf, PW, PH, SHEET.w, SHEET.h, (x, y) => 2600 * nn(x * .011, y * .011) + 1100 * nn(x * .035, y * .035) + 260 * nn(x * .13, y * .13)).buffer));
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ W: PW, H: PH, seed: +seed, setting: f.S.name, place: place.name, years: f.S.years, kinds, rivers: W.rivers }));
const L = []; let all = 0; for (let i = 0; i < f.g.N; i++) { const x = f.g.X[i], y = f.g.Y[i]; if (x > 0 && y > 0 && x < SHEET.w && y < SHEET.h) { all++; if (!f.lem.wet[i]) L.push(f.h[i]); } }
L.sort((a, b) => a - b); const q = p => L[L.length * p | 0] | 0;
let worn = 0, m = 0; for (let i = 0; i < w.g.N; i++) if (!w.lem.wet[i]) { worn += w.L.gone[i]; m++; }
log(`worn ${(worn / m / w.S.years * 1e6).toFixed(1)} m per million years; lakes ${W.lakes.length}, salt ${W.lakes.filter(l => l.salt).length}`);
{ const a = [0, 0, 0, 0, 0], c = [0, 0, 0, 0, 0]; for (let i = 0; i < f.g.N; i++) if (!f.lem.wet[i]) { const k = Math.min(4, f.h[i] / 1000 | 0); a[k] += W.warm[i]; c[k]++; } log(`warm season by height, each 1,000 m: ${a.map((v, k) => c[k] ? (v / c[k]).toFixed(1) : '-').join(' ')} C`); }
log(`land ${(100 * L.length / all) | 0}%, heights 10/50/90/top ${q(.1)}/${q(.5)}/${q(.9)}/${q(.99999)} m, years ${(f.S.years / 1e6).toFixed(0)} My`);
