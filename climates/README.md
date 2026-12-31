# 30 · How varied is a random Hinterland?

[Claude’s population sheet](sheet.png) · [Climate experiment](control.png) · [All maps and climate counts](ALL.md) · [Detailed measurements](results.csv) · [River comparison](RIVERS.md) · [Data sources and licences](SOURCES.md)

**The generator produces a broad spread, with a weakness at both ends.** Both very dry Peruvian draws produce no plain meeting the size and slope definition. The wettest landscapes can be barely dissected. The typical land has less rugged ground than the Mexican, Japanese or Afghan windows. This is a twelve-land sample, too small for estimating failure rates. No map was rejected.

| Twelve new draws | Median | Middle half | Full range | Extremes to inspect |
|---|---:|---:|---:|---|
| Land share | 59.6% | 44.5–73.4% | 41.5–93.0% | 83011 and 83008 |
| Mean land height | 549 m | 429–689 | 314–1,326 | 83006 and 83007 |
| Rugged | 13.2% | 9.5–31.2% | 2.0–67.6% | 83006 and 83007 |
| High flats | 1.29% | 0.35–1.86% | 0–3.96% | 83010 has most |
| Separate plains | 7 | 2.75–10.25 | 0–18 | 83007 and 83011 have none, 83006 has 18 |
| Largest plain / land | 4.0% | 2.1–7.2% | 0–19.4% | 83003 has the largest |
| Annual rainfall | 1,034 mm | 154–1,918 | 25–2,831 | 83007 and 83005 |
| Full Köppen subtypes | 11.5 | 9.75–12 | 4–13 | 83011 has fewest, 83002 and 83008 most |
| Median river steepness | 40.0 | 31.2–72.1 | 26.9–288.5 | 83012 and 83007 |

### What varies and what looks suspect

* The 12 seeds drew ten different weather records, eight western and four eastern seas. All 16 generated maps have connected ocean, covering 7.0–56.1% among the new draws. None needed a crop shift. The frame checks the grown collar and fails explicitly if no connected water fits. The four real comparison footprints are unchanged, including landlocked frames.
* Chile and the two Peruvian draws plus Namibia account for **all four maps above 30% rugged**. Annual rain on each is below 180 mm. The other eight range from 2.0 to 18.1% rugged. This sample provides weak support for routinely getting rugged, humid terrain. Bare cones and long straight ridges remain conspicuous on dry maps. The number of plains describes terrain suitable in shape, not agricultural output. The travel ratios in the CSV never selected a map.
* The 20-coast library spans the equator to 60° N and reaches 43.5° S. Each record includes its own months, wind and seasonal temperatures. East coasts include Pacific Honshu. It was available but did not come up in these twelve. For the first time in these comparisons, outside river donors are tied directly to the chosen weather region. Coarse routing can miss real rivers. Its global runoff diagnostic gives 50,320 km³/yr across all above-zero terrain. [Dai and Trenberth](https://journals.ametsoc.org/view/journals/hydr/3/6/1525-7541_2002_003_0660_eofdfc_2_0_co_2.xml) estimate ocean discharge of 37,288 km³/yr excluding Antarctica. Coverage, inland losses and periods differ. Exterior supply is uncertain and could be too large. No rescaling was applied.
* Eleven or twelve climate labels can be misleading. The median falls to ten subtypes occupying at least 64 cells each, and to 3.90 equivalent equally common zones when weighted by area. Mexico gives 4.20, Japan 2.59, Afghanistan 3.54 and Poland 1.08. These are descriptive. Observed precipitation is much coarser. Generated temperature varies smoothly with inland distance and elevation. Both can move rare subtypes across thresholds.
* High flats use the 29 definition, full relief below 20 m and mean elevation above 200 m. Rugged means dry relief of at least 600 m. Both use complete 8 × 8 blocks with over 60% above sea level. The plain and steepness screens are unchanged from 29. Terrain above sea level may include inland lake beds. Land and connected ocean therefore need not sum to 100%.

### Four climates, fixed history

| Atmosphere | Rain mm/yr | Mean m | Rugged | High flats | Plains | Zones |
|---|---:|---:|---:|---:|---:|---:|
| Konkan | 1,931 | 437 | 16.6% | 3.24% | 10 | 11 |
| Namibia | 91 | 970 | 45.7% | 5.00% | 3 | 10 |
| Central Chile | 201 | 832 | 41.9% | 5.40% | 3 | 12 |
| Western Norway | 1,886 | 333 | 11.7% | 0.76% | 10 | 13 |

The four histories, clock, donor, two river entries and crop coordinates are identical. Only the weather record changes. A dry climate preserves much more relief here. Annualized erosion still groups rainy hours by wind direction, so equal annual means with different seasons need not produce the correct erosion difference. Monthly rain drives the reported climate classification. The air record is held as a climatic analogue over growth, not a time series of ancient climates.

### Execution

Predeclared the [test](LOCK.md) in d5a6785. Neither alternative passed. The corrected rates were already active for dated histories in 29. The normal parent and child now allow inland spill by default. Explicitly passing null for spill reproduces the sealed control. The new coastal generator takes the library as input. No live game or saved-world changes.

All growth used 72b4ad7, portable snapshot e9324691a4334fe53b1dbcec24717857000297fd. Reconfirmed without changes after the control in 8f1eb42. [Fleet jobs](jobs.txt) on Akihabara Windows 11 with Node 22.14.0, at most two workers, one batch at a time. All four jobs returned zero. Separate local checks and scoring on macOS. All 20 DEM hashes distinct, zone counts account for every above-zero cell, all generated ocean checks passed. The original 28 and 29 worktrees remain separate.

To reproduce from the project root use the wheel Python environment. See fetch.py and build.py for library preparation. Place the decompressed CRU decade files as tmp.nc, dtr.nc and pre.nc plus etopo.tif under climates/raw, run build.py air then build.py all. terrain.py assembles the three trial terrains. Run node climates/laws.mjs and optionally its --check-rain flag after the primary run. node climates/check.mjs verifies the library and framing. node climates/grow.mjs accepts control, 0 or 6. Keep the three Fleet archives in climates/raw, and the prior sibling research inputs. Run climates/results.py, climates/report.py and climates/plate.py with Python. The outputs include [percentiles](distribution.csv), [draw list](plans.txt) and [zone cell counts](results.csv).
