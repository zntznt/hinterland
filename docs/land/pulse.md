# The late sediment pulse and the effect of river routing

[Interactive trace of the measured pulse](pulse.html) · [Nonlinear solver study](nonlinear.md)

## Where the extra deposit comes from

In seed 311, past nz, interval 5, at 604 m spacing, the previously
identified outlier is column 322, row 443. Divide volumes by one
364,816 m² cell for the thicknesses below. Each run starts with the
same terrain, pending slides, external supplies and uplift history.
Newton solves the river balance while the links stay fixed. The
isolated experiment ends before outlet incision and marine transport.

| Steps | Incoming equivalent m | Stored m | Passed on m | Incoming in final eighth |
|---:|---:|---:|---:|---:|
| 64 | 88.821 | 57.890 | 30.931 | 99.75% |
| 128 | 121.427 | 79.142 | 42.286 | 99.80% |
| 256 | 137.163 | 89.397 | 47.765 | 99.82% |

The cell stays submerged and retains 65.18% in each case. At 128
steps it receives 11.895 million m³ more than at 64. On the original
3,522-cell tree, excluding the target, net storage drops by 19.236
million m³ across cells that retain less and grows by 7.341 million
m³ elsewhere. These differences close the supply gap. Slides, external
input and transfers from outside the tree contribute zero.

Follow the upstream neighbour with the largest absolute change in
total export at each junction. The first 68 upstream cells on this
95-cell trace have a combined storage decrease of 32.612 m of
single-cell equivalent, compared with 32.606 m of additional input.
Other changes largely cancel in aggregate. At (375, 453) alone the
storage decrease is 2.692 m. A branch off the trace at (358, 440)
stores 9.231 m more. The path is selected by the observed discrepancy.
It does not establish a unique origin for the pulse.

The solver propagates sediment along the full graph in each step.
A late increase in delivery can reflect successive cells using up
their capacity. These timings cannot measure particle travel speed.
The storage ledger measures net bed exchange, so erosion of old deposits
and direct bedrock incision remain indistinguishable.

## Recompute the channels

Keep the original geographic footprint for the budget. Recompute the
links using the same epoch for random draws, while letting new terrain,
discharge, channel history and lake classification affect the solve.
Include the load crossing the footprint in either direction. The
target location alone no longer measures the catchment's outlet.

| Schedule | Steps | Target deposit | Crosses in, million m³ | Crosses out, million m³ | Net bed storage, million m³ |
|---|---:|---:|---:|---:|---:|
| Fixed | 64 | 57.890 m | 0 | 11.284 | −11.284 |
| Fixed | 128 | 79.142 m | 0 | 15.426 | −15.426 |
| One midpoint reroute | 64 | 0.122 mm | 15.319 | 0.044 | +15.275 |
| Every step | 64 | 0.037 mm | 2.263 | 0.115 | +2.148 |
| Every step | 128 | 0.039 mm | 0.565 | 0.116 | +0.449 |

One midpoint reroute suffices to suppress the local pulse. Cell
(375, 453) switches its receiver from (374, 454) to (376, 453).
Its new path exits the reference footprint at (336, 439) but returns
and still reaches the target. The target's contributing area grows
from 3,522 to 3,965 cell equivalents. Gross crossings can include
the same load leaving and reentering. The footprint's net change
is the difference between inward and outward transport.

With 64 mobile steps, the first changed link along the original
path from (375, 453) is at (370, 451) on step 2. The monitored
reach continues to drain to the target through step 63 and loses
that connection on step 64. The midpoint experiment rules out
disconnection of that particular reach as a necessary explanation.
It does not isolate which other tributary, change in upstream storage,
or change in discharge drives the suppression. The tiny mobile values
are numerical outputs and carry no claim of submillimetre precision.

## Full fine evolution across two seeds

Hold the existing coarse handoff fixed within each seed. Run Newton
from the first fine solve through the last sea-level step, including
outlet erosion, stratigraphy, marine sediment transport and flexure.
Refine the first 30 intervals, preserve feedback cadence and retain
the 119 ice-history steps. The mobile case recalculates routing and
shore within each interval using the original epoch's random field.
The fixed case updates routing and shore only at interval boundaries.
Thus the contrast includes shoreline updates.

At 604 m spacing, the comparison below uses mobile routing. Lake
volume is standing water over the visible map after final hydrology.
Overlap is lake-cell intersection divided by union. Changed links
compare final flow receivers over all visible cells. Incision and
lake deposition in the raw output cover the full computational grid.

| Seed | Lake water, 30 early steps km³ | 60 steps km³ | Change | Lake overlap | Changed links | Largest bed difference |
|---|---:|---:|---:|---:|---:|---:|
| 311 | 753.75 | 624.00 | −17.2% | 75.0% | 8.8% | 642 m |
| 548 | 651.47 | 578.49 | −11.2% | 48.6% | 25.6% | 1,072 m |

The 3,020 m screening grid also allows a third subdivision level.
Here are final visible lake volumes in km³. Each row uses the same
one-step starting comparison within a seed.

| Seed | Routing | 30 early steps | 60 | 120 | Lake overlap, 60 to 120 |
|---|---|---:|---:|---:|---:|
| 311 | Mobile | 533.05 | 218.31 | 212.94 | 20.0% |
| 311 | Fixed within intervals | 533.05 | 234.46 | 152.58 | 27.0% |
| 548 | Mobile | 3374.70 | 954.54 | 1902.87 | 3.0% |
| 548 | Fixed within intervals | 3374.70 | 2870.24 | 2613.00 | 75.6% |

In all 14 runs the maximum normalized river residual is below 1e-10.
The relative river-only balance closes within 2e-14 on every solve.
It checks prescribed supply plus released slides against net river
and lake storage and terminal delivery before slope limiting. It
does not measure conservation through all later processes. Newton
needed at most 22 passes. The largest negative outgoing volume in
magnitude was below 5e-7 m³, within the roundoff threshold.

**Keep Newton opt-in.** The isolated river equation is solvable to
tight tolerance while the coupled map remains sensitive to timestep
and grid size. Two seeds and a single 604 m doubling cannot establish
the limiting solution. The next comparison should log the earliest
divergence at matched original intervals, splitting shoreline updates
from graph updates and then isolating outlet cuts and marine deposition.

## Run or verify

From the worktree, run the three studies sequentially. Each study
reconstructs its own coarse history. These measurements reused the
existing seed-specific Mac checkpoints with Node 26.15.1 on arm64.
The nonlinear option applies only to fine evolution. Neither test
changes the production default.

    ../slot.sh node tools/world/pulse.mjs > pulse.jsonl
    ../slot.sh node tools/world/coupled-incision.mjs 3020 > screening.jsonl
    ../slot.sh node tools/world/coupled-incision.mjs 604 --pair > fine.jsonl
    node tools/world/pulse-check.mjs pulse.jsonl screening.jsonl fine.jsonl

The checked-in [records](pulse-data) allow verification without
repeating generation. The 64-step mobile summary repeated exactly when
instrumented for path changes. Only the midpoint and mobile 64-step
rows in the stored trace include connection histories.

    node tools/world/pulse-check.mjs docs/land/pulse-data/{pulse,screening,fine}.jsonl

Windows 11 x64 passed the stored-data checks through Fleet job
`fleet-719e6b4cd2b94275`, isolated revision `eeeb749891aa`, snapshot
SHA256 `d040cb02fcaa9759541ef0534f784edb08290b8de7e0aad0b6120f90e5c4f1e2`.
The worlds themselves ran on the Mac. Claude created the offline
trace and reviewed desktop and phone screenshots. Chrome checks
covered 1440, 1100 and 390 px widths, the cell selector, storage
ranking, timeline and table. At phone width keyboard focus reaches
the profile slider before the visually preceding storage ranking.

The [divergence and boundary study](divergence.md) locates the first differences and tests the marine cover rules.
