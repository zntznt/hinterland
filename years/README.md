# 35 · Lands and years

[One sheet](sheet.png) · [All boxes](terrain.csv) · [Station results](test.csv) · [Year checks](summary.csv) · [Example](example.csv)

## 1. Keep the seafloor repair

The parent already used the joint wave and creep sediment floor. Both [Fleet jobs](jobs.txt) used tracked snapshot 65442c218cebfda8f52a3a521912250116712ffb on Akihabara, Windows 11, two workers, exit 0, 18 seeds each. Same 36 seeds as before, same 604 m resolution and input histories. No retries or discarded worlds. 84004 reproduced the repaired round 34 height file exactly. Andes still low and Western Mexico clearly low remain known faults. No further work on crust or heights.

Minimum / median / maximum. Heights in metres on positive ground, sea and rugged shares in percent. Rugged means at least 600 m relief in a 9 km block with over 60% land. Sea counts nonpositive cells. See [full summary](terrain-summary.csv) for connected ocean, the wall screens and results excluding South America.

| Sample | Mean height | Rugged | Sea | Above 1,000 m mean | Pinches at 1.812 km |
|---|---|---|---|---|---|
| Previous 36 | 134 / 445 / 1,232 | 3.7 / 26.0 / 75.7 | 3.5 / 36.8 / 70.5 | 1 | 13 / 101 / 263 |
| Default 36 | 131 / 447 / 1,229 | 3.0 / 24.3 / 75.0 | 3.1 / 34.7 / 67.9 | 1 | 9 / 95 / 252 |
| Real 127 | 24 / 433 / 3,573 | 0 / 25.5 / 72.2 | 9.1 / 55.1 / 99.5 | 25 | 0 / 22 / 140 |

84004 is lowest, smoothest and has the most pinches. 83007 is highest and most rugged, 84009 has just 2.96% connected ocean. 85004 has the largest three-cell strip (77 cells vs 53 maximum real). A strip can include islands, basins and narrow headlands. This is a screening measure.

[Every-window test](LANDS.md). The maximum stripe RMS per world has median 13.04 m, previously 25.50, real 12.69. The worst new window is 33.12, below old 84004's 41.81. 83002, 85004 and 83011 narrowly exceed the real maximum of 31.01. In a follow-up [crest test](ridges.csv) we looked for repeated submerged summits standing above both neighbours two cells away, present over a majority of the window length allowing one cell lateral drift. Sum their average prominences at local maxima. Initially requiring no drift missed most of the known comb. With drift the old 84004 scores 262 m, now 6. The three outliers score 17, 7 and 24 m. Inspect 83006 first for possible remnants at 103 m (real maximum 204). No comparable comb found. Smaller, shorter or oblique artefacts remain possible.

## 2. Keep both climate defaults

[Locked rule](STATIONS.md) · [Station membership](membership.csv) · [Development](dev.csv) · [Held out](test.csv) · [60 km blocks](blocks.csv)

677 approximately 60 km blocks with at least one valid land observation across all 20 boxes. Model / CRU totals in the wettest and driest quarters were 0.89 and 1.06 when ranked by CRU, 0.94 and 0.82 by pair mean. Overall standard deviation ratio 0.965. Japan's ratio of spreads is 1.50, so the pooled result hides local problems. The sign of the dry bias depends on ranking. This check uses the saved round 31 supply, unweighted block means and partial coastal blocks.

119 WMO sites with paired monthly temperatures and precipitation across 14 coasts. The four known sites stayed in development. Of 115 other sites 57 were withheld. Another 180 rain-only sites had their own 90/90 split, including 138 in Norway. Sixteen coasts have precipitation coverage. These are nearby sites within common climate boxes, not geographically independent holdouts. The terrain labels are approximate. Only nine basins are represented.

| Held-out paired sites | n | Monthly precipitation MAE 4 → 2 km | Annual ratio at 4 km | Temperature MAE °C |
|---|---|---|---|---|
| Sea side | 31 | 23.9 → 23.8 mm | 1.11 | 0.98 |
| Lee | 21 | 32.4 → 29.0 mm | 1.40 | 0.80 |
| Enclosed | 5 | 49.4 → 52.9 mm | 1.21 | 1.79 |

Finer terrain helps lee stations and the rain-only sample (43.3 → 40.6 mm). It hurts basins on both splits. Error weighting each represented coast equally also rises on both paired splits. Nagano moves from 2,378 to 2,362 mm against 965. Simply resolving more terrain does not recover its shadow. Block-scale moisture and local shelter are different tests. Clouds reaching the basin from each direction and winter valley inversions remain unverified explanations.

Daily variability increases expected positive degree days at fixed monthly mean. Under the same snow fraction it cannot rescue missing snow by reducing melt. Nagano still has zero month-end storage. On the held-out half, disagreements with station-driven storage rise from 0.35 to 0.81 months per site. This is a model-to-model proxy except for the previous Nagano winter presence check. We did not change any station or default coefficient.

[Oregon](oregon.txt). Summing the routed catchment gives 1,374 mm precipitation, 614 mm retained by the annual water balance and 760 mm runoff. Gauge runoff is 1,428 mm. Even eliminating every loss would leave a deficit. Replacing rainfall by the 1,520 mm CRU amount while holding losses fixed would still fall short. The modeled outlet is 5.87 km away with similar contributing area. Basin boundaries, orographic supply and losses all warrant caution. The eight Oregon stations as a group are wet-biased on both splits, which rules out inferring a general regional shortage from this gauge.

## 3. A year can be read in any order

[Method and advance tests](YEARS.md) · [All coast scores](validation.csv) · [Data credit and format](../src/world/years/README.md)

`await finished.year(37)` returns months, ice, simulation year and sourceYear. The normal `finished.seasons` remains available. Five-year blocks preserve actual joint sequences of temperature and precipitation, with the same donor dates across the map. Departures are applied to local normals, so borrowed variability does not replace local terrain. Temperature changes PET, melt and growing opportunity. Liquid water and snowmelt drive storage and discharge. The five preceding years are replayed locally with the first initialized cyclically. That is bounded spin-up, not an exact infinite history. Long storage memory and permanent ice are approximated. External river inflow remains at its annual mean. No lake evaporation correction in monthly flow. No erosion feedback, trend, fires, floods or other hazards.

| Check across 20 coasts | Observed median | Simulated median | Inside 90% range |
|---|---|---|---|
| 2001–24 dry share | 16.7% | 20.8% | 15/20 |
| Mean run in years | 1.23 | 1.23 | 18/20 |
| Longest run | 2 | 2 | 17/20 |
| Driest year / training mean | 75.1% | 74.0% | 15/20 |
| Earlier century dry share, trained on 24 years | 23% | 21% | 9/20 |
| Mean run in years | 1.42 | 1.24 | 8/20 |
| Longest run | 3 | 2 | 11/20 |
| Driest year / training mean | 66.5% | 72.5% | 0/20 |

1,000 draws per coast and test. These checks isolate the annual generator on CRU land centres. They do not verify downstream hydrology. Blocks do not consistently outperform independent draws on unseen years. The century test is deliberately difficult. Drawing a century from just 24 years repeatedly selects that short record's minimum and cannot extrapolate deeper drought. Likewise stationary draws miss the recent +0.81°C shift on all 20 coasts. The full 124-year library makes varied years, not calibrated century extremes. Descriptive all-record scores include the years being checked and are not further validation.

The [83001 example](example.csv) uses the native watershed saved during growth, with the same height, weather supply and drainage in each case. Years 37–41 are all dry. Mean growing opportunity falls from 4.05 months in the median year to 1.66 in year 37, and reaches 5.39 in year 67. The river value is the largest annual mean discharge anywhere, not a flood. The first year's fields and annual ice reproduced byte for byte after jumping to two other years and back. Normals stayed byte-identical. All 20 archives loaded with finite values.

### Reproduction

From the worktree root use years/grow.mjs all-0 and all-18 in the frozen snapshot, then unpack.py and lands.py, ridges.py with the prior research archives. For the offline comparison run get-wmo.sh, sites.py, station.mjs, stats.py dev and stats.py test, then oregon.mjs. The original coast grids stay in round 31. For annual data use `bash years/download.sh pre tmp`, extract.py (reuses three historical precipitation files and one temperature file), validate.mjs, report.py, test.mjs and example.mjs. Raw weather, station and height grids stay outside Git.
