// A small numeric fingerprint catches changes of math implementation within
// the same Node build. It is a compatibility check, not a proof of equality.
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const sample = new Float64Array(1024 * 8);
for (let i = 0; i < 1024; i++) {
  const x = (i + 1) / 113;
  sample.set([Math.pow(x,2.6),Math.pow(x,2.3),Math.pow(x,.45),Math.pow(x,1/2.6),
    Math.sin(x),Math.cos(x),Math.log(x),Math.exp(-x)], i * 8);
}
export const math = createHash('sha256').update(sample).digest('hex');
export const runtime = {
  node:process.version, v8:process.versions.v8, platform:process.platform, arch:process.arch, math
};

// Keep the existing source invalidation and separate native and replay caches.
export function terrainRevision() {
  const code = createHash('sha256');
  for (const name of ['land.mjs','lem.mjs','settings.mjs','numbers.mjs','beds.mjs',
    'climate.mjs','fft.mjs','rng.mjs','places.json','rivers-in.mjs']) {
    code.update(fs.readFileSync(new URL('../../src/world/' + name, import.meta.url)));
  }
  return code.update(JSON.stringify(runtime)).digest('hex').slice(0,16);
}
