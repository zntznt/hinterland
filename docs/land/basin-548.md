# Why did the basin at cell 6280 switch outlets?

Seed 548, nz setting, first experimental fine interval, 3,020 m spacing.
The site is at 453.653 km east, 74.677 km south on the sheet. Its control
index is 6280. It is a lake-bed sample in both solves. Elevations below are
bed elevations, not the surface of a lake or depths of flowing water.

## One extra column exposes a corner bug

The control and all ten eastward extensions share exactly the same starting
height, −499.161 m, and the same vertical tectonic displacement, −8.137 m.
Candidate 169 on the north edge also keeps its height (−92.123 m). It is
always the low point within the 15-cell search, never an inlet and never a
marine gate. The land-exit mask changes anyway.

The original test compares an inland-distance field on the edge with one
about 45 km inside the rectangle. It clamps both axes to stay away from the
rim. The north edge at column 169 therefore samples column 164, row 15 in
the original rectangle. Extending the east edge by one cell moves the
reference to column 165, row 15. The difference flips from +3,688.8 m to
−1,909.5 m. That opens a new land outlet in unchanged terrain. The field
is a regional proxy for distance inland. It does not measure a river slope.

| Extra columns east | Outlet | Upstream grid cells including site | Routed m³/s (annual mean) | Minimum escape elevation (m) | Bed after river step (m) |
|---|---|---:|---:|---:|---:|
| 0 | Marine cell 1139 | 461 | 209.5 | 513.52 | 530.12 |
| 1 | Land exit 169 | 20 | 14.1 | 438.61 | −507.30 |
| 10 | Land exit 169 | 51 | 39.4 | 349.99 | −264.47 |

The first link from the site already differs. Water heads one row north
in the control and northeast with ten extra columns. In the model these
are drainage paths on a filled surface. The narrow lines across a lake
do not establish a literal channel on its floor.

## What the intervention demonstrates

- Opening only 169 on the original grid reproduces the one-column bed
  elevation and catchment count. Closing only 169 on the ten-column grid
  restores the control outlet and bed elevation but recovers only 271
  contributing cells. Restoring all old exits also leaves 271.
- Matching local runoff on shared terrain keeps the expanded outlet and
  changes the expanded bed to −271.23 m. Transplanting the original imports
  leaves the expanded bed at −264.47 m. Removing imports in both worlds
  preserves both bed heights. These are controlled interventions on the
  first solve with the applied rise held fixed.
- The bed gap of 794.59 m is the difference in deposited thickness. The
  control stores 9.462 km³ and the ten-column run stores 2.215 km³ on
  a single 9.1204 km² cell in 229,367 simulated years. One column adds
  no sediment here. This is a model diagnostic. Such a long interval
  with frozen routing and cellwise lake filling needs a timestep and
  lake-wide redistribution study before interpreting thickness as geology.
- An independent eight-neighbour search checks escape at the identified
  saddle elevation and failure one micrometre below it. Blocking the saddle
  also prevents escape at that level. The ten-column pass lies directly
  on the new east edge at column 189, row 18. Adding columns 6, 9 and 10
  reveals lower passes. Fixing the corner rule cannot establish convergence.

## Experimental remedy

The optional normalRim flag on finish samples straight inward, leaving the
tangential coordinate unchanged. True corners keep their diagonal sample.
The coarse parent and the default mask remain unchanged. On the first
solve the flag puts all eleven widths on exit 169 and removes the initial
one-column height discontinuity. This establishes geometric consistency
for this case. It does not prove water can escape through that exit beyond
the simulated area. The separate perimeter search still wraps corners.

## Independent parent and resolution check

All 14 coarse samples within 3.02 km of exit 169 lead to the same northern
land terminal (335), approximately 77 km north of the sheet. The parent
supports northward drainage, but it also has an artificial rim. Nearby
filled elevations are about +223 to +228 m. The nominal fine outlet at
−92 m does not inherit that downstream water level. The existing handoff
retains the last coarse routing graph between updates. Its filled surface
and the final parent heights are from different stages.

With normalRim enabled in finish itself, both 3,020 m runs end at 169
and match the replay bed heights. The 30.2 km expansion still changes
bed height by 242.82 m. At 604 m the closest site lies about 371 m away.
Both widths route it to the same northern exit (860), about 8.5 km east
of the screening exit, with bed elevation −474.654 m in both runs.
Discharge changes from 3.863 to 3.970 million m³/year. This is one nearby
sample, not proof of regional convergence or correct sediment transport.
The next comparison should impose the exterior spill elevation along
connected paths, and check for exterior paths that re-enter the sheet.

The paired maps show the original control and expansion before the
experimental fix. Their distances and positions follow nominal cell
centres. The solver uses jittered coordinates. Shading is exaggerated.
The small amber contributing area above the site excludes imported area.
The interactive atlas highlights the entire terminal watershed instead.
Atlas “Land” means nonmarine and includes inland lakes.

## Reproduce

Run the parent and capture with the same Node runtime as the archived
regional-548.json, or regenerate the regional reference locally. Use the
shared worker lock or Fleet for world generation.

    node tools/world/region-check.mjs
    node tools/world/rim-check.mjs
    node tools/world/regional.mjs 548 3020
    node tools/world/capture-basin.mjs
    node tools/world/basin-replay.mjs fleet-results > trace.jsonl
    node tools/world/basin-check.mjs fleet-results trace.jsonl > passes.jsonl
    node tools/world/basin-parent.mjs

The replay writes a self-contained basin-map.html with both maps.
The capture saves inputs just before routing. The replay checks every
control and ten-column river-stage elevation, discharge and marine flag
against the earlier full regional export. The atlas uses its post-interval
terrain and the matched replay graph. Terminal IDs use the control lattice.
Array indices in each path are local to its own grid. The replay and
connectivity checks are archived in [basin-data](basin-data).
