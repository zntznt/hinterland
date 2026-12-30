# Why the coast disappears

**Stop at step 4.** The proposed column fails in the Central Andes. No clock edits, integrated ledger, new six-land set, selection or tuning. Crossing ranges and shared pools remain in 35eaa2c. The [Claude sheet](lands.png) shows the controls only.

## Same clock, remove only the borrowed arc episodes

| Seed | Owner's 4 km parent, dry % | 1.5 km parent, dry % | 604 m finish, dry % | 604 m edge-connected water % |
|---|---:|---:|---:|---:|
|2103|~94 → ~94|99.82 → 67.80|95.50 → 71.08|3.21 → 28.91|
|2104|100 → 57|99.23 → 82.28|95.54 → 84.96|4.08 → 12.84|
|2105|94 → 42|73.49 → 57.02|99.28 → 78.30|0.72 → 21.69|
|2106|93 → 65|79.64 → 66.65|75.93 → 66.51|23.90 → 32.89|

Removal restores sea on all four at normal resolution. The direction carries over on 2104–06. Magnitudes and the apparent exception on 2103 do not. The 4 km figures were supplied by the owner. We did not independently replay that configuration. The default parent ends after 760 of 800 coarse steps. The finish evolves the remaining time, so its difference from its parent includes history as well as resolution. Especially on 2105, the original parent alone understates the problem.

Same donor, shortening cap, setting, event streams and elapsed time. Remove every episode marked unknown, including its eruptions and geographic influence. The gap is a counterfactual control, not a claim of quiescence. Parents and finishes measured on the same 800 × 500 footprint after the standard raster and block mean. Dry means above 0 m. Connected water counts nonpositive cells reaching any edge by shared sides. This proxy cannot establish an open ocean beyond the frame. See [controls and hashes](controls.csv).

## What the rate means

The report 45 selection reproduces 31 study groups and 690 positive basin rates, study median 69.41 mm/kyr and log spread 1.23. They measure cosmogenic denudation. Equating this with uplift assumes steady state. The international export has no measured duration field. [Roda-Boluda et al.](https://doi.org/10.1029/2023JF007271) give an effective averaging time of one production attenuation depth (160 g/cm² divided by 2.7 g/cm³, about 0.593 m) divided by erosion rate. Calculated per basin, study medians span 938–701,907 years, median 8,540 years. 30 of 31 are under 100,000 years. These are estimates, not observation dates from 31 papers. Slow erosion, radioactive decay, variable sediment supply and inheritance complicate the interpretation. [Per-study research table](raw/times.csv) and [reconstruction](times.py). [OCTOPUS v2.3](https://researchdata.edu.au/octopus-database-v23-collection-2024/4037538) lists CC BY-NC-SA 4.0. Keep the extract out of distribution. Check the provenance and release rights of the inherited fitted calibration separately before shipping.

In settings.mjs the factor of two makes the median coefficient 0.138 mm/yr. The 90 Ma stream draws 12.7304 mm/yr, 92.25 times that. 38 Myr lasts about 4,450 typical averaging windows. The nominal integral is 483.75 km. This is no prediction of actual elevation. The spatial field includes a trough, and land.mjs reduces forcing as broad ground approaches its ceiling. Erosion can reopen room for more uplift. There is no accounting for magma used.

| 2103 at 604 m | Dry % | Changed land/water class % | Mean absolute height change across frame |
|---|---:|---:|---:|
| Original |95.50|0|0 m|
| Split at 71 Ma, redraw second rate only |95.26|0.28|127 m|
| Split at 71 Ma, ordinary second episode |96.75|1.42|148 m|

The new event name draws 0.02122 mm/yr. Holding the geometry, ceiling and eruption sequence intact halves nominal integrated forcing to 242.28 km. Recreating the whole second episode changes those other inputs too. Either choice changes relief. Neither undoes the loss of sea. Both retain the extreme first 19 Myr. This does not exclude a role for its early action. With independent equal-duration draws, the time-average variance falls as 1/n even when expected forcing is unchanged. Phase count is acting as a physical parameter.

## Locked test

[Rule 7af1c73](LOCK.md), [inputs de2e618](INPUTS.md), reference extraction 044ad64. Both predictions must fall inside the corresponding 16th–84th percentile intervals for all three. Spatial spread is descriptive. [CRUST1.0](https://igppweb.ucsd.edu/~gabi/crust1.html) is a one-degree seismic compilation and model with regional extrapolation. Solid thickness uses boundary 3 minus boundary 9. [Mapzen elevation](https://registry.opendata.aws/terrain-tiles/) is averaged over dry pixels in the frame portion of each cell with a dry centre. No fit. This differs from the earlier mean over all land. [Columns](columns.csv), [budget](budget.csv), [test](test.csv).

| Frame | Columns | Crust km, predicted / reference interval | Height m, predicted / reference interval |
|---|---:|---:|---:|
| Mexico |11|38.50 / 37.19–45.50|1,416 / 488–2,393|
| Honshu |10|32.06 / 28.97–35.15|344 / 254–985|
| Central Andes |8|60.68 / 60.61–68.99|**5,114 / 3,534–4,028**|

The Andes are already at the thin end. Even the lower allowed thickness gives (60.6136 − 30)/6 = 5.102 km with this buoyancy law. No thickness in the interval can pass height. Reducing magma or adding erosion cannot rescue both. The fixed density and reference conversion fails this regional check. The test cannot uniquely identify which density, deep support, geometry or reference assumption is wrong. The other two misses from their medians also caution against treating an interval pass as validation.

The proposed replacement would book shortening once, export crust during stretching, divide a production-limited juvenile supply between intrusions and erupted deposits, debit erosion and credit sediment where retained. Never add free arc uplift, free cone volume or duplicate long-wave loading. It remains a standalone rejected model.

## Reproduction

Fleet fleet-4a8dc94f36684652, snapshot 2fc85ea61fc6a0d79d7103aa6f1332e4308474e4, Akihabara Windows 11 Node 22.14.0, exit 0, ten serial cases. See package.sh and controls.mjs. From 23-column use the sibling wheel-1206e17 virtual environment. Fetch the Fleet zip under column/raw, run column/collect.py and Claude's column/plate.py with 22-angles and 16-lakes available. Run times.py with the original international int.csv and node column/phase.mjs for the rate audit. Put the [source archive](https://igppweb.ucsd.edu/~gabi/crust1/crust1.0.tar.gz) at column/raw/crust.tar.gz. Run column/reference.py fetch then test with 19-time DEMs available. Test invokes balance.mjs including mass closure, sign and partition checks.
