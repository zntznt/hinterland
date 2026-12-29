# Where the histories separate

**Decision.** Keep the numerical experiments opt-in. We can reproduce
early divergence with the sea solver, outlet cutting, lithology updates
and new flexural feedback all excluded. Rerouting amplifies it. Separately,
marine transport can strip basement through sediment that is too thin to
supply the transfer. Fixing that error in an experiment leaves the early
divergence in place.

## Recorder

Each member of a pair begins from the same coarse terrain, incoming
supplies and geological history. Newton, forward incision, projected
wetness and moving sills are enabled for fine evolution. Compare one
versus two subdivisions of each of the first 30 fine intervals, with
the same random epoch for a given interval. Keep the subsequent 119
sea-level intervals at one step each. Recompute the river graph and
shore on every step. Keep flexure on the original interval cadence.

The observer samples the live arrays without calling the model.
Its bed identity at every subdivision is

    end − initial = vertical displacement + river and lake exchange
                    + slope limiting + outlet incision + marine change.

Within an epoch, accumulate these terms over the subdivisions. Require
closure to 1e-7 m per cell. The maps show the two-step total minus the
one-step total for each process. Add the inherited difference in
starting height to reconstruct the difference in final height.
Components are paired differences and can cancel. They do not by
themselves establish causality.

Start-of-epoch routing is compared separately from the last solve's
receiver, ocean and lake masks. In a two-step run that last routing
decision sees an extra half-interval of evolution. The masks represent
solver classifications, not recomputed final hydrology. At the end of
the run we record the links immediately before and after final routing,
then again after calling water once. Calling it while recording earlier
epochs would itself affect channel memory.

The 3,020 m controls matched SHA-256 digests of serialized saved state,
downstream links, discharge and ledgers, plus the post-hydrology lake,
flow, runoff, links and channel memory with and without observation.
This passed for both seeds and both step counts under the original and
combined marine rules. These digests cover the listed outputs only.

## First interval controls at 604 m

Replay from the initial fine state using a fork per treatment. Hold
the external boundary openings, runoff and rock coefficients fixed.
Divide the original vertical displacement evenly. Stop after the
river and slope update. The mobile case also recomputes flood
connectivity, fill, discharge and channel choices on the second solve.

| Seed | Two half steps vs one | Changed links | Mean absolute bed difference | Largest | Cells over 1 m |
|---|---|---:|---:|---:|---:|
| 311 | Fixed | 0 | 0.187 m | 209.71 m | 13,869 |
| 311 | Recomputed | 35,278 | 0.381 m | 318.16 m | 22,498 |
| 548 | Fixed | 0 | 0.674 m | 484.43 m | 53,717 |
| 548 | Recomputed | 62,096 | 1.293 m | 1,161.18 m | 78,553 |

These are whole computational grids including margins. Holding links
still recomputes fill on them using a small gradient, changes lake
classification, and updates the bed and supply. The experiment does
not single out one of those mechanisms. The earlier [pulse study](pulse.md)
shows why a single sensitive lake cell can also respond in the opposite
direction. The next isolated control should fix the flat treatment and
separate the ocean flood from channel switching.

## Two ways to remove nonexistent sediment

1. The implicit marine smoothing pass checks a donor's cap against
   one metre but can then send more than its entire cover. Two wet
   gates 100 m apart in elevation, 604 m apart horizontally and a
   1,000-year step suffice. With 2 m available, the donor loses
   31.094 m. Net volume closes to 2e-9 m³.
2. With smoothing disabled, a wave pass cuts against an earlier
   estimate of deposition. The last estimate can shrink. In a
   twelve-cell manufactured shelf with no supplied material, the
   discrepancy is 0.000261 m. Recomputing the exported load after
   bounding that cut eliminates the discrepancy in this fixture.

The experimental creep rule retains the implicit solution on safe
connected segments. Elsewhere it reconstructs face transfers, reducing
both outgoing transfers proportionally when necessary. Material received
during that axis sweep becomes available on the next sweep. The second
rule bounds the wave cut by old cover plus accepted new deposition and
subtracts any reduction from the load passed downstream. Neither rule
calibrates the rate or guarantees a realistic coastal profile.

### Basement removed during marine settlement, km³

| Seed | Subdivisions | Original | Creep only | Both limits |
|---|---:|---:|---:|---:|
| 311 | 1 | 102.261 | 0.08559 | <1e-12 |
| 311 | 2 | 78.698 | 0.02692 | <1e-12 |
| 548 | 1 | 17.370 | 0.01952 | <1e-12 |
| 548 | 2 | 18.507 | 0.10256 | <1e-12 |

These totals sum changes in the basement removal counter during fine
marine settlement on the 3,020 m grid. The handoff is unchanged. We
also measured bed loss beyond the exposed cap. With both limits no
cell exceeded the cap by more than one micrometre. The largest
first-epoch discrepancies, 320.73 m and 294.58 m, persisted. The
limits can alter later geography, so these comparisons do not assign
fixed percentages of damage to the two mechanisms. No production
behavior or coarse marine rules have been switched over.

### The 604 m check

Across the first five fine intervals, the one-step and two-step
runs respectively removed 4.48 and 4.07 km³ of basement during
marine settlement on seed 311. Seed 548 lost 13.32 and 16.63 km³.
Both limits together reduced every one of those totals below
1e-12 km³. The first interval's maximum absolute terrain differences
remained 318.16 m on seed 311 and 1,161.18 m on seed 548. Applied
displacement matched during the first four intervals. New bending
first affected the fifth. The largest first-interval outlet cut
difference was under 0.002 m. The hillslope term reached 702.64 m
on seed 548, so a follow-up needs to distinguish slope collapse
from its river trigger.

### What the final map changes

At 3,020 m with the original marine treatment, the extra call to
water changed 684 receivers on seed 311 and 2,391 on seed 548 in
the one-step runs. Comparing one and two subdivisions, the number
of different receivers changed from 3,791 to 3,865 on seed 311
and 7,166 to 7,241 on seed 548 between the final geological solve
and the displayed hydrology. Those counts include margins. Final
hydrology changes the measurement, but substantial differences are
already present before it runs.

## Does the edge decide the geography?

Yes, in some places. The playable sheet measures 483.2 × 302 km.
The coarse 1,500 m grid extends about 78 km on each side. The finer
domain normally extends 30 km. The 1,024 km weather grid copies and
tapers terrain outside its source grid. It is not a simulated continent.

The coarse world supplies terrain, stratigraphy, incoming water and
sediment. Fine ocean gates are seeded only at the rim using initial
height and coarse ocean membership. Refreshing the shore adjusts
eligible river exits. Routing separately flood-fills connected ocean
from the gates. The rim can also suppress uplift. The world outside
the coarse domain is represented by assumptions about exits, ocean
and shelf continuation.

### Move the south boundary

Extend the detailed grid by 15.1 or 30.2 km to the south. Keep the
same seed, coarse handoff, visible rectangle, cell positions and grid
width. Compare the same visible cell indices, with a direct check on
coordinates. Starting elevations agree exactly at both resolutions.
At 604 m the visible mask contains 399,999 cells. These are first
interval results, with receiver choices from the first solve and
the bed after its marine pass.

| Seed | Extra south margin | Changed receivers | Visible cells differing by >1 m | Maximum | Mean absolute difference |
|---|---:|---:|---:|---:|---:|
| 311 | 15.1 km | 0 | 12,435 | 136.42 m | 0.171 m |
| 311 | 30.2 km | 10,508 | 14,093 | 316.07 m | 0.234 m |
| 548 | 15.1 km | 0 | 107 | 125.41 m | 0.014 m |
| 548 | 30.2 km | 0 | 199 | 124.86 m | 0.023 m |

The visible connected-ocean mask does not change on the first solve.
Identical receiver choices can accompany different bed changes.
Extending the domain changes the contributing landscape, coarse-to-fine
handoff, outlet positions, weather inputs and marine domain together.
A changed result therefore measures sensitivity to this combination.
It does not prove that a particular visible river is artificial.
The test moves one edge only. Adding columns would currently change
the row-major random keys of overlapping cells.

At 3,020 m spacing we completed the fine history on each extended
domain. The visible grid contains 16,000 cells. Overlap is the
intersection of the two final lake masks divided by their union.
Each comparison uses the original 30 km margin as its reference.

| Seed | South margin | Final visible lake water km³ | Lake overlap | Changed final receivers |
|---|---:|---:|---:|---:|
| 311 | 30.0 km | 533.05 | 100% | 0 |
| 311 | 45.1 km | 444.00 | 46.0% | 1,404 |
| 311 | 60.2 km | 623.55 | 48.0% | 978 |
| 548 | 30.0 km | 3,374.70 | 100% | 0 |
| 548 | 45.1 km | 1,352.18 | 22.4% | 5,046 |
| 548 | 60.2 km | 2,525.36 | 69.5% | 3,912 |

The direction of change is not monotonic. A larger buffer alone
has yet to demonstrate convergence. The coarser results do not
predict the magnitude of a full-history 604 m margin change.

### Proposed regional model

Preserve the playable sheet as a crop. Simulate enough surrounding
terrain to include its contributing watersheds, their divides and
the receiving waters through the controlling sill, strait or shelf.
Allow an island, a continental coast and an inland basin to emerge
from the same regional representation. A water ring imposed at every
map edge would guarantee artificial exits for some regions.

The current case uses one prescribed marine level and the same wave
parameters for ocean-connected cells. Final hydrology already treats
some depressions as evaporation-limited lakes. A logical next step
is to label connected water components and retain their connections
as sea level changes.

- For open coasts, prescribe offshore level at the outer ocean.
  Measure open-water distance along the wind and depth across
  the shelf. [NOAA explains how fetch affects waves](https://noaa.gov/jetstream/ocean/waves).
- For a sheltered sea, preserve the actual connection and sill to
  the larger ocean. A shallow strait can be exposed by falling water.
  Distinguish exposed and sheltered coasts by geometry. The geographic
  [name alone](https://oceanservice.noaa.gov/facts/oceanorsea.html)
  does not specify a wave or exchange rate.
- For a closed basin, evolve storage from inflow, precipitation,
  evaporation and seepage up to the spill elevation. The [USGS
  Great Salt Lake example](https://eros.usgs.gov/earthshots/great-salt-lake-utah)
  illustrates the distinction between terminal drainage and a basin
  with a sustained marine connection.

Before scaling up, preserve random choices by world coordinates,
match incoming supply at a common interior transect, and repeat the
margin experiment on every side. Look for stability of lake outlets,
river profiles, shoreline and sediment delivery as the domain grows.
Do not select a halo size solely because it produces a pleasing coast.

## Reproduction and review

Run these jobs one at a time from the worktree. The commands grow
the initial coarse terrain from seed. The reported runs reused the
existing seed-specific coarse checkpoints on Mac arm64 Node 26.15.1.
No changes are made to production settings.

    ATLAS=atlas ../slot.sh node tools/world/divergence.mjs 3020 149 --verify > epochs.jsonl
    ../slot.sh node tools/world/divergence.mjs 3020 149 --creep > limited.jsonl
    ../slot.sh node tools/world/divergence.mjs 3020 149 --limit --verify > both.jsonl
    ../slot.sh node tools/world/divergence.mjs 604 5 > early.jsonl
    ../slot.sh node tools/world/divergence.mjs 604 5 --limit > early-both.jsonl
    ../slot.sh node tools/world/first-interval.mjs 604 > first.jsonl
    ../slot.sh node tools/world/border-study.mjs 3020 > borders.jsonl
    ../slot.sh node tools/world/border-study.mjs 604 --first > borders604.jsonl
    node tools/world/divergence-check.mjs .
    node tools/world/marine-probe.mjs

The [archived measurements](divergence-data) use the same filenames.
The original records predate the final option names. An absent
marineLimit means the original rule unless limitCreep is true.
Run the checker without arguments to verify the archive. It checks
recorded assertions and continuity. To repeat the actual comparison
of instrumented and uninstrumented digests, use the --verify runs.

[Claude’s interactive atlas](../../tools/world/divergence.html)
accepts the JSON files generated by the first command. It shows
12 selected epochs rather than every step. Browser tests loaded both
real datasets in Chrome at 1,440, 820 and 390 px, changed process and
mask selection, moved to epoch 149 and checked the history table.
Claude reviewed screenshots before refining the layout. The reader
is offline. Use full range to see the largest discrepancies.

The independent baseline audits cover [drainage](divergence-data/drainage-audit.md),
[sediment](divergence-data/marine-audit.md) and [loading](divergence-data/loading-audit.md).
The original creep case fails the optional --strict check by design.
The ordinary marine probe compares both behaviors and checks
conservation and donor bounds, including two-axis smoothing.

Fleet job `fleet-02c66f4d141c4292` on Windows 11 x64 passed the
isolated marine, nonlinear and transport fixtures at revision
`500125be7b37`, input SHA256
`d59b99c6939dcf75dd8fd4425f2d00ee51828e4b71c99940c05acae741bcc7ec`.
It did not regenerate the worlds.
