# 36 · Vent spacing, 1912 and wild cover

[Claude's sheet](sheet.png) · [Each land](terrain.csv) · [Terrain ranges](summary.csv) · [Peak locations](points.csv) · [Weather check](climate-summary.csv) · [Vegetation check](real-test.csv) · [Cover by land](generated.csv)

## Fix the birth rate. Keep the excess peaks visible.

The inherited arc method skipped volcanoes falling off its 1,000 km line. The dated generator kept that clock but tried up to 60 times to land in a short band. It also guaranteed a volcano at the start of every phase. Across [147 phases](arcs.csv) median effective length was 507 km. The implied median spacing was 21.3 km including failed placements, 22.4 km for present phases. The corrected clock thins uniform proposals in space and time. It respects real clipped band exposure without drawing a replacement when a proposal misses. [Inventory reasoning and advance checks](VENTS.md). A 16 km cumulative Quaternary spacing is compatible with a 39 km active spacing under the approximate lifetime accounting. The dated 1.5 Myr span is still a proxy. The generator delivers a cone in a single geological step.

Using local maxima with a complete surrounding ring and centre sampling gives a real median 8 and maximum 34. I obtain 43 and 99 before the change, rather than exactly 41 and 91. A 3 × 3 mean before sampling gives 38 and 85. Adding a moving 3 × 3 box blur gives 33.5 and 83. These filters approximate the resolution sensitivity, not an exact latitude-dependent one-arcminute instrument response. No count was a target. [Before](old-peaks.csv) · [After](new-peaks.csv) · [Real](real-peaks.csv)

| Measure | Before | Corrected | Real |
|---|---|---|---|
| Centre-sampled peaks, median / max | 43 / 99 | 31 / 79 | 8 / 34 |
| Block averages, median / max | 38 / 85 | 27 / 80 | 7 / 32 |
| Mean height in metres, min / median / max | 131 / 447 / 1,229 | 129 / 382 / 1,061 | 24 / 433 / 3,573 |
| Rugged share % | 3 / 24 / 75 | 3 / 20 / 70 | 0 / 25 / 72 |
| Sea % | 3.1 / 34.7 / 67.9 | 3.8 / 38.0 / 71.1 | 9.1 / 55.1 / 99.5 |

83011 goes 99 → 74, 84005 goes 60 → 40, 84010 goes 77 → 79. A changed event sequence can produce more surviving peaks. 84004 remains the plainest. 83007 is highest and most rugged. 84009 has the least sea. One world still averages over 1,000 m. High country stays closed. See summary for the exclusions.

**Most remaining peaks really do sit over lava.** Of 1,218 land peaks, 1,102 have some preserved lava at the centre and 1,082 have at least 300 m. At 763 the youngest preserved lava layer is older than 2.58 Ma, and at 295 it exceeds 10 Ma. Layer timestamps can merge pulses. They cannot prove that the peak shape itself is that old or that the entire relief is volcanic. [Age audit](ages.txt)

The dry third has 393 old peaks against 109 in the wet third. Long survival in dry landscapes is plausible given [measured Central Andean erosion differences](https://volcanology.elte.hu/publikacio/k_t_2011.pdf). Summit lowering and flank dissection are different stages of [edifice degradation](https://esurf.copernicus.org/articles/12/709/2024/esurf-12-709-2024.html). The sample does not identify a defensible decay constant. At sea, waves and creep affect loose sediment, not solid lava. The land slide limiter skips wet nodes. Underwater rock thus has no direct marine wear and lacks [observed submarine mass wasting](https://repository.library.noaa.gov/view/noaa/28997/noaa_28997_DS1.pdf). Only nine peaks have summits below zero in this strict test, six with lava. This cannot explain most current land peaks. Emergence history is not tracked.

The [chronologies](../angle/SOURCES.md) describe regions, not lifetimes of fixed bands. Izu–Bonin already interrupts growth during the [Shikoku opening](https://doi.org/10.1029/2009GC002847). Tonga includes the older [Lau and younger Tofua history](https://edocs.tib.eu/files/e01fb06/510663273.pdf). Treating successive regional phases as stationary in a single frame can overstate activity at one place, especially when the arc migrated. Total active duration has only +0.13 rank correlation with land peak density in these 36. No universal shortening of arc histories or new erosion factor.

## Finished climate

[Method locked before scoring](WEATHER.md). The modern minus early median was 1.107°C. The stricter temperature reference shifts finished monthly temperatures down by a median annual 1.14°C. Growth still uses original inputs. Early Namibia lacks usable early normals, so its correction is a monthly trend extrapolation. CRU in 1901–30 is sparse in several regions. [Counts](support.csv) and [usable records](filter.csv).

Station counts and repeated values answer different questions. In Peru 30 and in Labrador 35 rain years have zero contributing stations over more than half their land site-months. Temperature shows 26 such years for Ecuador, but zero for Namibia and Madagascar despite suspicious repetition. The additional modal-value screen flags 26, 30 and 16 respectively. To keep every sampled land location supported we reject even one zero-station land month in either variable. This conservative choice leaves 54–124 joint years per coast. A gap ends a donor run. The next run head is sampled uniformly, not treated as observed continuity. The complete year stays coupled across sites, temperature and rain. The median fraction of raw annual temperature variance explained by the linear trend in retained years is 35%. Median annual standard deviation falls from 0.57 to 0.42°C. Linear detrending cannot remove all nonstationarity.

[Full scores](validation.csv). Peru has no complete recent year, so neither held-out direction can be scored there. The 19 others use surviving years on their original calendar, including breaks. In 2001–24 the observed and predicted median dry frequency both equal 20.8%. Mean dry-run length has medians 1.00 and 1.25 years, longest 1 and 2. The lowest year's precipitation relative to training mean is 74.0% and 75.1%. Recent warmth still exceeds the training trend by 0.41°C at the median. Only 5 of 19 temperature means fall inside the simulated 90% interval. Earlier-century minima remain poor, with none inside the short-fit interval. The eligible years changed, so these are not directly paired gains over round 35. No adjustment to extremes or valley rain.


## What grows wild

[Advance choice, licence, crosswalk and rule](PLANTS.md). BIOME4 was compiled in an isolated environment and called offline. We disabled fire days, used no wildlife or hazards, and passed nothing back to geology. This is an offline potential vegetation layer, not a JavaScript port. No game packaging of the GPL core or third-party reference maps. The [generated grids](grids.json) are 53 columns × 33 rows, north up, dot for no terrestrial classification. Each step is 9.06 km. A tropical forest, B temperate or mixed forest, C boreal forest, D savanna or parkland, E shrub, F grass, G tundra, H desert, barren ground or ice.

**Independent climate check.** [Real coast scores](real-test.csv) · [Confusion matrix](confusion.csv). BIOME4 agreed on 333/639 cells against 151 for constant temperate/mixed forest, mean recall across classes 47.8% against 12.5%, better on 14/20 coasts. All 20 were represented. Of 952 reference cells, 313 lacked complete usable climate or soil fields. The input sample latitude labels run opposite to the climate rows. We checked January temperature against CRU in both orientations (r = 0.996 vs 0.282). Used north-first rows. No fitting. The real map is an estimate and uses climate for some labels. Its authors caution against local interpretation.

**Open vegetation is poorly resolved.** Only 13 of 104 savanna cells and 5 of 52 grass cells were assigned correctly. Forest dominates many of the errors. Central Chile is worst at 10%. Low scores may reflect the deliberate absence of fire, missing soil information, incompatible class boundaries and scale. No single cause is established. Treat this as an exploratory layer.

**Generated input.** Early monthly temperatures at the actual heights and the original finished monthly precipitation supply, elevation pressure, soil water storage from the generated rock, soil depth and sediment cover. The original two-layer partition uses 20/80 percent of total capacity here. Use the matching coast's median sunshine and conductivity where the generator has no corresponding fields. River discharge from the saved pre-temperature-shift snapshot enters only as channel area removed from terrestrial support using the existing width relation. It does not irrigate dry neighbours or produce a riparian class. Exclude lake and sea points. Classify blocks over 60% terrestrial with positive storage. Five otherwise eligible blocks had zero usable storage. A single isolated pixel counts as a kind. Mixing is the percent of horizontally and vertically adjacent terrestrial pairs with different classes.

| [Samples](association.txt) | Types min / median / max | Mixing min / median / max | Ruggedness vs types | Ruggedness vs mixing |
|---|---|---|---|---|
| [36 generated](generated.csv) | 1 / 5 / 7 | 0 / 21.71 / 46.32% | +0.66 | +0.47 |
| [20 climate coasts](coast-cover.csv) | 3 / 5 / 8 | 0.88 / 19.04 / 35.83% | +0.78 | +0.35 |
| [119 measured out of 127 trench boxes](observed.csv) | 1 / 3 / 8 | 0 / 15.93 / 47.83% | +0.40 | +0.23 |

The main table excludes eight ocean-heavy boxes without any reference land cover. All remain in observed.csv, with zero occupied classes and blank mixing. The raw run log in mixing.txt includes empty boxes for the original class count. Use association.txt for the valid comparison. The 20 coast frames use an ETOPO land mask, the trench reference uses its published vegetation mask. Real map cells are nearest centres of a five-minute grid, whose width changes with latitude. Correlations are Spearman ranks. Controlling for occupied area by residualizing ranks leaves the positive association in all three sets. This does not isolate climate, substrate or scale effects. 84004 has 501 temperate/mixed cells and one isolated boreal cell, giving zero unlike edges. 85006 is the most mixed at 46%.

## Reproduction

Akihabara Windows 11, two workers per batch, one batch at a time. All three [jobs](jobs.txt) completed with exit 0, 12 lands each, snapshot dec27572f33d66e63db57b232898cbba9f440350. The snapshot predates the finished-temperature change. No retuning or discarded worlds. Use cover/grow.mjs all-0, all-12 and all-24 from that stage and unpack.py, peaks.py, compare.py, ages.py. Scripts use the preceding research archives for fixtures. The input climate archive is from round 35. Use support.py, filter.py, climate-test.mjs, validate.mjs and report.py for weather.

For the vegetation audit, place the pinned BIOME4 checkout in cover/raw/biome and the two netCDFs from [SAGE](https://sage-public-files.s3.amazonaws.com/global-potential-vegetation/potveg_nc.tar.gz) in cover/raw. build.sh expects an isolated GNU Fortran compiler on Apple silicon in cover/raw/fort. Run from the worktree root. Run plants.py, months.mjs, mosaic.py, coast-cover.py, association.py and plate.py. Only the wrapper is included. The model's hydro.dat is temporary. Relief is unpainted. All vegetation results are hypotheses.

Contains information from the Climatic Research Unit (University of East Anglia) and Met Office under [OGL v3](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). [CRU TS 4.09](https://catalogue.ceda.ac.uk/uuid/9cf07e92afaa405da4f40b6733f362d3/), NOAA ETOPO, NASA POWER, potential vegetation from Ramankutty and Foley, BIOME4 by Kaplan and contributors.
