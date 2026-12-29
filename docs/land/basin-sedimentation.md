# Sediment in basins and the order of deposits

## The change

The former lake solver pooled deliveries across a depression. Sorting the cells by bed height and filling the lowest first produced broad, exactly level surfaces even far from an inlet. Seed 311 had 132,603 of 399,999 visible cell centres within half a metre of 61 m. That observation motivated this test. It is not a calibration target.

The revised solver routes suspended load downstream through flooded cells. A cell receives only the material routed into it. In an idealized mixed water column of depth H, fall speed v removes a fraction of the suspension per unit time equal to v/H. The residence time in area A at discharge Q is AH/Q. Integrating gives a retained fraction of 1 − exp(−vA/Q). Dry rivers with zero discharge and an existing suspended load settle it up to available room. Local deposition cannot exceed the space below the flood surface after uplift. The remainder continues to the next cell during the same step. Inflowing channels see the water surface as base level.

The [USACE HEC-HMS Chen sediment trap reference](https://www.hec.usace.army.mil/confluence/hmsdocs/hmstrm/erosion-and-sediment-transport-under-construction/reservoir-sediment-methods/chen-sediment-trap) explains how fall velocity compares with Q/A. The exponential closure here is our own approximation. One effective speed of 0.1 mm/s is an uncalibrated assumption recorded in numbers.mjs. Flow follows a single path. Lateral mixing, multiple grain sizes, buoyant plumes and resuspension within the lake remain unresolved. In particular, changing cell size changes the effective width of that path. The wet mask represents drainage depressions during growth. Evaporation and the final lake classification are calculated separately after growth.

## Columns

Each cell stores successive runs from the base upward. Each run records the time of the last addition, the process and the remaining thickness in metres. Consecutive additions of the same kind merge. A process label describes where the solver put material. It cannot identify mineral composition or sediment provenance. Marine deposition includes redistribution by the seabed solver. A deposit classified as river may include slope material.

Erosion strips the uppermost run before the next run and reaches the underlying rock only when all deposits are gone. New lava covers older sediment. Later river deposits can cover that lava in turn. The loose field is the aggregate sediment thickness, including buried intervals. The cap field counts sediment above the uppermost lava. Soils and marine erosion use the cap. Groundwater reads the material at its sampling depths. The young coal model still draws hypothetical beds. Only portions that intersect river deposits or legacy unknown deposits qualify, and volcanic layers increase burial depth. Temperature and palaeoclimate histories are still approximations.

For the coarse-to-fine transfer the same spatial weights interpolate thickness and height. Runs are interleaved by the last addition time and adjacent equal processes are merged. A long period of deposition at one site can thus be represented as younger than an intervening event nearby. This method preserves thickness without resolving lateral continuity. Older saves have no process history. They retain the old assumption of sediment above lava, with unknown sediment origin.

Thickness remains in the original volume convention. There is no compaction or lithification calculation. Adding one requires explicit grain and pore-volume accounting, with different transport properties for reworked and consolidated material. Changing the rock label at a guessed depth would hide this missing physics.

## Checks

Run node tools/world/basins.mjs for local trapping, downstream delivery, a river–lava–marine burial sequence and transfer of a synthetic column. Run node tools/world/history.mjs for full seed 311 generation, volume checks, consistency of the ordered runs and replay. Other focused checks are accounting.mjs, mass.mjs, ground.mjs, soil.mjs and ores.mjs in tools/world.

## Observations on macOS

Seed 311, past, nz, 760 coarse steps and the 604 m fine pass. These are counts at 399,999 simulation cell centres on the sheet. Interpolating a raster before applying wet and dry masks shifts the areas.

| Quantity | ece0cae | Ordered columns and local settling |
| --- | ---: | ---: |
| Cell centres rounding to 61 m | 132,603 | 249 |
| Sea cells | 0 | 118,434 |
| Lake cells | 13,659 | 20,213 |
| Exposed cells | 386,340 | 261,352 |
| Exposed cells below 100 m | 145,557 | 23,338 |
| Exposed cells with over 1 km of sediment | 115,966 | 79,112 |
| Incoming fine-grid sediment in million m³/year | 147.31 | 151.46 |

The largest 1 m band in the final result had 4,328 cells at −24 m. Fine marine supply was 516,693 km³, with zero stranded and an accounting residual of about 5 m³. The synthetic catchment passed its mass test. Neither result closes a complete geological mass budget.

A separate run with local settling but the old aggregate cover and uplift arithmetic received only 19.52 million m³/year. The final run subtracts the rounded uplifted surface to avoid recording tiny fictitious deposits. The difference in imported load makes the model's sensitivity to the drainage network a serious open problem. The table describes a combined change. It cannot isolate the effect of settling speed or establish that the final coast is realistic.

The final save was 173 MiB. It stores offsets per cell, paired time and material keys, and double-precision thicknesses. There were 10,536,383 runs across the padded grid, including 665,859 thinner than a micrometre. These are numerical subdivisions. Treating each one as a distinct geological bed would be misleading. A future coarsening method should preserve thickness, ordering and surface properties, and should be tested against depth queries. The run had no lava. A separate synthetic test covers eruption, burial, removal, column transfer and save compatibility.
