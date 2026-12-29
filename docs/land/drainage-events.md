# When does a river change outlets?

This audit replays the first [lake refinement](lake-refinement.md) interval.
It uses 3,020 m cells, four sediment exchanges, a fixed random epoch and
the original boundary forcing. The simulator still evolves between samples.
No calculated switch time is an observed geological date.

## What the comparisons measure

The raw metric labels a catchment by the first terminal cell reached,
including the first marine cell. It is useful for tracking export locations.
It can badly exaggerate reorganization of rivers on land.

The coast-aware comparison follows the downstream links shared by both
routes. In downstream-first order, a path is shared to the coast if either
sample is already sea there, or both point to the same different cell with
that property. Each source is classified separately.

- A cell that crossed sea level and changed wetness is a shoreline change.
- A common dry source that still reaches the sea by exactly the same path
  up to the nearer shoreline, but now terminates elsewhere, counts as
  mouth migration.
- Remaining terminal or marine/land destination changes from common dry
  sources count toward the refinement trigger. A different dry path to
  another mouth in the same sea can count. A changed route that rejoins
  before the same terminal is invisible. This is not a river capture census.

The event controller tests the beginning, midpoint and end of each pair
of steps. It accepts only the two half steps or subdivides and recomputes
from the accepted state. Observations route a private fork to avoid consuming
channel memory. Sampling the midpoint catches some reversals but misses
events that reverse between samples. The thresholds count cells, not
independent rivers. Reported brackets describe differences between accepted
samples. They do not assume monotonic evolution within a bracket.

## Failed controls on seed 548

Turning off channel abandonment reduced the 512 vs 1,024 step terrain RMS
difference from 7.81 to 6.73 m but raised raw outlet disagreements from
340 to 479. One-step diversions matter, yet removing them leaves substantial
schedule sensitivity. Neither schedule is a calibrated reference.

Triggering on 1,000 raw terminal changes with ten bisection levels localized
the first large event to years 672–784. It increased accepted steps from 74
to 120 and worsened raw disagreements against 512 steps from 224 to 436.
The more expensive controller still passed its local 1 m RMS tests.

## Early events at finer resolution

Separate marches with 128, 32, 8 and 2 year steps all identify cell 266
as the first common dry source changing terminals. The finest brackets it
between years 102 and 104. Its receiver changes from 445 to 86 with zero
accumulated bed buildup at both ends. Only one source switches.

The first raw event involving at least 1,000 cells occurs between years
768 and 770 in the two-year march. Of 9,860 changes, 8,098 are common
paths to a moved mouth, 1,748 are shoreline transitions and 14 remain.
At 128 years per step, the corresponding remainder is 634. Sampling more
time at once bundles unrelated changes with a moving coastline.

## Does refinement work?

The test trigger is eight remaining source changes in either half, with
a maximum of seven subdivisions and 1 m local RMS. These are experimental
choices. The threshold is deliberately fixed across seeds. The table
compares final states against 1,024 uniform steps on the same seed.

| Seed | Rule | Accepted steps | Trial solves | Remaining outlet differences | Terrain RMS (m) |
|---|---|---:|---:|---:|---:|
| 548 | Local RMS | 74 | 183 | 380 | 10.59 |
| 548 | RMS and routes | 256 | 638 | 309 | 10.71 |
| 311 | Local RMS | 20 | 48 | 12,267 | 3.19 |
| 311 | RMS and routes | 110 | 273 | 4,366 | 3.79 |

The route trigger reduces disagreements on both seeds at a high cost.
On 548 every pair reached the limit. The schedule is effectively uniform
and costs more than running 512 fixed steps. Even 512 versus 1,024 leaves
312 and 4,428 remaining outlet differences respectively. All local RMS
tests passed, yet final terrain RMS worsened against 1,024 on both seeds.
Keep the controller diagnostic. No default generator or save changes.

## One-cell control

In the two-year trace the marine mask grows from 662 to 2,410 cells.
Keeping the year 770 surface and routing memory fixed except for restoring
cell 1318 from zero to its year 768 height (+0.1113 mm) returns the marine
count to 662. All 1,748 changed cells, about 15,942 km², lose marine
classification. This is numerical sensitivity at a 3,020 m grid spacing.
The number of decimal places in the control conveys no geological precision.

The gate flood in src/world/lem.mjs follows eight-connected terrain at
or below sea level. It has no exchange rate or water budget. A marine
mask change does not establish how fast a basin fills, how wet it was
before connection, or whether its water is salty. A next test should
separate connectivity from stored water and track flow through the sill.

## Replay

Generate both basin fixtures as in lake-refinement.md. From the repo root
run the following commands. Each archived JSON metadata file in switches/
records the Fleet job, snapshot, platform and exit code for its JSONL log.
Later trace modes add detail to earlier logs.

    node tools/world/lake-refine.mjs 548 0 fleet-results --events
    node tools/world/lake-refine.mjs 548 0 fleet-results --events --no-avulsion
    node tools/world/lake-refine.mjs 548 0 fleet-results --events --bracket
    node tools/world/lake-refine.mjs 548 0 fleet-results --events --trace
    node tools/world/lake-refine.mjs 548 0 fleet-results --events --trace --sill
    node tools/world/lake-refine.mjs 548 0 fleet-results --events --coast
    node tools/world/lake-refine.mjs 311 0 fleet-results --events --coast
    node tools/world/route-brackets-check.mjs
    node tools/world/route-archive-check.mjs
