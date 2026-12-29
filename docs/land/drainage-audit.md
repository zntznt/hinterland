# Can the drainage be trusted?

Pilot on 773a729, past nz, 604 m grid. The routing passes a narrow test.
The durability of the terrain holding up the lakes remains an open question.

## Two lakes that round to 434 m on 311

The south lake spills through the west lake's outlet on its way to western
boundary cell 310155. Their controlling passes differ by 0.246 m.
Lowering either single pass by 1 m left the other basin's spill height unchanged.

| Basin | Visible km² | Pass cell | Pass m | Loose cover m | Flow m³/s | Fall from lowering one cell, m |
|---|---:|---:|---:|---:|---:|---:|
| South | 4644 | 355382 | 433.812 | 257 | 412 | 0.0027 |
| West | 1639 | 336434 | 433.566 | 343 | 536 | 0.5601 |

Areas count on-sheet cells in a connected lake component within 1 cm
of its starting surface. Smoothed atlas silhouettes give larger estimates.
Flow here includes the water model's lake adjustments.

For a 1 m drop, the least summed excavation connecting the deepest point to
a fixed drain would cut 15 cells in the south (3.04 million m³) and just
three in the west (0.61 million m³). Both paths stay within loose cover.
The calculation charges the entire 604 m square for any lowering and
allows a flat path. It ignores channel geometry, transport capacity,
redeposition and time. It flags the west outlet for scrutiny. It cannot
tell us when, or even whether, that outlet will erode.

## Frozen terrain

In all three worlds the unmodified replay reproduced every downstream
pointer and raw discharge exactly. An independent ascending-height union
of eight-connected cells found a minimum pass within 1 cm of the high
point on each of the 24 routed paths (eight largest components per world).
Both methods use the same open exits and baseline marine terminals.

Each pair below gives counts for opposite signs of one deterministic
noise field per seed. Local means the next cell changed. Distant means
the final outlet moved over 10 km in a straight line. Count originally
nonmarine cells on the sheet, including lakes. Hold runoff, incoming
water, permitted exits and channel memory fixed. Recompute marine
connectivity during routing. Distances can miss changes between adjacent
outlets or tributaries that eventually rejoin.

| Seed | Cells | Noise bound | Local +/− | Distant +/− |
|---|---:|---:|---:|---:|
| 311 | 281565 | 1 mm | 245/250 | 0/0 |
| | | 10 cm | 3507/3042 | 12/254 |
| | | 1 m | 11899/11918 | 1155/297 |
| 503 | 259672 | 1 mm | 223/306 | 0/0 |
| | | 10 cm | 2832/2886 | 20/10 |
| | | 1 m | 9102/9036 | 98/94 |
| 548 | 276156 | 1 mm | 2462/172 | 0/0 |
| | | 10 cm | 7498/8427 | 17/2 |
| | | 1 m | 20081/19529 | 99/115 |

These experiments do not test feedback over geological time. In particular,
local changes could accumulate during repeated erosion and deposition.

## Next tests

1. On 548, a 3097 km² visible lake spills 19 km beyond the south sheet
   edge at cell 522710. The model sends 17048 m³/s across 45 m of loose
   cover there. Check how much comes from the external river. Widen the
   simulated margin while preserving overlapping terrain and matching
   external supply. Compare pass height, position and lake volume.
2. On 311, the smoothed river profile suggests a roughly 197 m drop in
   10 km near (13, 253) km. Trace the raw bed through time to the western
   boundary. Repeat with a wider margin. A step that tracks the boundary
   would implicate the exit condition.
3. Repeat the same late evolution with half the timestep. Measure both
   pass heights relative to their 0.246 m separation before interpreting
   their ordering or tuning sediment consolidation.

## Reproduction

From the worktree on the shared Mac, run one seed at a time.

    ../slot.sh node tools/world/drainage.mjs - 311 nz 604

Substitute 503 or 548. A trusted local V8 keep snapshot from the same
seed, place, setting, revision and grid can replace the dash. The caller
must verify its provenance. Output is JSON Lines. Ranks start at zero.
The flooded count tracks topographic fill exceeding 1 m, independent of
physical lake classification. The raw runoff balance check precedes
evaporation. The pilot added this assertion after 503 and added the
excavation diagnostic for 311 only. The current script includes both.
