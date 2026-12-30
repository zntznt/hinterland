# Why the six original lands sit low

**The missing height is chiefly underneath the mountains.** Mexico is a high plateau cut by relief. The original 2102 and 2105 approach it in height range above local low ground. On 2101 and 2104 some once-high terrain has worn down. On 2103 it never rose far. The measurements do not justify turning erosion down.

[Finished heights](before.csv) · [Parent replay](decay.csv) · [Broad mantle forcing](broad.csv)

| Land | Dry mean, m | Mean low ground in 48 km blocks, m | Local height above low ground, m | Dry ground ≥1,500 m |
|---|---:|---:|---:|---:|
| 2101 | 638 | 452 | 195 | 4.1% |
| 2102 | 1,017 | 681 | 355 | 22.7% |
| 2103 | 560 | 348 | 234 | 2.8% |
| 2104 | 413 | 145 | 263 | 0.9% |
| 2105 | 801 | 444 | 391 | 14.3% |
| 2106 | 591 | 289 | 319 | 4.6% |
| Mexico | 1,615 | 1,273 | 375 | 58.2% |
| Japan | 557 | 234 | 349 | 6.6% |
| Afghanistan | 2,731 | 2,221 | 521 | 97.5% |
| Poland | 146 | 108 | 31 | 0% |

For each complete 80 × 80 block with over 60% dry land, use the tenth percentile of positive elevations as the local floor. Subtract that from the block's dry mean. Both block measures weight blocks equally and omit the last 20 rows. The overall mean weights all positive cells. The difference from Mexico on 2102 is 592 m at the floor and just 20 m above it. Japan shows how rugged a lower coastal setting can be.

## Where the old ranges went

The six unmodified 97e5eb7 parent runs used the existing inspection hook. Select inland cells on a thrust footprint that were above sea level when the last inland contraction ended. Hold those coordinates fixed, including later submergence. Values below are means in metres. The last column is the handoff to detailed growth, 4.65–7 Myr before present. It is not a finished-land mean.

| Seed | At end of contraction | Later forcing | Flexural response | Net surface processes | Handoff |
|---|---:|---:|---:|---:|---:|
| 2101 | 1,692 | −256 | +808 | −1,650 | 594 |
| 2102 | 1,325 | +1,494 | +83 | −1,729 | 1,173 |
| 2103 | 456 | +491 | −126 | −278 | 543 |
| 2104 | 897 | −8 | +378 | −906 | 362 |
| 2105 | 1,177 | +869 | +312 | −1,562 | 796 |
| 2106 | 767 | +601 | −18 | −681 | 670 |

Forcing includes faults, arcs, regional forcing and relative sea-level change. The inspection hook sees the next flexure increment after an update, so the accounting uses the previous increment. The residual includes erosion, deposition, slumping, marine redistribution and added volcanic material. Its mean loss of 7–48 m/Myr is not gross denudation. A comparison with a cosmogenic catchment erosion rate would confound storage and timescale. Repeating on all emergent inland cells gives the same mixed pattern.

## What the engine can hold up

The old fold belt begins with up to 150 m of inherited buoyant relief, from 900 m extra crust at densities 2,750 and 3,300 kg/m³. The engine raises the surface, tapers uplift with broad height, and responds flexurally to unloading. It has no persistent map of crustal thickness incremented by shortening. It does retain surviving topography. The mantle term interpolates between independently sampled regional swells. It is not coupled to slab history or magmatism.

Integrating those wide forcing fields alone over the last 35 Myr, excluding sea level, gives −521 to +417 m over the originally inland side. This uses the original setting on a regular 4.832 km diagnostic grid. It is forcing before flexure and erosion. [Stephenson et al.](https://doi.org/10.1002/2014GC005425) infer an order of 1–2 km of regional rock uplift over a similar interval in Mexico and surroundings, long after major shortening. These are different quantities, so subtracting them to set an uplift parameter would be unjustified.

Most plausible deficiency for a Mexican plateau is sustained regional support. The evidence does not separate a missing crustal root from a missing relationship between subduction and regional mantle support, nor establish that every simulated margin ought to be high. No height, erosion, density or buoyancy parameter was changed.
