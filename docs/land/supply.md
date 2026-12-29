# Where the sediment comes from

In [interval 5](fill.md), gross input to connected lake chains rises
from 11.831 to 29.942 km³. About **86% of that increase** comes from
counting suspended sediment again when it enters another chain.
Independent of that measurement problem, the simulated rivers cut
40.6% more material under refinement. No slides supplied this basin.

## Crossing counts

Seed 311, past nz, 604 m. Use the same moving-sill checkpoint, forward
incision and projected wetness as the fill study. Follow the entire tree
upstream of and including 355382. Assert identical river links for each
run and hold them fixed within the interval.

The current mask follows lake cells at each solve. Gross input counts
inbound links plus direct supply to those cells. An internal lake link
adds nothing. The fixed column counts only inbound river links to the
one-step lake footprint, even if those cells later dry. All volumes
are km³. First and repeat refer to the current mask.

| Steps | Gross input | Repeat | First | Fixed links |
|---:|---:|---:|---:|---:|
| 1 | 11.8308 | 6.5580 | 5.2728 | 11.7065 |
| 2 | 16.6467 | 11.0242 | 5.6225 | 12.3749 |
| 4 | 21.5621 | 15.4692 | 6.0928 | 13.2809 |
| 8 | 26.7619 | 19.8785 | 6.8834 | 14.2899 |
| 16 | 32.4616 | 24.9307 | 7.5309 | 15.0819 |
| 32 | 32.0510 | 24.3173 | 7.7337 | 15.4078 |
| 64 | 28.5490 | 20.7596 | 7.7894 | 15.4816 |
| 128 | 29.9423 | 22.1383 | 7.8040 | 15.5017 |

The tracer marks suspended material leaving a lake. On a reach with net
deposition, proportional mixing removes marked and unmarked material in
the same ratio. Preferentially removing either group gives bounds of
85.85–86.32% for the repeat share of the increase. This assumes net
riverbed exchange at each cell. Material remobilized after storage
begins a fresh transport episode. The result cannot identify individual
grains or distinguish eroded sediment from bedrock. On the fixed mask,
material cut inside a former lake also counts as having visited the mask.

## Basin budget

For the implicit river equation with G = 1, gross river deposition is
outgoing volume times cell area divided by contributing area. Subtract
the signed change in storage after vertical motion to recover gross
incision. This decomposition depends on the solver equation. Only the
difference enters the storage budget. The tracer above uses that net
difference to avoid counting simultaneous local erosion and deposition
as separate journeys.

| Steps | Incision | River deposition | Lake deposition | Exit |
|---:|---:|---:|---:|---:|
| 1 | 8.7133 | 3.5451 | 5.2481 | 0.0684 |
| 2 | 9.2375 | 3.6978 | 5.5719 | 0.1160 |
| 4 | 9.9446 | 3.8834 | 6.0301 | 0.1793 |
| 8 | 10.9770 | 4.0925 | 6.7998 | 0.2329 |
| 16 | 11.8176 | 4.2716 | 7.4426 | 0.2516 |
| 32 | 12.1312 | 4.3699 | 7.6437 | 0.2658 |
| 64 | 12.2219 | 4.4106 | 7.6889 | 0.2706 |
| 128 | 12.2529 | 4.4267 | 7.7027 | 0.2718 |

External input stays at 0.14824 km³. Initial, released and pending
slide volumes are zero in all eight runs. Input plus incision less
river deposition, lake deposition and exit closes within 0.0005 m³.
The same balance holds using only net cell gains and losses.

From 1 to 128 steps, extra incision supplies 3.540 km³. Rivers retain
another 0.882 km³, lakes retain 2.455 km³ more and 0.203 km³ more
leaves the probe. This explains the change in storage without invoking
slides or migration. Between 64 and 128 steps gross incision changes
0.25% and lake deposition changes 0.18%. These are the original
coupled river and lake solves within one interval. The independent
timed replay in the fill study does not feed its deposits back.

The next controlled comparison should hold the river erosion coefficient
fixed across subdivisions, then separately vary the slope memory update.
Its geometric averaging currently runs once per solve, so the number of
updates per geological year changes with the timestep. This is a
hypothesis for the incision difference.

## Reproduction

    ../slot.sh node tools/world/supply-check.mjs
    ../slot.sh node tools/world/supply-study.mjs

The Mac arm64 Node 26.15.1 study reused the saved coarse checkpoint.
The command rebuilds it. All eight gross inputs and lake deposits
matched the fill study within 0.01 m³. The mixing, confluence and
repeated-step fixtures passed locally and on Windows 11 x64 in Fleet
job `fleet-ad30068dbc10468a`, isolated revision `204a81d9ca6a`,
snapshot SHA256 `8b36c0ca6ee965f2c250eed2f797feb888caa5be0e53d15c6f05889314bdfaa0`.

The [slope memory study](slope.md) tests that hypothesis with four rules.
