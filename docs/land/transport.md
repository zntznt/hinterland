# Sediment transport under timestep refinement

## What the mass balance missed

Seed 311, past nz, 604 m spacing. In early interval 5 the older solver
balances the entire grid to 0.006 m³. It also sends a **negative** volume
of sediment out of 6,988 cells. Global accounting permits equal and
opposite local errors.

The river solver chooses links from the initial terrain and solves bed
motion implicitly. If the upstream bed falls below its receiver during
that solve, the signed slope can reverse incision. A cell with no supply
then gains sediment and sends negative material downstream. The public
export accessor clips negative loads. The diagnostic uses the signed
balance inside the solve.

A three-cell test isolates this case. An upstream bed at 6 m subsides
3 m above a receiver originally at 5 m. No sediment enters the system.
The old solver computes −15,222 m³ of export from the subsiding cell.
With `forwardOnly`, the solver disables incision on reversed links and
solves the coupled equations again. It can reactivate a link if the
slope recovers. Slope memory and the preceding slide load advance once
per physical step. A failure to settle in 64 passes stops the experiment.
The empty reach then exports zero and receives no deposit.

This protects the sign of incision. The river still follows its selected
path until the next routing event. Pond formation and delayed rerouting
remain approximations.

## Known answers

The checks in `tools/world/transport-check.mjs` use metre and year units.

- Two lake cells each trap half the load until full. With a 40,000 m³
  input and 10,000 m³ of space in the first cell, the second receives
  30,000 m³, stores 15,000 m³ if space permits and passes on the rest.
  Tests cover three capacity combinations and seven step counts, with
  and without rerouting.
- With zero incision, the local deposition law retains 1/(a+1) of the
  incoming load when the contributing area is a cells and G is one.
  Three reaches receiving 12,000 m³ store 6,000, 2,000 and 1,000 m³.
  Another 3,000 m³ reaches the outlet.
- A basin initially one metre deep with a 10,000 m² floor and a sill
  rising two metres has 30,000 m³ of space over a year. The moving-sill
  calculation alone stores 30,000 m³ in one step, 20,000 m³ in two and
  25,000 m³ in four. Once the bed reaches the rim, the next solve sees
  dry ground and ignores the new space. With `projectedWet`, a cell can
  also trap sediment if the vertically displaced terrain opens space
  along its current drainage path. All nine step counts from 1 to 64
  used in this check retain 30,000 m³ under both routing schedules.

## Isolating the river solver

Each replay starts from the same interval-specific bed, drainage memory,
pending slides, erosion coefficients, runoff and vertical displacement.
It divides that displacement evenly. The tests stop before the separate
outlet cut, marine redistribution and crust updates. The fixed case holds
the graph after the first routing pass. The other case recalculates it
at each subdivision with the same random field. The comparison therefore
includes changes to wetness and contributing area when rerouting.

The reference history uses the previously tested moving-sill calculation.
Each experimental solver runs only inside its own fork. The Mac used the
same saved coarse checkpoint as the earlier [basin study](convergence.md).
For each of the three intervals, subdivisions were 1, 2, 4, 8 and 16.
The single-step case is shared, yielding 27 runs per rule.

| Rule | Negative cell exports below −0.00001 m³ | Largest absolute budget residual |
|---|---:|---:|
| Previous | 223,155 | 0.0215 m³ |
| Forward incision | 0 | 0.0195 m³ |
| Forward incision and projected wetness | 0 | 0.0176 m³ |

Counts are cell-step events. The same cell or sediment can appear on
multiple links and in multiple alternative histories. The budget includes
external input, initial slides, bed storage, terminal delivery and pending
slides. The largest relative residual was below 1.3 × 10⁻¹⁵ of input.

The following values are **gross sediment deposited in lake cells**, in
km³, inside the original area draining through cell 355382 at the start
of each interval. They exclude later erosion of those deposits. Both
corrections are enabled.

| Interval | 1 step | 8 fixed | 16 fixed | 16 rerouted |
|---|---:|---:|---:|---:|
| 5 | 5.248 | 6.800 | 7.443 | 8.027 |
| 14 | 7.073 | 8.117 | 8.378 | 8.380 |
| 25 | 6.868 | 7.029 | 7.053 | 7.131 |

Interval 5 is the strongest counterexample. Deposition increases 42%
with unchanged paths. Rerouting adds another 7.8% relative to the
16-step fixed case. The probe's bed falls from 411.43 to 397.28 m
even with fixed paths. Numerical sensitivity survives both corrections.

## Full history

A separate run enabled forward incision from the beginning of coarse
growth through fine evolution, with ordinary lake settings. No link
exported less than −0.00001 m³. The smallest signed result was
−0.0000002384 m³ in the coarse solver. This is a sign check on river
links, not a whole-world conservation proof.

| Phase | Steps | Nonterminal link evaluations | Maximum solver passes |
|---|---:|---:|---:|
| Coarse | 760 | 80,159,416 | 5 |
| Fine | 149 | 75,572,648 | 4 |

## Basin convergence still fails

The [earlier experiment](convergence.md) provides the moving-sill baseline.
Both experiments use the same coarse checkpoint and refine only the first
30 fine intervals. Routing stays fixed within each interval. The final 119
intervals retain their original duration. The surface and original-area
columns below use both corrections. The last two columns compare all
visible lake water on the same map.

| Early steps | South surface m | West surface m | Original drainage area water km³ | Corrected total km³ | Moving sills alone km³ |
|---:|---:|---:|---:|---:|---:|
| 30 | 446.29 | 446.29 | 737.88 | 753.29 | 759.92 |
| 60 | 433.66 | 433.66 | 620.68 | 634.13 | 645.89 |
| 120 | 409.93 | 407.74 | 493.76 | 506.95 | 543.13 |

The two probes share one drainage area in the first corrected run.
Its footprint stays fixed for the original-area column. Adding the two
probes would count that water twice.

The successive decreases in total lake water grow from 119.16 to
127.18 km³. Between 60 and 120 steps the western spill moves 36.34 km.
The intersection of the two western lake masks covers just 1.57% of
their union. Even in the south, where drainage overlap reaches 97.83%,
the surface drops another 23.73 m.

Keep both corrections experimental. The isolated tests demonstrate a
local transport problem even without river migration. The coupled runs
also include shore erosion, marine transport and later routing changes.
They cannot assign the full 246.34 km³ difference to river transport.
The next test should split interval 5 at the instant a lake fills and
compare deposition with the same inflow history and fixed paths.


## Reproduction

Run from the worktree on the shared Mac with one worker. The first three
transport commands replay an unchanged coarse history and compare isolated
steps. The history command exercises the coupled model from the start.
The convergence command changes the fine model only.

    ../slot.sh node tools/world/transport-check.mjs
    ../slot.sh node tools/world/transport.mjs --legacy
    ../slot.sh node tools/world/transport.mjs
    ../slot.sh node tools/world/transport.mjs --rewet
    ../slot.sh node tools/world/transport-history.mjs
    ../slot.sh node tools/world/convergence.mjs --forward-only --rewet

Both changes are experimental. Native generation retains its previous
behavior. The optional trailing `--forward-only` flag on `grow.mjs` applies
the incision change to both phases and uses a separate cache entry.
Projected wetness requires moving sills and is exposed in the diagnostics.

## Runtime and platform checks

The Mac used Node 26.15.1 on arm64. On Windows 11 x64, Node 22.14.0
passed the sediment fixtures. Its coarse grid coordinates and neighbour
lengths matched the Mac, while the starting height bytes already differed.
Rounded millimetre values first differed at sampled step 32 and routing
at sampled step 40. Samples cover 1–12 and every fourth step through 44.

In a separate comparison of 1,024 arguments per function against Mac
Node 22.23.4, sine, cosine and logarithm digests differed. Exponential
and power (exponent 2.6) digests matched. These checks do not isolate
which operation changes the starting terrain. The Windows runtime lacks
the power switch and fails the replay profile. The launcher now reports
that incompatibility before starting a world.

| Fleet job | Isolated snapshot | Windows result |
|---|---|---|
| fleet-2477bd88347244c5 | 5d52488d7310 | Sediment, basin and accounting checks and coarse trace passed |
| fleet-020510937bc248ad | 59b1eb93743c | Rising-sill checks passed, reference replay failed with unsupported flag, exit 9 |
| fleet-12a3cbcef8e14b3a | 8ca58671a7d2 | Function comparison and explicit rejection of unsupported replay passed |

The default Mac generation matched the saved 604 m reference for seed 311
after the solver changes, including water after save and reload.

The [fill-time study](fill.md) follows this interval through 128 steps.
