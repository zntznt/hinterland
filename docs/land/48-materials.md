# 48 Everything the land was worked for, around 1912 (28 December 2026)

Code: `13-land/src/world/ores.mjs`. Check: `tools/world/ores.mjs`. Maps: `lands-8`. Builds on note 26.

**Covered.** Fuels: brown to hard coal, oil, gas, peat, falling water, aetherstone. Metals: iron, copper, lead, zinc, silver, gold (veins and river gravel), tin, tungsten, manganese, nickel, chrome, aluminium ore, mercury, antimony. Also asbestos, diamonds, salt, soda, gypsum, phosphate, sulphur, china clay, brick clay, chalk, limestone, slate, granite, sandstone, glass sand, gravel, lava stone, timber.
**Not yet:** potash, nitrate, borax, graphite, mica, platinum, monazite, natural asphalt, buried salt domes. Crops, wool, hides, rubber, fish and furs come with farms and people.

## Measured here from Macrostrat (public API, 24,141 rock units, 949 columns, North America)

| | Share of beds | Under share of area | Chance another place has it too: 100 km, 425 km, 1,250 km | Fitted reach and power |
|---|---|---|---|---|
| Coal | 3.07% | 22% | .61, .32, .14 | 1,144 km, .80 |
| Rock salt | .85% | 16% | .52, .34, .04 | 862 km, 1.00 |
| Gypsum | 3.01% | 29% | .35, .21, .05 | 649 km, .80 |
| Phosphate | .15% | 2% | .28, .11, 0 | 293 km, .85 |
| Ironstone | .20% | - | .08, .04, 0 | 311 km, .60 |
| Chalk | .60% | 8% | .57, .39, .09 | 769 km, 1.10 |
| Red beds | 4.44% | 33% | .55, .31, .13 | 814 km, .85 |

Method: truncated Gaussian simulation, the usual one in geostatistics. Likeness = exp(-(h/a)^b); b also sets how ragged an edge is. Fits miss by .02 to .08. Phosphate and ironstone rest on few places. Columns stand about 80 km apart, so shapes smaller than that are the curve carried inward, not measured. Scripts: `scripts/beds`.

Also counted: alkaline bodies, 66 of 1,535 deep-rock entries (4.3%), which closes note 26's gap on how often aetherstone's host occurs. Ultramafic share of old sea-floor rock: 73 of 298.

## Rules
- **Ores:** right rock within 1,000 m of the surface; number from the 19-tract fit (note 26); empty with the chance the clustering law gives (note 33); size and grade drawn from the measured tables; finds cluster as 4,775 real ones do.
- **Coal rank** from the greatest heat it has had. **Oil** only from sediment once over 60 C, in 43% of basins.
- **Falling water:** 9.81 x .75 x flow x drop.

**Check:** porphyry copper on 100,000 km2: 15.8, published 15.

## Doubts
- Counts of small rich ores (antimony, tungsten, tin) run high; note 26 found tungsten a hundredfold too high.
- Ore depth is not modelled, only the cover over it. Whether 1912 could find a buried one is for the next stage.
- Heat with depth (27 C/km) and vein reach from granite (5 km) are general knowledge.
- Coal per km2 is one US average.
- Phosphate and ironstone come out at about half the real rate (below); both rest on very few beds.

## Result, five lands (`lands-8`)

| Land | Coal under | Oil fields | Aetherstone finds | Metals |
|---|---|---|---|---|
| 11 | 24,600 km2 | 633 | 0 | gold, mercury |
| 12 | 15,800 km2 | 0 | 0 | nickel, tin, lead and zinc |
| 13 | 11,400 km2 | 192 | 56 | zinc and lead, manganese, aluminium ore |
| 14 | 11,000 km2 | 17, tiny | 7 | copper, gold, tin, nickel, manganese, antimony |
| 15 | 40,900 km2 | 0 | 25 | copper, antimony |

None of the five has large iron ore. Grown lands are now saved in `grown/` and read back until the code that shapes the ground changes.

## Second pass: beds, sags and floor from the same columns (`src/world/beds.mjs`, check `tools/world/beds.mjs`)

Three guesses replaced, all from the 949 columns:

1. **Order of beds** is a Markov chain counted going down 17,496 beds. It is far from chance (chi squared 1,492 in flat country, 1,015 in folded, 16 degrees of freedom). Under limestone lies more limestone 59% of the time; salt and gypsum sit mostly by limestone.
2. **What each kind holds.** Coal is in 5.9% of sandstone-led and 4.3% of shale-led beds, .2% of limestone. Salt is in 45% of evaporite beds.
3. **Swells and sags.** All flat beds since 541 million years: none on 29% of flat country, middle 758 m, a tenth over 5,768 m. Likeness over distance: reach 331 km, power .62, miss .03.

The old floor now follows measured shares by area: granite 38%, gneiss 24%, slate 15%, greenstone 14%, quartzite 10%.

**Check, not fed in.** Of windows the size of our map, how many hold each thing: 300 made lands against 2,313 windows of the continent.

| | Made | Real |
|---|---|---|
| Coal | 73% | 71% |
| Rock salt | 34% | 34% |
| Gypsum | 66% | 64% |
| Large old iron | 12% | 16% |
| Ironstone | 10% | 20% |
| Phosphate | 7% | 13% |

So five lands without large iron is ordinary: it happens about half the time.

**Doubts.** North America only. Sags are today's thickness, yet the model wears them further. Beds are cut from the top, not thickened toward the middle of a sag. The ground starts level over the beds, since they were laid near sea level; the old belt's 260 m stand is still a gap.

## Hunting nonsense (`tools/world/sense.py`, run on every finished land)

| Found | Real rule used | After |
|---|---|---|
| Marsh in desert over ground water 13 to 45 m down | A marsh lasts only where the water table is within .25 m ([Fan and others 2013](https://aquaknow.jrc.ec.europa.eu/system/files/940.full_.pdf), threshold as reported by [a later review](https://essd.copernicus.org/preprints/essd-2018-87/essd-2018-87-manuscript-version4.pdf)) | none left |
| Closed hollows that dry out drawn as marsh | Where evaporation takes all inflow, a pan or bare bed | none left |
| Wheat in marsh | Wheat bears two days under water and is lost soon after five ([lysimeter trials](https://agris.fao.org/search/en/records/65e005910f3e94b9e5de8925)) | none left |
| Rivers ending at the rim of a closed basin | They run down to its lowest ground | drawn |
| River mouths as narrow as their springs | Drawing mistake | fixed |

**Open.** Antimony, 2,328 finds on land 15: any slate counts as possible ground, while the deposit model puts it in fault zones ([USGS model 27d](https://pubs.usgs.gov/bul/b1693/Md27d.pdf)). Needs the measured share of finds by distance from faults (weights of evidence); not found yet. Land 13: ridges on the sea bed where ice-age rivers kept one course too long, since the ice age runs in 12 steps and a river changes course within one to a few thousand years (general knowledge, to be sourced). Peaks near 8.9 km.
