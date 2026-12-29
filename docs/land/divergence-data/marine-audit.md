# Outlet and marine audit

Source revision `b50db34`. Paths below are relative to `src/world`.

## Reproduced failure of the loose sediment limit

At `land.mjs` lines 84 and 112, the wave step limits erosion by available
cover. The subsequent creep step tests whether the higher cell has more
than 1 m of cover and applies implicit smoothing with no volume limit.
The layer removal routine (lines 143–159) can then erode lava or increase
the depth of removed rock. A marine mass balance can still close.

A two-cell call to `makeSea` gave this result on the Mac. Both cells
are wet gates, so there is no wave cut or new sediment. Set nx = 2,
ny = 1, N = 2, dx = 604 m, initial beds −1 and −101 m, exposed cover
2 and 0 m, sea level 0, time 1,000 years and input 0. The beds ended at
−32.094012 and −69.905988 m. The ledger reported net change within
2 × 10⁻⁹ m³ of zero. The donor lost 31.094 m despite having only 2 m
available. This matches the two-cell diffusion solution 100k/(1+2k)
with k = 300 × 1000 / 604². No inference about either full world follows
until instrumented.

At every marine call record the number, volume, location and maximum of
positive values of `before − h − capBefore` immediately before marine
layer settlement. Also measure exposed lava and rock removal separately.
Net change can miss erosion followed by redeposition. For the worst
interval take readings around each internal creep pass. A conservative
donor-limited flux test should preserve both mass and the exposed cover
bound.

## Other mechanisms to discriminate

- **Outlet forcing.** Lines 270–273 and 424–432 spread the fall to sea
  over an assumed distance equal to the sheet width. Cut volume leaves
  the domain separately from river sediment delivered to dry outlets.
  Record both. Count neither as marine supply. Replay with identical
  terminal locations and prescribed heights, then restore outlet cutting.
  The existing first inspection hook already includes the cut.
- **Marine schedule.** Lines 115–122 divide supply using the total input
  across the domain and cap at 16 substeps. Each pass reroutes the shelf
  with a new tie draw. Record the actual pass count, wet mask, stranded
  volume and ledger increments. Hold the count and random epochs fixed
  while changing river subdivisions. The input buffer is divided in
  place, so sum it before the call.
- **Exposure.** Lines 112 and 445 retain the final early wet mask as the
  creep domain through sea-level changes. Exposed shelf can still creep,
  and newly submerged cells can be ineligible. Count changed dry cells
  and compare with a current-wet-mask control.
- **Coarse boundaries.** Lines 312–321 fold land outlet cutting into
  uplift and copy adjacent bed changes onto gate cells after marine
  accounting. Log these as separate boundary terms before testing coarse
  sensitivity. Their direct effects are shared when using a common
  coarse handoff.

## Reproduce

Run `node tools/world/marine-probe.mjs` from the worktree. It uses the
public `makeSea` and `layers` functions. At 0 and 1 m of initial cover,
creep moved nothing. At both 2 and 40 m it transferred 31.094012 m. At
2 m, layer settlement recorded 29.094012 m in `gone` and deposited all
31.094012 m as marine sediment in the receiver. At 40 m, no rock was
removed. Add `--strict` to enforce the donor limit. This intentionally
fails at the 2 m case on the audited revision.
