# An active ocean coast and an older inland belt

[Claude's sheet](lands.png) · [All lands](lands.csv) · [Episode and rate sources](SOURCES.md) · [Pre-growth choices](LOCK.md) · [Step checks](steps.csv) · [Deep lows](pits.csv)

## What runs

The normal past setting now draws one horizontal shortening allowance per land. A dedicated named stream keeps it independent of fault geometry. Every active thrust shares that allowance with the others at a section. The older simple collision setting uses its own elliptical tip taper for the same calculation. For nonparallel fronts the previous conservative upper bound still applies. The only uncapped bypass is the explicitly named research control. The upper endpoints 5, 10, 13 and 19 mm/yr come from four transects. Giving the four equal probability is a sampling convention. Geological averages are proxies for a ceiling.

The new JavaScript history module is a small, separately selectable setting. It draws an older sequence and a younger margin independently. The setting rotates both into a local coastal frame and reuses the inherited inland structure across contraction pulses. The arc follows the coast. The back-arc extension and any inversion share their own trace. The inherited basement, faults, crustal movement, climate and erosion continue to operate. The automatic extra failed rift is omitted in this setting because the history specifies extension. Outside river lists come from the existing Mexican and Honshu active-margin donors, which include windows with no large incoming river. The source selection is independent of how the grown country looks.

The dated groups keep their internal spacing. This gives 20 possible calendar pairings before geometry, cap, erosion and climate. It is a small library of linked episodes. It does not reconstruct a plate history, infer transition probabilities, fit a regional angle distribution or simulate moving plates. The sampled belt and shore axes are parallel by design. Lateral migration within each inland sequence is simplified to reuse of one trace. Ongoing arc forcing need not guarantee a visible coastline or volcano at the end.

## Independent checks

The three regions reserved at 5bbd908 were excluded from the event and rate tables. These are coverage checks on the proposed history rules, not validation against three finished landscapes.

| Held-out belt | Observation vs construction records | Sequence coverage |
|---|---|---|
| Central Pyrenees | 51 Myr of shortening versus 30–50 summed active Myr | Multiple pulses are possible. The generator lacks an explicit distributed-to-localized shortening transition. |
| Northern Taiwan | At least 6.5 Myr of ongoing collision, below the completed inland durations so far | Arc followed by active arc–continent collision is outside this setting. The recent onset alone cannot predict total duration. |
| Cascades | Established by 35 Ma, within the 2–52 Ma volcanic onset range | Sustained arc activity is possible. Chronology alone cannot validate arc migration. |

The two inland records from western North America also share regional tectonic context. The small collection is neither independent worldwide sampling nor a probability model.

## Lake decision

Adopt the corrected transverse geometry in parent and regional growth here. The control is the actual e122883 treatment on capped 16. That treatment already includes the settling and pool rules. We changed only how it constructs sections. Every move in its old eight-neighbour flood cost one. Cells equally far from the outlet lay on squares, and integer distance bands stamped those squares into sediment layers.

With an isolated load 40 cells east of a drain, the former rule puts as much excess material 40 east and 40 north as at the load itself. At 32 east and 24 north, the same true distance as the load, it puts none. The replacement solves approximate travel distance through the wetted pool by fast marching, then splits both incoming load and capacity between neighbouring connected sections. The square corner now receives no excess, while the equal-radius point receives 60% of the axial value. This residual difference shows grid error remains. There is no terrain blur or added noise. The original share of fine sediment, capacity limit and settling speed are unchanged. A hundred randomized masks passed mass, capacity, separated-pool and lateral accounting checks.

At 604 m, compare x 630–790 and y 100–270 inclusive to equal 161 × 171 windows, using two exposed former lake beds and central crops of three plains. Real salt flats include surrounding uplands. These are checks on the geometry of steps, not a freshwater sediment calibration. A straight step is a run of adjacent, same-sign cross-cell jumps at one row or column, each locally maximal in absolute size across its profile. Ties count just once. The weighted length is the mean length seen by a random step edge. The alignment field is mean cosine of four times gradient direction over nonzero gradients. It misses the old problem because most slopes are not part of a step.

| Window | Longest step, cells | Weighted length | Largest patch within 3 m, centres |
|---|---:|---:|---:|
| Former sections | 143 | 12.56 | 410 |
| Revised sections | 18 | 2.49 | 1,589 |
| Bonneville | 34 | 3.46 | 2,585 |
| Uyuni | 11 | 1.92 | 17,802 |
| Poland | 14 | 2.85 | 203 |
| Pampas | 13 | 2.10 | 16,561 |
| North China | 9 | 1.86 | 17,873 |

The flatness column counts connected centres with local 3 × 3 elevation spread at most 3 m. A patch may slope over its length. No flatness cutoff was used for acceptance. The original routed-only rule left 199 deep isolated lows in the window and 1,023 in the whole frame. Both transverse versions leave zero in the window. The revised version leaves 269 elsewhere versus 245 previously. This is a regression on that broad screen, which includes real closed depressions. The [prior screen definition](../belt/README.md) is unchanged. Full regrowth includes changes to the inherited landscape and downstream routing.

## Reproduction

From this worktree, run bash margin/fixture.sh, node margin/check.mjs and node trial/check.mjs. The old paired rate output matches belt/budget.csv. Of 64 ordinary seeds exercised, 12 generated collisions. All used the cap, and all four distinct rates occurred in the sample. On the six new seeds 31,856 sampled section and time pairs had their requested shortening reduced. The budget assertion covered 60 positions at each of 800 times per seed.

Growth used one sequential worker on Akihabara Windows with Node 22.14.0. Only the tracked minimal snapshots assembled by margin/snapshot.sh were sent. Control fleet-57aaa23604a04a24 at 887e723df95509fa7565401cf45f819fe61ebe24 ran the corrected lake rule on 16 before changing the history generator. Maximum native height accounting error was below 6 × 10⁻¹¹ m. The previous baseline was fleet-0c710a38634b41ac on the same machine. Growth fleet-b09eeefdf6444b38 at dee9679f48882ba16ab2e05a9dfa7850e719a683 runs node margin/grow.mjs. Each child starts from the beginning. The clock and finite raster assertions are mandatory. The optional list command prints histories without growth.

Fetch each Fleet archive into margin/raw and run python margin/fetch.py JOB. Run margin/beds.py with the existing comparison environment. Use adjacent 19-time and 20-belt reference rasters, copying 19-time/travel/raw/poland.h unchanged into margin/raw. Run margin/measure.py and margin/plate.py. The renderer uses the common 16-lakes shading helpers. No terrain selection, travel ranking or height tuning. Ruggedness is the fraction of complete 8 × 8 blocks with over 60% land and at least 600 m of dry elevation range. Each displayed 604 m cell averages nine raster samples. The last four rows do not enter the block measure.

## Finished maps

All six ran to completion and matched their saved schedules. [Ledger](ledger.json) · [Raster hashes](sha256.txt). No seed was replaced. The repeated inland sequence on the first four and the shared dates on 2101 and 2104 are genuine draws. Both Izu–Bonin combinations reached about 17.4% rugged blocks. None reached central Mexico (18.79%), Japan (29.03%) or Afghanistan (47.16%). A high peak can sit in a mostly gentle land, particularly on 2101. The drawn histories still produce conspicuous parallel strips, rows of cones and angular edges, especially on 2106.

The enlarged floor also shows a limitation that the straight-run test misses. The square corners disappeared but faint curved bands remain around the outlet. The real salt flats look smoother. The corrected distance is an improvement to grid geometry, not a complete validation of deposition across a lake. No second treatment or post-growth smoothing was applied.
