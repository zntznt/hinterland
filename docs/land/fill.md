# Does resolving the fill time fix interval 5?

## A known failure of averaging

A lake starts with 10,000 m³ of space and gains 20,000 m³ uniformly
over one year. All incoming sediment settles while space remains.
The supply is 100,000 m³/yr for half a year and then stops.

The basin fills after 10,000 / (100,000 − 20,000) = 0.125 years.
It retains 12,500 m³ up to that point, then another 7,500 m³ before
supply ends. A single end-of-year cap instead retains 30,000 m³.
That credits the lake with 10,000 m³ of sediment that already left.

The event solver in `tools/world/lake-events.mjs` integrates the
existing settling fraction between incoming rate changes. It solves
for the instant remaining space reaches zero and sends the change of
outflow rate to the next cell. If the sill falls, material already
deposited stays in place. This assumes no instantaneous re-erosion
of exposed deposits. The fill time is exact for this prescribed
piecewise constant supply and linear capacity interpolation.

## How the world test works

Repeat the [transport experiment](transport.md) for interval 5 of
seed 311, past nz, 604 m, with forward incision and projected wetness.
Hold river links fixed after the first routing pass. For each step,
record the original solve and replay every connected chain of lake
cells upstream of 355382. Subtract upstream lake deliveries from each
cell's input before introducing the timed deliveries. Verify that
all lake inputs from outside those chains equal retained sediment
plus discharge across their downstream ends.

The two calculations share the step's external supply, lake mask,
discharge and initial terrain. Between steps the original solve sets
the next state. This isolates the direct effect of timing. Feedback
into river incision, slides and future wetness is excluded. The
within-step history of supply from rivers is unknown and is approximated
by its mean. Endpoints of accommodation follow vertical displacement
along the selected path. Interpolation misses any intervening change
of the controlling sill.

## Results

Gross volumes in km³. Input counts crossings into lake chains and can
count the same sediment again after an intervening river reach. The
absolute column sums cell-by-cell absolute differences over all steps.
Fills count interior transitions to capacity.

| Steps | Input | End cap | Timed | Absolute difference | Fills |
|---:|---:|---:|---:|---:|---:|
| 1 | 11.8308 | 5.2481 | 5.2501 | 0.0848 | 528 |
| 2 | 16.6467 | 5.5719 | 5.5740 | 0.0472 | 686 |
| 4 | 21.5621 | 6.0301 | 6.0330 | 0.0235 | 1013 |
| 8 | 26.7619 | 6.7998 | 6.8167 | 0.1568 | 1647 |
| 16 | 32.4616 | 7.4426 | 7.5520 | 0.3728 | 2937 |
| 32 | 32.0510 | 7.6437 | 7.8635 | 0.5703 | 4783 |
| 64 | 28.5490 | 7.6889 | 7.9321 | 0.6550 | 7992 |
| 128 | 29.9423 | 7.7027 | 8.1675 | 0.9087 | 14768 |

The last doubling breaks the apparent trend. From 32 to 64 steps
timed retention changes by 0.069 km³. From 64 to 128 it changes by
0.235 km³ (2.97%). The end cap changes by only 0.18% on that last
doubling. Neither the timing correction nor the small final change
in the end cap establishes convergence of the coupled system.

At 128 steps, 7.696 of the 7.703 km³ in the original solve lands in
cells classified as lakes on the first step. Newly wet cells alone
cannot explain the extra deposition. Gross input to lake chains
changes by a factor of 2.53 from 1 to 128 steps. Changing connections
can alter this count. It does not directly measure new erosion.

The timed result is a diagnostic sum. A deposit preserved when a sill
falls can be counted again on the following step because the original
bed is restored. A coupled experiment would have to carry that bed and
its altered downstream deliveries forward together. First compare
sediment crossing a fixed set of lake entry links and separate river
incision from delayed slides. Keep generation unchanged.

## Reproduction

    ../slot.sh node tools/world/lake-events-check.mjs
    ../slot.sh node tools/world/fill-study.mjs

Mac arm64 Node 26.15.1 used the saved coarse checkpoint for the study.
The command regenerates that checkpoint from seed. End-cap totals at
1 through 16 steps reproduced the earlier fixed-path experiment within
0.0001 m³. All eight lake-chain budgets closed within 1e-8 of input.
The standalone tests also passed on Windows 11 x64, Fleet job
`fleet-e46fbfc601784cfe`, isolated revision `0444bf76db1a`,
snapshot SHA256 `e3b3591b01609624547a5a7e06605624de0d739768d93a2b9370d6fff2d6ce0b`.

The [sediment supply study](supply.md) separates repeat crossings from river incision and slides.
