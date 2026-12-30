# Height gate failed, 1 of 12

[Claude sheet](sheet.png) · [Frozen method and papers](LOCK.md) · [Frame scores](test.csv) · [174 columns](columns.csv) · [Shortening](shortening.csv) · [Per event](events.csv)

The thickness budget remains untouched. No clocks, cumulative limits, new physics in generation, terrain runs or map selection after the gate. The retired arc forcing is a separate removal in this local branch. The isolated standalone height experiment is rejected.

## Was 30 km giving us lucky passes?

Yes, the previous passes are sensitive to the datum. The [CRUST1.0](https://igppweb.ucsd.edu/~gabi/crust1.html) 4,927 one-degree columns with no water or ice and elevations from zero through 200 m have median solid thickness 37.99 km. Area weighting gives 37.50. Excluding exact zero gives 38.00 and 37.92 respectively across 4,704. This describes lowlands across many settings. It cannot establish a universal neutral column.

[Three familiar frames](reference.csv), matched to the earlier test. Old densities mean 1 km of excess crust supports 167 m dry elevation. Moving the reference up 8 km subtracts 1,333 m everywhere. A negative prediction measures a dry support deficit.

| Region | Actual median m | 30 km using measured T | 38 km using measured T | 38 km using ledger T |
|---|---:|---:|---:|---:|
| Mexico | 1785 | 1833 | 500 | 83 |
| Honshu | 476 | 321 | −1012 | −990 |
| Andes | 3801 | 5967 | 4633 | 3780 |

The Andes stay high with observed T. Using ledger T instead hides almost the entire error. Its 5.12 km thickness underestimate cancels 853 m. The ledger's prior three thickness passes remain valid under their locked rule, with no independent validation on these twelve frames.

## Thermal support and a dense root

[Hyndman and Currie](https://sites.ualberta.ca/~ccurrie1/papers/HyndmanCurrie_Geology_2011.pdf#page=4) infer thermal expansion makes the Cordillera stand about 1.6 km above a cold column of equal thickness. [Tang et al.](https://doi.org/10.1126/sciadv.adq1952) model a mineral transition that can make deep Andean mafic roots as dense as the mantle or denser near 60 km. [Zoback and Mooney](https://escweb.wr.usgs.gov/share/mooney/2003_IGR_LithoBuoyancy.pdf#page=6) also caution that a simple trend to denser crust breaks down in very thick orogens. Transferring the Andean transition and binary thermal contrast together is our hypothesis. No direct mantle temperature or root composition was measured for these frames.

Rule and geography committed in 0d545f1 before extracting the lowland statistic or target frames. Evaluator committed in 4abaa32 before scoring. At each ice-free dry centre use CRUST1.0 solid thickness. Compare the regional median prediction against the middle 68% of [Mapzen](https://registry.opendata.aws/terrain-tiles/) column land means. The band measures spatial variation and can be tight on plains. CRUST1.0 includes extrapolated cells. The regions are new to the project test but some are within the literature's calibration areas, especially the sole pass. Three Tibetan frames are correlated.

| Group | Pass | Median absolute miss |
|---|---:|---:|
| Hot margins | 1/4 | 677 m |
| Cold interiors | 0/4 | 301 m |
| Plateaus | 0/4 | 1606 m |
| All | 1/12 | 817 m |

BC passed by about 4 m at the lower edge. The model gives BC and Alaska very similar heights despite nearly a kilometre between their actual medians. Its cold-column maximum at 60 km is only 2,766 m. Southern and western Tibet stand above 4,800 m. No change in shortening or magma supply can repair that ceiling within the tested conversion. This rejects the joint simplification. It does not isolate which regional density or thermal assumption is at fault.

## Rate versus lifetime shortening

[Existing cap sources](../margin/SOURCES.md). These are geological averages. Each upper endpoint became available for the whole synthetic history. [NE Japan](https://www.intechopen.com/chapters/45449) assumes 2.4 Myr and warns of overestimation. [Pamir](https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2022.967529/full) infers about 150 km in 12 Myr. [Nepal](https://doi.org/10.1029/2008JB006126) spans 15–20 Myr. [Central Andes](https://doi.org/10.1016/j.tecto.2004.12.013) spans tens of Myr, with possibly slower rates in the last 15–20. The study distinguishes 200–250 km inferred at 70–50 Ma from another 330 km in the later sections. A universal 330 km limit would conflate different histories.

Integrate the native section heave functions over exact phase intersections at all 400,000 sheet centres. Apply the shared allowance once per instant, using the engine's summed peak bound for crossing directions. Integrate the actual tapered local section demand even there. The caption's cap means rate times union of active years. Demand is the largest uncapped cumulative section. Sites sample full-width transects at their along-strike coordinates. Medians include inactive belt ends. Maxima are taken after summing each site's history. On 2102 the scalar adds two directions and cannot represent a single balanced profile. The engine never moves horizontal markers. These are implied kinematic totals before vertical height taper, not tracked material displacements or solver timestep sums.

| Seed | Active Myr | Cap throughout km | Median km | Maximum km | Context |
|---|---:|---:|---:|---:|---|
|2101|4|52|15|18|New Caledonia has an estimated [40 km of obduction](https://doi.org/10.1002/2015TC003884), a different quantity.|
|2102|81|810|207|236|Patagonian and Honshu analogues together. Inversion phase alone reaches 123 km versus [23 km in a local Honshu section](https://www.sciencedirect.com/science/article/abs/pii/S0040195104002021).|
|2103|67|871|143|831|Patagonian chronology. 676 km in the 80–28 Ma episode alone versus [32–40 km minimum retroforeland shortening](https://www.vtsedsystems.org/wp-content/uploads/2012/05/2011-Fosdick-etal-Patagonia-fold-thrust-belt.pdf#page=19) in the restored section.|
|2104|4|20|0|20|Same New Caledonia caveat as 2101.|
|2105|50|500|0|500|[Sevier sections](https://geoscience.unlv.edu/files/Wells_and_Hoisch_GSAB2008.pdf#page=4) span roughly 100 km near Las Vegas to 200 km farther north.|
|2106|35|665|40|302|[Western Brooks estimates](https://pubs.usgs.gov/of/1992/0330/report.pdf#page=152) reach 700–800 km on a much broader restoration. No obvious excess from this comparison.|

These comparisons differ in extent, depth and completeness. The same extreme rates sustained for entire phases in 2103 and 2105 warrant a cumulative budget tied to the belt and depth engaged before converting shortening into whole-crust mass. Restored minima are not hard ceilings. No total limiter implemented.

## Removal and reproduction

Removed the OCTOPUS-derived uplift in standalone arc and past histories from src/world/settings.mjs. The [noncommercial data record](https://researchdata.edu.au/octopus-database-v23-collection-2024/4037538) and timescale mismatch motivated retirement. Empty random draws preserve following streams. Existing cones and volcanic geology remain. Eruptions have no new magma constraint because integration failed the gate. Historical control code remains in the archive, outside generation. No general licensing clearance is implied.

Local macOS, Node 26.15.1, native slot single worker, section jobs 43955 (observer attribution assertion), 35005 (original, event identity from the emitting episode), 25426 (same totals after removal), 29249 (checks and six-decimal export). From 24-height run node height/retired.mjs against sibling 23-column, node angle/check.mjs and ../slot.sh node height/sections.mjs. Six matched seeds retained non-arc fields, volcanic masks and coast geometry. All section totals matched before rounding. With wheel-1206e17 Python and sibling CRUST1.0 archive, run height/data.py check then fetch, height/test.py and height/plate.py. Files under raw are local only.
