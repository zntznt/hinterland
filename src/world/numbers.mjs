// Every number the land uses, with its kind and where it comes from.
// kinds: measured, derived, drawn (a real spread), premise (magic only), technical (must not change the result),
// gap (no source yet: a stand-in, listed openly until it has one). tools/world/check.mjs refuses any other.
export const LEDGER = [];
const num = (name, value, unit, kind, source) => { LEDGER.push({ name, value, unit, kind, source }); return value; };

export const NUM = {
  lakeFall: num('effective settling speed in standing water', 3155.76, 'm/yr', 'gap', 'single sediment class, 0.1 mm/s, no calibration'),
  K: num('erodibility at n 2.3', 0.00366e-6, 'm/yr per (m0.9)^2.3', 'measured', '22: refit of 28 catchments, Ecuador, Campforts 2020'),
  young: num("Young's modulus of the crust", 7e10, 'Pa', 'measured', '22: R14'),
  crust: num('density of crust', 2750, 'kg/m3', 'measured', '22: R11'),
  mantle: num('density of mantle', 3300, 'kg/m3', 'measured', '22: R11'),
  poisson: num("Poisson's ratio of the crust", .25, '', 'measured', '22: R14'),
  crustDeep: num('thickness of ordinary crust at sea level', 35e3, 'm', 'measured', 'textbook value; to be checked against 22'),
  water: num('density of water', 1000, 'kg/m3', 'measured', '22: R11'),
  carry: num('distance mud travels under the sea before it settles', 200e3, 'm', 'measured', 'Shobe and others 2022, fitted to 130 million years of sea bed in the Orange Basin off southern Africa; read off the chart on their CSDMS poster, all three sections near 200 km'),
  bypass: num('slope on which nothing settles under the sea', .042, 'm/m', 'measured', 'Shobe and others 2022, fitted to 130 million years of sea bed in the Orange Basin off southern Africa; read off the chart on their CSDMS poster, 0.025, 0.042 and 0.048'),
  wave: num('loosening of the sea bed at the surface', .14, 'm/yr', 'measured', 'Shobe and others 2022, fitted to 130 million years of sea bed in the Orange Basin off southern Africa; read off the chart on their CSDMS poster, 10^-1.2, 10^-0.85, 10^-0.3, poorly held'),
  waveDepth: num('depth over which waves lose their grip', 50, 'm', 'measured', 'Shobe and others 2022, fitted to 130 million years of sea bed in the Orange Basin off southern Africa; read off the chart on their CSDMS poster, 45 to 55 m'),
  creep: num('spread of mud over the sea bed', 300, 'm2/yr', 'measured', 'Ogooue delta, EGU 2018 and 2019 abstracts: 0.1 to 1 km2 a thousand years; the middle of that range, higher on shelf and deep floor'),
  flood: num('flood of a middling year, scale', .0711, 'm3/s', 'measured', '24: fitted to 52 US rivers, r2 0.88'),
  floodArea: num('flood against basin size', .598, '', 'measured', '24: same fit'),
  floodRain: num('flood against runoff', .692, '', 'measured', '24: same fit'),
  depth: num('channel depth, scale', .305, 'm', 'measured', '24: fitted to 40 US rivers, r2 0.78'),
  depthPower: num('channel depth against flood', .358, '', 'measured', '24: same fit'),
  snowLine: num('air temperature at which half the fall is snow', 1, 'C', 'measured', '23: Jennings and others 2018, 17.8 million observations; 95% of stations -0.4 to 2.4'),
  daySpread: num('spread of daily warmth around a month\'s mean', 4.5, 'C', 'gap', 'general knowledge'),
  soilDry: num('soil made from bare rock, south-east Australia', .084e-3, 'm/yr', 'measured', '25: R3, .05 to .14 mm a year; the middle by ratio'),
  soilWet: num('soil made from bare rock, western New Zealand under 10 m of rain a year', 2.5e-3, 'm/yr', 'measured', 'Larsen and others 2014, the fastest known'),
  soilDryRain: num('rain at the Australian places', 800, 'mm', 'gap', 'general knowledge; the rule between the two places is a straight line on a log scale, not measured'),
  plough: num('steepest ground ploughed without terraces', 15, 'degrees', 'measured', 'British land classes: steeper is not fit for crops; ploughing gets hard at 20'),
  carryWater: num('how far people carry water before they start using less', 1000, 'm', 'measured', 'White, Bradley and White 1972, east Africa: use hardly changes from 30 to 1,000 m'),
  village: num('water for a village of 500 at 20 litres a head', 500 * .02 / 86400, 'm3/s', 'derived', '20 l a head carried by hand from 1 km (WHO); the size of the village is a stand-in'),
  suck: num('highest a suction pump lifts', 10.3, 'm', 'derived', 'weight of the air over weight of water; real pumps manage 7 to 8'),
  dug: num('deepest ordinary dug well', 100, 'm', 'gap', 'general knowledge; a few went past 300'),
  soilFade: num('how fast burial slows it', 3, '1/m', 'measured', '25: R3, 2 to 4'),
  roots: num('depth roots use', 1.5, 'm', 'gap', 'general knowledge'),
  bareSoil: num('water a crop season loses from bare soil', 110, 'mm', 'measured', '25: R11, French and Schultz 1984; later work 60'),
  akron: num('thirst of the air where crop water use was measured', 5.6, 'mm/day', 'derived', '25: Akron, Colorado, May to July'),
  reeds: num('deepest water that reeds root in', 2, 'm', 'gap', 'general knowledge: the usual line between marsh and open water'),
  load: num('mud a river carries, scale', .0006 * 1.3, 'Mt/yr', 'measured', 'Syvitski and Milliman 2007, eq. 7, 488 rivers, r2 .95: load = scale x water^.31 (km3/yr) x land^.5 (km2) x relief (km) x warmth (C, at least 2); 1.3 is their mean for soft and hard rock, no dams, no ice, untouched soil. Gravel rolled along the bed is left out'),
  helping: num('mud taken into the sea at one go', 2e11, 'm3', 'technical', 'tools/world/delta.mjs: shorter helpings change a delta by a tenth or less'),
  taken: num('smallest river followed across the edge of the fine ground', 5e7, 'm2', 'technical', 'about 20 coarse cells'),
  polish: num('minimum share of the history reserved for the fine grain', 0.05, '', 'technical', 'long enough for small valleys to form'),
};
const weak = (name, v, src) => ({ name, weak: num('weakness: ' + name, v, 'index', 'derived', src) });
// Weakness from the Ecuador index: (2/7)(age + type)/3 for bedded rock, (2/7) type/2 for igneous rock.
const E = '22: lithology index of Campforts 2020', bed = (a, l) => 2 / 7 * (a + l) / 3, ign = l => 2 / 7 * l / 2;
// Sea level, metres, each thousand years back from today to 119,000 years ago. The last few stand above 0 only through the scaling
// of the record, so today's level is the highest used. One step a thousand years also gives rivers time to change course, which they do
// about once in that time (channel depth over the speed of filling: Jerolmack and Swenson 2007).
export const SEA = [0, 0, 0, 0, 0, 0, -4.01, -6.11, -9.09, -15.83, -24.59, -35.85, -51.05, -66.3, -76.64, -86.57, -98.06, -107.3, -113.01, -116.68, -117.56, -120.01, -125.82, -128.72, -130.0, -126.89, -122.4, -118.28, -115.19, -110.87, -105.78, -103.5, -100.63, -97.48, -97.37, -98.83, -99.39, -95.27, -93.1, -90.3, -85.9, -79.76, -75.76, -73.91, -76.18, -74.49, -75.78, -73.7, -76.71, -73.75, -68.3, -63.11, -67.88, -68.85, -70.05, -72.26, -78.03, -82.74, -85.71, -82.94, -84.73, -86.56, -84.32, -84.75, -83.48, -82.72, -82.47, -79.37, -71.06, -68.11, -65.39, -51.43, -46.71, -43.84, -36.18, -33.06, -31.58, -27.69, -28.8, -32.95, -30.85, -31.36, -29.64, -25.57, -30.66, -29.99, -38.77, -43.09, -46.6, -43.44, -43.63, -40.3, -41.67, -42.16, -40.52, -34.24, -27.74, -22.19, -21.19, -17.26, -19.49, -17.72, -25.03, -29.47, -31.71, -34.36, -40.33, -45.01, -44.48, -45.95, -46.36, -47.08, -43.18, -38.93, -33.84, -26.17, -22.5, -14.09, -7.56, -4.0]; num('sea level through the last ice age, lowest', -130, 'm', 'measured', 'Spratt and Lisiecki 2016, stack of seven records, every 1,000 years; error about 10 m');
export const ROCK = {
  granite: weak('granite', ign(2), E), gneiss: weak('gneiss', ign(2.5), E), slate: weak('slate', bed(1, 4), E), quartzite: weak('quartzite', bed(1, 2), E),
  greenstone: weak('greenstone', bed(1, 3), E), lava: weak('young lava', ign(3), E), limestone: weak('limestone', bed(2.5, 4), E), sandstone: weak('sandstone', bed(2.5, 4), E),
  shale: weak('shale', bed(2.5, 11), E), youngSand: weak('young sandstone', bed(5, 4), E), clay: weak('young clay', bed(5, 12), E), loose: weak('loose ground', bed(6, 12), E),
};
for (const k in ROCK) ROCK[k].key = k;
export { num };
