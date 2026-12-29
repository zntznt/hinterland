# Nonlinear river incision on a fixed graph

**Decision.** Keep the production default. Newton is the faster of the
two experimental solvers on this interval. At one step, both methods
agree on the amount of incision within 0.006 m³ in a basin with
10.145 billion m³ of incision. Subdividing that interval still changes
incision by more than 20%. Solving each step accurately cannot make
a 112,497-year step resolve the history inside it.

## Which equation is solved?

For each river cell let d be the positive part of the candidate end
height minus the candidate downstream height. A lake or terminal
receiver has a fixed base equal to its initial filled height. Write
C = K (Q^0.45 / length)^p. The new modes use erosion rate C d^p.
The [slope study](slope.md) controls include a low-slope cutoff and
native also includes memory. The nonlinear branches omit both.
Differences from those controls include this change in the equation.

Both methods reuse the two river sweeps. Picard freezes C d^(p−1)
then takes 45% of the drop correction. Newton uses tangent slope
p C d^(p−1) and subtracts (p−1) C d^p from the linear rate. It halves
the correction if the proposed drop exceeds twice the trial drop
plus one metre. This numerical guard has no geological calibration.
Each pass recomputes the fluxes and lake deposits from unchanged
input. Only an accepted step moves the bed and releases new slides.

The per-reach residual in metres is the absolute value of

    bed change − uplift + dt C d^p − G outgoing volume / contributing area.

Divide by the maximum of 1 m, absolute net bed change after uplift,
incision and river deposition. Require the largest ratio below 1e-10
and minimum river export at least −1e-5 m³. Reject after 96 passes.
After a rejected routing pass reroute before continuing. The stats
error array is reused on the next solve. Use a separate fork per rule,
since nonlinear steps leave the legacy slope memory untouched.

## Known answers

The independent fixtures use scalar bisection for the discrete solution
and an analytical time series for a falling bed. They include constant
uplift, an outlet drop, contrasting rock, a confluence, reversed flow,
two lake capacities, both sides of the historical low-slope cutoff,
and rejection followed by retry. At 1,024 steps both methods reach
0.04881% relative error for the linear bed and 0.03127% for p = 2.3.
These are checks of equations and units. See the [scientific review](nonlinear-science.md)
for limits on interpreting fitted parameters.

## Interval 5 of seed 311, past nz, 604 m

The [supply study](supply.md) defines the tree ending at cell 355382.
Use its unchanged starting terrain, forward incision and projected
wetness. Fix links between subdivisions. The table gives gross km³,
maximum normalized residual over all river cells and steps, and
elapsed seconds on Mac arm64 Node 26.15.1. Times include local
diagnostics and optional data export, excluding checkpoint generation.
The control rows use the existing experimental safeguards.

| Rule | Steps | Incision | Lake deposits | Exit | Peak passes | Residual | Seconds |
|---|---:|---:|---:|---:|---:|---:|---:|
| native | 1 | 8.7133 | 5.2481 | 0.0684 | 3 | — | 0.50 |
| instant | 1 | 9.9446 | 6.0140 | 0.1357 | 3 | — | 0.43 |
| newton | 1 | 10.1451 | 6.1266 | 0.1199 | 11 | 4.8e-12 | 0.88 |
| picard | 1 | 10.1451 | 6.1266 | 0.1199 | 39 | 9.8e-11 | 2.17 |
| newton | 4 | 11.0363 | 6.7665 | 0.2220 | 12 | 2.3e-12 | 2.59 |
| newton | 16 | 11.9631 | 7.4913 | 0.2607 | 14 | 2.2e-11 | 7.97 |
| newton | 32 | 12.1127 | 7.5961 | 0.2663 | 16 | 1.4e-11 | 14.40 |
| newton | 64 | 12.1916 | 7.6508 | 0.2691 | 15 | 9.3e-11 | 20.74 |
| newton | 128 | 12.2355 | 7.6828 | 0.2706 | 15 | 9e-11 | 29.30 |
| newton | 256 | 12.2574 | 7.6962 | 0.2714 | 11 | 9.9e-11 | 60.84 |

Both basin totals pass the proposed 1% final doubling criterion.
From 128 to 256 steps incision changes 0.18% and lake deposition
changes 0.17%. The maximum basin budget discrepancy was 0.00166 m³,
under 2e-13 of supply plus incision. There were no slide releases in
the tree. The largest sampled process RSS was about 1.60 GB.

## Spatial check

Claude reviewed the native, Newton one-step and Newton 16-step maps
at desktop and tablet widths. The 240 by 200 crop starts at column 157,
row 295. The two one-step nonlinear solutions differ by at most
1.55e-9 m in this crop. Refinement gives a different picture.

| Newton steps | 95th percentile absolute bed change m | Maximum m | Cells over 1 m | Changed lake classification |
|---|---:|---:|---:|---:|
| 16 to 32 | 0.01082 | 45.62 | 141 | 133 |
| 32 to 64 | 0.00509 | 38.33 | 83 | 90 |
| 64 to 128 | 0.00261 | 21.25 | 32 | 63 |
| 128 to 256 | 0.00135 | 10.26 | 5 | 46 |

At global column 322, row 443, a lake cell stays submerged on every
step of the last three runs. Incoming volume divided by cell area
rises from 88.82 to 121.43 to 137.16 m. The cell stores 65.18% each
time, giving 57.89, 79.14 and 89.40 m of deposit. Over 99% arrives
in the final quarter. The changing input explains this local error.
The upstream mechanism still needs a trace. Start with the first
upstream link where the timing of this late pulse diverges.

Claude flagged a large mismatch at crop column 122, row 106.
I checked the native one-step control before slope limiting at
360778 → 359879. Its final drop is 17.754 m over 436.928 m with
Q = 1.07219e10 m³/yr and K = 1.25486e-8. Applying the pure power
law at that final slope for the entire interval implies 21,453.10 m
of incision. The control actually removes 28.42 m net. The difference
of 21,424.68 m measures disagreement with the alternative equation.
It is neither observed terrain loss nor an error estimate against
real terrain. Newton's one-step drop is 1.339 m at this link.

The atlas passed 31 synthetic browser checks and loaded the three real
runs in Chrome. Claude reviewed the first rendered version and changed
the legends, profile, null handling and crop checks. The revised page
passed the automated checks. Phone layout and a second visual review
of the revised page remain untested.

Full evolution with changing river paths, marine transport, feedback
and multiple seeds remains outside this experiment. The coupled model
should stay experimental until local sediment pulses are understood.
## Reproduction

    node tools/world/nonlinear-check.mjs
    ATLAS=examples TRACE=cell ../slot.sh node tools/world/nonlinear-study.mjs native:1 instant:1 newton:1 picard:1 newton:4 newton:16 newton:32 newton:64 newton:128 newton:256

Use a fresh output directory. TRACE is a filename prefix for the cell
history at global column 322, row 443. Open [Claude's atlas](../../tools/world/incision.html)
locally and select up to eight exported JSON files. Compare native:1,
newton:1 and newton:16 first, then newton:64, newton:128 and newton:256.
Switch to full colour range for extremes. The profile uses grid centres,
so lengths approximate the jittered geometry. The mask is the lake
classification in the final solve. It does not report post-step water
depth. The bed change excludes vertical forcing. Residuals refer only
to the final substep before slope limiting.

These runs used the saved coarse checkpoint. The command reconstructs
it from seed. Both 64 and 128 steps repeated with identical basin
totals after adding rejected-step history restoration. The numerical
controls reproduced the earlier slope study. All timings are single
observations. RSS sampled at run boundaries includes the rest of the
Node process and cached terrain.

The standalone fixtures ran locally and on Windows 11 x64. Windows
world generation remains outside the reference profile.

| Fleet job | Snapshot SHA256 | Windows result |
|---|---|---|
| fleet-0d8306d73ad34144 | 4fa6e35764c5e43c90dcd8f92231640afa7d85fd3f3b075b1d447e9e0908b116 | Analytical, transport and slope fixtures passed |
| fleet-ac21b9ef0c4c44f2 | 8fa58987d1feec6c373086c238295519eac73c3a3267478bb500e22d152e6bea | Expanded nonlinear tests including rejection, restoration and retry passed |

The [pulse and routing study](pulse.md) traces the late outlier and tests coupled evolution on two seeds.
