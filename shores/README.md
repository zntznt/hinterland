# 27 · A coast has to start somewhere

[Claude’s full sheet](sheet.png) · [26 beside 27](pairs.png) · [Coarse controls](control.png) · [Evidence and licences](SOURCES.md) · [Frozen measures](LOCK.md)

**The new bookkeeping costs us some of the terrain we liked.** On 2103 the broad southwestern mountain country has largely disappeared under water. The arc survives. Dry share falls from 54.6% to 31.7% and rugged ground from 30.5% to 21.7%. On 2105 the outer range is much weaker, with mean dry elevation falling from 804 to 483 m. Several of the new lands still have strikingly straight belts of cones. On 2114 the ocean is absent and 2111 is 98.8% dry. No cases replaced.

The 18 finished maps and four comparisons use 483.2 × 302 km frames. Rugged is the share of complete 8 × 8 blocks more than 60% dry with at least 600 m of dry relief. Plains are connected terrain patches under the locked Hammond adaptation. They need not be fertile. Travel is the productive-weighted mean of reachable round-trip time ratios to the same endpoints over level ground. Sea, navigable rivers and both land clocks remain available. A ratio close to one does not prove political unity. See [all values, origins, missing weights and hashes](results.csv). Synthetic irrigation is uniformly 5.024%, a comparison assumption. No ranking or tuning.

| Frame | Land % | Mean dry m | Rugged % | Plains | Largest % of land | People × | Messages × |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2101 | 59.9 | 391 | 3.6 | 14 | 6.33 | 1.0140 | 1.0140 |
| 2102 | 70.6 | 469 | 8.0 | 7 | 6.13 | 1.0211 | 1.0203 |
| 2103 | 31.7 | 524 | 21.7 | 2 | 0.28 | 1.0264 | 1.0279 |
| 2104 | 77.3 | 356 | 4.5 | 17 | 4.78 | 1.0128 | 1.0127 |
| 2105 | 69.2 | 483 | 6.9 | 14 | 6.12 | 1.0156 | 1.0143 |
| 2106 | 67.5 | 781 | 14.0 | 12 | 2.10 | 1.0325 | 1.0310 |
| 2107 | 76.4 | 692 | 6.8 | 16 | 14.35 | 1.0186 | 1.0194 |
| 2108 | 69.9 | 547 | 6.3 | 9 | 1.35 | 1.0217 | 1.0236 |
| 2109 | 71.4 | 329 | 1.1 | 12 | 4.50 | 1.0064 | 1.0051 |
| 2110 | 87.5 | 646 | 8.9 | 16 | 7.63 | 1.0166 | 1.0161 |
| 2111 | 98.8 | 613 | 6.9 | 22 | 16.74 | 1.0132 | 1.0136 |
| 2112 | 49.0 | 303 | 9.0 | 8 | 9.50 | 1.0181 | 1.0129 |
| 2113 | 73.1 | 564 | 12.6 | 15 | 1.79 | 1.0400 | 1.0390 |
| 2114 | 100.0 | 711 | 3.1 | 15 | 25.15 | 1.0046 | 1.0045 |
| 2115 | 68.2 | 334 | 7.6 | 10 | 13.13 | 1.0090 | 1.0093 |
| 2116 | 49.3 | 383 | 7.0 | 5 | 3.58 | 1.0113 | 1.0117 |
| 2117 | 74.9 | 639 | 9.8 | 6 | 1.93 | 1.0301 | 1.0327 |
| 2118 | 72.5 | 593 | 10.3 | 17 | 1.60 | 1.0390 | 1.0396 |
| Mexico | 87.5 | 1615 | 18.8 | 6 | 6.10 | 1.0350 | 1.0351 |
| Central Japan | 73.0 | 557 | 29.0 | 6 | 9.87 | 1.0503 | 1.0625 |
| Afghanistan | 100.0 | 2731 | 47.2 | 3 | 0.49 | 1.0925 | 1.0925 |
| Poland | 100.0 | 146 | 0.1 | 2 | 88.90 | 1.0002 | 1.0002 |

## What the new records really impose

Only four of six have usable starting levels. South Chile uses coastal facies as sea level and is disputed. Two assignments change on the original six. Sumba on 2103 becomes South Chile. Central Chile on 2105 becomes Viqueque. Differences from 26 include changing the donor, footprint, starting condition and intrusive supply together. This is not an experiment isolating their individual effects.

[Per-land budgets](audit.csv) separate the **one-time level correction** from the prescribed motion. The correction moves an existing rock column and fades out over the footprint. It ranges from −1,990 to +570 m. It can exceed the entire subsequent rise, especially on 2111. This is the largest remaining physical shortcut in the new code. There is no evidence that the recipient land sank that fast. We impose the initial condition at the opening of the step containing the event, up to 0.2135 Myr early. Motion itself uses exact overlap. At the peak grid point the continuous taper samples within 3 m of the intended total. Ends can extend outside the frame.

[Nearest final elevations](markers.csv) are a diagnostic of today's surface at the anchor coordinates. They are neither tracked rock particles nor necessarily the same age as the record end. On 2101 the surface reaches +47 m against Viqueque's +50 m. The same record on 2107 reaches +771 m and on 2113 −248 m. On 2114 the marker started at zero, got ~1,498 m downward motion ending 3.6 Ma ago, and finishes at +507 m. Sediment, subsequent motion and load response are all free to change this surface. No final height was forced. No individual cause of the discrepancy is established.

The earlier six used intrusive/erupted ratios of 8.93, 32.19, 12.15, 10.76, 37.17 and 15.20. The new eighteen use 3.61–9.00, or 78.3–90% intruded among volumes actually emplaced. They consume 24–100% of available net growth. The upper cutoff is an assumption based on arc heat budgets. It does not model foundering directly.

## How much the two old shape choices move the land

[Controls](controls.csv) use 26 throughout, both stages at 3,020 m. Reflect only the shore intercept within its former 10–42% interval, or reverse the sign of all broad swell fields including the initial one. Keep the seed, coast record, grid and random draws. Shore-linked features follow the moved shore. These are stress tests, not confidence intervals. The experiments do not change the shelf profile or swell spectrum.

| Seed | Change | Dry % before → after | Frame changing land/water | Median / 90th absolute height change on common dry ground |
|---|---|---:|---:|---:|
| 2103 | Shore | 59.54 → 57.91 | 41.68% | 411 / 1,557 m |
| 2103 | Swell | 59.54 → 73.39 | 15.70% | 275 / 877 m |
| 2105 | Shore | 76.18 → 96.99 | 24.08% | 179 / 775 m |
| 2105 | Swell | 76.18 → 78.25 | 8.20% | 198 / 531 m |

The shore moves more coastline on both. On 2105 the swell has the larger median effect on ground that remains dry. Net land share alone hides the exchange.

## Execution

Local review/dated-shores at generation lock 5562fe0. Control fleet-016c6039bca347bc used snapshot 0a40a92302493dba74d9148b95488d966e74b66d from 7f325a3. Fleet has a two-hour job ceiling, so the locked run was scheduled in three consecutive batches of six with two workers. The [job IDs](jobs.txt) correspond to offsets 0, 6 and 12 on snapshot 35fc8e52500f33026db0bc0f897a55f363174f83. All four jobs exited 0 on Akihabara Windows 11. No generation inputs changed between batches. No repeated full lands. Local scoring used the native slot and the atlas wheel Python environment on macOS.

Use node shores/check.mjs to verify deterministic calendars, numerical splitting, anchor placement, and volume budgets. The original zips are in ignored shores/raw. From the worktree root, run the control collector with no arguments and then supply the three comma-separated Fleet IDs to shores/collect.py. The scoring script reuses the saved 19-time real inputs. Start with a fresh results file for new data. Run shores/verify.py for independent dry and rugged block counts and shores/plate.py for Claude’s three sheets. Full-resolution hashes in results.csv. No changes to the live game.
