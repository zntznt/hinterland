// Grows one land and writes it for drawing. node grow.mjs <seed> <setting> <place> <outdir>
import fs from 'node:fs';
import * as settings from '../../src/world/settings.mjs';
import { growLand, finish, SHEET } from '../../src/world/land.mjs';
import { raster } from '../../src/world/raster.mjs';
import { water } from '../../src/world/water.mjs';
const [, , seed, set, key, out] = process.argv, places = JSON.parse(fs.readFileSync(new URL('../../src/world/places.json', import.meta.url)));
const place = places.find(p => p.key === key), log = m => console.log(' ', m);
const w = growLand(+seed, place, settings[set], { log }), f = finish(w, +(process.env.DX || 604), { log });
const t = Date.now(), W = water(f); log(`water in ${Date.now() - t} ms`);
const dir = `${out}/${set}-${key}-${seed}`, PW = 1600, PH = 1000; fs.mkdirSync(dir, { recursive: true });
const save = (n, a) => fs.writeFileSync(`${dir}/${n}.f32`, Buffer.from(raster(f.g, a, PW, PH, SHEET.w, SHEET.h).buffer));
const kinds = ['granite', 'gneiss', 'slate', 'quartzite', 'greenstone', 'lava', 'limestone', 'sandstone', 'shale', 'youngSand', 'clay', 'loose'];
save('h', f.h); save('rain', W.rain); save('temp', W.temp); save('thirst', W.thirst); save('lake', W.lake); save('sea', f.lem.wet);
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ W: PW, H: PH, seed: +seed, setting: f.S.name, place: place.name, years: f.S.years, kinds, rivers: W.rivers }));
const L = []; let all = 0; for (let i = 0; i < f.g.N; i++) { const x = f.g.X[i], y = f.g.Y[i]; if (x > 0 && y > 0 && x < SHEET.w && y < SHEET.h) { all++; if (!f.lem.wet[i]) L.push(f.h[i]); } }
L.sort((a, b) => a - b); const q = p => L[L.length * p | 0] | 0;
let worn = 0, m = 0; for (let i = 0; i < w.g.N; i++) if (!w.lem.wet[i]) { worn += w.L.gone[i]; m++; }
log(`worn ${(worn / m / w.S.years * 1e6).toFixed(1)} m per million years; lakes ${W.lakes.length}, salt ${W.lakes.filter(l => l.salt).length}`);
log(`land ${(100 * L.length / all) | 0}%, heights 10/50/90/top ${q(.1)}/${q(.5)}/${q(.9)}/${q(.99999)} m, years ${(f.S.years / 1e6).toFixed(0)} My`);
