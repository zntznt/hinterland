# Moving the model edge and changing the timestep

Two targeted tests of the [drainage pilot](drainage-audit.md). Reproduce
from the worktree on the shared Mac, one run at a time.

    ../slot.sh node tools/world/sensitivity.mjs 548
    ../slot.sh node tools/world/sensitivity.mjs 311

These are past nz worlds at 604 m. The script generates one coarse history
per seed and repeats the fine phase from it. The initial investigation
reused saved controls and a coarse checkpoint for 548. Its 311 reference
used the pilot snapshot and its variant used the same seed grown again.
The original control passes and water levels reproduced the pilot.

Each probe stays at the original deepest cell. A dry probe has a null
surface. Pass means the highest bed point on the routed path to a
terminal. The steepest reach reported here maximizes total bed drop over
a path of at most 10 km downstream of that pass.

## 548 · southern margin

The grid scatters points by linear cell index. Appending southern rows
preserves the stride, origin and point coordinates. The tool checks both
coordinate arrays exactly over the overlap. The starting heights there
come from the same coarse interpolation. New ground changes the weather
and flexure calculations as well as the drainage boundary. The coarse
rivers cross at new positions. This tests the combined effect of the crop.

The baseline pass receives 15,909 of 17,107 m³/s of raw discharge from
outside the fine grid. With 50 more rows those values become 15,778 and
17,112. The largest incoming river alone supplies 14,960 and 14,918 m³/s
respectively. In both cases the sum of all other imports is too small
to account for the external flow at the pass. The big river still reaches it.

A connected patch is a poor proxy for the size of this lake. Multiple
patches share a spill. System totals count on-sheet lake cells within
1 cm of the probe surface whose drainage paths cross its pass. Raw flow
precedes evaporation. The table uses adjusted discharge.

| Added km | Pass m | Flow m³/s | Connected km² | System km² | System km³ | Max drop m in ≤10 km | Reach end y, km |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 289.68 | 17048 | 3097 | 8466 | 731 | 230 | 330.9 |
| 15.1 | 282.91 | 17060 | 7338 | 7547 | 591 | 262 | 343.8 |
| 30.2 | 279.92 | 17053 | 6842 | 6991 | 548 | 490 (submerged endpoint) | 271.2 |

Moving the edge 30.2 km lowers the pass 9.76 m and cuts visible system
volume by 25.1% while adjusted discharge changes by just 0.027%.
The connected patch alone would suggest expansion. The wide run places
the pass near (209, 305) km, about 16.5 km from its original location.

The steep reach ends near the south edge in the first two runs. In the
widest run the largest bed drop goes from +0.58 m to −489.17 m. This
metric follows bed elevation even through filled depressions. It cannot
be read as a waterfall or used to claim that a cliff tracks all three
edges. Compare water-surface profiles separately. None of the three
margins has been demonstrated to be sufficient.

## 311 · halving the fine timestep

Both runs reach the same geological age. Double the subdivisions of
the fine evolution and each 1,000-year sea-level interval, holding the
sea level constant over the two halves of each interval. The same
external water supply reaches both passes (8.51 m³/s). Both routes
still end at cell 310155 on the west edge.

| Probe | Original pass | Half-step pass | Original elevation m | Half-step elevation m |
|---|---:|---:|---:|---:|
| Southern | 355382 | 325659 | 433.812 | 418.861 |
| Western | 336434 | 325659 | 433.566 | 418.861 |

The two original passes were only 0.246 m apart. A change of about 15 m
and a single shared pass make that distinction unreliable. The western
probe's connected patch falls from 1,639 to 71 km². A different pass
and a fragmented mask mean this alone cannot establish regional water loss.

The largest downstream bed drop over at most 10 km falls from 198.53 m
in 9.57 km to 33.28 m in 9.99 km. The first begins near (15.7, 251.7) km
with 975 m of loose cover. The second begins near (35.1, 239.5) km.
The terminal bed rises from 54.97 to 60.13 m. The original step is real
in the grid and fails to persist on the new route. A western margin
test would be needed to establish any contribution from that boundary.

### What to isolate before changing sediment strength

The run measures sensitivity to the entire stepping schedule. In
`lem.mjs`, each routing call increments `turn`. This changes the small
random slopes across flats and the choice of channel after deposition.
Subdividing time also changes how often the model can reroute and how
often it settles sediment. Neither run establishes the correct landscape.

## 311 · controlling river randomness

The earlier half-step column used `routing: 'step'`. The new default for
fine subdivisions is `interval`. The ordinary single-step schedule uses
the same sequence as before. For each original interval, two half-steps
can take either of two paths through the model.

- `interval` recalculates the drainage graph and shore at each half-step
  with the same per-cell draw in both halves. A cell can still leave a
  channel if its bed has filled. The same draw need not lead to the
  same neighbour when the slopes change.
- `fixed` reuses the first half's downstream graph, discharge, marine
  mask and open exits for the second half. It updates the fill heights
  on that graph. This control also changes when a channel can switch.

Both controls advance the fine river clock once per original interval.
The final route and subsequent water pass therefore use the same draw
indices as the reference. The separate marine sediment solver retains
its adaptive routing schedule. Changing the number of original intervals
(`polish`) also changes the clock. Use `substeps` to refine time.

The accounting test also isolates erosion for a single cell draining
to sea. With the chosen erodibility its exact height after 10,000 years
is 42.154 m. At 16, 32, 64 and 128 steps the absolute errors were
1.021, 0.522, 0.264 and 0.132 m. Export matched the eroded volume within
0.00001 m³. That result covers one smooth case without channel changes.

### Matched runs

    node tools/world/sensitivity.mjs 311 base interval
    node tools/world/sensitivity.mjs 311 step fixed

Akihabara, Windows 11. All four runs used the same source snapshot,
27,718.745 m³/s of incoming water, the same terminal cell (176204)
and a dry western probe. Lake volume covers the whole visible sheet.
The reach column is the largest downstream bed drop within 10 km on
the southern probe's route.

| Steps per interval | River rule | Last clock before water | Southern surface m | All lakes km³ | Reach drop m |
|---:|---|---:|---:|---:|---:|
| 1 | Original | 150 | 388.76 | 349.80 | 81.18 |
| 2 | New draw each step | 299 | 373.35 | 280.40 | 19.00 |
| 2 | Same draw | 150 | 374.88 | 287.65 | 18.24 |
| 2 | Same graph and shore | 150 | 382.98 | 319.12 | 19.62 |

Changing the draws recovers 1.53 m of a 15.41 m difference. Holding
the network and shoreline between half-steps recovers another 8.11 m.
The residual 5.77 m and the drop change still require explanation.
These differences depend on the order of the controls. They do not
apportion independent causes or establish which solution is correct.

### Platform check

The Windows reference differs from the earlier Mac reference by 45.06 m
at the southern probe. Even the incoming river totals differ before the
fine evolution. The original Mac settings supplied 27,691.929 m³/s.
The discrepancy predates the fine river clock. The platform, runtime
and source revision were not varied independently. Avoid claiming
cross-platform seed reproducibility or attributing this to a particular
math function without an identical-input coarse history trace.

### Validation record

Fleet jobs on Windows 11, all exited 0. The isolated snapshots contain
the world modules and test scripts.

| Job | Source revision in test snapshot | Test |
|---|---|---|
| fleet-8b72af7bc65e4434 | 857f404606e4 | accounting |
| fleet-03720ed050c241d0 | 12568ee39bb6 | base and interval |
| fleet-4a89472e20a24051 | 12568ee39bb6 | step and fixed |

### Original terrain on the Mac

The two new controls shared one locally saved coarse checkpoint from
seed 311, past nz, Node 26.15.1. Both finished with river clock 150,
the same 27,691.929 m³/s imported as in the pilot and the same western
exit 310155. These are local runs under the shared slot. The first two
rows reuse the earlier Mac measurements.

| Steps | River rule | Southern surface m | Western surface m | Southern pass | Reach drop m |
|---:|---|---:|---:|---:|---:|
| 1 | Original | 433.81 | 433.57 | 355382 | 198.53 |
| 2 | New draw each step | 418.86 | 418.86 | 325659 | 33.28 |
| 2 | Same draw | 413.27 | 413.19 | 346383 | 34.98 |
| 2 | Same graph and shore | 414.46 | 414.33 | 355382 | 34.91 |

Here both controls move the southern surface farther from the original.
The Windows improvement does not generalize. The large reach drop on
the original route disappears under every subdivision tested.

The strongest comparison is at **cell 355382**. It controls the southern
pass in both the original and fixed runs. Its elevation drops 19.36 m
while its loose sediment thickness drops from 257.35 to 237.44 m.
Elevation minus loose thickness changes by only +0.55 m. This localizes
the discrepancy to the sediment column at a common point. It does not
identify which process changed the amount stored.

Next measure incoming and outgoing sediment, lake trapping, erosion,
slope failures and bed elevation there at each original interval. Split
the early fine evolution and sea-level history separately. Keep the
ordinary schedule until changes converge across those controls.
