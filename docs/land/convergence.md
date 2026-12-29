# Basin convergence and runtime replay

## One basin, three timesteps

The moving-sill experiment still fails to converge. Seed 311, past nz,
604 m grid. Use the original Mac Node 26.15.1 math mode for this table.
The three runs share the same coarse checkpoint. They split the first
30 fine intervals into one, two or four parts and leave the final 119
sea-level intervals alone. Hold the river graph and shore between
subdivisions. Update the crust at the original interval boundaries.
The marine sediment solver still makes adaptive choices.

| Early steps | South surface m | West surface m | Original drainage area water km³ | All visible lake water km³ |
|---:|---:|---:|---:|---:|
| 30 | 446.12 | 446.12 | 745.18 | 759.92 |
| 60 | 434.83 | 434.83 | 633.43 | 645.89 |
| 120 | 416.67 | 415.98 | 530.73 | 543.13 |

The first halving removes 111.75 km³ from the original area and the
second removes another 102.70 km³. The south surface changes by 11.29 m
and then 18.16 m. There is no basis for selecting the finest of these
runs as ground truth. These are alternative histories, not a water budget
for a lake draining over time.

### How the comparison follows the water

Start from cells 448031 and 259148. For each, follow downstream pointers
to the terminal and select the first highest bed on the path. Several
passes can be nearly level, so a change in that location alone is weak
evidence. Upstream cells on the playable sheet form the measured drainage
area. The original area contains 20,173 km². In each run, sum all mapped
lake depths inside the **same** original area to obtain the fourth column.
The two probes initially share that area. Do not add their volumes.

The diagnostic also measures lake patches upstream of the current pass
within 1 cm of each probe's water surface. Its overlap ratios divide the
intersection by the union of two successive masks.

| Early steps | South pass | West pass | South drainage overlap | West drainage overlap |
|---:|---:|---:|---:|---:|
| 30 | 353492 | 353492 | — | — |
| 60 | 356280 | 340922 | 60.0% | 97.0% |
| 120 | 355382 | 282525 | 99.4% | 15.8% |

Between the last two runs the south pass moves 0.86 km. Its upstream
drainage almost entirely overlaps, yet lake footprint overlap is only
69.7%. The west pass moves 45.6 km and its lake footprint overlap is
2.6%. All probes terminate at cell 310155 in all runs. A stable terminal
alone misses these changes.

Reproduce from the worktree under the shared host lock.

    ../slot.sh node tools/world/convergence.mjs

The command rebuilds the coarse state once. Add `--legacy-sills` for
the old capacity rule. This table covers the experimental rule only.
It does not show that one rule converges faster than the other.

## Replay a reference math profile

The ordinary generator continues to use the installed runtime's math.
The cache key now includes Node, V8, platform, architecture and a numeric
fingerprint as well as the terrain sources. Older cache files remain on
disk. The next run builds a fresh entry. The map metadata records this
identity, the revision and grid spacing.

    ../slot.sh node tools/world/replay.mjs replay-check 604
    ../slot.sh node tools/world/replay.mjs coarse-trace
    ../slot.sh node tools/world/replay.mjs grow 311 past nz OUTPUT_DIR

Replay checks 8,192 function values before loading world code. If they
do not match the reference, it tries a fresh process with the alternate
power implementation and checks again. An unsupported runtime or a second
mismatch stops the run. The profile selects the earlier Node 22 math
behavior from the [runtime study](sediment.md). It can generate different
terrain from the native Node 26 experiments above.

The first output line of replay-check identifies the runtime. Compare
the second line across machines. The check builds from scratch and also
serializes and reloads the world, verifying the ordered deposits and the
water model on restore. A matching fingerprint alone cannot establish
agreement for every seed or architecture.

### Verified scope

On this arm64 Mac, Node 26.15.1 under the reference profile and Node
22.23.4 generated identical hashes for coarse terrain and routing, inlet
water and sediment, final bed, ordered strata, cover and erosion, raw
flow and routing, and the water pass. Each generated seed 311 independently
at 604 m. The two restore checks passed. This verifies one world on one
architecture. The Windows comparison remains open because the Fleet
coordinator could not be reached.

    ../slot.sh node tools/world/replay.mjs replay-check 604 > report.jsonl
    node tools/world/replay-check.mjs --verify report.jsonl

The reference is `tools/world/replay-311.json`. The verifier rejects
a different seed or profile. When the physical model changes, investigate
the changed fields before replacing the reference.

The two experiments answer separate questions. Replay reproduces the
same discrete trajectory. The early timestep study shows that the
trajectory still depends strongly on the chosen time resolution.
