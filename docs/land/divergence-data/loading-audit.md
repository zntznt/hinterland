# Uplift, loading and rock exposure

At baseline `b50db34`, the first four fine intervals provide a useful
control. **Fine flexure cannot initiate divergence during those intervals**
for the paired runs below. Any inherited coarse flexure is common to
both members of a pair. Begin by checking where opening a boundary
suppresses uplift and where a changed surface material alters erosion.

## Timing probe

I enumerated the event windows from `past(stream(seed, 'setting'), bumps(seed))`
using `S.on({N:0}, false, begin).rises`. This reads the schedule without
evaluating a terrain grid. I applied the midpoint and feedback tests in
`src/world/land.mjs` lines 217–220 and 399–446 with 30 early intervals,
one, two and four subdivisions, interval feedback and 119 later steps
of 1,000 years.

| Seed | Early interval, yr | Feedback threshold, yr | First new flexure applied | Elapsed after last feedback, yr |
|---|---:|---:|---:|---:|
| 311 | 112,497.36 | 345,898.15 | Interval 5 | 343,994.71 |
| 548 | 229,366.67 | 693,000.00 | Interval 5 | 577,733.33 |

Both schedules recompute flexure after intervals 4, 8, 12, 16, 20,
24 and 28. The fine phase starts with zero bending rate. At each
update the preceding change in sag divided by elapsed years sets the
rate for the next window. The last rate continues through the sea-level
record. No final update applies the response to the last window.
Compare computed sag, applied bending displacement and remaining
unapplied change separately. Changing feedback frequency changes this lag.

Neither seed has a height-limited uplift event active in the fine phase.
The same events are selected at every tested subdivision within each
original interval. Seed 548 changes event groups 13.115293 intervals
after the handoff. The first 11.53% of interval 14 uses the old group
in continuous time, but all samples at one, two and four subdivisions
use the new group. At eight subdivisions the first sample uses the old
group. Compare against duration-weighted overlap before interpreting
further refinement. Seed 311 has no event switch in its fine phase.

## Tests that separate the mechanisms

1. **Boundary masking.** At lines 417–418, open outlets and ocean gates
   receive zero tectonic rate but still receive bending. Record the raw
   uplift integral, the amount suppressed by the union of both masks,
   and the applied bending integral. Identical event timing permits
   different applied uplift when open cells change.
2. **Material exposure.** Lines 170–184 and 418–436 sample rock at the
   start of each solve. Loose cover thicker than one metre selects loose
   material. Without lava, exactly one metre or less exposes the
   underlying rock to the solver. Loose material has six times granite's
   erosion coefficient in `numbers.mjs`. Track changed coefficients,
   cover crossing one metre, basement depth and layer removal before and
   after river and marine settling. Compare a 0.99/1.00/1.01 m granite
   veneer with the coefficient held over the original interval and
   then resampled after each substep. Distinguish a cover change from
   a changed column timestamp, since adding the same material updates
   the whole top run's time at lines 133–139.
3. **Loading approximation.** Lines 34–36, 54–60, 208 and 399–402 map
   bed heights to a 4 km mesh with copied, tapered edges. Water relief
   is referenced to zero elevation regardless of sea level or lake
   depth. This is a model limitation common to both schedules. Test
   equal loads at the centre and edge, then a stationary bed with
   changing sea level. Replay identical bending rates across paired
   runs to separate upstream differences from subsequent amplification.
   Keep the independently computed fault correction at lines 223–224
   fixed when disabling fine flexure.
