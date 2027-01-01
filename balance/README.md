# 33 · Coastal distances and the missing crust

[Claude’s worst cases](sheet.png) · [Locked protocol](LOCK.md) · [Crust budgets](CRUST.md) · [All 84 measurements](worlds.csv) · [Real frames](real.csv) · [Full distributions](summary.csv)

**The wall on 83010 is gone. High country remains scarce.** The generator now measures distances to the inherited shore and the line of coastal movement in metres. No change to thrusts, caps, bending or starting height. The [three independent section checks](CRUST.md) did not establish how much of the unrepresented 72% should survive as a buoyant root. The height table was never a target.

![Adverse coasts and the enlarged strip](sheet.png)

## What changed

The old shoreline coordinate could run eight times faster than physical distance. The band-only control measures the shortest Euclidean distance to segments of its contour through the matched point. It keeps the old point search. The full correction also measures distance from the inherited zero contour. This changes the search for a depth match, inherited bathymetry, old-belt taper, volcanic bands and magma weights, inland rim selection, rain and temperature gradients. The line is sampled at 604 m on triangles. Alongshore distances remain projections onto the unit strike. Volcanic offsets are measured from the rotated shore. The remaining distance uses changed together, so their individual effects cannot be separated. No smoothing or new coastline was drawn.

In the reported box on **83010**, 149 cells had submerged endpoints three cells either side. That fell to 29 with width alone and zero with all distances corrected. The largest connected candidate overlapping the compressed uplift footprint fell from 40 to 3 to zero. The difference matters. Land share in this crop rose from 13% to 60% with width alone. The full run moved the coast and left the crop entirely submerged, 47–153 m below zero. The whole-frame largest strip went from 40 to 38 to 23 cells. On **83012** it fell from 105 to 35 to 31.

## Typical and extreme results

Each triple gives **minimum / median / maximum**. Height is the mean over positive ground in each box, in metres. High means that mean exceeds 1,000 m. Rugged and sea are percentages. Strip is the size in cells of the largest connected patch passing the three-cell screen. See [summary.csv](summary.csv) for the matching one-cell screen, the forcing overlap test, connected water and all subsets.

### Full comparison

| Frames | Above 1 km | Mean m | Rugged % | Sea % | Strip |
|---|---:|---:|---:|---:|---:|
| Real | 25/127 (19.7%) | 23.8 / 432.7 / 3573.0 | 0.0 / 25.5 / 72.2 | 9.1 / 55.1 / 99.5 | 3.0 / 21.0 / 53.0 |
| Original | 1/24 (4.2%) | 126.1 / 470.0 / 1235.1 | 1.9 / 24.8 / 78.6 | 6.5 / 41.0 / 69.8 | 12.0 / 34.5 / 105.0 |
| Band only | 1/24 (4.2%) | 126.6 / 470.4 / 1235.1 | 1.9 / 24.9 / 78.9 | 6.5 / 40.5 / 69.5 | 13.0 / 34.5 / 50.0 |
| All fixes, repeats | 1/24 (4.2%) | 133.6 / 486.4 / 1232.4 | 3.7 / 25.2 / 75.7 | 5.1 / 36.5 / 70.5 | 13.0 / 32.5 / 49.0 |
| New seeds | 0/12 (0.0%) | 314.1 / 431.4 / 800.0 | 9.6 / 27.9 / 42.0 | 3.5 / 38.8 / 49.7 | 14.0 / 35.5 / 54.0 |
| All corrected | 1/36 (2.8%) | 133.6 / 444.7 / 1232.4 | 3.7 / 26.0 / 75.7 | 3.5 / 36.8 / 70.5 | 13.0 / 33.0 / 54.0 |

### Without South America

| Frames | Above 1 km | Mean m | Rugged % | Sea % | Strip |
|---|---:|---:|---:|---:|---:|
| Real | 8/106 (7.5%) | 23.8 / 381.2 / 1434.4 | 0.0 / 22.5 / 72.2 | 9.1 / 59.8 / 99.5 | 3.0 / 23.0 / 53.0 |
| Original | 1/23 (4.3%) | 126.1 / 446.0 / 1235.1 | 1.9 / 24.0 / 78.6 | 6.5 / 41.3 / 69.8 | 12.0 / 35.0 / 105.0 |
| Band only | 1/23 (4.3%) | 126.6 / 446.2 / 1235.1 | 1.9 / 24.6 / 78.9 | 6.5 / 40.7 / 69.5 | 13.0 / 34.0 / 50.0 |
| All fixes, repeats | 1/23 (4.3%) | 133.6 / 445.6 / 1232.4 | 3.7 / 24.9 / 75.7 | 5.1 / 37.6 / 70.5 | 13.0 / 32.0 / 49.0 |
| New seeds | 0/12 (0.0%) | 314.1 / 431.4 / 800.0 | 9.6 / 27.9 / 42.0 | 3.5 / 38.8 / 49.7 | 14.0 / 35.5 / 54.0 |
| All corrected | 1/35 (2.9%) | 133.6 / 443.8 / 1232.4 | 3.7 / 25.5 / 75.7 | 3.5 / 37.6 / 70.5 | 13.0 / 33.0 / 54.0 |

The geographic exclusion drops 21 Slab2 South America frames. For generated lands the analogue excludes the one young Central Andes history, 84011. The synthetic settings combine events from several places, so this is an imperfect comparison. No new seed drew Central Andes. The controls use the same [127 reference boxes and sampling rule](../check/README.md) as round 32. The real frames overlap and include tiny islands. High country is less common even with South America removed, though the difference is much smaller.

**Worst cases.** 84004 is lowest and smoothest (134 m, 3.7% rugged). 83007 alone exceeds 1,000 m and is most rugged (1,232 m, 75.7%). 85002 retains only 3.5% sea. 85004 is the smoothest new land at 9.6% rugged. 85001 has the largest strip at 54 cells. No land was replaced. None needed a frame shift. The marker found no matching depth in 83009, 84009 and 85002 in the full run, so those records supplied no coastal motion. In particular 83009 had a match in the earlier runs. Histories are fixed, but the evolving surface and the accepted vent and marker locations can change.

**The maximum hides a remaining problem.** Median one-cell counts are 213 generated versus 30 observed. The largest connected three-cell strip has a median of 33 versus 21. These flags include ordinary islets and dry depressions. They cannot establish a geometry bug on their own. Sea is the nonpositive fraction at 1.812 km. At 604 m the median edge-connected nonpositive fraction is 36.1% generated against 55.2% real. Every generated frame also passed the solver's independent connected ocean check.

## Evidence and reproduction

* The common screen counts positive cells with negative endpoints on opposite sides along either cardinal axis, one or three cells away. Eight-neighbour connectivity groups them. The narrower candidate test additionally requires nominal coastal rise exceeding final height and a centred gradient norm above one. At corners the two differences can sample different normals. Actual point-to-line distance differences along individual grid edges were separately checked. The NOAA ETOPO 2022 reference is interpolated to 604 m, with less native detail than the generator.
* [Five successful jobs](jobs.txt) used two workers, one batch at a time on Akihabara Windows 11. Snapshot afba867958b138adc1ecd3af94c8ab21d1f9f9ac from edb96fe. The original 24 surfaces are retained round 32 defaults. The 60 new growths comprise 24 width controls, 24 full repeats and 12 new seeds, 85001–85012. The two interrupted status checks recovered the original jobs without duplicate growths.
* Run node balance/test.mjs for metric tests with the local 83010 fixture. The archived runner uses node balance/grow.mjs with band-0, band-12, all-0, all-12 and all-24. Local scoring uses unpack.py, geom.mjs, metrics.py and verify.py, then plate.py for the single sheet. Raw grids and prior comparison fixtures remain local. See [weather and DEM credits](../rain/METHOD.md). No game changes or release.
