// Check: ore counts against the published count for porphyry copper (15 on 100,000 km2, 4 to 35), and coal ranks against 26.
import assert from 'node:assert/strict';
import { count, rank } from '../../src/world/ores.mjs';
const n = count(1e5, 144); console.log('porphyry copper on 100,000 km2:', n.toFixed(1), '(published 15)'); assert(n > 10 && n < 22); assert(rank(50) === 1 && rank(120) === 3 && rank(210) === 4);
