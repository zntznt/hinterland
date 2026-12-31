# 32 · Coasts and high country

[Claude’s sheet](sheet.png) · [24 worlds](worlds.csv) · [127 real frames](real.csv) · [One change at a time](effects.csv) · [Locked design](LOCK.md)

The coastal generator now uses both round 31 changes by default. It retains a known fault. In dry basins typical erosion is about **20 times too slow**. The aridity transfer failed. No new erosion, uplift, starting height or coastal shape adjustment went into these lands.

## The check

Rerunning the supplied margins.py in scratch reproduced 31.2% median rugged ground in 75 real frames and 30.8% generated. The 9.06 km blocks differ from the usual 4.8 km blocks. Each needs over 60% dry samples and 600 m dry relief. Like the supplied code, average 3×3 synthetic cells and interpolate real ETOPO 2022 at 1.812 km. This is a close comparison, with different smoothing. Report mean height of positive samples only. CRU 1991–2020 land rain excludes missing pixels. The synthetic rain uses the finished 604 m land mask.

| Sample | Rugged median (range) | Mean land height median (range) m | Above 1 km | Rain vs rugged, Spearman |
|---|---|---|---|---|
| Hand points | 31.2 (0.3–71.7) | 653 (129–3,200) | 23/75 | −.12 |
| Trench points | 25.5 (0–72.2) | 433 (24–3,573) | 25/127 | −.28 |
| First 12 | 30.8 (8.7–78.6) | 564 (262–1,235) | 1/12 | −.66 |
| Next 12 | 21.4 (1.9–64.4) | 403 (126–895) | 0/12 | −.36 |
| All generated | 24.8 (1.9–78.6) | 470 (126–1,235) | 1/24 | −.53 |

84004 is lowest and smoothest, 83007 highest and most rugged. At less than 500 mm vs the rest, median rugged shares are 57.8% vs 22.4% generated and 30.4% vs 25.1% observed. Only five generated and eleven real boxes are dry by this definition. Among majority-land boxes correlation falls to −.17 generated and −.12 real. Only one majority-land generated box is dry. Land fraction, geography and tectonics confound the apparent rain effect.

[Sampling](real.py) uses the [USGS Slab2 trench file](https://github.com/usgs/slab2/blob/master/misc/trenches/trenches_usgs_2017.csv) from [Hayes et al.](https://doi.org/10.1126/science.aat4723), SHA256 d8a57802ddc58a5279a91214b2720eb40afd75fe7b90e673a9f5a03ee0a597f3. Omit Himalayan collision and experimental lines, use combined Japan in place of overlapping Izu and Kuril records. Start 151 km along each line, step 302 km, use nearest listed vertex. Search along strike + 90° for the first positive ETOPO sample within one frame width and continue 120.8 km. Keep mixed frames with eligible blocks, including tiny islands. [185 attempts and exclusions](points.csv). Adjacent boxes can overlap. No inference of independent global frequencies. The visual examples represent minimum, median, upper quartile and maximum mean height. The first is almost all ocean.

## Why high ground is scarce

The medians hide a real deficit in broad high terrain. Of 57 real majority-land frames, 25 exceed 1 km, versus zero of 14 generated. Their median rugged shares are 30.4% and 22.2%. South America supplies 17 of the 25 high boxes. Remove its trench and 8 of 106 remain high. None of the original histories drew Central Andes. Only 84011 did in the new batch.

[CRUST1.0](https://igppweb.ucsd.edu/~gabi/crust1.html) present solid thickness, averaged over dry map samples in ice-free terrestrial columns, has median 44.4 km for high frames and 32.8 for lower frames (17 lower frames missing). This supports thicker crust **today**. It does not date the thickening. [McQuarrie et al.](https://sites.pitt.edu/~nmcq/McQuarrie_etal_TP2005.pdf) reconstruct the Bolivian plateau with 35–40 km initial crust and subsequent shortening. [Whole lithosphere isostasy](https://doi.org/10.1029/2020GC009150) also depends on mantle density and thermal structure. We have no measured initial mantle anomaly for these histories. Drawing present thickness as starting crust risks counting the very same event twice.

The engine begins with a mantle swell and only about 150 m extra buoyancy over old folds (39.7 vs 38.8 km). It puts shortening into local thrust relief without carrying a regional root forward. On 84011, 225.8 km programmed over 25 Myr gives [potential vertical forcing](forcing.csv) on 24.1% of centres. Peak integrated forcing 13.1 km, frame mean 957 m before erosion or height feedback. Finished land averages 695 m. This is evidence of concentrated forcing. It does not partition the remaining deficit between erosion and missing broad support. Starting thickness was left alone. The prior height conversion failed 11 of 12 independent regions.

## Deserts

[Offline comparison](desert.txt) uses the same 1,742 basins and group rule as 31. [Rossi et al.](https://doi.org/10.1002/2015JF003446) describe increasing runoff variability at low runoff. A global inverse-gamma transfer was not established. The trial combines [San Gabriel k=0.5](https://doi.org/10.1029/2011JF002095) with Turc–Pike water balance below the semi-arid P/PET boundary. This combination is a hypothesis. The variability change alone improves dry error from 19.57× to 15.44× but slightly worsens middle error. Water balance alone gives 29.97× dry. Together they give 21.78×, 3.16× and 3.48× across dry, middle and wet. Fixed PET also fails. No coefficients estimated or restricted records shipped.

## The 83010 wall

The two depressions connect around the ridge in the exported grid. Between x 220–310 and y 180–205 seven positive cells have negative immediate neighbours on opposite sides along a cardinal axis. All seven lie in the compressed uplift footprint. At three cells either side there are 149 candidates. A narrow crest, with gaps, is visible.

The Crete marker rises 579.5 m at its centre from 5 to 3 Ma. Its nominal 43.86 km width is evaluated in the warped inland coordinate in settings.mjs. Around (260.5,189) it changes 8.2 m per horizontal metre across the band. Local effective width is about 5.4 km before clipping at sea level. Parent node 54258 rises from −286 m at step 740 to −22 at 760. Fine node 214271 begins at −42 m, takes two 31 m rises to clear sea level, peaks around 87 m and finishes at 51 m. The ridge exists before map interpolation. The solver records positive forcing directly.

[All 24 screens](walls.csv) test narrow strips separately from causal attribution. Count positive cells with submerged opposite endpoints at one or three pixels. Overlap requires nominal local coastal rise exceeding final height and a coordinate gradient above one. Sixteen worlds have some one-cell overlap. These include ordinary islets. Only 83010 and 83012 have a connected three-pixel overlap at least as large as the reported example (40 and 105 cells). Only 83010 has a time trace. The geometry fault remains open. A distance-to-contour method such as [fast marching](https://github.com/scikit-fmm/scikit-fmm) would measure physical width without smoothing the output.

## Reproducibility

[Four serial Fleet jobs](jobs.txt), two workers each on Akihabara Windows 11, snapshot 58e69529ca2ef7b0d4baa1cedd65ff6c8ab88464 from 2a037f9. All exited zero, every map has ocean. The first twelve height and rain arrays matched round 31 combined byte for byte. Reused the separate saved arms for the one-change comparison. Original, supply, storm and both give 21.2%, 24.8%, 26.5% and 30.8% median rugged. No alternative passed to warrant another series. New seeds 84001–12 kept in order. Raw grids, trace and restricted data stay local. See [31](../rain/METHOD.md) for NASA POWER, CRU TS 4.09 and NOAA credits.
