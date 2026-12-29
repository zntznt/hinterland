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

First repeat with random choices tied to the original time intervals.
Then hold the drainage graph fixed within each interval while taking
shorter erosion steps. Compare the same outlets and integrated volumes
before interpreting erosion rates or fitting a consolidation law.
