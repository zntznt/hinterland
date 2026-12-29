# What the river is cutting through

The [evolving strait](strait.md) can use the generated geological column.
This is a one-way handoff at the opening. The experiment holds the
upstream terrain history and water supply fixed, then varies the local
material. It does not update the regional terrain or saved games.

## Provenance

Rebuild seed 548 with the same parent and padding as the basin capture.
Check every initial height, prescribed rise and river erosion coefficient
against that capture. Replay 385 two-year river steps. After each solve,
apply the native layer accounting to the net elevation change after
removing prescribed motion. This preserves stripping and burial that
would disappear if only the final elevation were used. The river solve
itself retains its original fixed resistance so that changing the
diagnostic cannot move the opening. Check the elevations and marine
classification of all 1,748 captured cells at year 770.

Read the exact surface sediment thickness from the layer stack. Probe
the material just below it and take centimetre-spaced midpoint samples
through the upper three metres for any further contacts. This is sampling
precision in a synthetic column. The map cells are 3,020 m across and
do not resolve either bank independently. The banks inherit the material
at the channel toe. Nearby profiles are context and swaps are controlled
experiments with the same water and opening geometry.

## Resistance

Use the existing dimensionless ROCK weakness index from numbers.mjs.
For consolidated material multiply the previous bed and bank retreat
coefficients by weakness divided by sandstone weakness. The reference
is a modeling choice. This preserves the generator's relative ranking
without claiming to have measured threshold stresses. Inherited loose
material uses the previous loose scour rate and threshold, with bank
retreat scaled by relative weakness. Deposits arriving after the opening
remain a separate mobile stock that shields both bed and banks until
removed. Inherited sediment is represented by depth in the substrate
profile and is counted in excavated bed volume, never added a second
time to that mobile stock.

When a cut reaches a contact, spend only the unused time in the next
material. The test holds stress constant within each hydraulic step.
Bank erosion stops at the grid width. The vertical limit is a numerical
bound. Reaching it does not demonstrate resistant rock.

## Result for seed 548

The opening has 660.258 m of generated cover above shale. All eight
adjacent cells also have cover, ranging from 23.29 to 1,498.80 m.
This is the generator's cumulative sediment category. It contains no
burial-dependent strength or compaction. Treating that whole thickness
as equally erodible is unjustified. These runs test only the near surface.

| Twenty-year case | Cut below sea (m) | Width (m) | Pool level (m) |
|---|---:|---:|---:|
| Previous uniform reference | 2.23 | 522.28 | 1.30 |
| Captured profile, 3 m limit | 3.00 | 529.95 | 1.14 |
| Captured profile, 10 or 30 m limit | 4.18 | 523.15 | 1.01 |
| Firmer bed sensitivity, 10 m limit | 2.15 | 559.44 | 1.24 |
| Bar then restored flow, 10 m limit | 3.90 | 521.60 | 1.05 |
| Granite substitution, 3 m limit | 1.39 | 513.89 | 1.53 |

The original 3 m limit clips incision and redirects the response toward
widening. The 10 and 30 m runs give identical final width and elevation.
Only the continuous surface cover justifies testing deeper limits here.
The firmer sensitivity uses the reference bed rate and threshold on the
inherited material, preserving its bank rate and the properties of new
deposits. This isolates assumptions about bed mobility. It is not a
compaction law. The shale substitution also hits the 3 m limit, so it
cannot establish an unconstrained shale depth.

After weak flow and two years of sediment delivery, full flow resumes
in year four. The lake overtops at year 4.19 and cuts below sea level at
year 5.62 on both the original and generated profiles. The shared loose
bar controls the opening time. Material differences show up after removal.

## Checks and reproduction

    node tools/world/strait-material-check.mjs
    node tools/world/strait-replay.mjs --material | node tools/world/strait-archive-check.mjs --material

The replay checks the same water, tracer, sediment and timestep bounds
as the prior strait runs. The archive contains 17 cases at four schedules.
For the optional full regeneration, use the same platform and input as
the original capture. The check requires exact equality of the forcing.

    node tools/world/capture-basin.mjs 548
    node tools/world/lake-refine.mjs 548 0 fleet-results --column

The last command prints the column snapshot. The two Fleet jobs have
their IDs, snapshot hashes, commands and platforms beside the logs under
marine/column.json and marine/material.json.
