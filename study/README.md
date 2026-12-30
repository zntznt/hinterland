# What changed in the finished lands

[Five finished lands beside real relief](finished.png) · [Bedrock experiment](rock.png) · [Lake floors](lake.png) · [Shore](shore.png)


## Decision on the lake change

**Shelved by owner decision on 29 December 2026.** The lake experiment stops at e122883. Only the five previously accepted corrections remain on fix/geology-accounting. The two original patches are clear at 604 m. Away from them real closed depressions still trigger the screen, and 548 has more nearly level ground. The strict whole-map condition is unmet. The changes also redraw prominent parts of both coasts.

[Finished maps, trial and South Island](arms-final-lakes.png) · [Final floor measurements](arms-closed.csv) · [Parent controls](arms-lakes.csv) · [Locations](arms-residual.csv) · [Matched samples](arms-validation.csv) · [Replay](REPLAY.md)

The first transverse test at f6f9ccf let a delta spread between arms at the same distance from the outlet even where land separated those arms. It passed the parent crop and failed on the final map. The largest near-flat patch grew to 7,352 centres on 548. The final candidate restricts the proximal fraction to a connected section at a single distance. Suspended sediment shares the connected pool. The header and table below refer to the final candidate. The six-method sheet farther down records the earlier screening experiment.

|Measure|548 accepted → trial|311 accepted → trial|
|---|---:|---:|
|Isolated parent lows, full sheet|200 → 17|103 → 10|
|Of those, capped by lake deposits|180 → 16|87 → 9|
|Isolated parent lows in the original crop|16 → 0|2 → 0|
|Deep closed lows on finished 604 m raster|811 → 171|345 → 76|
|Same finished test in crop|2 → 0|0 → 0|
|Largest connected near-flat patch on finished raster, centres|983 → 2,317|873 → 163|

The 16 original 548 parent sites average 58.3 m below their neighbours originally and 1.6 m on the final trial. On 311 the two sites go from 38.9 m to 1.9 m. Neither crop contains a direct 604 m isolated low in the trial. Neither finished trial has a 3×3 positive neighbourhood flat within one millimetre. The one-metre test above detects gentler slopes across a larger area. It does not imply a whole patch has a single elevation.

The direct check uses the same local screen on block-averaged 604 m heights, then requires water to rise over 30 m to reach a displayed frame edge by any eight-neighbour path. This is a diagnostic on the displayed topography. A closed basin can be natural. The numbers count individual low cells, not lakes. The separate matched check samples the 1,500 m lattice again on finished terrain, excluding incomplete edge rings. The larger spacing also catches draining valleys. Comparing like with like matters. The sediment imbalance summed across regional lake cells divided by total lake storage was below 9 × 10⁻¹⁵ at every regional step of both final trials, using a one cubic metre denominator floor.

## The five fresh maps

The accepted local branch is at 251b391. I archived that revision to a private directory for the five regrowths and both controls for the bedrock comparison. The separate lake experiment is absent from these maps. All six runs account for the declared age to within two millionths of a year across 760 parent and 149 regional steps. No saved game, deployed code or remote branch changed.

The maps are still short of local contrast. For each 48.32 km district, compare the vertical ranges of neighbouring 4.832 km blocks. Average the absolute differences in metres, then take the median district. The first column of measurements uses cumulative vertical tectonic motion, which is a forcing field. The next two use actual heights. All three use the same blocks selected on the finished land. The rock column gives the median fraction of blocks with any starting resistance variation. The last column counts neighbouring relief-class changes across the whole frame using measure.py.

|Land|Districts|Parent uplift, m|At handoff, m|Finished, m|Mixed rock blocks|Class changes|
|---|---:|---:|---:|---:|---:|---:|
|or-11|43|206|53|65|45%|32.6%|
|nz-12|22|312|51|55|56%|30.2%|
|ws-13|50|388|69|73|73%|35.4%|
|nz-14|46|387|73|78|57%|36.4%|
|or-15|11|267|51|85|0%|30.2%|
|12 real regions, median| | | |120| |40.4%|

The real regional medians span 93–200 m. Contrast drops from cumulative uplift to handoff in 160 of 172 districts, then rises in 111. This identifies when the discrepancy is present. It does not attribute the whole difference to erosion. Uplift may reverse, flexure moves the bed, and deposition buries relief. Dividing neighbour differences by mean local relief puts three of five within the real range (0.280–0.409). The absolute height range matters. A large relative contrast on a low plain can still look dull.

The median local count of effective terrain types across the five fell from 4.85 on the archive to 4.27 now, versus 5.50 on real frames. The old 8,860 m summit of 13 is absent. Its new frame reaches 1,844 m. The archive was generated at 02cca93. The starting surface and uplift history changed too, including revisions c4ba192 and 69ffc51. The two vintages cannot isolate the clock.

[Age ledger](ages.csv) · [All frames](frames.csv) · [Districts](windows.csv) · [Correlations](contrast.csv) · [Stage measurements](scales.csv) · [Matched districts](scale-windows.csv) · [Summits](summits.csv)

## Equal bedrock changes places much more than it changes variety

I chose ws-13 because of its old summit. Both runs began from identical heights. The control set every bedrock erodibility multiplier to 0.546014, the normal run's area and time weighted mean over exposed rock above zero across the computational domains. Loose cover retained its own value. Both grids used the substitution from the first step. Climate, channel routing, sediment and flexure remained free to respond. Tectonic displacement was identical on shared land.

Across cells above zero in both maps, absolute height differences have a median of 30 m, mean of 54 m and 95th percentile of 191 m. Elevations correlate at 0.966. Some 4.76% of the frame crosses zero. Of 4,905 blocks passing a common land mask, 28.2% change relief class. Yet median block relief changes only from 148 to 146 m. Whole-frame neighbouring class changes go from 35.35% to 35.17%, and local variety from 4.70 to 4.76. The same statistics can hide large shifts on the map.

- The normal run uses the loose material coefficient for 61.6% of above-zero area-time. On shared final land, estimate cover duration from the equal run's two possible coefficients. Mean absolute change in basement stripping falls from 57 m in the lowest cover group to 4 m in the highest, where cover occupies at least 97.5% of the time. Final heights still change by 43 m there. Deposition and drainage transmit changes from elsewhere. This grouping describes the result and cannot separate every feedback.
- The river law uses K times a slope term raised to 2.3. At fixed discharge and required incision, doubling K only reduces the corresponding slope by about 26%. The solver also averages the current coefficient geometrically with its previous value. This limits rapid responses at contacts.
- Differences already average 60 m at handoff over shared final land. The regional pass retains much of that signal. Adding more rock names has little evidence behind it as a way to raise overall contrast. This is one controlled seed.

[Rock pair](rock.csv) · [Exposure groups](rock-detail.csv)

## Lake sources and transfer assumptions

An incoming river loses coarse sediment near the mouth as its flow spreads. Fine material travels farther in suspension or density currents. USGS observed this distinction in the [Lake Mead survey, Circular 346](https://pubs.usgs.gov/circ/1954/0346/report.pdf#page=28). The [USBR reservoir model](https://www.usbr.gov/tsc/techreferences/computer%20software/models/rsem/ResSedimentEconMod_Report_508.pdf#page=41) describes topsets, foresets and bottomsets. Individual foreset geometry is unresolved at 1,500 and 604 m.

The cross-section candidate retains the [Chen trapping form documented by HEC](https://www.hec.usace.army.mil/confluence/hmsdocs/hmstrm/erosion-and-sediment-transport-under-construction/reservoir-sediment-methods/chen-sediment-trap), 1 − exp(−w A / Q), using the [Taihu field mean](https://pubmed.ncbi.nlm.nih.gov/27832435/) of 0.11 mm/s. It applies this per routed cell and caps deposition by accommodation. Half of retained sediment follows the entering routes longitudinally and spreads transversely as a delta proxy. The rest shares the connected pool in proportion to remaining depth, extending [Van Rijn's 2013 section distribution](https://www.leovanrijn-sediment.com/papers/Reservoirsiltation2013.pdf#page=4) over the pool. The partition transfers the Lake Mead estimate of about half by mass in bottomsets under the game's common-density approximation. The analogues are site-specific. The combined rule is an adaptation, not a calibrated law for every lake. No physical plume velocity, grain sorting or explicit delta front is claimed.

[Actual historical kernels](fixture.json) received the same 50,000 cubic metres on a five-cell floor starting at 5, 4, 3, 2 and 1 m. The historic leveller left three cells at 3.667 m. Commit 773a729 filled only the first to 10 m. The mixed floor retained a slope and gave every cell sediment. The full parent control changes placement to deepest-first at the current solver's retained volume for that step. As the topography diverges so do later loads. This isolates the placement choice at each solve without restoring the old spill algorithm.

## Earlier lake screening at f6f9ccf

[Six placements](lake.png) · [Parent measurements](lakes.csv) · [Residual locations](residual.csv) · [Finished comparison](final-lakes.png) · [Final screen](validation.csv)

Use the original screen on the 1,500 m parent grid. Count a positive cell below all eight positive neighbours, more than 30 m below their mean, with neighbour range under 100 m. This identifies suspicious points. It does not establish that every point is a defect. Check for flat ground independently by finding the largest connected patch of positive centres whose entire 3×3 neighbourhood spans at most a millimetre. Recheck with one metre to catch nearly flat sheets.

|Method|548 lows|311 lows|548 largest flat patch, cells|311 largest flat patch, cells|
|---|---:|---:|---:|---:|
|Routed at 251b391|200|103|0|0|
|Deepest first|23|5|1,420|1,075|
|Mixed with path-bound proximal fraction|122|62|0|0|
|Shared pool capacity|24|17|1,337|90|
|Brune storage|28|26|32|0|
|Transverse sections|16|16|0|0|

The shared rule tries to retain suspended load anywhere with available room. It refills the plateau. The [Brune relation as printed by Lewis et al.](https://researchonline.jcu.edu.au/32193/1/Calculating%20sediment%20trapping%20efficiencies%20for%20reservoirs.pdf#page=2) was evaluated implicitly at remaining capacity. It still produced 1,338 connected near-flat centres on 548 at one metre. Both trials have been removed from the candidate solver.

The first transverse option applies the depth distribution twice. The river path determines how much load is available in a transverse section. The proximal share spreads across that section by depth, then the distal share settles over the connected pool by remaining depth. Sections are bands of equal eight-neighbour water distance from the nearest outlet, an approximation to cross-sections in irregular lakes. The code never transfers sediment between different spill stages. Inflow minus storage plus signed lateral exchange gives routed outflow. Relative pool-wide balance residuals summed across the parent grid stayed below 6 × 10⁻¹⁵ in each step.

Every original parent low leaves the screen, including the 16 in 548's southern crop and the two in 311's southwestern crop. Other sites do enter it. Of 16 remaining on each parent, 12 on 548 and 13 on 311 have lake sediment on top. The densest approximately 48 km square on the interior goes from 32 to eight lows on 548 and 51 to five on 311. The largest one-metre flat patch is 66 centres on 548 and four on 311. This is a substantial improvement with visible residual texture, not evidence that every lake bed is correct.

## Which fix drew the coast?

[Claude's coast sheet](shore.png) · [Shore measurements](shore.csv) · [Six sampled columns through the two-fix history](shore-history.csv)

The isolated projected-wetness check comes closest. No supported single change reproduces the final line. An unchanged parent and the same sequence of 149 regional steps were used throughout. The projected-wetness-only diagnostic computes projected spill for wetness and retains the old storage ceiling. The standard solver requires moving sills for that option. Both the independent diagnostic and the supported pair matter.

|311 finish|Overlap of newly emerged area|Distance from a fitted straight line, RMS km|
|---|---:|---:|
|Before|0%|4.90|
|Perpendicular rim sampling|0%|4.90|
|Prevent reverse incision|90.7%|1.99|
|Limit marine erosion to cover|0.3%|4.95|
|Move sills with ground|0.4%|4.91|
|Projected wetness alone, diagnostic|95.0%|0.60|
|Moving sills and projected wetness|86.2%|3.32|
|River and marine corrections together|72.5%|4.00|
|All five|100%|0.42|
|Real Canterbury Bight| |0.70|

Overlap is intersection over union with newly positive cells in rows 180–399, columns 670–799. All five add 4,728 km² there versus baseline. The straightness check follows the eastern zero crossing of the largest connected landmass across rows 180–280, excluding offshore islands. It fits perpendicular distances, with linear subcell interpolation. Real South Island rows 235–299 give a comparable reach of 72 km versus 75 km here. These were selected to inspect the observed reaches. They do not estimate a population frequency.

On the river-plus-marine run at row 235, column 730, loose cover increases from 422 to 731 m. Cumulative basement removal stays constant. The surface rises from −19 to +2 m despite downward motion. That example demonstrates sediment building out over a sinking bed. The complete five-fix run ends near +48 m at that sampled column. The paired trace cannot assign the entire five-fix difference to one flux.

[Te Ara describes the Canterbury Bight](https://teara.govt.nz/en/photograph/10279/the-canterbury-bight) as a long shingle coast fed by rivers draining the Southern Alps. Long continuous exposed beaches also occur at [the Coorong](https://www.environment.sa.gov.au/goodliving/posts/2020/07/interesting-sa-beaches). At map scale the long sweep is plausible. At the cell scale the five-fix coast is unusually smooth. Mean absolute second difference perpendicular to the fitted line is 97 m here versus 583 m on the Canterbury sample. This depends on raster orientation and source resolution. The game routes material down the shelf and relaxes loose cover. It has no directional surf or alongshore wave transport to validate this as a realistic beach planform.
