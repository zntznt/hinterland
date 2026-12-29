# 22 Rock structure and relief from crust and time (step 1)

**[D]** derived by me; **[K]** my general knowledge, unchecked; **[T]** my scratch model; R numbers are sources read. Web search ran out, so later sources were opened directly; some journals refused.

## 1. The relationships

**Setting.** Draw the sheet's place on continental crust, weighted by real area [R1]:

| Setting | Area | Crust, km | Implies [K] |
|---|---|---|---|
| Shield, platform | 49% | 38.8 | slow broad uplift; granite and gneiss, or flat beds; no volcanoes |
| Rift, arc, volcanic plateau | 11% | 32.6 | rift: sinking floor, shoulders about 70 km wide, faults in 30 to 80 km segments [R3]; arc: line of cones, lava, granite below |
| Old folded belt | 11% | 39.7 | slow rebound; parallel folds, slate, quartzite, granite |
| Active collision | 4% | 51.7 | fast uplift, thrusts, sinking basin in front |
| Shelf | 10% | 31.6 | flat young beds |
| Shelf edge, slope | 13% | 23 to 30 | seaward sinking, old faults |
| Oceanic plateau | 2% | 17.0 | basalt |

An older review alone separates arc (6%) from rift (1%) [R2]. Plateau and escarpment are stages, not settings.

**Isostasy.** `dh = dc (rho_m - rho_c)/rho_m`: one sixth of added crust; under water, times `rho_m/(rho_m - rho_w)`. With the shelf as zero, collision crust stands 3.35 km high and slope crust 2.0 km under water [D]. Platforms come out 1.2 km high, too much: their heavy mantle root is missing [K].

**Bending.** `D w'''' + drho g w = load`, `D = E Te^3 / 12(1 - v^2)`. Bending length `(4D/(drho g))^(1/4)` is 50 to 78 km for Te 20 km, 167 to 261 km for Te 100 km [D]. This sets the width of the basin beside a range.

**Rivers.** `dh/dt = U - K L R^m A^m S^n + G Q/A`. U rock uplift, L rock weakness, R runoff (m/yr), A upstream area (m2), S slope, Q sediment arriving, G dimensionless. At balance, steepness `ks = A^0.45 S = (U(1+G)/(K L R^m))^(1/n)`. Field-fitted K already contains 1/(1+G), so multiply by (1+G) before use.

**Hillslopes.** `dh/dt = D x curvature`. On 600 m cells this takes 10 million years or more [D]: use it only for detail inside cells.

**Ice.** Erosion from sliding speed u (m/yr): `2.7e-7 u^2.02` or `1e-4 u` m/yr, or `0.1665 u^0.65` (mm/yr, unit inferred) [R4]. At 10 m/yr they differ 35 times.

**Sea level** shifts every river's base by 120 to 130 m between ice age and today [R5].

**Fit.** Against world erosion rates, efficiency is 0.52 [R6]. In Ecuador, rock weakness raised R2 from 0.50 to 0.73 [R7]. My refit of 28 catchments leaves a typical error of a factor 2.0 to 2.6.

## 2. The constants

| Name | Value | Place | Source | Kind |
|---|---|---|---|---|
| Basin erosion | median 54, mean 218 m/Myr (n = 1,149) | world | R8 | measured |
| Same, seismic / quiet | mean 367 / 182 | world | R8 | measured |
| Outcrop erosion | median 5.4 m/Myr | world | R8 | measured |
| Uplift | lognormal, median 54, sigma 1.67 | world | D, R8 | drawn, see 7 |
| Young collision uplift | 5 mm/yr | Taiwan | R9 | measured |
| n | 1.28 rivers only; 2.3 (1.59 to 2.70) with hillslopes | world | R6 | measured |
| m/n | 0.45; 0.3 to 0.6 fit similarly | world | R6 | measured |
| K (E in m/Myr, L = R = 1) | 0.0037 (n = 2.3); 0.070 (n = 1.63) | Ecuador | D, R7 | refitted |
| Rock index L_L | igneous 2 to 3; metasediment 2 to 4; strong sediment 4; weak 10 to 12; loose 12 | Ecuador | R7 | measured |
| Age index L_A | 1 Carboniferous to 6 Quaternary | Ecuador | R7 | measured |
| L | (2/7)(L_A + L_L)/3; igneous (2/7) L_L/2 | Ecuador | R7 | derived |
| G | median 1.6 (for n = 1) | world | R10 | measured |
| Hillslope D | 4.4e-4 to 3.6e-2 m2/yr | world | R6 | measured |
| Channel head | 0.05 km2 | world | R6 | measured |
| Mantle, crust, water | 3,300; 2,750; 1,000 kg/m3 | - | R11 | measured |
| Te | 10 to 30 km Alps, Andes; under 40 young belts; over 100 old shields | world | R12, R13 | measured |
| Young's modulus | 7e10 Pa | model default | R14 | measured |
| Shelf | mean 80 km wide, mostly under 100 m deep | world | R5 | measured |
| Land rock cover | sediment 64%, metamorphic 13%, plutonic 7%, volcanic 6% | world | R15 | check only |

Rock weakness is disputed: threefold across world catchments [R6], but K from 1e-7 (granite) to 1e-2 (mudstone) at m = 0.4 [R16]. Large catchments average the contrast away.

## 3. Inputs and outputs

**In:** seeded setting, orientation, uplift and age; temperature and snow (step 2); runoff (step 3).

**Out,** per 1 to 1.5 km cell, refined to 600 m: height and sediment thickness (m); surface rock, its age and the beds below; faults (throw, dip), folds, volcanic centres; rock removed (m), which tells the deposits step what depth is exposed; drainage tree; sediment at each mouth (m3/yr).

**Feedback:** relief makes rain, rain cuts relief. Rerun climate every few million model years.

## 4. What emerges

The equations imply these forms without placing them; my model tested only the first three and the ranges.
- **Plateau:** land the wave of cutting has not yet reached.
- **Gorge:** that wave, which climbs large rivers first.
- **Scarp:** strong bed over weak, a fault, or a rift shoulder.
- **Rift floor:** plain if sediment outpaces sinking, otherwise a long deep lake.
- **Delta:** sediment outpaces depth and sinking. **Estuary:** the sea rose faster than the valley filled.
- **Coast:** sea level drawn across carved relief. Folds along it give long islands; folds across it give bays.

**Worked examples** [T], n = 2.3, G = 1:

1. *Taiwan.* 90 km belt, 5 mm/yr, runoff 1.8 m/yr (assumed), L 0.57 to 0.86. Median height 2.5 to 3.5 km, highest cell 5.3 to 7.5 km. The real top is 3,952 m, so the summit is 1.35 to 1.9 times too high. With n = 1.63 it reaches 10 to 17 km: **near-linear laws fail for fast ranges.**
2. *Black Forest.* Granite shoulders raised 2,500 m [R17] over 36 million years, tapering across 70 km. Model top 1,234 m (3 km cells) or 1,505 m (1.5 km); real top 1,493 m. The floor, sinking 3 km (depth from memory), stayed unfilled by its own shoulders. My model traps sediment at the lake edge, so this is only indicative; still, rivers entering at the sheet edge matter.
3. *Tableland.* 1,000 m raised in 10 million years, dry. After 10, 20 and 40 million years, 93%, 65% and 23% is above 750 m: plateau, dissected tableland, hills. Strong beds stand 1.4 to 1.5 times steeper than weak ones at a weakness ratio of 2, and 3.6 to 4.6 times at 20.
4. *Ebro delta, by hand.* 80,093 km2 x 54 m/Myr x 6,500 years of steady sea = 28 km3, or 88 m over the real 320 km2. Plausible only if much is lost offshore.

## 5. How to compute it

Each step, in typed arrays:
1. Add uplift and bending (12 km grid, precomputed response).
2. Fill hollows with a heap, which also orders cells. A linear-time method exists [R18].
3. Send each cell to its steepest neighbour; sum area and runoff.
4. Solve erosion and deposition in two sweeps. For n = 1 this is exact, stable at any step and costs 12% more than plain stream power; the usual solver needs about eight iterations at G = 1.6 [R10].
5. For n above 1, use `K_eff = K (A^0.45 S)^(n-1)` from the last step, averaged geometrically. My adaptation; stable in every run.
6. Look up the bed now exposed.
7. Spread sediment from mouths over the shelf.

Measured here, whole sheet, unoptimised, without bending:

| Cell | Cells | ms per step |
|---|---|---|
| 3 km | 16,261 | 3.5 |
| 1.5 km | 64,722 | 16 |
| 1 km | 145,866 | 47 |
| 600 m | 404,915 | 194 |

**Recommended:** 200 to 400 steps at 1.5 km (3 to 7 s), then about 25 at 600 m (5 s), ending with the last 120,000 years of sea level and ice, which shape coasts, deltas and lakes. Model a margin outside the sheet and crop it.

Folds and faults need no mechanics: store them as displacement of the beds, and erosion exposes ridges.

## 6. What the engine does now

`12-hover/src/engine/engine.mjs`: one random side is sea (870); land is `12 + 58 t^1.15` of distance from it, without metres (1063); ranges are one bell curve (1072); noise makes warp, texture and gulfs (1033, 1040, 1056); the grid is about 3 km (1101). No rock, uplift, time, erosion or sediment. All these numbers are bespoke.

## 7. Weak points

- **Gap: uplift by setting.** I substitute erosion rates, true only at balance. Samples favour hills: 54 m/Myr for 80 million dry years gave a median of 1.4 km, too high for a shield.
- **Gap: ages and durations** of settings; only single cases found.
- **Gap: sediment lost to deep water,** waves, cliff retreat. In my runs the whole shelf filled.
- **Gap: volcano number and spacing.** Only a world total was read: 1,214 with confirmed eruptions in 11,700 years [R19].
- **K** comes from one Andean basin; G was measured for n = 1 but used with 2.3.
- **n** is disputed and controls how far fast ranges tower over slow ones. Missing landslides may explain Taiwan [K].
- **Grid dependence:** medians rose about 17 to 26% from 3 to 1.5 km cells, breaking the brief's rule. Likely repair, untested: add the climb between channel head and cell area from `ks`.
- Karst is not covered. Bending and the ice-age finish were not tested.

## 8. Sources

R1 [Hacker 2015](https://www.ldeo.columbia.edu/sites/default/files/u988/2015%20Hacker%20et%20al%20AREPS%20continental%20lower%20crust.pdf); R2 [Mooney](https://pubs.usgs.gov/publication/70242044) (search extract); R3 [Rift](https://en.wikipedia.org/wiki/Rift); R4 [Seguinot 2021](https://esurf.copernicus.org/articles/9/923/2021/), quoting Herman, Humphrey, Cook; R5 [Sea level](https://en.wikipedia.org/wiki/Past_sea_level), [ice age](https://en.wikipedia.org/wiki/Last_Glacial_Maximum), [shelf](https://en.wikipedia.org/wiki/Continental_shelf); R6 [Ruetenik 2023](https://esurf.copernicus.org/articles/11/865/2023/); R7 [Campforts 2020](https://esurf.copernicus.org/articles/8/447/2020/); R8 [Portenga 2011](https://www.geosociety.org/gsatoday/archive/21/8/article/i1052-5173-21-8-4.htm); R9 [Taiwan geology](https://en.wikipedia.org/wiki/Geology_of_Taiwan), [Yushan](https://en.wikipedia.org/wiki/Yushan_(mountain)); R10 [Hergarten 2020](https://esurf.copernicus.org/articles/8/841/2020/), quoting Guerit 2019; R11 [Isostasy](https://en.wikipedia.org/wiki/Isostasy); R12 [Audet 2011](https://ncedc.org/ftp/outgoing/burgmann/REPRINTS/Audet_NGEO2011.pdf); R13 [Tesauro 2012](https://ncedc.org/ftp/outgoing/burgmann/REPRINTS/Tesauro_Gcubed_2012.pdf); R14 [Landlab](https://landlab.readthedocs.io/en/latest/generated/api/landlab.components.flexure.flexure.html); R15 [GLiM](https://doi.pangaea.de/10.1594/PANGAEA.788537); R16 [Stock 1999](https://earthref.org/ERR/42355) (search extract); R17 [Upper Rhine](https://en.wikipedia.org/wiki/Upper_Rhine_Plain), [Feldberg](https://en.wikipedia.org/wiki/Feldberg_(Black_Forest)); R18 [Cordonnier 2019](https://esurf.copernicus.org/articles/7/549/2019/); R19 [Volcano](https://en.wikipedia.org/wiki/Volcano). Ebro areas: report 02.
