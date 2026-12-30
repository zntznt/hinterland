# Crossing belts and incomplete records

[Paired sheet by Claude](lands.png) · [Heights and relief](pairs.csv) · [Elevation diagnosis before changes](HEIGHT.md) · [Sources](SOURCES.md) · [Six event ledgers](ledger.json) · [Shared pool detail](lakes.png)

## How to read these pairs

All six original seeds are present. Each has the same climate preset, nominal shortening cap and list of potential outside rivers on both sides. A changed terrain can change how many actually enter. The old seeds had four possible inland records and five possible coasts. The new draws use eight of each. Reusing the same random numbers in the larger lists changes which sequences they select. Elapsed time can change when the oldest known event changes. These are combined changes, not an isolation of the effect of rotating one belt. Heights, rates of erosion and mantle forcing have not been tuned. No travel metric enters the draw.

**Angles.** The ancestral fold trace, which the previous code reused even if given a new angle in the event list, now rotates with its recorded inland strike. Volcanic fronts rotate with respect to the local coast. The rift uses a measured offset from the arc and inversion follows that rift. The signed geometry and its provenance are in each ledger. A zero remains a legitimate observation. Trends include proxies for inherited structural grain and local fault families. Choosing among these observations gives possible geometries, not their true frequencies. The nonparallel shortening bound remains conservative.

**Coastal time.** The source register distinguishes regional envelopes, dated subintervals, recorded volcanic breaks and periods without evidence. A dated rift counts as activity. Where the margin record is missing, choose a different arc whose reported range covers the same age, borrowing only until the end of that range or the gap. Repeat if necessary. Every such interval carries an unknown flag, donor and dates. No missing year is silently converted to inactivity. This is a conditional active-margin scenario. It can overstate volcanic activity, especially on 2104, 2105 and 2106 where borrowed records cover most of the history. The ledger and sheet distinguish those years from the named source. The start of each chosen record is not proof of the onset of subduction. Pauses and pulses use the existing growth machinery, with no invented amplitude multipliers.

**Small checks.** A deterministic 1,000-seed calendar check covers all 64 combinations. It checks chronology, coverage, reactivation, donor age bounds and the older New Zealand arcs. On each of the six, a zero-angle counterfactual on a small grid changes the inland thrust field while leaving the coast fixed. The existing shared shortening assertion passes at 60 sites and 800 times per seed. This checks implementation, not statistical independence or likelihood.

## One lake trial, then closed

The historical shared-capacity branch of 5ffd036 retains proximal material at its point of arrival up to local space. It distributes suspended fines by remaining depth in the connected pool at one spill height. It never groups cells by their distance to the outlet. Changing the outlet on a uniform flooded test bed relocated 48.65% of the load under the former section geometry and none under the shared rule. The same geometry test gave uniform deposition off the source cell under shared capacity.

Regrew capped seed 16 once using that archived code, before any new chronologies. The old parent and regional clock, outside rivers and starting surface were unchanged. Over 909 steps, summed lateral imbalance plus absolute outgoing-load error divided by lake storage for the step (1 m³ denominator floor) never exceeded 1.86 × 10⁻¹⁴. Forty small repeated-step fixtures matched the production subset and archived shared rule exactly. No storage-time alternative was enabled.

The [affected window](rings.csv) has no returning deep isolated lows and count across the whole frame falls from 269 to 225. The northwestern quarter where rings were visible went from 1.29 m to zero measured short-scale RMS at four decimals, using the same one-cell Gaussian subtraction. The fraction with local 3 × 3 relief at most 3 m rose from 14.95% to 95.23%. The real Bonneville and Uyuni windows including their uplands give 29.56% and 69.08%. The new floor is strikingly even. Flatness alone is not a rejection criterion. The production runs use shared capacity. The earlier section mode is available only as a control.

## Reproduce

Each job used an isolated checked source snapshot on Akihabara Windows, one sequential worker, Node 22.14.0. Run bash angle/snapshot.sh with old, pool or new to construct a minimal tree, then run node angle/NAME.mjs from that snapshot. The original controls are pinned independently of the production code. Download each job archive into angle/raw and use python angle/fetch.py JOB NAME. No raw DEM or production world is distributed in this change.

| Job | Snapshot | Scope |
|---|---|---|
| fleet-22c2215fed6e4007 | c71f107693bff9f69071e73ef714c6d383b57ddf | Unmodified parent replay on 2101–2106 |
| fleet-4c8549c64cea45f4 | 861a2116b77d9b4236610705c9bde77a0b0355da | One archived pool run on 16 |
| fleet-c80e6a890299476c | 069febd9426f90bebef7575d9ba6a5df1ffd6bae | Paired new growths |

Run node on angle/broad.mjs, angle/compare-pool.mjs, angle/pool-test.mjs, angle/check.mjs and angle/verify.mjs. The former uses the archived old snapshot. The pool tests read the archived pool snapshot. Python height.py, rings.py and plate.py under angle use the previous environments and the original adjacent 21-margin, 19-time and 16-lakes references. Each 604 m output cell averages nine raster samples. Ruggedness is the fraction of complete 8 × 8 blocks with more than 60% dry land and 600 m or more of dry elevation range. The block denominator can change with the coast.

## Outcome

All three jobs exited successfully. The six new ledgers match the deterministic schedules and the original climates, shortening rates, donor IDs and counts of entering rivers. Seed 2101 now has a 50.39 Myr clock (formerly 93) and 2105 a 150 Myr clock (formerly 140). The other four retained their durations. The unknown intervals occupy 2.39, 10, 58.99, 95, 98 and 92 Myr respectively. Applying an active analogue throughout that much unknown history is a major uncertainty.

| Seed | Dry mean m, before → after | Rugged %, before → after | Land %, before → after |
|---|---:|---:|---:|
| 2101 | 638 → 650 | 4.21 → 9.87 | 61.54 → 66.67 |
| 2102 | 1,017 → 1,222 | 17.41 → 12.96 | 90.21 → 84.94 |
| 2103 | 560 → 993 | 8.76 → 12.01 | 61.32 → 95.50 |
| 2104 | 413 → 757 | 6.06 → 10.45 | 79.03 → 95.54 |
| 2105 | 801 → 932 | 17.42 → 11.70 | 57.94 → 99.28 |
| 2106 | 591 → 834 | 11.59 → 13.73 | 64.67 → 75.93 |

Equal-seed mean height rises from 670 to 898 m. The average low-ground measure in 2102 rises from 681 to 905 m, still below Mexico's 1,273. On 2105 it rises from 444 to 670 m but the local mean above it falls from 391 to 270 m. Most of that frame is now land. Its long narrow ridges and parallel cuts are conspicuous, while 2106 loses the sharp coastal corner. 2101 has angular boundaries and several maps retain rows of similar volcanic cones. The apparent gain in elevation cannot identify how much comes from earlier volcanic activity, altered inland belts, new orientations, shared sediment storage, or different dry footprints. No change to elevation physics was inferred from the combined comparison.
