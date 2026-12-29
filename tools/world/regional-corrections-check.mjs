// One release path, five switches. Exercise the same low-level cases as
// the old-versus-new diagnostic fixtures without changing historical replays.
import assert from 'node:assert/strict';
import {regionalCorrections as policy} from '../../src/world/land.mjs';

assert(Object.isFrozen(policy));
assert.deepEqual(policy, {
  normalRim:true, movingSills:true, projectedWet:true, forwardOnly:true, marineLimit:'both'
});
await import('./transport-check.mjs');
await import('./rim-check.mjs');
await import('./marine-probe.mjs');
console.log('All five regional corrections and historical controls passed.');
