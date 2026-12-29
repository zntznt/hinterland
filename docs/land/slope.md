# Does slope memory explain the incision gap?

## A reach with a known solution

With unit discharge, no deposition, no uplift and a fixed outlet,
choose the rock coefficient so that a bed initially 10 m high obeys

    dh/dt = -10 (h/10)^p

After one year the exact height is 10/e for p = 1, or
10 p^(-1/(p-1)) for p > 1. In the linear case the implicit solve
returns 10/(1+1/n)^n after n equal steps. All four rules give 5 m in
one step and 3.69312 m in 128 steps, approaching 3.67879 m. Even a
constant coefficient leaves a large one-step integration error.

For the game's p = 2.3, the exact height is 5.26924 m. The solver
leaves one power of slope implicit and evaluates the other 1.3 powers
from the starting bed. The experiment varies only the coefficient
multiplying the implicit slope.

| Rule | 1 step | 4 | 16 | 64 | 128 |
|---|---:|---:|---:|---:|---:|
| Native | 5.00000 | 4.88406 | 5.14165 | 5.23628 | 5.25268 |
| Frozen | 5.00000 | 4.09600 | 3.79085 | 3.70735 | 3.69312 |
| Elapsed | 5.00000 | 4.42497 | 4.19625 | 4.13120 | 4.12001 |
| Instant | 5.00000 | 5.21135 | 5.25530 | 5.26579 | 5.26752 |

- Native takes the geometric mean of the previous and current coefficient.
- Frozen holds the first native coefficient for each reach from the
  first step when it is a river. It still allows the implicit slope
  to change and incision to shut off on reversed slopes.
- Elapsed gives the previous log coefficient weight 2^(-dt/T), with
  T the duration of the original interval. This preserves a half-life
  of one interval of active river time. The choice has no calibration.
- Instant uses the current starting slope without historical smoothing.

New reaches without a previous coefficient start at the raw value.
Lake cells skip updates. A retry of the flow direction solve does
not advance memory. Frozen and elapsed deliberately change the
continuous model. Their errors illustrate the cost of retaining a
lag when the target equation has none.

## Fixed river paths in interval 5

Use the [supply study](supply.md) for seed 311, past nz, 604 m.
All runs share the same bed and inherited slope memory at the start
of the 112,497-year interval. Keep the same moving sills, forward
incision and projected wetness. Only interval 5 uses a diagnostic
coefficient rule. The routing graph matches exactly in all 20 runs.
Native, frozen and elapsed produce identical one-step terrain.
Instant discards inherited memory, so its first step differs.

Gross incision above and including probe 355382 in km³.

| Rule | 1 step | 4 | 16 | 64 | 128 | Change 1 to 128 |
|---|---:|---:|---:|---:|---:|---:|
| Native | 8.7133 | 9.9446 | 11.8176 | 12.2219 | 12.2529 | +40.62% |
| Frozen | 8.7133 | 8.8643 | 8.8822 | 8.8838 | 8.8846 | +1.97% |
| Elapsed | 8.7133 | 8.6434 | 8.6235 | 8.6113 | 8.6102 | -1.18% |
| Instant | 9.9446 | 11.1202 | 12.1392 | 12.2725 | 12.2752 | +23.44% |

Removing historical smoothing reduces the absolute refinement gap
from 3.540 to 2.331 km³, about 34%. Most of that reduction happens
because the one-step result rises. At 128 steps native and instant
differ by only 0.18%. Their corresponding lake deposits are 7.703 and
7.715 km³. This comparison includes feedback from bed and lake changes.
It cannot assign a universal fraction of error to memory.

The near-flat elapsed series is misleading. It keeps an inherited
coefficient influential for tens of thousands of years and ends near
the frozen result. It also fails the isolated nonlinear reach test
as an approximation to the unsmoothed equation. A stable result can
still be solving the wrong problem.

Keep the native default. Next test a nonlinear solve that recomputes
the coefficient from the candidate end slope within each step, keeping
the bed at the start and all external forcing fixed during retries.
Check its residual and the known solution before judging it by a
basin total. Neither the 128-step output nor this one interval is
a validation of real erosion rates.

## Reproduction

    ../slot.sh node tools/world/slope-check.mjs
    ../slot.sh node tools/world/slope-study.mjs

The Mac arm64 Node 26.15.1 study reused the saved coarse checkpoint.
The command regenerates it. Native incision, lake storage and export
matched prior measurements within 0.001 m³ at all five resolutions.
All 20 basin residuals were below 0.0006 m³ in magnitude. No slides
were released or left pending in the basin.

The analytical fixtures passed on the Mac and on Windows 11 x64.
Fleet job `fleet-4dc96375812f4c12` also passed the existing transport
fixtures on Windows, isolated revision `e4937c98c90c`, snapshot SHA256
`ad0abb2770846c15e50e9d18a9233fef14abf904e87e6e30ed7fdb6e38fcff8f`.

The [nonlinear study](nonlinear.md) compares the two iterative solvers.
