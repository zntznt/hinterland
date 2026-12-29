// Grows many lands coarsely and prints how high each stands, over 18 km squares, as the world height grid has them.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import fs from 'node:fs';
if (isMainThread) {
  const [from, to] = process.argv.slice(2).map(Number); let next = from; const run = () => { if (next > to) return; const w = new Worker(new URL(import.meta.url), { workerData: next++ }); w.on('message', m => console.log(m)); w.on('error', e => console.log('error', e.message)); w.on('exit', run); }; run(); run();
} else {
  const { growLand, SHEET } = await import('./src/world/land.mjs'), { past } = await import('./src/world/settings.mjs'); const places = JSON.parse(fs.readFileSync(new URL('./src/world/places.json', import.meta.url))), s = workerData, t = Date.now();
  const w = growLand(s, places[s % places.length], past), { g, h, lem } = w, a = new Map(); let top = -1e9, land = 0, all = 0;
  for (let i = 0; i < g.N; i++) { const x = g.X[i], y = g.Y[i]; if (x < 0 || y < 0 || x >= SHEET.w || y >= SHEET.h) continue; all++; if (lem.wet[i]) continue; land++; top = Math.max(top, h[i]); const k = (x / 18e3 | 0) + ',' + (y / 18e3 | 0), c = a.get(k) || [0, 0]; c[0] += h[i]; c[1]++; a.set(k, c); }
  const z = [...a.values()].filter(c => c[1] > 40).map(c => c[0] / c[1]).sort((p, q) => p - q); parentPort.postMessage(JSON.stringify([s, w.S.name, +(land / all).toFixed(2), Math.round(z.at(-1)), Math.round(z.reduce((p, q) => p + q, 0) / z.length), Math.round(z[z.length * .9 | 0]), Math.round(top), +(z.filter(v => v < 100).length / z.length).toFixed(2), +(z.filter(v => v < 200).length / z.length).toFixed(2), Math.round((Date.now() - t) / 1e3)]));
}
