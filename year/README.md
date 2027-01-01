# 34 · A year on the coast

[One sheet](sheet.png) · [Paired lands](growth.csv) · [Stations](stations.csv) · [Checks](validation.txt) · [Matched detail](detail.csv)

## Where are the high lands?

The original 36 and 127 boxes reproduce the split. Of boxes averaging above 1,000 m on land, South America supplies 17/21, Mexico–Central America 5/11, Cascadia 2/4 and the rest 1/91. At 8/106 the binomial chance of at most one in 36 draws is 23.36%. This assumes independent draws with the same regional mix, a poor description of adjacent windows and generated histories. Even outside South America, medians for boxes over three quarters land are 430 m (10 generated) and 791 m (18 real). See [recount](check.txt).

84011 averages 695 m against South America's 1,620. Four Western Mexico histories average between 375 and 446 m against 882 for the entire Mexico–Central America group. The sheet uses geographical neighbours, boxes 85 (21.84° S, 68.97° W) and 10 (20.51° N, 104.17° W), at 3,109 and 1,401 m. The sheet averages interpolated 604 m samples into blocks, giving 3,107 m for box 85. The three new Andean baselines all exceed 1,000 m. A single earlier draw understated the variety.

One positive cell flanked by negatives horizontally or vertically counts once, even in a closed basin. On 604 m grids the median is 213 vs 30, but ETOPO was interpolated. On the same cropped 266 × 166 grid of 3 × 3 means it is 100.5 vs 22, or 26 for ETOPO sampled directly at block centres. The exact 95 vs 30 did not reproduce. The direction survives. These are pinch candidates, not confirmed walls.

## One attempt, rejected

[Input and decision lock](LOCK.md) · [section arithmetic](bolivia.mjs) · [test](test.mjs). The 21° S backarc case reproduces the published gross area fraction (97% rounded). 337 km × 35 km adds 11,795 km². In 86011 and 86037 the estimated shallow shares were only 558 and 270 km², with the rest placed at depth, including 1,638 and 1,926 diverted by the force limit. The existing arc had 141 active Myr (180–120, 110–85, 85–65, 65–55, 26–0 Ma). Erupted plus intruded volumes were 894,639 and 690,824 km³ across the modeled arc. No second magma allowance or inferred loss was inserted. The early residual's timing and uniform deep distribution are modeling assumptions. This is a restored cross section extended along strike, not an observation of a generated crust.

86011 and 86037 rose from 1,014 and 1,352 to 2,248 and 2,387 m. 86040 completed evolution but frame() rejected every legal view for lack of connected ocean. No trial mean is available for it. No recrop, substitution or tuning. Six controls including Western Mexico matched height and precipitation byte for byte. The generator reverted to the previous crust model. See commit c59b3c0 for the trial and 23d5c49 for its removal. Western Mexico lacks a compatible budget. All previous metric distances remain enabled.

## Seasons

[Audit, prior methods and station lock](STATIONS.md). On finish or revival, read world.seasons.months[0…11] in native grid order. Fields are temperature (°C), precipitation and liquid rain (mm/month), snow (month-end water equivalent in mm), flow (mean m³/s), growing (0 or 1). The arrays are computed once on demand. Ice stores the annual permanent surplus separately at December rollover. External tributaries still enter at their annual mean. Local surplus uses uniform reference soil, fixed drainage and monthly storage. No weather noise, flood timing, glacier transport or crop yield is implied. The annual water pass now uses the same moisture sources as growth. The seasonal diagnostic does not drive erosion.

**Partial failure.** Temperature beats a flat year in both countries. Mito's modeled range is 22.2°C vs 6.8 at Veracruz (observed 22.3 and 6.6). Growing opportunity agrees in 21/24 Japanese months and 22/24 Mexican months, using observed climate through the same rule, not field calendars. Mexican precipitation error is 38 vs 99 mm/month flat. Japan fails at 64 vs 34. Mito works, but Nagano gets 2,378 mm/year against 965. January there is +1.48°C against −0.4°C. Monthly melt clears all modeled snow despite [JMA winter snow](https://www.data.jma.go.jp/stats/etrn/view/nml_sfc_ym.php?block_no=47610&day=&month=01&prec_no=48&view=a4s&year=2026). Winter presence fails, summer absence passes. No conversion of depth into SWE.

[Alsea near Tidewater](https://waterdata.usgs.gov/monitoring-location/14306500/) passes timing (r = 0.983, winter above summer), but January flow is 50 vs 92 m³/s. Model catchment 862 vs 865 km², outlet 5.87 km away. One gauge says little about other regimes. Station observations were offline checks only. No refitting. Use observations.sh, stations.mjs and score.py with the archive of round 31 terrain. Run all scripts from the worktree root.

[Monthly sheet values](monthly.csv) are from the final 86011, with Western Norway climate and **without** the rejected crust change. Values average occupied 2 × 2 display bins, except for discharge which takes the largest channel. These are monthly means, not peak floods. The flow diagnostic follows the drainage tree without the separate annual lake evaporation correction. Do not use it to infer water leaving closed lakes. The comparative terrain rows predate the marine repair.

## 84004 · A numerical comb

Searched directional splitting approaches and reviewed the existing makeEven and marine-probe.mjs donor tests. No new diffusion law was needed. [Replay](comb.txt) uses the standard deviation of second differences after averaging down columns or across rows. These metre values measure coherent stripes, not actual ridge height. Compare within the same resolution. Parent scores use a trimmed interior of the instrumented window, finished scores use x 270–340 and y 30–110 inclusive.

The baseline reproduced the prior height grid exactly (SHA256 992308a247f721f1d50e848f5ffcb5e9e23c5df3c065d7e5ab7781cc226c38bf). The comb developed underwater before transfer. The coarse solver let implicit mud redistribution cut through available sediment. Its second sweep works on heights changed by the first. Reversing just sweep order took the parent north–south score from 265.65 to 65.98 m, with uplift at 18.84 in both. It did not cleanly rotate the pattern. The isolated cumulative creep contribution fell from 371.34 to 81.82 m. Wave and deposition feedback oppose part of it.

Use the existing joint wave and creep donor limit in coarse growth too. With the original sweep order the parent scores are now 13.32/17.92 vs 265.65/48.30, finished 3.11/4.49 vs 40.18/11.80. No smoothing. This identifies the transport stage and tests the combined limit, without attributing the entire effect to one half of it. The broader fix can change future lands as well as seabeds. On 84004 mean height falls from 134 to 131 m, on 86011 from 1,014 to 986 m and land share rises from 72.84 to 76.24%. Mean absolute change over common land is 23 and 74 m respectively. The six bitwise controls apply only to the crust test.

## Execution

[Job IDs](jobs.txt) in order. Akihabara Windows 11, Node 22.14, at most two workers. Fleet source snapshots contain only src/world and year/grow.mjs. The baseline cd13ed841d ran 10/10, trial e90c6777ac ran all nine with eight valid frames and the recorded ocean failure (exit 1), probe 2e4258dc8d ran two parent orders, comb a41844ceef ran both final worlds. Source stages c7c36d9, c59b3c0, 23d5c49 plus probe.py, and 7a7ea06 respectively. Use the historical stages for reproduction. Raw observations, job archives and terrain arrays stay local. Regional corrections, transport, rim, marine donor, cyclic water, thaw, drought, routing and section arithmetic tests passed. Nothing was merged or deployed.
