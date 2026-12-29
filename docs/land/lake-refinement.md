# A shorter clock for lake sediment

Decision: keep the solver opt-in. The experiment changes where newly trapped
sediment lands and how often drainage can reorganize. It has no effect on
existing saves, normal generation, or the original lake solver.

## Where the sediment goes

The earlier [controls](lake-window.md) kept every deposit on its routed
cell or mixed it instantly through the whole connected lake. Here each
new deposit exchanges material with its eight wet neighbours at the same
projected spill level. The proposed transfer depends on the difference
in newly trapped thickness. An orthogonal link transfers one twelfth of
that difference, a diagonal one twenty-fourth. No donor can offer more
than half of its current deposit per pass. A receiver limits all incoming
offers together to its remaining space. Each rejected amount stays at its
source. Dry ground, other spill levels and the edge reflect material.

This is a finite-distance settling experiment. Only the new sediment moves.
There is no remobilization of the whole bed, calibrated diffusivity,
grain sorting, or separate plume velocity. Original cellwise trapping still
sets how much sediment enters and leaves the lake in that solve. Later
routing responds to the altered terrain. Four exchanges per new load are a
test choice. In open space squared travel distance scales with pass count
times squared grid spacing. The 604 m test therefore includes 100 exchanges
as well as four to compare against four at 3,020 m. Real margins, saturation
and different parent sampling break exact equivalence.

## Adaptive time

Each proposed interval starts from the same bed, slide backlog, slope
memory and channel history. A fork advances once, another twice over half
the time. Only the two smaller advances enter accepted history. Rejected
branches are discarded. The default error is the root mean square of
the two final bed differences over all cells, including margins and sea.
The algorithm bisects again above tolerance. At the depth limit it
accepts the two smaller steps and reports the unresolved pair. A local
pass does not bound accumulated error.

Runoff rates, rock coefficients, imported rates, prescribed vertical motion,
marine gates, land terminals and the random epoch remain fixed through
each replay. Every accepted substep reroutes. This isolates drainage,
incision, deposition and slides. It omits new weather, flexible crust,
coastal transport, outlet cutting and stratigraphic updates. In particular
the experimental normal rim changes the open mask at fixed inherited
uplift. Only seed 548 also uses the [parent stage](basin-548.md) at 169.
The eastern extension is 30.2 km. Comparisons to a uniform schedule are
sensitivity measurements. None of the uniform schedules is ground truth.

| Seed | Extra east km | 1 m target, accepted steps | Unresolved pairs | RMS vs 64 steps (m) |
|---|---:|---:|---:|---:|
| 311 | 0 | 20 | 0 | 2.85 |
| 311 | 30.2 | 18 | 0 | 2.79 |
| 548 | 0 | 52 | 10 | 4.48 |
| 548 | 30.2 | 58 | 9 | 3.42 |

Increasing the ceiling from 64 to 256 accepted steps removed all unresolved
pairs for 548. The original width needed 74 accepted steps, the wider
one 84. These counts exclude discarded trials. The final bed at the
original site was −470.05 m versus −469.86 m with 256 uniform steps.
Despite that close match, domain RMS was 7.84 m and the worst difference
360.66 m. Even 128 uniform steps differed from 256 by up to 361.24 m.
At the wider extent the adaptive bed was −473.13 m versus −452.52 m
uniformly. Outlet 169 remained stable at the site.

## Lake history and water

The offline viewer samples twelve checkpoints from the 74-step replay.
The actual simulated intervals vary. The marked cell gained 37.25 m of
gross deposition while the bed rose by 29.11 m. Its potential water depth
fell from 937.77 to 743.35 m. Its connected depression shrank from 7,889
to 2,855 km² and its capacity fell from 1,555 to 446 km³. The entire
domain's potential storage declined from 4,421 to 643 km³. These figures
include the simulation margins. Spill level is a geometric threshold.

For a separate storage test we start dry, carry water by position between
snapshots and add local runoff plus imported discharge once per interval.
Connected depressions share a horizontal surface. Storage above capacity
flows downstream. Pools use one exit with the fewest downstream links to
maintain an acyclic graph. Changes of pool membership can split or join
the inherited water. Groups use eight-neighbour connectivity and a 3 mm
spill-level tolerance on rounded data. Split and merge candidates count
overlapping groups, not confirmed geological events.

The no-loss replay ends with 643 km³, all 186 groups overflowing.
A deliberately imposed loss of one metre per year over potential lake
area leaves 581 km³ and 155 overflowing. This is an illustrative sink,
not an evaporation estimate. The marked basin fills under both scenarios.
These time gaps span thousands of years. End-of-interval accounting
cannot reconstruct seasonal dry spells or the exact time of a breach.
Water is diagnostic and does not feed back on the sediment replay.

## Fine detail

One 604 m solve uses the normal rim, without the single coarse terminal
floor. The two alternatives share the same initial runoff, sediment
trapping and slide calculation. The full grid traps 312.56 km³. Its
maximum deposit is 772.26 m locally, 286.19 m after four exchanges and
149.11 m after 100. In that last case 202.71 km³ changes cells. At the
nearest site to the coarse focus, local deposition is zero and the
100-pass result is under two millimetres. The striking coarse deposit
cannot be generalized to the fine mesh. The high-resolution map shows
one trial interval, not a time-converged reconstruction.

## A stricter error test still misses drainage switches

Against 512 uniform steps on the original 548 grid, the 74-step history
has 9.94 m RMS discrepancy and 224 cells draining to different terminal
cells. Also requiring the maximum trial difference to stay under 20 m
raised the accepted count to 216 and left 42 unresolved pairs at the
ceiling. It reduced the maximum discrepancy from 360 to 226 m and changed
the terminal disagreement count to 293. The 20 m bound is an experiment,
not a calibration. Neither error rule detects the timing of a breach or
capture reliably. Locate the actual change of spill path inside an
interval before increasing the step ceiling again.

## Reproduction and checks

All world runs used Fleet on Windows 11 x64 with one worker per job.
[Run logs and snapshot identifiers](refinement) record the commands,
job IDs, platform and SHA256. The second capture was made with a seed
311 copy of the capture script. The committed script now accepts the
seed as an argument. The paired job ran the east 548 and both 311
commands in sequence. The 548-0 archive predates the whole-region
earth ledger. All 45 runs check the sediment redistribution ledger.
In the 36 runs with the additional ledger, net bed change after removing
tectonic motion plus queued slide material and terminal export agrees
with external imports to within 0.036 m³ over each entire experiment.
This is numerical bookkeeping, not a validation of geological rates.

Run these from the repository root under the shared worker arrangements.
Keep the captures in fleet-results between runs. The history script
checks exit identity by following actual downstream links. Counts of
outlet changes compare terminal cells across the whole simulation grid.

    node tools/world/capture-basin.mjs 548
    node tools/world/capture-basin.mjs 311
    node tools/world/lake-refine.mjs 548 0
    node tools/world/lake-refine.mjs 548 10
    node tools/world/lake-refine.mjs 311 0
    node tools/world/lake-refine.mjs 311 10
    node tools/world/lake-refine.mjs 548 0 fleet-results --deep
    node tools/world/lake-refine.mjs 548 10 fleet-results --deep
    node tools/world/lake-refine.mjs 548 0 fleet-results --stress
    node tools/world/lake-detail.mjs
    node tools/world/lake-history.mjs fleet-results/deep.json
    node tools/world/lake-storage.mjs fleet-results/deep.json fleet-results/basin-0.json
    node tools/world/lake-plates.mjs
    node tools/world/lake-refine-check.mjs
    node tools/world/lake-water-check.mjs
    node tools/world/lake-archive-check.mjs

Open evolution.html offline. It embeds both datasets. No historical
world data, solver options or display assumptions are promoted to the
default game.
