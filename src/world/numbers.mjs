// Every number the land uses, with its kind and where it comes from.
// kinds: measured, derived, drawn (a real spread), premise (magic only), technical (must not change the result),
// gap (no source yet: a stand-in, listed openly until it has one). tools/world/check.mjs refuses any other.
export const LEDGER = [];
const num = (name, value, unit, kind, source) => { LEDGER.push({ name, value, unit, kind, source }); return value; };

export const NUM = {
  K: num('erodibility at n 2.3', 0.00366e-6, 'm/yr per (m0.9)^2.3', 'measured', '22: refit of 28 catchments, Ecuador, Campforts 2020'),
  young: num("Young's modulus of the crust", 7e10, 'Pa', 'measured', '22: R14'),
  crust: num('density of crust', 2750, 'kg/m3', 'measured', '22: R11'),
  mantle: num('density of mantle', 3300, 'kg/m3', 'measured', '22: R11'),
  poisson: num("Poisson's ratio of the crust", .25, '', 'measured', '22: R14'),
  push: num('most force one plate can push another with, across a metre of belt', 3.5e12, 'N/m', 'measured', 'Tibet, the highest plateau there is: Schmalholz and others 2014, 3.5e12; Ghosh and others 2006, 3e12'),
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
  seaDeep: num('sea level at the depth of the ice age', -125, 'm', 'measured', '22: R5, 120 to 130 m below today'),
  seaIce: num('sea level through most of the last ice age', -60, 'm', 'gap', 'general knowledge'),
  iceAge: num('length of the last ice age before its peak', 90e3, 'yr', 'gap', 'general knowledge'),
  iceDeep: num('length of its deepest part', 15e3, 'yr', 'gap', 'general knowledge'),
  seaBack: num('years since the sea came back', 6500, 'yr', 'measured', '22: steady sea level, Ebro example'),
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
  polish: num('share of the history run again at the fine grain', 0.05, '', 'technical', 'long enough for small valleys to form'),
};
const weak = (name, v, src) => ({ name, weak: num('weakness: ' + name, v, 'index', 'derived', src) });
// Weakness from the Ecuador index: (2/7)(age + type)/3 for bedded rock, (2/7) type/2 for igneous rock.
const E = '22: lithology index of Campforts 2020', bed = (a, l) => 2 / 7 * (a + l) / 3, ign = l => 2 / 7 * l / 2;
export const ROCK = {
  granite: weak('granite', ign(2), E), gneiss: weak('gneiss', ign(2.5), E), slate: weak('slate', bed(1, 4), E), quartzite: weak('quartzite', bed(1, 2), E),
  greenstone: weak('greenstone', bed(1, 3), E), lava: weak('young lava', ign(3), E), limestone: weak('limestone', bed(2.5, 4), E), sandstone: weak('sandstone', bed(2.5, 4), E),
  shale: weak('shale', bed(2.5, 11), E), youngSand: weak('young sandstone', bed(5, 4), E), clay: weak('young clay', bed(5, 12), E), loose: weak('loose ground', bed(6, 12), E),
};
for (const k in ROCK) ROCK[k].key = k;
export { num };
