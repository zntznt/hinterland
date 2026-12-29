# How much does the frame move the ground?

This experiment keeps the playable sheet at 483.2 by 302 km. Moving a window
over sampled ground should be exact. Moving the domain of a coupled simulation
can legitimately change the solution. The latter needs a sensitivity study.

## Decision

Keep the production extent unchanged. Coordinate stability passed. A stable
physical margin has not been demonstrated. These experiments concern two
nonvolcanic histories for the nz setting. They cannot establish how much of
the difference is physical or how the effect transfers to other provinces.

The clearest next test is the outlet of the basin containing seed 548 cell
6280 on the 3,020 m control lattice. Its scattered location is 453.653 km
east and 74.677 km south of the sheet origin. With an extra 30.2 km east,
its first-interval terminal ID switches from 1139 to 169. Local runoff rises
from 1.062 to 1.113 m/year while routed flow drops from 6.612 to 1.243
billion m³/year. River-stage elevations are +530.119 and −264.475 m.
These are two outcomes from identical starting ground, not a measured
794 m erosion event. Both outcomes are nonmarine. The north expansion
also changes the outlet and produces an even larger difference. At 604 m
the eastward comparison changes 5,987 receivers, but we have not identified
an equivalent individual cell across resolutions.

Trace the spill path and the upstream water and sediment reaching this
basin before and after moving the boundary. Replay the original drainage
terminals on the common domain, independently fixing exterior fluxes.
A larger sea or wider margin alone has little support as a cure.

Seed 311 behaves differently. At 3,020 m, 777 of the 781 eastern differences
over a metre are marine. With all sides extended by 30.2 km, matching local
runoff eliminates the 30 interior differences over a metre. Removing imported
sediment reduces the whole-sheet count from 1,005 to 400 yet leaves all 30
interior differences. For seed 548 the same sediment intervention changes
1,377 to 1,379, and matching runoff leaves 27 of 47 interior differences
by count. Disabling incremental bending barely changes its fifth-interval
mean absolute difference. The number of affected cells alone is a poor
guide to the mechanism.

## What stays fixed

The experimental padding option counts whole cells beyond the original west,
north, east and south edges. It leaves the lattice origin and resolution
unchanged. The original strip retains its historical integer sample IDs,
including legacy south rows. New cells have distinct negative IDs. Scatter,
flat drainage, channel switching, submarine routing, interpolation, weather
bins, inlet mapping, save metadata and raster sampling use this convention.
IDs compare cells only within a fixed resolution and original margin.
Changing dx still draws a different lattice.

The moving-window test shifts a crop 100 km east, checking the exact sample
coordinates and three initial height fields. It checks every shared neighbour
distance wherever that link exists in both grids. A separate test forces a
channel switch on a 3 by 3 patch with two exits. Appending an inactive column
changes the unanchored receiver at epoch 2. Anchoring restores agreement for
64 epochs, including a solver fork. The same tests compare two rendering
methods with odd total padding to catch a flipped triangulation.

## Reading the runs

Each family uses one coarse history. The ordinary family keeps 78 km coarse
margins. The wide family adds 56 coarse rows south (84 km) before evolving
the parent. It has its own control. Comparing the two families directly would
mix parent changes with fine boundary changes. Symmetric expansion by 120.8 km
would eat into the 120 km east/west taper on the 1,024 km climate grid.
The wide sweep therefore tests the south only. No parent is extrapolated.

The asymmetric case adds 15.1 km north, 30.2 km east and south, and nothing west.

The 3,020 m runs are inexpensive stress tests. The nominal fine stage is
actually coarser than the 1,500 m parent there. Use the 604 m results to
check whether early effects survive at the intended detail. Both use the
experimental Newton, forward-only, projected-wetness and moving-sill options
from the earlier divergence study. The marine limiter stays off to preserve
that control. None of these tests selects production settings.

Each comparison asserts identical coordinates, IDs, initial elevations and
rock coefficients across the entire old grid. Measurements use only visible
samples. Distances and heights are metres. 'over' counts absolute elevation
changes above 1 m, 'central' counts those more than 100 km from every sheet
edge. 'links' compares receiver identities, 'wet' counts changed marine masks,
'discharge' counts absolute changes above 1 cubic metre per year, 'run' counts
any change in the local runoff rate. Volume is visible lake water in cubic km.
The first interval uses the routing graph from the solve and the heights after
marine settlement. Final hydrology reroutes the finished world in a separate
call. Neither graph is a continuous record of river capture.

### Interventions

- Matched runoff copies the control field onto shared ground. Exterior runoff
  remains live. This tests local climate forcing only.
- Old gates places the original marine seeds inside the larger domain at
  solve time. Marine flooding can still travel through new cells. Land exits,
  edge uplift masking and geometry remain those of the expanded run.
- No sediment zeros the imported sediment rate. No imports also zeros external
  area and discharge. Both compare against an equally altered control.
  Inlet placement already influenced which boundary exits were available.
- No flexure subtracts the incremental bending term from the applied rise
  through interval five in both domains. This preserves inherited deformation
  and broad load feedback. Compare against the paired live fifth interval.
- The ice-age loop changes sea level. It has no glacier transport solver
  to disable. A glacier-flux experiment would require new physics.

The interventions interact. Their effects cannot be summed to recover a
percentage of terrain that is artificial.

## Results

All four jobs ran under Fleet on Akihabara, Windows 11 x64. Each raw log has a companion text file recording job ID, experiment snapshot revision, input SHA256, platform, command and exit status. These are within-job comparisons. No floating-point histories were spliced across machines.

### Southern sweep with a larger parent

| Seed | Extra km | First >1 m | Final >1 m | Final mean absolute change (m) | Final lake km³ | >1 m vs previous size |
|---|---|---|---|---|---|---|
| 311 | control | 0 | 0 | 0 | 223.2 | — |
| 311 | 15.1 | 30 | 4993 | 2.63 | 357.09 | 4993 |
| 311 | 30.2 | 63 | 6218 | 3.15 | 255.24 | 4185 |
| 311 | 60.4 | 196 | 10146 | 5.47 | 309.4 | 9728 |
| 311 | 120.8 | 246 | 11596 | 7.56 | 302.58 | 7072 |
| 548 | control | 0 | 0 | 0 | 323.09 | — |
| 548 | 15.1 | 4 | 10351 | 9.45 | 365.33 | — |
| 548 | 30.2 | 125 | 10824 | 8.06 | 466.46 | — |
| 548 | 60.4 | 301 | 11731 | 9.33 | 301.21 | — |
| 548 | 120.8 | 780 | 12320 | 11.84 | 311.55 | — |

Seed 548 was run before consecutive comparisons and wide atlas export were added. Its numbers compare with its own baseline only. In seed 311 the last two sizes differ by more than a metre in 7,072 cells, including 1,059 over 100 km inside the sheet. Even though total lake volume differs by only about 7 km³ there, the terrain is still sensitive. Neither a stable buffer nor a universal minimum follows from these results.

### First interval at 604 m

Seed 311

| Expansion (km) | >1 m | Central >1 m | Mean abs (m) | Max (m) | Changed receivers | Marine changes |
|---|---|---|---|---|---|---|
| control | 0 | 0 | 0 | 0 | 0 | 0 |
| north 15.1 | 16548 | 26 | 0.1592 | 87.3 | 848 | 0 |
| north 30.2 | 19422 | 41 | 0.1985 | 68.7 | 850 | 0 |
| south 15.1 | 700 | 24 | 0.0167 | 182.86 | 0 | 0 |
| south 30.2 | 1103 | 47 | 0.0363 | 182.81 | 0 | 0 |
| west 15.1 | 609 | 13 | 0.011 | 26.19 | 55 | 0 |
| west 30.2 | 829 | 25 | 0.0158 | 30.59 | 55 | 0 |
| east 15.1 | 15665 | 7 | 0.1484 | 48.19 | 0 | 0 |
| east 30.2 | 15679 | 8 | 0.1477 | 48.19 | 0 | 0 |
| all 15.1 | 17014 | 81 | 0.1668 | 182.73 | 903 | 0 |
| all 30.2 | 19663 | 165 | 0.2395 | 182.57 | 905 | 0 |
| asymmetric | 16246 | 95 | 0.1723 | 182.74 | 848 | 0 |

Seed 548

| Expansion (km) | >1 m | Central >1 m | Mean abs (m) | Max (m) | Changed receivers | Marine changes |
|---|---|---|---|---|---|---|
| control | 0 | 0 | 0 | 0 | 0 | 0 |
| north 15.1 | 1535 | 34 | 0.0359 | 133.92 | 206 | 0 |
| north 30.2 | 1267 | 28 | 0.0307 | 150.99 | 129 | 0 |
| south 15.1 | 765 | 11 | 0.0113 | 44.61 | 0 | 0 |
| south 30.2 | 869 | 39 | 0.0192 | 65.31 | 0 | 0 |
| west 15.1 | 567 | 27 | 0.026 | 108.64 | 82 | 0 |
| west 30.2 | 395 | 24 | 0.0215 | 108.65 | 82 | 0 |
| east 15.1 | 2465 | 105 | 0.1054 | 388.37 | 1774 | 0 |
| east 30.2 | 6498 | 213 | 0.4078 | 531.73 | 5987 | 0 |
| all 15.1 | 5747 | 155 | 0.163 | 388.37 | 1856 | 0 |
| all 30.2 | 9398 | 298 | 0.4607 | 531.73 | 5992 | 0 |
| asymmetric | 8996 | 260 | 0.449 | 531.73 | 5987 | 0 |

### All sides +30.2 km at 3,020 m

| Seed | Control treatment | Interval | >1 m | Mean abs (m) | Max (m) | Changed receivers | Changed runoff |
|---|---|---|---|---|---|---|---|
| 311 | live | 1 | 1005 | 0.35819 | 97.64 | 54 | 15971 |
| 311 | matched runoff | 1 | 822 | 0.31207 | 99.665 | 54 | 0 |
| 311 | old gates | 1 | 1131 | 0.38097 | 97.64 | 54 | 15971 |
| 311 | no sediment | 1 | 400 | 0.19018 | 97.64 | 54 | 15971 |
| 311 | no imports | 1 | 356 | 0.19143 | 97.64 | 54 | 15971 |
| 548 | live | 1 | 1377 | 1.69294 | 794.053 | 712 | 15972 |
| 548 | matched runoff | 1 | 908 | 1.50978 | 801.347 | 712 | 0 |
| 548 | old gates | 1 | 1381 | 1.69508 | 794.053 | 712 | 15972 |
| 548 | no sediment | 1 | 1379 | 1.69916 | 794.053 | 712 | 15972 |
| 548 | no imports | 1 | 1391 | 1.69861 | 794.053 | 712 | 15972 |
| 548 | flexure | 5 | 6432 | 9.69046 | 806.562 | 1072 | — |
| 548 | no flexure | 5 | 5967 | 9.69808 | 804.129 | 1072 | — |

The ordinary 311 run includes complete screening histories. The ordinary 548 run includes the two fifth-interval bending controls added later. The wide 311 run includes consecutive-size comparisons. Read the JSONL logs for the complete matrix.

### Separate marine and nonmarine changes

These first-interval counts use the 3,020 m atlas exports checked against full-precision logs. Nonmarine includes inland lakes. The marine mask did not change in these comparisons. The river snapshot precedes slides, outlet cuts and marine deposition. A difference appearing later cannot by itself identify the subroutine that caused it.

| Seed | Added 30.2 km | Nonmarine cells | Nonmarine >1 m | Marine >1 m | Max nonmarine (m) | After river stage >1 m, marine |
|---|---|---|---|---|---|---|
| 311 | north | 14500 | 132 | 714 | 19.33 | 714 |
| 311 | south | 14500 | 63 | 28 | 97.64 | 28 |
| 311 | west | 14500 | 66 | 0 | 27.65 | 0 |
| 311 | east | 14500 | 4 | 777 | 1.75 | 777 |
| 311 | all | 14500 | 299 | 706 | 97.64 | 706 |
| 548 | north | 15964 | 877 | 2 | 1037.42 | 2 |
| 548 | south | 15964 | 40 | 3 | 69.75 | 3 |
| 548 | west | 15964 | 97 | 1 | 11.79 | 1 |
| 548 | east | 15964 | 926 | 0 | 794.59 | 0 |
| 548 | all | 15964 | 1361 | 16 | 794.05 | 16 |

Run the alignment and stage audit with the exported fields and matching log, for example

    node tools/world/region-audit.mjs fleet-results/regional-311.json docs/land/regional-data/ordinary311.jsonl

## Reproduction

Run from the repository root under the usual worker lock or through Fleet.

    node tools/world/region-check.mjs
    node tools/world/regional.mjs 311 3020 --batch --full
    node tools/world/regional.mjs 548 3020 --batch
    node tools/world/regional.mjs 548 3020 --wide --full
    node tools/world/regional.mjs 311 3020 --wide --full

Batch shares the parent across both resolutions and limits 604 m to the
first interval. Without batch, omit --full to stop early except for the
fifth-interval pair. The JSON lines are the measurements. Open
[Claude's atlas](../../tools/world/regional.html) locally and load a
fleet-results/regional-*.json file. The maps use nominal cell footprints
and six decimal places. The combined influence layer is a display index.
Inspect raw fields before drawing conclusions. Outlet IDs mark individual
terminal cells, which can move simply because the outer edge moved.

This is a research interface. It does not extend resource placement,
volcanic event selection, persistent game saves or the playable map.
