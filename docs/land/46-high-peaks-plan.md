# 46 Why the high peaks are too high: evidence, three explanations, and a test plan

28 December 2026. Source review and arithmetic on files already on disk. Nothing was built, grown, painted or downloaded. The five comparison maps, the QGIS project and all branches are unchanged. Sheet stays 483 x 302 km.

Marks: **[M]** measured here from our files; **[S]** read in our source code; **[R]** from an earlier report; **[G]** general knowledge, to be sourced before use.

## 1. Two corrections

1. **The peaks are not dry.** I said they were nearly rainless. On the finished maps the 300 highest cells of land 13 get a middle value of 26.6 m of rain a year, and land 11 gets 4.7 m. No ground in the upper half of either land's heights gets under 50 mm [M]. The one rainless needle I traced sat on the model's lowest allowed runoff (1 mm a year) during growth, when the weather was up to 12 million years old [M, S].
2. **"Glaciers will fix it" was not shown.** It is one explanation of three, and not the best supported.

## 2. The evidence

| Frame | Top, m | Highest 35 km mean, m | Rise from lowest ground within 10 km, highest 300 cells, m | Middle slope of high ground at 604 m cells |
|---|---|---|---|---|
| 12 real regions, range | 2,236 to 5,601 | 1,355 to 3,046 | 1,341 to 2,689 | 3 to 18 degrees |
| Land 13 | 14,075 | 6,646 | **7,588** | **31** |
| Land 11 | 7,950 | 4,510 | **4,977** | **28** |
| Land 14 | 4,518 | 3,117 | 2,251 | 13 |
| Land 15 | 3,256 | 2,432 | 1,363 | 9 |
| Land 12 | 1,626 | 520 | 1,038 | 10 |

All [M]. "High ground" is above 60% of the frame's top. Only 11 and 13 fail; 12, 14 and 15 do not, and any cure must leave them alone.

**Drawn rise of the active belt, mm a year, belt mean and near-top value [M]:** land 13: 1.70 and 13.7; land 11: 1.25 and 7.2; land 14: 0.20; land 12: 0.14; land 15: 0.07. The two failures are the two fast lands. The real middle value is 0.59, spread s 0.95 [R 45], so 1.70 is an ordinary draw, about one spread above the middle.

**Assumptions in the source that matter**

| Assumption | Where | Problem |
|---|---|---|
| Ground stands up to 32 degrees between neighbouring cells | `lem.mjs` STAND | 32 degrees is a hillside angle. Our cells are 1,500 and 604 m. In the 12 real regions, slope at 604 m is 3 to 18 degrees and drops by about a third each time the cell doubles [M] |
| Belt rise = measured erosion, 0.59 mm a year | `settings.mjs` lift | That figure includes glaciated belts; report 45 says use 0.35 if ice is modelled separately |
| Rise stops when a belt's broad height reaches the pushing force, about 5,100 m | `land.mjs` room | Land 13 has a 35 km mean of 6,646 m, so something gets past it |
| Weather redone 8 times a run | `land.mjs` sky | Every 8 to 17 million years, while a belt lives 25 |
| Snow and ice run off as water | `climate.mjs`, `lem.mjs` | Rivers cut ground at -28 C |
| Rain has no ceiling with height | `climate.mjs` | Up to 42 m a year on land 13; the wettest places on Earth get about 12 [G] |

## 3. Three explanations

**A. Slopes are judged at the wrong size (best supported).** The landslide rule lets whole cells stand at a hillside's angle. High ground in 11 and 13 sits at or near that limit, so a peak's height is just 32 degrees times the distance to a valley.
- *Predicts:* most high cells sit at the limit; peak relief changes with cell size; it is just as wrong on fast-rising ground with no snow.
- *Would be wrong if:* halving the cell leaves peak relief unchanged to within the difference the two-size check already finds.

**B. Too much rock is pushed up.** The rise includes work done by ice, is stacked up to 8 times the belt mean at single points, and leaks past the force limit.
- *Predicts:* excess follows local rise, with or without snow. River relief should go as rise to the power 1/2.3, so using 0.35 for 0.59 lowers it by about 21%.
- *Would be wrong if:* a 21% cut in river relief is all it gives. Land 13 would still be near 11 km, so **B cannot be the whole answer alone** unless the leak is most of it.

**C. No glaciers.** Ice wears down ground above the snow line.
- *Predicts:* excess only above the snow line, whatever the rise, and none below it.
- *For:* relief is larger where snow is kept (land 13: 3,594 m against 1,209 m without). Tops stand far above the model's typical kept-snow height, by about 9.0 km (13) and 5.4 km (11). In the real frames where our climate data gives a usable line, tops stand at most about 1 km above it (northern Italy 965 m, Caucasus 901 m).
- *Against:* height, rise and snow all go together here, so that is not proof. Ice cannot explain slopes at the limit on snow-free ground.
- *Would be wrong if:* ground of equal rise is equally too steep above and below the snow line.
- *Weak point:* published ice wear laws differ 35 times at 10 m a year of sliding [R 22]. With that much room, ice could be tuned to fix anything. That is why it goes last.

**Confounder: the weather.** Too much rain on peaks makes rivers cut *harder*, so fixing it will probably make peaks *higher*. It must be switched separately, never bundled with a cure.

## 4. Test plan

**Rules**
- No height cap, no rescaling of heights, no number chosen because it makes a peak look right.
- One change at a time. Predictions above are fixed before running.
- Real regions are a check, never a target typed into the model.

**Reference regions and their jobs**

| Job | Regions |
|---|---|
| Set the slope-against-cell-size relation | Pyrenees, Provence and Alps, Taurus, Oregon, central Mexico, Aegean |
| Held back, looked at once at the end | Northern Italy, Caucasus, South Island, High Atlas |
| **Negative controls, no ice wanted** | Central Greece and the Aegean: tops are 2.0 and 2.6 km *below* their snow line. Western Cape: low, no usable line |
| **Negative controls in the model** | Lands 12 and 15, and land 14's ground below the snow line |
| Separates ice from rise | High Atlas: 4,008 m and only about 650 mm of rain in its high tenth. If only ice kept mountains low, dry ranges like it should be the ones that run away. Needs a sourced ice history first |

**Steps, cheapest first**

1. **No growing (free).** On the present files, match cells of equal rise and rock above and below the snow line, and compare slope and relief. Count cells at the 32 degree limit. *Same excess on both sides: C is not the main cause. Excess only above: A and B are not.*
2. **Find the leak.** Log broad height, rise allowed and unheld rise at land 13's highest block. *If the limit holds during growth, the leak is in the finishing pass or in ground coming back up as it wears.*
3. **Cell size.** Land 13 and land 15 at two cell sizes, nothing else changed. *Tests A.*
4. **Slope rule by size.** Replace the single angle with the relation measured on the first group. It must be stated for any cell size, not fitted to ours.
5. **Rise.** 0.35 in place of 0.59, only in a version meant to have ice.
6. **Weather.** Redo it more often, on its own. Results should settle as it gets more frequent; if they do not, no later test can be trusted.
7. **Ice, only if needed.** Build it only if excess remains after 3 to 6 *and* step 1's pattern, repeated, puts it above the snow line. Run the lowest and highest published wear laws. If the verdict depends on which is used, report that it is undecided.

**Pass**
- Lands 11 and 13 fall inside the spread of the real regions for relief within 10 km, slope at 604 m and highest 35 km mean, *including* the held-back four.
- Negative controls change by no more than the two-size check's own difference.
- Rock is still accounted for (`mass.mjs`).

**Fail, and stop:** the cure lowers lands 12 or 15 as well (it is a cap in disguise); it works at one cell size only; or it needs a value outside its published range.

**Cost when allowed:** steps 1 and 2 are minutes. Steps 3 to 6 are about 12 growths of 1.5 to 3 minutes, one at a time, no painting.

## 5. Limits of this note

- **Snow lines** come from one straight fit of summer warmth against height per frame. It fails where coast and inland are mixed: High Atlas, Western Cape and Oregon gave cooling of only 1.4 to 2.0 C per km, so their lines are not used. They are also today's lines; ice-age lines were lower.
- **Twelve real frames** were picked for variety, mostly in active country. None holds a belt as fast or high as the Himalaya, so the range may be too strict for a truly fast belt. Such a frame would need a new download, not asked for here.
- **Real slopes** come from tiles of about 430 m, so the relation cannot be checked below 604 m.
- **Five lands** are five draws. Two failures is a small count.
- `grid_10min_pre.dat.gz` on disk is cut short (it stops at 29 S). `pre.gz` was used instead. I have not checked whether anything earlier read the short file.

## 6. Recommendation

Do steps 1 and 2 first. Do not build glaciers yet: the evidence favours A, with B adding to it. Glaciers are still worth having later for wide valleys, but on their own evidence, not as a cure for these peaks.

## 7. Results of steps 1 and 2 (28 December 2026)

Run in scratch copies; `13-land`, the five maps and the QGIS project are unchanged. Land 13 regrown here matched the frozen map exactly.

**Step 2, the leak: found.** The fine finishing pass (5% of the history, 4.9 My for land 13) froze the "push left" value from growth and never let the crust bend. With both rules kept, recomputed as often as in growth:

| Land | | Top, m | Highest 35 km mean, m | Rise within 10 km, highest 300 cells, m |
|---|---|---|---|---|
| 13 | before the pass | 10,009 | 5,517 | 6,832 |
| | as is | 14,037 | 7,034 | 7,786 |
| | push rule only | 8,937 | 5,344 | 5,918 |
| | sinking only | 13,838 | 6,944 | 7,776 |
| | **both** | **9,036** | **5,353** | **6,144** |
| 11 | as is | 8,303 | 4,417 | 5,009 |
| | **both** | **6,740** | **3,849** | **4,309** |
| 12 control | as is > both | 1,748 > 1,765 | 894 > 880 | 1,213 > 1,198 |
| 15 control | as is > both | 3,359 > 3,266 | 2,544 > 2,437 | 1,516 > 1,499 |
| 14 | as is > both | 4,917 > 5,115 | 3,185 > 3,090 | 2,827 > 2,929 |

The push rule does nearly all of it. Controls move by 1 to 4%, so it is not a cap in disguise. It is not enough: 13 and 11 still fail all three measures. (Figures are cell values; section 2 used the smoothed map raster, hence 14,037 against 14,075 and 8,303 against 7,950.)

**Step 1, snow: undecided.** At equal rise and rock, land 13's snow-kept ground is oftener at the 32 degree limit (rise 1 to 2 mm a year: 81% against 45%). But snow-kept ground is also the highest ground, so this sorts by the thing being explained. It neither clears nor convicts C.

**Explanation A, restated.** Section 2 used the middle gradient of high ground, which hides steep cells. Measured as the model measures it (steepest drop to a neighbour, 604 m), real high ground over 30 degrees is: South Island 38%, Caucasus 28%, northern Italy 21%, others 0.4 to 16%. So real cells this size do reach 32 degrees, and "32 degrees is only a hillside angle" was too strong. What is wrong is how far such slopes run unbroken: in 13 and 11, with the leak closed, 93% and 88% of the highest 300 cells sit at the limit, above valley floors at only 1.8 and 1.7 km. (This looked at three of the four held-back regions for slope, so they are no longer unseen for that measure.)

**Also found.** The same land on two machines differs by 431 m on average, place by place, for land 13, though top, broad height and relief agree within 1%. Tiny rounding differences move valleys. Compare lands by their statistics, not place by place. Rain on land 13's highest cells is still absurd (middle 20 m a year) and stays a separate fault.

**Next:** put the push and sinking rules into the fine pass, then step 3 (land 13 and land 15 at two cell sizes).

**Step 3, cell size: not the cause.** Growth at 1,500, 1,000 or 750 m and the fine pass at 604, 402 or 302 m give land 13 a top of 8,730 to 9,596 m and land 15 one of 3,266 to 3,647 m, with no trend downward for 13. Explanation A in its cell-size form is wrong. Peaks are parked here by agreement: maps first, then rain, which may change them.

## 8. Straight edges (28 December 2026)

Cause: the `breaks` events. Fault lines wiggled at one size only, slip followed an ellipse and so stopped short at the tips, and breaks of one age crossed freely. Now: wiggles at every size with exponent 0.8 (Candela 2009, 2012; the width at the longest wiggle is still a gap), slip fades evenly to the tips (Manighetti 2001, Afar normal faults; also used for thrusts, which that study does not cover), and breaks of one age do not cross. Maps in `lands-3`.

## 9. Rain and snow (28 December 2026)

On real ground the rain model was already about right at the top end (South Island 12.8 m a year at its wettest 4 km square). It ran wild only on my taller mountains, because slopes at 5 km counted as if the air there were as wet as at the sea. Now a slope counts by e^(-h/Hw), with Hw the vapour depth the model already works out, and water lost to height is no longer counted again in the downwind budget. No new number.

| | Before | Now |
|---|---|---|
| Western Ghats, 147 gauges: correlation, mean error | 0.91, 374 mm | 0.90, 393 mm |
| Oregon, 87 gauges | 0.66, 560 mm | 0.67, 545 mm (plain mean: 444) |
| South Island terrain, wettest square | 12.8 m | 10.4 m |
| Land 13 terrain (lands-3), wettest square | 30.8 m | 14.9 m |

Snow counted all rain as snowfall. Now only the share that falls cold (half at 1.0 C, Jennings 2018; daily spread 4.5 C is a gap) is set against Ohmura's melt. Snow line at 4 m of rain: Oregon 1,860 to 2,300 m, New Zealand 1,920 to 2,920 m (probably too high now), tropics 4,280 to 4,780 m. Ohmura's law was fitted to total fall, so using snowfall alone leans towards too little snow.

Side effect, as section 3 warned: less rain up high lets some peaks grow. Land 14 rose from 4,845 to 5,920 m; land 13 fell from 9,243 to 8,438 m. Maps in `lands-4`.

## 10. Lakes and sea floor (28 December 2026)

**Lakes.** Faulted blocks sank whole regions, because dropping a block made no difference to the crust's weight. Now the plate answers every fault event: over wide country drops and climbs even out, over a width set by the plate stiffness already in use. The slight net sinking from thinned crust is left out. Lakes as share of land, lands-4 > lands-5: 11: 8.9 > 3.9%; 12: 17.4 > 7.9%; 13: 2.9 > 1.4%; 14: 0.8 > 0.4%; 15: 0.1 > 2.7% (one lagoon of 2,291 km2, less than a metre deep, 5 m above the sea).

**Sea floor.** Mud now creeps at 300 m2 a year (Ogooue delta: 0.1 to 1 km2 per thousand years, from two conference abstracts). Middle bump between neighbouring squares: 2.6 to 58 m > 0.1 to 0.4 m. While the ice-age sea is away the bared bed goes on creeping at the same rate, a guess: without it rivers piled 40 m ridges one square wide.

**Tried and thrown out:** spreading surplus river mud one channel deep at every step. It flattened the mountains and striped the map.

**New question:** seas are now mostly shallow (land 11 and 13: 95% or more under 200 m deep). Mud may fill them too fast, or too much of it stays on the sheet. Maps in `lands-5`.

## 11. Soils (28 December 2026)

`src/world/soil.mjs`: a monthly water account gives soil water and leaching; soil depth is soil made against wear; plant growth, tree cover and the wheat and maize ceilings follow from it (note 25). Checked in `tools/world/soil.mjs` on six real places: maize loses about half its ceiling from east to west Kansas (3.2 > 1.7 t/ha), Batumi leaches and Tbilisi does not, and ceilings lie above what farms got. Rothamsted wheat 3.9 (note 25 got 4.1).

Land 15's metre-deep lake is now marsh: still water shallower than reeds root (2 m, a gap) is not open water.

**Doubts.** Grain ceilings ignore slope, because no source was found for the steepest ground ploughed. Soil is made at one middle rate everywhere (.32 mm a year, measured range .05 to 2), so fast-wearing wet mountains probably show too much bare rock. Nitrogen is not in yet. Marsh is probably too wide: it is drawn from flat ground and slow water. Maps, and a QGIS project with 13 layers, in `lands-6`.

## 12. Ice age by the record, thrusts that end, and the real fault: everything stands too high (28 December 2026)

**Ice age.** 12 long steps replaced by 119 steps of 1,000 years on the published sea level record ([Spratt and Lisiecki 2016](https://cp.copernicus.org/articles/12/1079/2016/cp-12-1079-2016.pdf)). Rivers now change course about as often as real ones (centuries to millennia, [Jerolmack and Swenson 2007](https://data-ww3.ifremer.fr/BIB/Jerolmack_Swenson_GRL2007.pdf)); the stacked ridges on land 13's sea bed are gone. Three gap numbers removed.

**Thrusts.** Each kept its speed for 25 million years, so one place could rise 9 times the belt's mean, 240 km of rock on land 13. Now a thrust slips .03 L^.92 and is spent, and new ones take over. That law is for pulled-apart faults ([Lathrop and others 2022](https://www.frontiersin.org/articles/10.3389/feart.2022.907543/full); the .3 in its abstract disagrees with its own table and text). Single thrusts measured elsewhere slip 1% to 2.3% of their length, against about 1.2% from the law. Turns of about .5 to 2 million years follow. Fastest place now 2.5 times the mean; spread inside a belt .57, measured .75 (not fed in).

**Peaks:** land 13 still tops 8.6 km, 11 6.4 km. Uneven rise was not the main cause.

**Compared with the whole Earth.** Highest and mean height over 18 km squares, in windows the size of our map with 50 to 95% land (`scripts/beds/world.py`, `many.mjs`): 6,000 real windows, 24 made lands so far.

| | Made, 10/50/90% | Real, 10/50/90% |
|---|---|---|
| Mean height, m | 503 / 726 / 1,067 | 84 / 325 / 942 |
| Highest square, m | 1,636 / 2,831 / 4,537 | 305 / 1,146 / 2,727 |

Quiet lands alone have a middle mean of 589 m. Suspects, all numbers taken from unusually high places: starting height of the plateau (Brazil only), rise between belts (Colorado Plateau), and colliding or volcanic coasts on 60% of lands against 34% of real shores.

## 13. Land that sinks as well as rises, and belts held up by their own push (28 December 2026)

| Was | Now | Source |
|---|---|---|
| Land began on a plateau of 500 to 1,300 m (Brazil) | Begins at sea level, where its flat beds were laid | section 12 |
| Ground between belts only rose, 30 to 60 m a million years (Colorado Plateau) | Swells about 1,000 km wide, as much down as up, spread 453 m | [Hoggard and others 2016](https://researchportalplus.anu.edu.au/en/publications/global-dynamic-topography-observations-reveal-limited-influence-o/), [2017](https://agupubs.onlinelibrary.wiley.com/doi/10.1002/2016JB013457): 650 to 710 m under water |
| Sea level steady | Falls 170 m over the last 80 million years (range 85 to 270; New Jersey gives 75 to 110) | [Muller and others 2008](https://bibbase.org/network/publication/-dietmar-sdrolias-gaina-steinberger-heine-longtermsealevelfluctuationsdrivenbyoceanbasindynamics-2008) |
| Rivers leaving over land were pinned at the starting height | They cut their own way down; distance on to the sea is a gap, one sheet width | the model's river law |
| 60% of lands with an active coast | 34%, split 4 to 6 between meeting crusts and sea floor going under | note 22, areas; the 34% is still general knowledge |
| Every belt had Tibet's push | Each draws its own; 1 km of broad height for each TN/m | [Dielforder and Hampel 2021](https://doi.org/10.1029/2020JB020914), table 2. Meeting crusts 2.6 +- 1.4, independent of height; trench coasts worked out from relief, so partly circular |

**Against the Earth** (lands with 50 to 95% land; real: 6,000 windows)

| Middle value | First | Sinking land, 47 lands | Own push too, 11 lands | Real |
|---|---|---|---|---|
| Mean height, m | 726 | 341 | 385 | 326 |
| Upper tenth, m | 1,429 | 683 | 676 | 675 |
| Highest 18 km square, m | 2,831 | 1,486 | 1,430 | 1,146 |
| Same, one in ten above | 4,537 | 4,593 | 3,327 | 2,727 |
| Ground under 100 m, mean share | - | - | 13% | 29% |

**Still wrong.** Too little ground under 100 m. Likely reason: no river enters from outside the sheet, while the great real plains are built by rivers from far beyond an area this size. About two lands in three also have less than half land and must be passed over.

## 14. Rivers from beyond the edge (28 December 2026)

- **Which rivers:** water routed over the world's 10-minute heights (CRU CL 2.0), runoff by Turc 1954. World total 39,986 km3 a year; measured 37,000 to 40,000. 5,000 areas of our size and margin: one in twenty has no entering river over 5,000 km2; the middle one has 5. A land borrows the rivers of a real area with like warmth, rain and share of land. Script: `scripts/rivers-in.py`.
- **Their mud:** [Syvitski and Milliman 2007](https://website.whoi.edu/gfd/wp-content/uploads/sites/14/2018/10/syvitski__Milliman_2007_75324.pdf), eq. 7, 488 rivers, r2 .95, with dams, ice and farming taken out.
- **Where they enter:** over edges that face the fall of the land, likelier the more squarely they face it. No water leaves by those edges.
- **The sea step was wrong.** Waves and settling were solved one after the other; at steps of 700,000 years the waves carried off all that had settled. Now solved together, in shorter steps the more mud arrives (`tools/world/delta.mjs`: .85 kept against .85 and .87 in short steps). Every land grown before today had this fault.
- **Edges** can now sink under the sea or rise from it; before, 34% of land 303 lay dry below sea level.

**Still wrong**

- In lands with 70 to 95% land, 39% of entering rivers cross the sheet (real 55%); with 40 to 70% land, 23% (real 50%), counted on the starting ground only.
- River size and water are held steady through all time (gap).
- **Coasts are drowned hills.** The sea moves loose mud only. Real cliffs retreat: middle 2.9 cm a year in hard rock, 10 in medium, 23 in weak ([Premaillon and others 2018](https://esurf.copernicus.org/articles/6/651/2018/), 1,680 records).
- A large river makes growth take 2 to 4 minutes, not 1.
