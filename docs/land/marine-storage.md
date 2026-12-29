# Does an opening admit seawater?

Seed 548, [the first large shoreline change](drainage-events.md).
A connection at exactly sea level provides no head for inward surface
flow in this experiment. The river already supplies enough freshwater
to fill the pool. Retain the marine mask for *potential connectivity*.
Do not infer saltwater or a newly filled basin from that mask alone.

## Reconstruct the initial stock

Replay the same two-year steps from an empty grid. At each endpoint
through year 768 route local runoff plus imported water through the
existing depression storage calculation. Carry the retained stock by
location. No evaporation, seepage or feedback to incision. Maximum
absolute grid water imbalance per step was 0.059 m³ or less.

At year 770 raise cell 1318 back to its previous elevation on a copy.
The difference in sea masks identifies 1,748 cells. Sum their year 768
freshwater and use the year 770 bed for storage. Hand off that stock at
the opening without simulating the intervening two years of water flow.
The exact opening time within that bracket is unresolved. The replay
gives 1,419.485 km³ against a sea-level capacity of 1,419.475 km³.
The small excess stays in the pool. A constant 92.336 km³/yr enters
from the held-sill discharge. This treats the entire catchment supply as
reaching the pool even when upstream storage would change.

## Finite exchange

Sort equal-area bed cells and invert their cumulative stage-volume
curve. Assume a single level surface, vertical sides above sea level,
and complete mixing. These assumptions are especially weak during dry
starts. Separate low pockets can be filled together before they connect.
A surface above sea level cannot spread outside the supplied footprint.

For each side rate positive head H over the sill as
Q = width × √g × (2H/3)^(3/2) in m³/s. The ideal rectangular critical-flow
derivation is in the [USBR Water Measurement Manual, chapter 2](https://www.usbr.gov/tsc/techreferences/mands/wmm/WMM_3rd_2001.pdf#page=20).
Subtracting the two free ratings for submerged flow is our uncalibrated
closure. A backward Euler solve balances the river and net exchange at
the end stage. Each step admits or exports one net flux. Reversals within
a step are unresolved. Export carries the mixed ocean-origin fraction.
This tracer measures water provenance. No salt chemistry, density
circulation, tides, winds, sill erosion or crustal response are simulated.

## Forty-year controls

All widths and altered heads are sensitivity tests. Default effective
width is 500 m. The deeper control assumes an open passage down to −2 m
without excavating the digital terrain. A pulse holds the sea 3 m higher
for the first two years. Annual river supply remains fixed unless noted.
These are independent continuations from the captured geometry.

| Initial water and control | Years to 90% of sea-level volume | Marine input km³ | Marine stock at year 40 km³ |
|---|---:|---:|---:|
| Replayed, actual crest | 0 | 0 | 0 |
| Empty, actual crest | 13.84 | 0 | 0 |
| Replayed, deeper | 0 | 0 | 0 |
| Empty, deeper | 7.59 | 636.80 | 85.88 |
| Empty, deeper, 100 m wide | 11.88 | 199.16 | 40.71 |
| Empty, deeper, no river | 16.79 | 1,419.47 | 1,419.47 |
| Replayed, actual crest, pulse | 0 | 20.95 | 1.68 |
| Replayed, deeper, pulse | 0 | 24.50 | 1.89 |

At the actual crest the simulated steady freshwater surface stands
2.28 m above sea level for the assumed width. Width and floodplain
storage must be constrained before interpreting that as a water level
prediction. A positive ocean head can drive a short inflow followed by
decades of flushing. The freshwater-only result applies to steady net
flow and cannot exclude counterflow in the real world.

## Reproduce

From the root after generating the seed 548 basin fixture, run

    node tools/world/lake-refine.mjs 548 0 fleet-results --events --trace --sill --marine
    node tools/world/marine-check.mjs
    node tools/world/marine-replay.mjs

The first command regenerates marine/replay.jsonl on stdout. The other two
use only tracked files. Metadata alongside the logs records Fleet jobs,
snapshots and platforms. The opening job captured geometry alone before
the freshwater replay. The verified log uses 12, 48, 192 and 768 steps per
year. The last two agree within 1% plus 1 m³ on final water, cumulative
marine input and remaining tag in all eight cases. The table uses 768.
This checks temporal sensitivity in the fixed pool only. Earlier terrain
sensitivity remains unresolved. No default generator or save changes.
