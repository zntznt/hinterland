// Targeted check. Use the published area term in the active, lagged branch
// only. Retain observed runoff for pond trapping in every trial.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=fs.readFileSync('src/world/lem.mjs','utf8');
const key='const Qm = Math.pow(Q[i], THETA)';
assert.equal(src.split(key).length,2);
fs.writeFileSync('climates/raw/area.mjs',src.replace(key,'const Qm = Math.pow(A[i], THETA)').replaceAll("from './","from '../../src/world/"));
export const {makeLem}=await import('./raw/area.mjs');
