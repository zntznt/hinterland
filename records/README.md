# 26 · What came back with the ocean

[Claude’s six pairs](sheet.png) · [All 30 coastal frames](spreads.png) · [Source and licence audit](SOURCES.md) · [Shape assumptions, ranked](SHAPES.md) · [Frozen choices](LOCK.md)

**Every new frame has a measurable ocean coast. Five of six lost rugged ground.** The most dramatic recovery of the ocean is 2104. The strongest new terrain is 2103, with sharply divided coastal ground and a much larger share of steep country. On 2105 the old inland wall now has a separate coastal range across a low corridor. 2101 is conspicuously smooth. 2102 still crowds the sea out of much of its frame. The settings changed together, so this comparison cannot isolate a cause.

## Version 22 → 26

| Seed | Land % | Mean dry m | Rugged % | Peak cumulative section km | New clock Myr | Record applied |
|---|---:|---:|---:|---:|---:|---|
| 2101 | 66.67 → 76.71 | 650 → 587 | 9.87 → 2.92 | 18.5 → 40.0 | 48 | Viqueque +1,550 m since 3.35 Ma |
| 2102 | 84.94 → 92.72 | 1,222 → 713 | 12.96 → 9.33 | 236.4 → 38.1 | 130 | Peru +1,000 m over 7.5 active Myr in 11–0 Ma |
| 2103 | 95.50 → 54.56 | 993 → 955 | 12.01 → 30.48 | 831.2 → 30.6 | 88 | Sumba +3,733 m since 5.333 Ma |
| 2104 | 95.54 → 52.85 | 757 → 408 | 10.45 → 5.99 | 20 → 20 | 45 | South Chile −1,500 m during 10.9–3.6 Ma |
| 2105 | 99.28 → 74.25 | 932 → 804 | 11.70 → 9.42 | 500 → 189.1 | 150 | Central Chile +1,800 m during 7.6–5.6 Ma |
| 2106 | 75.93 → 78.44 | 834 → 840 | 13.73 → 12.40 | 302.1 → 337.5 | 140 | Crete +600 m during 5–3 Ma |

[Raw measures](pairs.csv). Land above zero, whole 800 × 500 frame. Rugged counts complete 8 × 8 blocks over 60% dry with ≥600 m dry height span, divided by all such mostly dry blocks. Blocks span 4.832 km. Four leftover rows excluded from this statistic only.

[Calendar](ledger.json) starts at the oldest event on each land. Unknown prior arc history on 2103 (88–52 Ma), 2105 (150–52) and 2106 (140–48) contributes no coastal displacement or magma. Other known forces and erosion continue. The marker is independent of arc subdivision. Integrating its exact overlapping time preserves the prescribed total at the inherited shoreline before erosion. This does not promise identical finished relief at different timesteps.

[Horizontal budgets](shortening.csv) and [phases](events.csv). New Caledonia is a transport proxy of 40 km on 2101 and 2104. On 2104 the shared 5 mm/yr limit only permits 20 km in 4 Myr. Patagonia draws 32.01 and 32.07 km on 2102 and 2103. Honshu adds an 11.33 km inversion budget on 2102. The 80–28 Ma phase on 2103 reaches 24.89 km, formerly 676. Sevier draws 189.09 km on 2105. Brooks draws 590.57 km on 2106 in phases peaking at 337.47 and 253.10 km at opposite ends. Peak cumulative shortening at one section is 337.47 km. The ledger distinguishes a regional budget from motion at a given location.

[Magma accounts](magma.csv) close in all six cases. Totals include the wider parent grid while it is active. Intrusions use 89.9–97.4% of supply because every cubic metre left by cone construction goes underground. This large fraction is a consequence of the allocation rule. There is no independent measurement here confirming that much retention.

## Finished coastal relief in metres

| Frames with lines | Minimum frame median | 16th | Median | 84th | Maximum | Pooled lines 16th / median / 84th |
|---|---:|---:|---:|---:|---:|---|
| 22, 4/6 | 256 | 292 | 362 | 473 | 546 | 47 / 392 / 890 |
| 26, 6/6 | 207 | 246 | 472 | 666 | 1,212 | 108 / 411 / 1,034 |
| Real, 18/18 | 364.5 | 441 | 652 | 929 | 2,688.5 | 229 / 664 / 1,290 |

[All lines summarized by coast](relief.csv) · [Widths and crest offsets](geometry.csv) · [Locations](real.py). Use identical 604 m elevation grids. Orient the ocean toward the left, rotating real frames by quarter turns. Along each row find the first point of the largest four-connected land mass adjacent to water connected to that edge. Follow dry land to the first water or 100 km. Take the greatest peak prominence with sea level at water crossings and no invented drop at a truncated end. Width is at half prominence. This can capture an inland volcano or an oblique crossing. Small islands can be bypassed. Lines within a frame are correlated.

Old 2104 and 2105 give no lines. Old 2103 gives only 47. Missing frames stay blank. The two version medians therefore cover different sets. Of the four measurable in both, 2101 and 2103 increased and 2102 and 2106 decreased. New 2102 and 2106 fall below every real frame median. The real series includes geographical analogues of source records and was used for description only. No pass mark or selection.

## Audit trail

Local branch review/finite-margins, lock b4cddb0. Fleet fleet-a8b5edaac9374902 on Akihabara Windows 11, snapshot 62ccdd72ea54c2e6a6bd888c95d9c5f9dcbed106, node margin/grow.mjs, one sequential job, exit 0. No retries or tuning. [Raster hashes](hashes.csv). The six baseline hashes and block measures match the preserved version 22. The six new calendars equal the pre-growth ledger and elapsed times agree with their clocks. Separately recounted dry cells and blocks on all new grids. No generator edits after lock.

For local verification use node records/check.mjs for the calendar, split, budget and overlap checks, then node records/sections.mjs for section totals. The ignored records/raw directory holds the fetched Fleet zip, DEM tiles and profiles. With the atlas siblings present, use the wheel environment's Python for records/real.py, records/compare.py and records/plate.py in that order. No new growth needed. Claude authored the two sheets.
