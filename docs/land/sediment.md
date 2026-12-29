# Where the 19 m difference comes from

Seed 311, past nz, 604 m spacing, original southern pass cell 355382.
This follows a fixed point even when the pass moves. The measurements
are bed elevations. A different cell may control the lake in a new run.

## Separate the two phases

The paired tests hold the drainage graph and shore between subdivisions
of an original interval. The first 30 intervals each span 112,497 years.
The last 119 intervals each span 1,000 years with prescribed sea levels.
These four controls reproduce the feedback timing in the previous
[sensitivity test](sensitivity.md).

| Run | Early steps | Sea-level steps | Before sea history, m | Final bed, m |
|---|---:|---:|---:|---:|
| base | 30 | 119 | 432.611 | 433.812 |
| early | 60 | 119 | 413.133 | 414.468 |
| ice | 30 | 238 | 432.611 | 433.794 |
| both | 60 | 238 | 413.133 | 414.455 |

Halving only the later steps changes the final bed by 0.018 m.
Halving only the early steps changes it by 19.344 m. This locates
a sensitivity in this world. It establishes no general timestep limit.

## What happens in the early phase

1. In the baseline, flow jumps from 0.35 to 340 m³/s at interval 5.
   The finer run makes a similar jump at interval 7. By the end of
   interval 13, total scour is similar at 44.01 and 44.81 m.
2. During intervals 14–30 the cell spends most of its time underwater.
   The coarse schedule deposits 28.71 m of lake sediment. The finer
   schedule deposits 9.94 m and loses another 0.07 m to river erosion.
3. During those submerged steps the finer run receives 6.36 billion m³
   of sediment compared with 3.02 billion in the baseline. The model
   limits deposition to the space below the spill surface in 33 of 33
   submerged half-steps and 15 of 17 original steps. The extra incoming
   sediment mostly passes downstream. Altering settling speed cannot
   explain the difference in the capacity-limited steps alone.

The trace checks incoming volume against the eight neighbours' signed
exports and slides held from the previous step. It reconciles bed change
with uplift, net sediment, slope failure and subsequent marine or volcanic
change. These checks apply at this cell. There was no measurable slope
failure or marine adjustment here in the baseline or early-only control.

## Two independent timing issues

The crust responds once accumulated time exceeds 99% of one two-hundredth
of the world's age. The original test first updates after four intervals
or seven half-steps. That changes the time of uplift and flexure updates
by about 56,249 years. The interval schedule checks at original boundaries.
It gives 417.755 m in the early-only run, still 16.057 m below the reference.

The previous lake calculation subtracts the **new** floor from the **old**
spill height. In a one-metre-deep test basin covering 10,000 m², lifting
both by half a metre changes capacity from 10,000 to 5,000 m³. Lowering
both by the same amount raises it to 15,000 m³. Neither changes depth.
The moving-sill calculation projects bed elevations after vertical motion
along the selected path, treating the ocean as a fixed water level.
It preserves 10,000 m³ in both cases. It does not anticipate rerouting or
the erosion of a downstream sill during that step.

## Check the correction before changing defaults

| Feedback | Spill calculation | Original steps, m | Half early steps, m | Absolute change, m |
|---|---|---:|---:|---:|
| Every step | Old height | 433.812 | 414.468 | 19.344 |
| Original intervals | Old height | 433.812 | 417.755 | 16.057 |
| Original intervals | Projected height | 443.063 | 431.857 | 11.206 |

Changing the spill calculation also changes the baseline. In the
projected pair the final erosion solver routes only 0.007 and 0.040 m³/s
through this cell compared with about 352 m³/s originally. Its position
is fixed but its role has changed. The reduction here cannot establish
convergence for the entire lake. Re-identify the controlling passes,
compare water volumes and test other seeds before selecting a new default.

The ordinary one-step schedule remains unchanged. Subdivisions now
align crust updates by default. Use `feedback: 'step'` for the earlier
timing. The projected capacity is opt-in through `movingSills: true` in
the fine phase. The coarse history stays fixed for these comparisons.

## Reproduce

On the shared Mac, from the worktree, run the checks serially.

    ../slot.sh node tools/world/basins.mjs
    ../slot.sh node tools/world/accounting.mjs
    ../slot.sh node tools/world/outlet-history.mjs base early ice both
    ../slot.sh node tools/world/outlet-history.mjs aligned lifted refined

Outputs from the history tool are JSON Lines. Heights, rise, thickness
and slide loss use metres. Incoming, outgoing and stored volumes use m³
per step. Flow is annualized discharge in m³/s before evaporation.
The trace uses the original pass in all seven cases. Measurements here
used a saved coarse checkpoint on the Mac. The tool recreates the
coarse history when invoked from source.

## Same Mac, different runtime

On the same arm64 machine, Node 26.15.1 and Node 22.23.4 agreed on the
sample coordinates, neighbour distances and starting heights. On the
first coarse step, 7,632 runoff values and 9,351 vertical displacements
differed. Only 404 bed heights differed, by at most 4.55 × 10⁻¹³ m.
Every downstream pointer still matched.

The first observed difference in heights **rounded to millimetres** was
at step 32. This is a rounding comparison, not a 1 mm error bound.
The first observed routing difference was at step 40. The trace samples
every step through 12 and every fourth step thereafter. At the handoff
to the fine grid the incoming rivers supplied 27,691.929 m³/s on Node 26
and 8,066.061 m³/s on Node 22.

    ../slot.sh node tools/world/coarse-trace.mjs > current.jsonl
    ../slot.sh node --no-use-std-math-pow tools/world/coarse-trace.mjs > alternate.jsonl

Run the first command with the other Node binary as well. The second
command is a controlled diagnostic for Node 26.15.1 here. Check for the
flag in the local runtime before using it. Compare rows after the
metadata line. The hashes cover typed array bytes, so use like byte order.

With only `--no-use-std-math-pow` changed, Node 26 reproduced all 201
records after the Node 22 metadata line, including the final water
and sediment hashes. The included math sample yields 263.22982646764757
on the default Node 26 build and 263.2298264676476 on both other runs.
This isolates a runtime-dependent source of divergence for this case.
It does not tell us which trajectory is physically preferable.

The prior Windows reference supplied 27,718.745 m³/s. Neither of the
Mac results reproduces it. A fresh Windows trace was unavailable during
this run because the Fleet coordinator connection failed. For comparison
runs retain runtime, architecture, math mode, and input hashes alongside
the seed. For exact fine-only comparisons reuse a coarse checkpoint.
