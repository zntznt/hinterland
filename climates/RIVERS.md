# River comparison

**Keep the current discharge law.** It did better on both fast ranges and much worse on the slow old one. The two published alternatives each reduce the average and worst error but neither passes all three [predeclared requirements](LOCK.md). Winning two of three was required. Treat this as an unresolved calibration problem.

| Model | Taiwan | Japan | Ardennes | Mean error | Worst error | Regions beating current |
|---|---:|---:|---:|---:|---:|---:|
|Current, n = 2.3|0.675|1.002|2.045|1.240|2.045|—|
|Campforts A2, n = 1.63|1.073|1.186|1.376|1.212|1.376|1|
|Campforts A4, n = 1|1.213|1.285|1.034|1.177|1.285|1|

All three use the game's transport feedback, shared lakes and 32° landslide threshold, with the same grid, original terrain and solver. The two [published area forms](https://esurf.copernicus.org/articles/8/447/2020/) use drainage area in the stream power term. The implementation sends unit specific discharge to the routing solver for those forms, so lake trapping also sees unit runoff. The current law uses spatial runoff. This is a comparison of model packages. It cannot isolate the exponent. The coefficients and units are explained in [sources](SOURCES.md). No refitting.

| Window | Rock proxy | Rain mm/year | Uplift mm/year | Net lowering / uplift, current | A2 | A4 |
|---|---|---:|---:|---:|---:|---:|
|Central Range, Taiwan|slate|2439|5|15.6%|4.6%|3.2%|
|Northern Akaishi, Japan|sandstone|1635|4|5.5%|3.4%|2.8%|
|Ardennes, Belgium|slate|1037|0.06|0.50%|4.35%|14.09%|
|Same old range|slate|1037|0.20|0.15%|1.34%|4.31%|

The steady-state benchmark would be 100%. Even the winning models in individual regions miss that badly. The mass term dominates the error. On Taiwan the current law raised median local relief from 1,368 to 1,431 m while lowering median local steepness from 272 to 241. Slides occurred in Taiwan and Japan with every law. The Ardennes never reached the slide threshold. The [raw rows](river.csv) count cell updates affected by slope failure, not mapped individual landslides.

Limitations include short 119 kyr transients, truncated headwaters, fixed perimeter heights, uniform uplift and one rock proxy per window. These ranges need not be at equilibrium. The runoff model takes a monthly climate near each centre and adjusts evaporation with elevation. This test checks survival of observed relief and erosion balance. It does not determine a universal n. Local single-cell ksn here differs from the longer reach diagnostic used on the large maps.

Job fleet-a76bd8affa9a4aa0 used input snapshot dc912460488725fd7379f8f97ddd9709b25fa786. Only output location changed for Fleet. See laws.mjs, terrain.py and build.py.

**Rain control.** To separate area-driven incision from discharge-dependent pond trapping, I also ran the eight alternative cases with observed runoff retained throughout. The diagnostic changes only the incision area term and keeps the measured rain for the lakes. Mean errors are 1.211 and 1.179. Both still win only in the Ardennes. [Full check](river-rain.csv), run locally on macOS with the native slot and node climates/laws.mjs --check-rain.
