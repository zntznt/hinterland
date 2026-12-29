# Does burial history change strait erosion?

A diagnostic continuation of the [generated column experiment](strait-material.md).
The goal is to distinguish a thick sediment stack from the history of
the grains being eroded. The generator records depositional process,
not grain sizes, effective stress, temperatures or cement mineralogy.
The material scenarios bound assumptions rather than reconstructing a
measured lithology.

## Recovering history

During the seed 548 rebuild, log each positive deposit and each cut on
the contributing parent cells before consecutive deposits are merged.
The raw log stores end-of-step time, process and positive thickness.
A cut removes the youngest surviving material first. A partial cut leaves
the bottom of the affected packet. Keep lava as overburden but analyze
only the sediment above the uppermost lava. Transfer survivors with the
generator's interpolation weights, ordering survivors by individual
deposition time. Keep the native merged-run order as a control. Check source cap thickness, the transferred
cap and the post-replay cap to a micrometre. Apply fine-grid changes at the
same two-year cadence through the opening. Event times cannot resolve
processes within the parent steps.

Sample packet midpoints at up to 25 cm spacing in the source column.
Compute peak overburden and residence time there before interpolation,
then continue both histories at the destination. The 12.5 cm control
checks vertical discretization. An alternate transfer reverses source order
for timestamps tied at coarse resolution.
Neither can retrieve substeps or separate simultaneous erosion and
deposition from the recorded net changes.

## Two distinct hypotheses

1. Mechanical compaction. Treat generated thickness as initially porous
   bulk material. Apply phi = phi0 exp(−k D) to the maximum burial D
   in metres, so erosion cannot restore virgin porosity. Sand uses
   (0.49, 0.00027) and shale-like mud (0.63, 0.00051) following the
   [Strata manual, Sclater and Christie parameters](https://www.jsg.utexas.edu/flemings/files/Strata_Manual1.pdf#page=12).
   The middle case interpolates both parameters. New bulk thickness
   equals original thickness times (1−phi0)/(1−phi). The volume of grains
   stays fixed. The difference is potential expelled pore volume per area.
   The overburden history uses original geometric depths, without iterating
   subsidence, evolving pressure or groundwater.
2. Bond development. Integrate D/(1,000 + D) over time using the burial
   at that time, not lifetime maximum burial. The index 1−exp(−dose/T)
   tests strengthening at fixed grain volume. The 1 km weighting scale
   and T of 1, 10 or 100 million years are uncalibrated. Infinite T turns
   bonding off. No new cement mass is created. This is a lithification
   sensitivity test. It cannot predict cement precipitation, reactions,
   thermal maturation or a rock formation date.

The strength index 1−(1−bond) phi/phi0 interpolates between the previous
loose and reference bed rates, bank rates and threshold stresses. This
mapping is also a hypothesis. Hold the opening elevation fixed and shift
contacts downward from that datum using the compacted thicknesses.
Integrate the layer-specific solid fraction over the excavated bed and
banks. Material above the initial opening and newly delivered sediment
retain the earlier 40% porosity. No changes feed back into the regional
terrain or existing saves.

## Seed 548 results

Six parent cells contribute to the opening. In the native transfer,
19 contacts put older grains above younger ones, with a maximum age
reversal of 7.35 million years. The generator assigns each merged run
its most recent addition time. Sorting individual surviving packets
removes those reversals in the experiment. No production column format
has changed. The top five metres are almost entirely marine and dominated
by the final coarse marine update. Its timestamp is 770 years before the
opening, but that update covers 700,000 years. A precise grain age cannot
be inferred. Ties still depend on source order.

| Composition case | Original thickness m | Compacted m | Pore loss m³/m² | 20-year incision m |
|---|---:|---:|---:|---:|
| Sand | 660.26 | 610.02 | 50.23 | 4.1774 |
| Intermediate | 660.26 | 573.80 | 86.46 | 4.1762 |
| Mud | 660.26 | 527.89 | 132.37 | 4.1750 |

Rounding is independent by column. Each composition assumes a different
initial porosity for the same bulk thickness. Grain volume is conserved
within each case. These are alternative pore-volume estimates, not
predictions of observed surface subsidence.

The whole stack can shorten substantially while the channel only samples
its shallowest material. In the intermediate case, the upper five metres
have mean peak burial of 12.65 m and mean porosity 0.557 versus 0.560
initially. The unaltered case cuts 4.1803 m. The 4 mm difference is
smaller than the 16 mm shift from using the old transfer order. Reversing
tied source order gives 4.1786 m. The finest two nominal schedules differ
by about 0.27 mm for the intermediate cut. Switching bonding off here
changes the result by less than this numerical difference.

A separate artificial exposure removes the top 300 m of original
thickness and places the remaining material at the same opening datum
without resetting burial memory. With bonding disabled the cut is
4.0370 m. With the 10-million-year scenario it is 3.9641 m. This tests
response to old exposed material. No such stripping occurred at the
actual opening. In the restored-flow scenarios the bar overtops at year
4.19 and the bed crosses sea level at year 5.62 with or without bonding.

## Replay

    node tools/world/burial-check.mjs
    node tools/world/burial-cases.mjs --summary
    node tools/world/strait-replay.mjs --burial | node tools/world/strait-archive-check.mjs --burial

The archive spans 16 cases and four schedules each. Fleet job IDs,
platforms and snapshot hashes are in marine/history.json and
marine/burial.json. Logs are the adjacent JSONL files. The summary
is marine/porosity.jsonl. To regenerate the raw history with the same
basin inputs and platform as the original column capture, run

    node tools/world/lake-refine.mjs 548 0 fleet-results --column --history
