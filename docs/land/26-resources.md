# 26 Natural resources: drawn, not placed

**[R]** read in a source. **[F]** my fit or calculation from read data. **[K]** from memory, unconfirmed. Tonnes are metric. Web search ran out early, so I opened known reports directly.

## 1. The relationships

**A. Rock decides what is possible.** A deposit type can occur only in its "permissive" rock (table 2B), supplied by step 1.

**B. Number of deposits.** Singer (2008) regressed counts from 108 well-explored tracts, ten types, on permissive area and typical tonnage; R2 = 0.91 for density [R]. I could open only his abstract, so I fitted 19 published tracts myself [F]:

`log10 N = -0.679 + 0.563 log10 A - 0.434 log10 T + e`

N = deposits, A = permissive km2, T = median deposit in million t, e = normal, sd 0.29. R2 = 0.89 for density. The separate chromite study found a slope of 0.577 on area [R], close to mine. Double the area gives 1.5 times the deposits. Draw e, then a Poisson count.

**C. Size and grade.** Both are close to lognormal, by type (table 2B). Draw each separately. Where correlation is published, use it (placer gold: grade against tonnage, r = -0.35 [R]).

**D. Position.** 4,775 gold and silver deposits in the western USA cluster at every scale. Density at r km from a known one: `0.46 r^-1.17` for 1 to 15 km, `0.08 r^-0.83` for 15 to 1,000 km [R, Carlson]. Raines found two such ranges for many types, breaking at 30 to 60 km [R]. Use the shape, not the density, for other types.

**E. What erosion leaves.** Each deposit forms at a depth. If erosion since (step 1) exceeds depth plus height, it is gone; if less, it is hidden. For porphyry copper, about 48,000 of 126,000 formed still exist, 38% [R].

**F. Oil and gas.**
- Of 937 world provinces, 406 hold known petroleum, 43% [R].
- Known volume in those: lognormal, median 1.5 billion barrels, sd 0.81 in log10 [F, from the ranking table, 275 provinces above 0.05].
- Fields per 1,000 km2: Powder River 6.3, Illinois 7.2 [F, field counts over rough basin areas].
- Field sizes: lognormal, natural-log sd 2.62 (0.39 between 50 US basins) [R/F]. Pareto is the rival; one test gave 16% less undiscovered oil with it [R].
- Source rock must have passed 60 to 120 C for oil, hotter for gas [R]; a seal and a fold, fault or salt dome must exist.

**G. Coal.** Needs wet lowland plus sinking ground, after land plants. Tonnage = seam thickness x area x 1.3 t/m3 [K]. Rank follows greatest burial heat: `ln Ro = 0.0124 T - 1.68` (Ro = reflectance %, T in C) [K]. So 60 C gives lignite to sub-bituminous, 120 C bituminous, 200 C semi-anthracite.

**H. What 1912 could find.** Exposed deposits: yes, by outcrop, panning streams and seeps. Chromite "not exposed" was rarely found even later [R]. Covered ones: only by following a known body or by chance drilling, `P = 1 - (1 - a/A)^holes`, a = deposit area [R, method]. Magnetic iron ore could be found with a dip needle [K].

## 2. The constants

### 2A. General

| Name | Value | Source, kind |
|---|---|---|
| US land over coal-bearing rock | 13% | [R] measured |
| Coal under that land | 2.5 million t/km2 to 1,800 m, half recoverable | [F] derived |
| Petroleum per cubic mile of sediment | 10,000 to 2,000,000 barrels, usual assumption 50,000 | [R] |
| Oil produced to 1960 from above 1,500 m | two thirds | [R] |
| Porphyry copper per 100,000 km2 | 4 / 15 / 35 (90, 50, 10% of areas) | [R] |
| Deepest mine | 1,494 m (1897), 1,775 m (1915) | [R] reach |
| Deepest borehole | 2,003 m (1893), 2,240 m (1914) | [R] reach |

### 2B. Ores: median tonnage, spread (sd of log10), median grade [R]

| Type and rock | Million t | sd | Grade |
|---|---|---|---|
| Banded iron: old shield | 165 | 0.91 | 51% Fe |
| Oolitic iron: shallow sea beds | 60 | 0.92 | 41% Fe |
| Iron skarn: granite against limestone | 7.2 | 1.04 | 50% Fe |
| Porphyry copper: volcanic-arc stocks | 144 | 0.69 | 0.54% Cu |
| Bedded copper: red beds, shale | 22 | 0.92 | 2.1% Cu |
| Massive sulphide (kuroko; also pyrite): sea-floor volcanics | 1.5 | 0.85 | 1.3% Cu |
| Shale zinc-lead | 15 | 0.73 | 5.6% Zn, 2.8% Pb |
| Limestone zinc-lead | 35 | 0.93 | 4.1% Zn, 1.2% Pb |
| Lead-silver veins: near granite | 0.0076 | 1.11 | 9% Pb, 870 g/t Ag |
| Gold-quartz veins: folded slate, greenstone | 0.030 | 1.16 | 16 g/t |
| Comstock silver-gold: young volcanics | 0.77 | 0.84 | 7.5 g/t Au, 115 Ag |
| Placer gold: rivers below gold veins | 1.1 | 1.31 | 0.2 g/t |
| Tin veins: granite roof | 0.24 | 1.00 | 1.3% Sn |
| Tungsten veins: granite roof | 0.56 | 0.86 | 0.9% WO3 |
| Manganese, sedimentary | 7.3 | 1.24 | 31% Mn |
| Nickel sulphide: old lavas | 1.7 | 0.73 | 1.5% Ni |
| Nickel laterite: tropical weathered ultramafic | 44 | 0.59 | 1.4% Ni |
| Chromite: ultramafic | 0.00013 | 0.93 | 42% Cr2O3 |
| Bauxite, laterite: hot, wet, flat, old surface | 25 | 1.14 | 45% Al2O3 |
| Bauxite, karst | 23 | 0.68 | 49% Al2O3 |
| Mercury: faulted serpentine | 0.028 | 1.04 | 0.39% Hg |
| Antimony veins | 0.00018 | 1.12 | 35% Sb |
| Asbestos: serpentine | 26 | 0.59 | 4.6% fibre |
| Phosphate: upwelling-sea beds | 330 | 0.86 | 24% P2O5 |

### 2C. No size model found: rock gives presence, not tonnage [K unless marked]

| Resource | Where |
|---|---|
| Salt, gypsum, potash | dried seas, potash last; salt domes |
| Sulphur | salt-dome caps (Frasch wells, soon after 1900 [R]), volcanoes; also from pyrite |
| Nitrate, borax | extreme desert only: Chile, layer 1 to 4 m thick [R] |
| Graphite | coal or carbon shale cooked by heat |
| Kaolin | weathered granite |
| Brick and fire clay | river, lake and coal beds |
| Limestone, cement rock, building stone, slate, marble | the mapped rock itself, so effectively unlimited; quality and transport decide |
| Glass sand | pure quartz sandstone, dunes |
| Mica, feldspar, gems, lithium | pegmatites |
| Fluorspar, arsenic, bismuth, cobalt | with lead, tin and silver veins |
| Platinum, diamonds | ultramafic rock and its placers; kimberlite in old shield (0.000012 pipes/km2 [R]) |
| Monazite (thorium for gas mantles), radium ore | beach and river sands; veins |
| Asphalt, peat | breached oil fields; cool bogs |

## 3. Aetherstone as one more mineral

**Named analogue: thorium-rare-earth veins.** They are steep, 60 to 1,330 m long and 0.3 to 16 m thick, and lie in a ring up to about 16 km outside bodies of alkaline igneous rock. Their main mineral, thorite, is often "metamict": its crystal is damaged by its own radioactivity [R]. Damaged crystals really store energy; heated zircon gives back about 320 J/g [K].

**Measured, not invented [R]:** tonnage 0.007 / 0.18 / 4.4 million t and grade 0.13 / 0.39 / 1.2% ThO2 (90, 50, 10% of 32 deposits). Counts come from B, positions from D.

**The charge is derived.** Thorium and its daughters release 833 J per kg each year [K]:

`charge = f x 833 x thorium (kg) x years since the rock last cooled`

f = share of decay energy kept.

**Premises, three:**
1. Aetherstone fills the place of thorite in these veins.
2. It never saturates, though zircon does.
3. Its charge can be drawn off as lumen.

f need not be invented. Zircon before saturation gives 7 x 10^-5 [F, on K figures]. Then:

| Age | Pure crystal | Median ore |
|---|---|---|
| 100 million years | 4.4 GJ/t | 0.02 GJ/t |
| 1,000 million years | 44 GJ/t | 0.21 GJ/t |

Coal is about 30 GJ/t. So **old crust is rich and young crust poor**; raw ore is not worth hauling far, but concentrate is worth more than coal. A 10,000 km2 tract, median draw, billion-year rock, holds about 2.2 billion t of coal-equivalent [F].

**Changes to report 04.** Its host, ordinary granite, does not fit this analogue; alkaline rock does. Its "daylight empties it" premise can go. Its rich pipes and reefs are not supported.

**Consequence.** Alkaline centres are rare. Some sheets should hold no aetherstone, and import it.

## 4. Inputs and outputs

| From | Needs |
|---|---|
| Step 1 | rock class, age, peak burial temperature, last cooling date, erosion since formation, cover thickness, folds and faults; 1 to 2 km cells |
| Step 2, 4 | rain, heat, flatness for bauxite, laterite, nitrate, peat |
| Step 3 | rivers, for placers |

**Passes on:** a list of deposits: type, x, y, tonnes, grade, depth to top, exposed or hidden; plus coal and stone as area layers (t/km2, rank, depth).
**To step 7:** which deposits pay. No cut-off grade is applied here.
**Feedback:** pits, wells and railway cuttings expose ground, raising the chance in H year by year. Ore removed is subtracted.

## 5. Tests

**South-west England**, 10,000 km2 of granite and its roof, 20,000 draws [F]:

| | Drawn 10 / 50 / 90% | Recorded |
|---|---|---|
| Tin deposits | 28 / 70 / 170 | no matching count |
| Tin metal, thousand t | 595 / 2,530 / 8,850 | about 850, Cornwall 1848 to 1998 |
| Tungsten oxide, thousand t | 398 / 1,560 / 4,930 | about 13 |

Tin falls inside the range, on the low side; the record omits earlier centuries, Devon and unmined ore. About eleven Cornish mines helped build the size curve, so only the count is an independent test. **Tungsten fails a hundredfold.** The published densities come from chosen, well-endowed districts, as their authors warn. Permissive rock is often barren.

**Oil, 46 US basins.** I drew each basin's real number of fields with one spread and compared the largest field's share. The truth fell inside the 10 to 90% band in 31 of 46 (37 expected); 33 when the spread was drawn too.

**What emerges.** Shield: iron, gold, rich aetherstone, no coal or oil. Arc: copper, silver, sulphur. Foreland basin: coal, oil, clay, salt. In the tin draw one deposit typically holds a third of everything.

## 6. Computing it

For each type: measure A, draw N, positions, tonnage, grade, depth; delete eroded ones.

Positions: a branching tree. Start with a 1,000 km disc; put two smaller discs at random in each, shrinking by 2^(1/D), D = 1.17 above 15 km and 0.83 below (2 minus Carlson's exponents); keep points on permissive rock and thin at random to N. My script took under 1 ms a field and gave slopes of -0.85 far (target -0.83) and -0.90 near (target -1.17), so near clustering is a little weak.

## 7. Today's engine

`buildGeology`, `engine.mjs:848`: 2 to 4 round lodes at random points, invented strength and radius, 1 to 2 dead lodes, one hidden lode. Every world is rescaled so its best region scores 100. No rock, no other resource.

## 8. Weak points

- **Biggest gap: the chance that permissive rock is barren.** Known for petroleum (43% bear), not for ores. Without it, metals are overdrawn.
- Size curves come from later mines, often larger and leaner than 1912 paid for, and miss tiny deposits.
- Carlson's law is one region and two metals; whether clustering is truly fractal is disputed.
- No spread found for coal per km2, salt or potash size, formation depths by type, or how often alkaline centres occur.
- Zircon's stored energy, saturation dose and healing temperature need checking.

## 9. Sources

[Cox and Singer 1986, Bulletin 1693](https://pubs.usgs.gov/bul/1693/report.pdf), [Bliss 1992, Bulletin 2004](https://pubs.usgs.gov/bul/2004/report.pdf), [deposit densities, PP 1640-A](https://pubs.usgs.gov/pp/p1640a/p1640a.html), [Singer 2008](https://pubs.usgs.gov/publication/70197201), [porphyry density](https://pubs.usgs.gov/publication/70197200), [Raines 2008](https://pubs.usgs.gov/publication/70031923), [Carlson 1991, abstract](https://doi.org/10.1130/0091-7613(1991)019%3C0111:SDOOD%3E2.3.CO;2), [copper and erosion 2008, abstract](https://doi.org/10.1130/G24317A.1), [Houghton 1986, field sizes](https://pubs.usgs.gov/of/1986/0180/report.pdf), [Pareto test](https://pubs.usgs.gov/publication/70024461), [petroleum provinces](https://pubs.usgs.gov/of/1997/ofr-97-463/97463.html), [US Mineral Resources, PP 820](https://pubs.usgs.gov/pp/0820/report.pdf), [Cornish output](https://en.wikipedia.org/wiki/Mining_in_Cornwall_and_Devon), [oil window](https://en.wikipedia.org/wiki/Vitrinite), [Calumet](https://en.wikipedia.org/wiki/Calumet_and_Hecla_Mining_Company), [Morro Velho](https://en.wikipedia.org/wiki/Morro_Velho), [boreholes](https://de.wikipedia.org/wiki/Tiefbohrung), [zircon energetics, title only](https://doi.org/10.1007/BF00203144)
