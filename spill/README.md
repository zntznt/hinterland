# 29 · An inland spill and the Andean clock

[Claude’s four-by-four sheet](sheet.png) · [2113 enlarged](2113.png) · [Measurements](results.csv) · [Erosion audit](EROSION.md)

The source is version 28, commit 2cd5c78. The experiment is locked at a00ad79 on review/inland-spill. Original 2113 stays in 28-ranges. The four exact 2113 height grids are also archived here in choices, each a gzip of 500 rows by 800 little-endian float32 elevations in metres. These are comparison surfaces, not game saves.

## What the edge did

The inland rim was a dam. It helped to open it, but some of the fall in the high-flat statistic is simply loss of dry land. Follow the original qualifying blocks at the same coordinates through spill alone.

| Seed | Old high flats | Still high and flat | At most 60% above sea level | Still mostly land with ≥20 m relief | Still mostly land, flat and now low | Newly high and flat elsewhere |
|---|---:|---:|---:|---:|---:|---:|
|2113|73|43|0|30|0|22|
|2118|895|158|454|239|44|56|
|2107|927|472|0|455|0|133|
|2110|658|124|79|455|0|101|

2118 lost 11.06 percentage points of land across the frame. Its old high flats had a median surface of 446 m. With spill, the median across that same footprint is 5 m. On 2107 the whole old footprint still meets the dry threshold. Nearly half of it now has relief of at least 20 m, while new flats formed elsewhere. On 2110 the total land loss is 17.28 points. The open boundary assumes free drainage outside the domain once a low saddle is reached. Real continuations could have another barrier. Treat spill as a sensitivity experiment.

The remaining flats are filled lake basins. In the shared pool model the water surface is set by the lowest escape path. Near-inlet sediment fills local space first. The fine fraction is shared by remaining depth across cells at that level. This preferentially fills lows until the floor approaches a common sill. A basin enclosed by an interior rim can keep filling even with an open edge. Routing assumes a filled basin, without requiring enough water to offset evaporation before it spills.

| After spill alone | High-flat cells with preserved lake material | Median thickness there | Other high, rough blocks, median thickness | Median relief on flat blocks | Relief after subtracting lake material |
|---|---:|---:|---:|---:|---:|
|2113|99.98%|283 m|24 m|5.4 m|194 m|
|2118|99.60%|373 m|0 m|0.4 m|292 m|
|2107|99.92%|456 m|19 m|10.4 m|180 m|
|2110|99.75%|137 m|14 m|10.5 m|125 m|

The subtraction is geometric. It sums surviving lake layers including buried ones, without undoing subsequent uplift, erosion or sediment loading. It does not reconstruct a world without lakes. Heights use the same 3 by 3 supersampling as 28. Layer thickness is interpolated at cell centres. The original comparison uses exact rate-only replicas on the three undated seeds. For example, the lake material on 2107’s qualifying cells goes from a median 1,500 m to 456 m on the new qualifying cells. The weak local runoff on the old flats (18 mm/yr median there) also favours preservation. No new lake or runoff rule was introduced.

[Footprints](footprints.csv) separates disappearing blocks from new ones. [Deposits](deposits.csv) gives each run’s layer and flow diagnostics. In that file old means sampled over the old footprint on the named run. Water and sediment export are cumulative volumes through new inland terminals. Keep the parent and refined grid separate because they differ in extent and time. Depth records the last routing surface relative to final terrain, not surveyed standing water.

## What the dated history did

Only 2113 draws the [Anderson et al. reconstruction at 21°S](https://doi.org/10.1029/2018TC005132). The five [version 28 intervals](../ranges/SOURCES.md) have mean rates of 8.4, 7, 15.4, 6 and 12.4 mm/yr. There is a gap from 6 to 5 Ma. The old NE Japan allowance cut them all to at most 5 over 24 active Myr. The five phase maxima now sum to 225.8 km instead of 120 km. Because each thrust zone tapers along strike, the largest cumulative value at a single sampled location rises from 96.25 to 191.29 km. The median rises from 90.0 to 183.8 km. These are horizontal section budgets before uplift conversion, not vertical motion. The older 38–34 Ma collision still gets at most 20 km. No cap exemption is made for a phase with dates alone but no measured rate. The height-dependent uplift taper is unchanged.

[Integrated sections](shortening.csv) includes the older collision. [Per-phase sections](events.csv) puts the five-phase sum under recent. Measurements sample the generated section functions at every grid centre. The maximum of a sum differs from the sum of maxima.

## Trial and checks

The [protocol](PROTOCOL.md) predates growth. Use the existing priority flood, based on the same rim principle as [Landlab’s depression handling](https://landlab.readthedocs.io/en/latest/reference/components/depression_finder.html). On both grids a previously closed inland terminal competes at its current bed or sea level, whichever is higher. It can only win if lower than the flood front by more than the existing 1 mm lake tolerance. Exclude incoming river cells. No lowered rock, sea gate, extra outlet incision or extra routing epoch. The exterior carries away water and sediment. Spill is opt-in.

All four original hashes are checked against the 28 measurements. The three undated rate-only runs repeat the elevation bytes and metadata exactly. Their combined inputs are therefore identical to spill alone. Those three cells reuse spill explicitly. Nine fresh grows total, no other seeds. Fleet snapshot 78dd66668285b58c35ef6c2946f7ca5410c5c2e8, Akihabara Windows 11, Node 22.14.0, one job at a time with up to two workers. [Job IDs](jobs.txt). Each job checks elapsed time, magma balance, placement and finite elevations. The local scoring uses the previous environment and unchanged plain and travel definitions. Travel ratios are descriptive only.

For replication run node spill/check.mjs and node spill/sections.mjs at the tree root. The minimal input archive is specified in snapshot.sh. Run node spill/grow.mjs with spill, rate and both separately in that snapshot, keeping each Fleet zip in spill/raw. With the sibling 28 and 19 data present, run results.py, deposits.py, footprints.py and Claude’s plate.py from the root with the wheel virtual environment. The optional global check is described in EROSION.md.

## Reading the table

Each map is 483 × 302 km at 604 m. Land is percent above sea level. Mean is dry elevation in metres. Use the 6,200 complete 8 × 8 blocks, retaining those with over 60% above sea level. Rugged requires at least 600 m dry relief. High-flat requires under 20 m full relief and whole-block mean above 200 m. Both are percentages of eligible blocks. The comparison frames have high-flat shares of 1.00% in Mexico, 0.02% in Japan, 0.66% in Afghanistan and 0.40% in Poland. See the erosion audit for the channel screen.

| Version | Land % | Mean m | Rugged % | High-flat % | Median ksn | Plains | Biggest % |
|---|---:|---:|---:|---:|---:|---:|---:|
|old-2113|77.66|828.99|14.74|1.53|44.34|8|3.34|
|spill-2113|77.93|787.58|14.02|1.35|41.90|8|3.62|
|rate-2113|77.27|912.58|16.68|1.24|51.38|7|3.48|
|both-2113|77.00|891.73|17.27|1.18|49.64|6|3.92|
|old-2118|79.34|554.88|8.27|18.27|14.24|12|12.76|
|spill-2118|68.28|541.04|11.64|5.10|40.30|8|1.85|
|rate-2118|79.34|554.88|8.27|18.27|14.24|12|12.76|
|both-2118|68.28|541.04|11.64|5.10|40.30|8|1.85|
|old-2107|76.80|646.57|7.61|19.66|18.86|16|13.74|
|spill-2107|78.91|500.38|7.68|12.45|22.93|12|10.96|
|rate-2107|76.80|646.57|7.61|19.66|18.86|16|13.74|
|both-2107|78.91|500.38|7.68|12.45|22.93|12|10.96|
|old-2110|87.26|634.52|8.57|12.20|17.87|14|13.51|
|spill-2110|69.98|600.54|10.88|5.24|30.00|10|3.30|
|rate-2110|87.26|634.52|8.57|12.20|17.87|14|13.51|
|both-2110|69.98|600.54|10.88|5.24|30.00|10|3.30|
|mexico|87.49|1615.49|18.79|1.00|69.19|6|6.10|
|japan|72.97|556.72|29.03|0.02|61.35|6|9.87|
|afghanistan|100.00|2730.58|47.16|0.66|92.87|3|0.49|
|poland|100.00|146.27|0.11|0.40|13.97|2|88.90|
