# Do we erode the hills too easily?

The suspicion survives. It is strongest for steep channels, where the standard-rock law predicts considerably more erosion than a global compilation. A single median on 2113 cannot tell us that this law caused the difference. The exponent, the rock factor, water supply, uplift, routing and the timing of valley incision all matter. No coefficient, solver or land was changed for this check.

## Two separate choices are hidden in the Ecuador shorthand

* The **exponent** comes from a global model. [Ruetenik et al. 2023, sections 3–4](https://esurf.copernicus.org/articles/11/865/2023/) used 3,640 catchments. Their best channel-only n was 1.28. Adding hillslope diffusion gave 2.3 with a broad near-optimal range of 1.59–2.70. Their channel-only optimum drainage threshold was about 0.05 km², well below a single 0.365 km² game cell. We don't run their fitted diffusion model. Their comparison with [Harel et al. 2016](https://www.sciencedirect.com/science/article/abs/pii/S0169555X16303907) explains why the earlier 1,457-basin analysis gave about 2.6 using steepness regressions. Averaging steepness before raising it to a power changes the answer.
* The **scale** comes from report 22. Re-running its fit on [Campforts et al. 2020, table 2](https://esurf.copernicus.org/articles/8/447/2020/) excluding rows 10 and 22 gives 0.00366 in metres per million years for unit factors. The one log-standard-deviation scatter is a factor of 2.61. In that same 28-row fit, a linear law with runoff gives 2.06. This small selected sample does not establish 2.3.
* The reference steady balance in m/Myr is 0.00366 × rock weakness × runoff^1.035 × ksn^2.3, with runoff in m/yr and ksn = slope × area^0.45 using m². The solver doubles the detachment coefficient to allow for G = 1 sediment feedback. It uses lagged steepness, upstream sediment, variable runoff, changing lithology and slope failure. A reference evaluation is neither the actual instantaneous cut nor the measured catchment average.

## Direct check on published observations

[Kuhasubpasin, Moon and Lithgow-Bertelloni 2026, data and field definitions](https://doi.org/10.5061/dryad.tht76hfb0) and [archive](https://zenodo.org/records/18755965). Run global.py against the global DBF in E_OctopusV24_FaultRockDamage_1117.zip saved as raw/global.zip (MD5 5e05dbbf488c514290fa4f397d3e9112). Offline analysis only. No external data packaged or used for generation. All 1,744 distinct observation IDs have positive ksn045 and EBE_MMYR. Convert mm/yr to m/Myr. Sort into five equal-count groups by steepness. Every record gets one vote. Evaluate the unchanged reference expression at each observation with rock and runoff factors both unity. These are normalization conditions, not estimates of that catchment’s properties.

| Records | Median ksn | Observed m/Myr, median [middle half] | Median prediction / observation |
|---:|---:|---:|---:|
|349|26.5|29 [9–73]|0.18|
|349|62.2|58 [26–190]|0.85|
|349|108.0|114 [53–258]|1.51|
|349|169.9|170 [83–524]|2.63|
|348|251.2|436 [204–1042]|3.03|

The pooled median ratio of 1.19 hides a strong tilt. The descriptive log–log slope across these observations is 1.06. Using it as a new exponent would confound rock, rainfall, tectonics, spatial sampling, and the difference between basin denudation and bed incision. Global compilations share underlying observations. This is a cross-check, not independent validation. At the owner's 46, 61 and 68, the reference rates are 24, 47 and 60 m/Myr. All three lie close to or inside the broad central spread for the second group.

## Same rivers measured on finished maps

Use the same 604 m raster on every sheet. Route D8 after depression filling, all borders open for measurement, no imported flow or rain weighting. For each dry channel cell with at least 10 km² upstream, follow the first complete reach of at least 4.832 km. Exclude paths crossing water, filled depressions or an early terminal. Divide fall by the sum of segment lengths divided by upstream area^0.45. Take the median in hilly terrain, defined here as over 91.44 m dry relief in the 16-cell neighbourhood used for plains. Units m^0.9. This counts overlapping reaches. It differs from basin means in the published data and is an independent approximation to the owner's screen.

| Minimum upstream km² | 2113 preserved | Japan | Mexico |
|---:|---:|---:|---:|
|1|39.4|61.1|49.0|
|10|44.3|61.4|69.2|
|100|48.4|65.1|93.0|

The ordering of the two real places depends on channel size. The gap to both persists. See results.csv for all variants and sample counts. No threshold was used to rank lands.
