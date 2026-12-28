// Check: soil and grain rules against six real places. Climate: CRU CL 2.0 (New and others 2002). Farm yields: research/25.
import assert from 'node:assert/strict';
import { thirst } from '../../src/world/climate.mjs';
import { year, grain, growth, trees, depth, CROPS } from '../../src/world/soil.mjs';
const places = {
  "Topeka, east Kansas": {"lat":39.05,"P":[22.5,25.6,59.8,78.3,109.6,137.2,95.6,94.7,94.9,71.5,44.8,33.1],"T":[-3.0,0.0,6.4,12.7,18.1,23.1,25.9,24.7,20.0,13.7,6.1,-0.7],"R":[11.6,11.9,12.9,13.4,12.6,12.1,12.4,12.8,13.3,14.0,12.1,10.9]},
  "Goodland, west Kansas": {"lat":39.35,"P":[10.0,10.6,27.9,32.8,80.8,75.7,68.6,50.7,35.3,22.9,16.8,10.2],"T":[-2.1,0.2,4.0,9.8,15.1,20.9,24.3,23.0,17.8,11.3,3.7,-1.4],"R":[14.7,14.8,15.3,15.9,15.0,16.0,16.0,15.9,16.0,16.7,14.8,14.1]},
  "Jackson, Mississippi": {"lat":32.3,"P":[132.9,123.2,150.3,139.3,130.1,86.5,111.9,94.4,84.0,86.2,118.5,154.6],"T":[7.2,9.3,13.9,18.3,22.3,26.0,27.4,27.0,24.4,18.4,13.4,9.0],"R":[12.1,12.9,13.4,13.5,12.9,12.7,11.9,12.2,12.9,15.2,14.0,12.5]},
  "Batumi": {"lat":41.65,"P":[164.3,132.5,111.7,93.3,79.5,120.8,100.3,134.1,164.2,179.5,179.2,200.9],"T":[3.7,4.8,7.4,11.9,15.5,18.5,20.6,20.8,18.3,14.3,9.8,5.5],"R":[6.9,8.0,9.3,10.3,10.2,9.9,8.6,8.9,9.6,9.5,8.0,6.7]},
  "Tbilisi": {"lat":41.7,"P":[23.0,28.6,35.8,58.4,88.6,88.8,57.1,53.0,42.0,42.9,36.6,25.7],"T":[0.6,1.9,6.4,12.5,17.1,20.8,24.1,23.4,19.4,13.2,7.8,2.9],"R":[7.9,8.5,9.7,11.3,11.7,12.0,11.9,12.1,11.7,10.7,8.9,7.8]},
  "Rothamsted": {"lat":51.8,"P":[63.3,45.1,55.8,52.4,53.7,56.8,48.3,54.6,55.7,64.6,63.8,68.6],"T":[3.4,3.6,5.6,7.9,11.3,14.4,16.4,16.2,13.9,10.7,6.3,4.3],"R":[5.5,5.9,7.4,8.5,9.6,9.8,9.9,9.8,8.9,7.5,6.2,5.5]}
}, got = {};
for (const [k, { lat, P, T, R }] of Object.entries(places)) {
  const E = T.map((t, m) => thirst(t, R[m], lat, m)), use = new Float64Array(12), leach = year(P, E, T, 150, use), sum = a => a.reduce((x, y) => x + y, 0), warm = [...T].sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b) / 3;
  const g = got[k.split(',')[0]] = { rain: sum(P), air: sum(E), leach, wheat: grain(use, E, T, CROPS.wheat), maize: grain(use, E, T, CROPS.maize), grow: growth(sum(T) / 12, sum(P)), tree: 100 * trees(sum(P), warm) };
  console.log(k.padEnd(23), Object.entries(g).map(([a, v]) => a + ' ' + v.toFixed(v < 30 ? 1 : 0)).join('  '));
}
assert(got.Goodland.maize < .65 * got.Topeka.maize, 'maize should lose much of its ceiling going west'); assert(got.Topeka.wheat > .94 && got.Rothamsted.wheat > 2.2 && got.Jackson.maize > .95, 'ceilings must lie above what farms got');
assert(got.Batumi.leach > 500 && got.Tbilisi.leach < 50, 'wet Batumi leached, dry Tbilisi not'); assert(got.Tbilisi.tree < 100 && got.Batumi.tree === 100);
assert(depth(1, 1e6, 1000) === 0 && depth(1e-5, 1e6, 1000) > depth(5e-5, 1e6, 1000), 'fast wear bares the rock');
