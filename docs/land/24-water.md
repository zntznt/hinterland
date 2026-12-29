# 24 Water (step 3 of the chain)

[R] = read in the source. [C] = I computed it from downloaded measurements. [K] = known to me, source not opened. [I] = inference.

## 1. The relationships

**Runoff.** Fu's form of the Budyko curve: `R = P x ((1 + f^w)^(1/w) - f)`, f = E0/P. P is rain, E0 possible evaporation, both mm a year. w = 2.6 gives the original curve [R1]. Over 470 basins worldwide a one-parameter rational function explained 89% of evaporation, mean error 54 mm [R2]. On 670 US basins, w = 2.6 explains 85% of runoff differences, but only 7% among dry ones (f above 1.5) [C1].

**Seasons.** Monthly bucket [R3]: 5% of rain runs off at once, soil holds 150 mm, half the surplus leaves each month, snow is stored and melted by temperature. Scale the twelve months to Fu's total.

**Groundwater.** Base-flow share (BFI) = area-weighted mix of rock coefficients [R4]. River gains or losses at rock contacts are springs. Low flow then follows [C1]:

| BFI | 0.2-0.35 | 0.35-0.45 | 0.45-0.55 | 0.55-0.65 | 0.65-0.75 | over 0.75 |
|---|---|---|---|---|---|---|
| Flow exceeded 95% of days / mean | 0.003 | 0.02 | 0.07 | 0.14 | 0.25 | 0.45 |

**Discharge.** Summed downstream: `Q (m3/s) = km2 x mm / 31,558`.

**Floods, width, depth.** I took USGS flow, flood and channel measurements for 52 rivers, 655 to 221,000 km2 and 3 to 3,470 mm of runoff, and fitted them [C2]:

| Relation | r2 | Typical error |
|---|---|---|
| Water width at mean flow: `W = 8.29 Q^0.543` m | 0.85 | x/÷ 1.46 |
| Mean depth at mean flow: `D = 0.211 Q^0.394` m | 0.82 | 1.36 |
| Median annual flood: `Q2 = 0.0711 A^0.598 R^0.692` | 0.88 | 1.53 |
| Width in flood, within banks (40 rivers): `2.51 Q2^0.590` | 0.78 | 1.45 |
| Depth in flood: `0.305 Q2^0.358` | 0.78 | 1.26 |
| Width from basin area alone | **0.14** | 2.47 |

At one place, width changes as Q^0.17 and depth as Q^0.42 (medians) [C2].

**The width dispute is settled.** Each report had one climate. Width follows discharge, not area. Once discharge is known, runoff adds almost nothing (r2 0.85 to 0.86). Mean-flow widths in metres:

| Runoff, mm | 400 km2 | 2,000 | 10,000 | 40,000 | 80,000 | As k x root of area, at 10,000 km2 |
|---|---|---|---|---|---|---|
| 20 | 4 | 9 | 23 | 48 | 70 | 0.23 |
| 100 | 9 | 23 | 54 | 115 | 167 | **0.54** |
| 400 | 20 | 48 | 115 | 244 | 355 | **1.15** |

So 0.55 is a river with 100 mm of runoff and 1.2 one with 400 mm. Satellite widths across the Mississippi basin give W = 13.4 Q^0.46 [R5]: 39, 111 and 321 m at 10, 100 and 1,000 m3/s, against my 29, 101 and 353.

**Pattern.** Unit stream power = 9,810 x Q2 x slope / flood width. Half of the world's braided reaches exceed 25 W/m2; only 7% of meandering and 16% of many-channelled (anabranching) ones do [R6]. Shares of lowland length: braided 6%, meandering 26%, straight 17%, anabranching 50% [R6]. Draw the pattern from those probabilities. Bends repeat every 7 to 12 widths [R7]; use flood width.

**Flood plain.** Ground lower than the bed plus flood depth, measured above the river it drains to.

**Deltas.** `ln(p/(1-p)) = 1.45 + 0.000589 Qw + 2.56 Qs - 0.974 H - 0.187 T` [R8]: water and sediment in m3/s, wave height and tidal range in m; right for 74% of rivers, all mouths over 50 m wide. Without sediment, 426 m3/s gives 0.75 on a calm coast (0.5 m waves and tide) and 0.45 on a rough one (1.2 m, 4 m).

**Lakes.** A hollow with inflow spills if inflow exceeds `lake area x (E - P)` at its rim; otherwise it stops at `area = inflow / (E - P)` and turns salt.

**Boats.** No cut-off. Cargo per trip follows each month's depth. Slope costs pull: 9.81 x slope x 1,000 newtons per tonne: 1 N at 0.1 m/km, 6 N at 0.6, 20 N at 2. Current is Q/(W x D). Pass depth, current and slope to step 6, which prices the haul.

**Water power.** `kW = 9.81 x 0.75 x Q x fall`, 75% being the 1912 US estimate's efficiency [R9]. Worth building where yearly cost per kWh delivered is below steam's at the local coal price.

**Towns and farms.** Town need = people x litres a day against low flow or springs. Irrigable area = growing-season flow x canal efficiency / field need.

## 2. The constants

| Name | Value | Source | Kind |
|---|---|---|---|
| w, all US basins: quartiles | 1.98, 2.69, 3.35 | C1 | drawn |
| w, best fit where snow is over 30% | 1.6 | C1 | measured |
| BFI coefficient: limestone aquifer; sandy aquifer; tight drift; clay | 1.09 (cap at 1, physical); 0.72; 0.56; 0.24. Thames, 44 basins | R4 | measured |
| BFI medians, US | mixed sediments 0.41; sandstone-shale 0.48; carbonate 0.49; granite 0.56; metamorphic 0.59; acid volcanic 0.61 | C1 | measured |
| Flood with 2% yearly chance / median flood | 5.6 (runoff under 50 mm; range 2 to 20); 2.7 to 2.9 (wetter) | C2 | drawn |
| Rhine, improved | 10 ft to Cologne, 6.5 ft to Bingen; 3.1 ft/mile at Strasbourg | R10 | measured, 1911 |
| Rhone below Lyon | 5 ft, current "a serious impediment" | R10 | measured, 1911 |
| Hydro plant cost | usually $100-200 per hp with lines, extremes $50-375 | R9 | measured, 1912 US |
| Same, by head | `$ = 83 hp^1.22 x feet^-0.33`, 14 projects, error x/÷ 1.76 | C3 from R11 | measured |
| Yearly charge on it | median 8.4% (7.1 to 13) | C3 | measured |
| Steam power, 1,000 hp, coal $4/ton | $41.11 per hp-year (24 h); $22.47 (10 h) | R11 | measured |
| Coal price effect, per $1 | $6.10 (24 h); $2.78 (10 h) | R11 | measured |
| Town use | London about 40 US gallons (150 l) a head daily; Boston district 129 (490 l), 1905 | R12 | measured |
| Water on the field | 1.5 to 2.8 ft depth (460 to 850 mm) | R13 | measured, US West |
| Lost in earth canals; lined | about 50%; 6% | R13 | measured |

## 3. Inputs and outputs

**Needs:** step 1: height, rock class, wave exposure and tide. Step 2: monthly rain, temperature, E0. Step 4: plant cover (feedback on w).

**Passes on,** per river reach and month: flow, water and flood width, depth, current, slope, pattern; per cell: runoff, recharge, flood-plain flag; lakes with area and salinity; springs; delta probability; kW. Grid 500 m, reaches 1 to 5 km.

**Feedbacks:** abstraction lowers flow downstream; the coal price (step 6) decides hydro; steps 8 and 9 supply demand.

## 4. What emerges

**One basin, two climates** (10,000 km2, w = 2.6):

| | P 1,000, E0 700 mm | P 300, E0 1,300 mm |
|---|---|---|
| Runoff | 437 mm | 11 mm |
| Mean flow | 138 m3/s | 3.5 m3/s |
| Water width, depth | 120 m, 1.5 m | 16 m, 0.35 m |
| Median flood | 1,180 m3/s | 92 m3/s |
| Flood width | 163 m | 36 m |
| Power, 10 km at 0.8 m/km | 8,100 kW | 200 kW |

A third of the rain leaves a fortieth of the river. Dry beds are much wider than their water, so draw both.

**Real rivers** (US gauges, C2; depth in the driest season's low flow, exceeded 90% of the time; boat history K):

| River | Runoff, mm | Mean flow | Width, measured / predicted | Low depth, m | History |
|---|---|---|---|---|---|
| Powder, Montana | 15 | 16 | 55 / 37 | 0.10 | none |
| Platte, Nebraska | 30 | 212 | 360 / 152 | 0.34 | failed; sandy, braided |
| Colorado, Utah | 99 | 195 | 134 / 145 | 0.71 | marginal |
| Potomac, Maryland | 341 | 270 | 294 / 173 | 0.63 | needed a side canal |
| Altamaha, Georgia | 334 | 373 | 418 / 207 | 1.83 | steamboats |
| Connecticut | 620 | 491 | 344 / 240 | 2.21 | steamboats |
| Skagit, Washington | 1,847 | 469 | 185 / 234 | 1.57 | steamboats |
| Hoh, Washington | 3,468 | 72 | 74 / 85 | 0.38 | none |

These rivers helped make the fit; the Mississippi satellite curve is the independent check.

Navigability emerges: gentle lowland rivers carry boats; wet, steep ones do not.

**Water power depends on coal.** In 15 upper Mississippi projects [R11], cost per continuous horsepower was $123 to $695. At 8.4% yearly, steam's $41.11 is matched by $489: nine of 15 pay at $4 coal, five at $2, all at $8 [C3]. This ignores load and market distance. So coalless mountains electrify by water. In 1912 the US used about 6 million hp of at least 26.7 million possible [R9].

**Salt lake.** Great Salt Lake receives 2.9 million acre-feet a year, 31% as rain on it, and covers 1,700 square miles [R14]. That implies net evaporation of 0.56 m and only 48 mm of basin runoff. Double the runoff and the lake roughly doubles, until it spills. (A consistency check, not a prediction.)

## 5. How to compute it

1. Fill hollows with a priority queue, keeping each hollow's volume and spill point. About 580,000 cells at 500 m; seconds [I, not timed].
2. Fu per cell, monthly bucket, BFI by rock.
3. Accumulate monthly flow downhill in height order.
4. Solve lakes from the highest hollow down; repeat until areas stop changing.
5. Per reach, apply the fits. Multiply width by a seeded log-normal factor (1.46), correlated over a few reaches. One basin draws one w.

Cheaper: one annual pass, with low flow from the BFI table. Rivers entering over the sheet edge need an outside basin; draw its area and climate as a starting condition.

## 6. What the engine does now

- **Discharge is regional rainfall summed along a chain, over 5** (engine.mjs 1567 to 1572). No evaporation, no area.
- **Navigable = that sum over 40** (1565, 1573). No depth or slope.
- **Aquifers are random noise** above 0.25, "a fifth of the map" (1584, 1608). No rock.
- **Lakes: at most two**, chosen by breadth (1183 to 1197). Never closed or salt.
- **Width comes from that flow, capped** (app.mjs 342). Report 02's 507 m mouths compare with about 355 m for 80,000 km2 at 400 mm, 167 m at 100 mm: 1.4 to 3 times too wide.

## 7. Weak points

- **Rock and base flow are disputed.** Mapped rock explains 88% in the Thames, but permeability correlates with BFI at only 0.08 over 670 US basins [C1]. Use Thames values only for true aquifers.
- **Forest effect on w is contested.** One review finds forests evaporate more [R2]; my US fit gave forest 2.15, open land 3.05, probably confounded by snow.
- **Gauges are often sited at good sections**, and many rivers are now dammed. Shoals are shallower than gauge depth. No measured shoal ratio found: a gap for navigation.
- **Floods below about 650 km2** are outside my data. The British equation [R15] agrees at 10,000 km2 (1,216 against 1,202 m3/s) but gives about half mine at 1,000 km2. Use it for small wet basins; small dry ones are a gap.
- **Braiding:** a probability, not a law.
- **Sediment:** the BQART model explains 96% of 488 rivers [R16]; its coefficients still need checking. Delta area therefore remains a gap.
- **Not found:** cost of river improvement; evaporation for a second salt lake.

## 8. Sources

- C1: my calculation from [CAMELS](https://zenodo.org/records/15529996), 670 basins.
- C2: from [USGS channel measurements and peaks](https://api.waterdata.usgs.gov/ogcapi/v0/collections) and [annual flows](https://waterservices.usgs.gov/nwis/stat/).
- C3: from R11, tables 50, 53 and 55.
- R1: [Budyko extension, manuscript](https://hess.copernicus.org/preprints/12/6799/2015/hess-2015-234-manuscript-version5.pdf)
- R2: [Zhang 2004](https://doi.org/10.1029/2003WR002710), abstract
- R3: [McCabe and Markstrom 2007](https://pubs.usgs.gov/of/2007/1088/pdf/of07-1088_508.pdf)
- R4: [Bloomfield 2009](https://nora.nerc.ac.uk/id/eprint/7510/)
- R5: [Miller 2014](https://hess.copernicus.org/articles/18/4883/2014/hess-18-4883-2014.pdf)
- R6: [Global channel patterns, 2026](https://doi.org/10.1038/s41467-026-68569-z)
- R7: [Leopold and Wolman 1957](https://pubs.usgs.gov/pp/0282b/report.pdf)
- R8: [Caldwell 2019](https://esurf.copernicus.org/articles/7/773/2019/)
- R9: [Commissioner of Corporations 1912](https://archive.org/details/reportcommissio00robegoog)
- R10: [Britannica 1911, River Engineering](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/River_Engineering)
- R11: [Mead 1915](https://archive.org/details/enginewaterpower00meadrich)
- R12: [Turneaure and Russell 1916](https://archive.org/details/publicwatersuppl00turnrich)
- R13: [Wilson 1910](https://archive.org/details/irrigationengine00wilsuoft)
- R14: [USGS, Great Salt Lake](https://pubs.usgs.gov/wri/wri994189/); [basin](https://en.wikipedia.org/wiki/Great_Salt_Lake)
- R15: British flood equation (FEH 2008), as coded in [UKFE](https://github.com/cran/UKFE)
- R16: [Syvitski and Milliman 2007](https://doi.org/10.1086/509246), abstract
