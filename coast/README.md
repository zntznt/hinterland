# Stop at the coastal screen

**3 of 9 checks passed. No range passed all three.** The [rule](LOCK.md) was committed as 0788081 before fetching DEMs. The calculation was frozen in 82db5fb. [Claude sheet](sheet.png) · [All intervals](test.csv) · [249 lines](lines.csv). No second geometry, change to the generator, reassignment of shortening, clock change, six-land batch or effort to fit absolute heights. The owner's parent comparison motivates this test and was not rerun.

## What can actually build a coastal high?

* Underplating transfers slices of incoming sediment or basalt to the overriding plate. Deep duplexes can lift a narrow overlying belt while adjacent basins subside. [Menant et al. 2020](https://doi.org/10.1038/s41467-020-15580-7) modelled ~400–700 m pulses followed by comparable subsidence. Their 2–3 Myr cycles cannot all be added as permanent gains. Their code is on request. No code was copied.
* Shortening can fold the upper plate, reverse old normal faults and thicken a wedge. [The Arauco case](https://pubs.geoscienceworld.org/gsa/gsabulletin/article-abstract/118/11-12/1463/519085/Coastal-deformation-and-great-subduction) and [folded terraces](https://doi.org/10.1029/2008JB005788) illustrate the process. Fold orientation and the depth involved matter. A horizontal slip rate cannot be used as a vertical velocity. Neither paper supplies game parameters here.
* Intrusion adds new material beneath the volcanic front. Only the retained juvenile volume can be new crust. A forearc can sit well seaward of the arc, so the arc gets no credit for the tested coastal crest. Surface cones and buried material share one supply. Do not add a rate from shorelines on top of a model that already predicts the same displacement.

## Input audit and licence

[Regard et al., EGU21-7172](https://doi.org/10.5194/egusphere-egu21-7172), [abstract metadata](https://api.crossref.org/works/10.5194/egusphere-egu21-7172), southern Peru. Dated former shorelines constrain net vertical change, unlike an erosion rate. About 1 km accumulated since 11 Ma, with pauses at 8–7 and 5–2.5 Ma. That gives 0.091 mm/yr over the elapsed record or 0.133 over the remaining 7.5 Myr under our piecewise-constant approximation. At 11–8, 7–5 and 2.5–0 Ma the implied increments are 400, 267 and 333 m. Those allocations are arithmetic, not three measured totals. No other ages earn uplift. The 500 km study length is along strike. It is not a cross-shore width.

[EGU21 abstract licence](https://egu21.eu/abstracts_and_programme/licence_and_copyright.html), [Menant et al. article](https://www.nature.com/articles/s41467-020-15580-7#rightslink) and [Perkins et al. article](https://www.nature.com/articles/ncomms13185#rightslink) permit commercial reuse under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve authors, source, licence and description of changes. Only the EGU abstract supplies Peruvian inputs. No publisher manuscript, display content, third-party figures, third-party data or proprietary model code is distributed. Geometric simplification and arithmetic transformations are ours. The DEM is an offline check, credited to [Mapzen / AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), separate from release parameters.

The 50 km footprint and ~10 km coast-to-1,000 m run come from Menant's numerical example. The experiment collapses two highs to one asymmetric triangle, places its peak at the end of that run, and assumes the Peruvian marker displacement represents its maximum gain. Width at half prominence is consequently 25 km. The Peruvian record does not measure this geometry or resolve how much came from each process. **One kilometre of marker uplift need not produce one kilometre of surviving relief.** Erosion, inherited topography and shoreline migration break that equivalence.

[Perkins et al. 2016](https://doi.org/10.1038/ncomms13185) supply a separate volume check only. Their exceptional flare-up estimate of 195 km³ per kilometre of strike per Myr over 11 Myr limits that example to 2,145 km³/km. Supply is the lesser of available production and the published example ceiling, multiplied by duration. Debit erupted volume first, reject overdraw and limit retention to the remainder. For a Gaussian addition of 232 km half-height width, the integral equals retained volume. Only the added thickness times (3250−2800)/3250 changes height. The full-retention, zero-eruption bound is 1.203 km of change. This is not a normal arc rate or an independent validation. The study itself used topography to infer supply. No flux is transferred to anonymous arcs or the three test ranges. No absolute datum enters either calculation.

## Results

| Test | Relief m | Width at half prominence km | Crest inland km |
|---|---:|---:|---:|
| Prediction | 1000 | 25 | 10 |
| Makran | 586 | 5.3 | 64.9 |
| Crete | 1166 | 9.1 | 19.6 |
| Java | 512 | 8.9 | 42.6 |

The predicted height and offset fell within the middle 68% on Crete. Only width passed on Java. None passed on Makran. All 83 lines were measured per range. The largest mismatch is Makran, where the most prominent ridge is far inland and narrow. The failure rules out using this single profile as a transferable replacement. It does not disprove any mechanism. These are adjacent, correlated profiles, not 249 independent margins. Geographic north only approximates the local normal. The highest-prominence feature within 100 km can be an inherited or inland range rather than the first seaward ridge. No geological filtering was applied after seeing the results.

## Reproduce

From 25-coast run node coast/change.mjs for the volume and time checks. Use the sibling wheel-1206e17 Python environment to run coast/dem.py, coast/test.py and coast/plate.py. The elevation reader is the same as research/scripts/real/compare.py. The measurement code uses SciPy peak prominence and half-prominence widths, tested against a discretized triangle and a monotonically rising slope. No game files are inputs to the predictions.

On the sheet, the Java profiles include a high volcanic-looking feature around 70 km inland. Some selected crests clearly belong to this feature. That makes Java a particularly weak test of a forearc-only process. Crete also includes cliffs and multiple divides. The locked result stands, with no claim that a failed profile rules out real underplating. The blank strip on the left of the Crete map is outside the sampled frame. North points right.
