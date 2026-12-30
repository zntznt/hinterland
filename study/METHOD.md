# What changes on the finished map

The question is whether another generation of mountains can separate productive basins even after sailing and river routes reconnect them. These are experiments on graph access. They cannot identify a political equilibrium.

## Histories

Ages are millions of years before present. In each pair only the added event differs. The controls retain all the engine's older belts, failed rift, background faults, mantle motion, sea history and weather. “One” counts young drivers only. The random draws for the main driver use a separate named stream, so these controls differ from older random lands with the same seed. In particular the paired 14 is a collision, while the regression 14 is the old volcanic land.

* 11 and 12 use the monsoon coast. Both have an E–W volcanic arc from 20 Ma. The sequence starts with a NNW arc at 24–20 Ma. See the [Sierra Madre Occidental pulses](https://www.scielo.org.mx/scielo.php?lng=en&nrm=iso&pid=S1405-33222005000300343&script=sci_abstract&tlng=en), [change of strike](https://repositorio.unam.mx/contenidos/4132987) and [Trans-Mexican arc history](https://www.sciencedirect.com/science/article/pii/S0040195111003957). The model compresses a gradual migration and distinct later pulses into a switch. Each axis rotates the inherited margin about the sheet centre. The palaeomargin can miss the present shore.
* 13 and 14 use the winter-wet coast. Both start with N–S shortening at 25 Ma across an E–W belt. The sequence adds E–W extension at 7 Ma along a N–S rift while shortening continues. Sources are the [Pamir frontal thrust](https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2022.967529/full) and [Kongur extension](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2014TC003576). This samples processes near Afghanistan. Neither the wet coast nor the Pamir is a reconstruction of central Afghanistan.
* 15 and 16 use the wet windy coast. Both start shortening at 15 Ma. The sequence adds rifting from 18 to 14 Ma using the same curved NNE axis, with one million years of overlap. [Fossa Magna opening and inversion](https://www.sciencedirect.com/science/article/abs/pii/S0040195110005019) and [fault strikes](https://www.jstage.jst.go.jp/article/geosoc/131/1/131_2025.0021/_article/-char/en) constrain the order and direction. The collision routine approximates inversion. It cannot reactivate a specific fault.

Compass labels are converted to standard points, e.g. NNE = 22.5° clockwise from north. Dates choose documented endpoints or approximations. Native time steps sample uplift at their midpoint. Existing belt widths, offsets, rates, slip limits, vents and erosion apply. Nothing was fitted to a land or a real frame. All pairs use the branch's regional corrections at 604 m, with the same 3 × 3 area sampling as the earlier experiments. In each pair extra activity also changes cumulative work. It tests adding that episode, not the effect of ordering two equal amounts of work.

## Comparing access

[Fernández-Villaverde, Koyama, Lin and Sng (2023)](https://doi.org/10.1093/qje/qjad003) distinguish barriers to movement and concentrations of productive ground. The [working version](https://webarchive.ucr.edu/economics.ucr.edu/wp-content/uploads/2021/04/4-30-2021-Sng.pdf) uses a 28 km walking radius. We keep both channels at native resolution, without fitting a conquest model. Prices come from reports 27 and 28, so this is an early twentieth-century freight scenario. No roads, canals, railways, diplomacy, people or garrisons.

**Frames.** See LOCK.md for preselected centres. Each 483.2 × 302 km frame uses the existing real comparison sampler and [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) zoom 8 with four samples per cell. Reuse is subject to [source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). In Japan at zero-based y 128, x 274–275, two impossible shoreline readings (8,876.5 and 9,069.5 m) were replaced with the median of the ten surrounding neighbours. The original is retained. No other cleaning. The real windows include local exceptions, including high ground on the Polish frame edge. Inland water is imperfectly identified where DEMs show a flat water surface.

**Farm potential.** The same report 25 soil bucket and wheat routine run on all 16 heights. Each group and corresponding real region share the monthly land means of precipitation, temperature and diurnal range in that real window from [CRU CL 2.0](https://crudata.uea.ac.uk/~timm/grid/CRU_CL_2_0_text.html), 1961–90. A [standard lapse](https://catsr.ite.gmu.edu/SYST460/LectureNotes_StandardAtmosphere_1.pdf) of 6.5 °C/km corrects the window's mean temperature by the difference from mean station-grid elevation. These are diagnostic atmospheres, separate from growth weather. common.csv also puts all 16 under the same Polish atmosphere and latitude. No imported arrangement of Mexican fields or climate pixels.

The report's 150 mm soil store and native 15° plough limit apply. Select rainfed wheat water ceilings ≥1.03 t/ha, the report's Broadbalk mineral-fed zero-N reference. Using that historical yield as a feasibility screen is a study choice. The weights are potential tonnes, without capping water ceilings by nitrogen, multiplying by 36.4816 ha/cell. No irrigation, terracing, rice, local soils or rain shadow. Afghanistan in particular can lose productive irrigated basins. Positive ground flooded to spill by more than the routing code's 1 mm tolerance is excluded. This may overfill dry basins and remove real farms.

**Areas.** Label every edge-connected good patch. Count even single pixels. Effective count = squared total potential divided by sum of squared patch potentials. One dominant patch and many specks can yield nearly one. A one-cell neck can join whole valleys. Choose the farm cell nearest each patch's production-weighted centre, ties by scan order. The best patch has the highest total. centres.csv gives the one-way cheapest cost from its centre to every other centre, with zero-based coordinates. No free travel inside it. Mean cost excludes the origin patch and weights each reachable destination by tonnes. The set can change when islands connect, so a higher conditional mean can coexist with cheaper trips. The next column gives cost to the runner-up. Missing routes are infinite. Coverage uses individual productive cells, including the origin patch. No good cells makes access undefined.

**Travel.** Dijkstra on directed eight-neighbour grids, with no diagonal crossing between two blocked sides. For each mode report the production within $8.68/t (28 level km at porter cost) and $40.60/t (report 28 British wheat import value, 1912). The latter is a generous upper bound on moving a tonne, not an affordable tax. Paths stay inside the frame. Unreachable measures physical disconnection even with unlimited budget.

* Ground costs $0.31/t-km with 8 extra horizontal metres per metre climbed (report 27 B, [Uganda haul](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/British_East_Africa) and Naismith). Uphill only. Walking can cross dry ridges and ford channel cells freely. No cliff penalty beyond ascent.
* Sea edges cost $0.00030/t-km with $1/t total waiting and ports per voyage, as fitted to [grain routes](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Grain_Trade) in report 27 F. Shore transfers take half a cell on each side, including the climb ashore. Any edge-adjacent coast can load. All connected marine water can sail. This favours shipping, especially on cliffs and shallows.
* Report 24 Fu runoff with w = 2.6 feeds native steepest routing at 604 m on the final grid with open edges. Mean depth in metres = 0.211 Q^0.394 for m³/s (52-river fit). Screen channels at the [original six-foot Ohio project depth and later nine-foot design](https://www.govinfo.gov/content/pkg/CDOC-115hdoc22/pdf/CDOC-115hdoc22-pt5.pdf). Reject drops above 4 m/km, a rough [rapids warning](https://www.rgs.org/media/w5jpwpxm/canoeingandriverraftingexpeditions.pdf), not a certification for barges. Use filled water levels, following the routed trunk through flooded depressions. Board only on dry channel cells. Report 27 E and [Moulton](https://archive.org/details/waterwaysversusr00mouluoft) supply $0.0006/t-km downstream and three times upstream using Rhine speed ratios. Each transfer costs $0.11/t using the report's ship handling proxy. A separate channel graph enforces loading. These are optimistic big-tow rates with a mixed historical technology. No small craft, seasonal reliability or surveyed channel clearances. The identical clipped catchments omit off-sheet inflow, even for generated rivers that shaped the land. This can substantially understate river access.

Land, river, sea and both always include walking. Compare reach one option at a time. Their gains can overlap. Map shape, hub location, the extent of productive land and clipped edges also affect reach. A small concentrated resource can look very accessible despite rugged terrain.

## Historical audit and reproduction

The rugged percentage uses the same 4.832 km blocks as 17-relief. Drop the last four rows. On blocks with more than 60% positive cells count max minus min of the positive cells ≥600 m. For common losses and gains, first intersect both positive masks and recompute both ranges and the eligibility test there.

Local macOS arm64, Node 26.15.1 with the wheel-1206e17 Python environment. No remote jobs. Local atlas slot IDs 59969 (switches), 60857 (history), 62884 (pairs, controls, sheet and access), 86736 (climb check), one heavy worker at a time. Baseline 251b391. All raw outputs, archives, and queue logs stay under study/raw. The 12 final elevation grids are also in the local lands archive. Each file is row-major little-endian float32 in metres, 500 rows × 800 columns. No game saves. Heights and CSV digests are in SHA256SUMS.

Reproduce in this worktree with the atlas siblings present, one command at a time under ../slot.sh for long runs. Use a fresh raw directory to avoid reusing completed checkpoints. Set python to the isolated environment, with single threaded BLAS. The climate normals are included. See SEARCH.md for tool checks.

    mkdir -p study/raw
    for r in 251b391 69ffc51 829208b 80728d6 698e09e ece0cae 773a729; do
      mkdir -p study/raw/$r
      git archive $r src/world | tar -x -C study/raw/$r
      if [ "$r" != 251b391 ]; then node study/history14.mjs "$r"; fi
    done
    node study/check.mjs
    node study/fixes.mjs
    node study/isolate.mjs noMud
    node study/isolate.mjs alone
    python study/trace.py
    for i in 11 12 13 14 15 16; do node study/grow.mjs "$i"; done
    python study/tiles.py
    python study/plate.py
    python study/access.py
    python study/climb.py

The 19.35% anchor is 17-relief's stiffness-14 run, with today's setting on the 02cca93 mechanics using a corrected clock and uplift function. It is a bridge experiment. For 69ffc51 and 829208b only, history14 applies the same clock principle to their actual sea histories. The old log prints 800 configured steps even when stopped at 760. Later versions already use one clock. Each revision is a bundle. noMud zeros only the parent donor sediment input, keeping river water and area. alone omits the donor rivers, retaining the changed edge conditions and fine crossings. Neither disables native sediment transport. The switch audit reuses a parent and advances the fresh eruption stream through the elapsed time. Both endpoint grids matched their saved counterparts byte for byte.

climb.csv repeats land-only paths with zero ascent charge, leaving all farms, obstacles and the hub fixed. Differences are percentage points. This separates the cost of climbing from the layout of farms, water gaps and the finite window. The nine-foot and common climate files change only one assumption apiece. A common atmosphere also changes discharge and the best farming area.
