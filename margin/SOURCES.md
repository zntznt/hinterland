# Evidence and release boundary

The generator contains original JavaScript and a small independent compilation of individual published measurements, with the sources below. No external catalogue, reconstructed polygons, figures, article text, geospatial grids or third-party solver code go into the history tables. This distinction matters for studies in copyright. The [US Copyright Office guidance on facts](https://copyright.gov/help/faq/faq-protect.html) is the basis for using individual dates and measurements. This is not permission to redistribute any underlying publication or database. Do not include the historical HydroShare curve in a release. The scientific papers are citations only.

## Horizontal shortening

The four rows have equal draw probability as a sampling convention. They span different tectonic settings. Sampling one analogue per land and applying its high endpoint as a hard bound throughout the history are assumptions. These are geological estimates in mm/yr, not maximum instantaneous plate speeds. A cap cannot validate the inferred shortening of a particular ancient orogen.

| Belt | Range | Evidence |
|---|---:|---|
| Pamir | 12–13 | [Whole Pamir since about 12 Ma](https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2022.967529/full), from inferred lost crust |
| Northeast Japan | 3–5 | [Long-term deformation across the arc](https://www.intechopen.com/chapters/45449). The authors warn it may be overestimated. |
| Central Andes | 8–10 | [McQuarrie et al. 2005](https://doi.org/10.1016/j.tecto.2004.12.013), regional restored sections through the Bolivian fold-thrust belt at 18–20°S, possibly slower in the last 15–20 Myr |
| Nepal Himalaya | 13–19 | [Herman et al. 2010](https://doi.org/10.1029/2008JB006126), quoting Mugnier and Huyghe for the past 15–20 Myr |

## Nine construction records

Ages in millions of years before present. Treat the reported brackets as approximations. Contraction includes thrust belts driven by subduction. Using the existing collision primitive to represent those belts does not mean continental collision took place there.

| Inland belt | Evidence used |
|---|---|
| Brooks Range | [USGS OFR 03-327](https://pubs.usgs.gov/publication/ofr03327), two contraction windows from cooling and structural evidence at 140–120 and 60–45 |
| Sevier | [USGS southern Nevada](https://pubs.usgs.gov/wri/wri964109/report.htm), local contraction 150–100. This regional bracket is especially broad and extends the simulation to 150 Ma when drawn. |
| Laramide | [NPS Colorado National Monument](https://home.nps.gov/articles/nps-geodiversity-atlas-colorado-national-monument-colorado.htm), 70–40 in western Colorado |
| Mexican fold belt | [Fitz-Díaz et al.](https://www.sciencedirect.com/science/article/abs/pii/S0012821X13007310), three pulses 93–80, 75–64 and 55–43, represented along one trace |

| Active margin | Evidence used |
|---|---|
| Aleutian | [Bézard et al.](https://www.sciencedirect.com/science/article/abs/pii/S0024493721001833), 47.80 ± 0.57 Ma is a minimum age. Continuous activity since that age is a coarse envelope. |
| Izu–Bonin | [IODP 351](https://publications.iodp.org/proceedings/351/101/351_101.html) and [350](https://publications.iodp.org/proceedings/350/104/350_104.html), initiation about 52, spreading from 25 to 15, renewed arc activity. A rift stands in for spreading. |
| Honshu | [Rifting](https://www.jstage.jst.go.jp/article/geosoc/124/9/124_2018.0049/_article/-char/en) at 44–30 and 24–15, [inversion](https://www.sciencedirect.com/science/article/abs/pii/S0040195110005019) since 15, [volcanic intervals](../trial/METHOD.md) at 15–12, 13.5–8, 8–1.7 and 1.7–0 |
| Taupo | [Wilson et al.](https://www.usgs.gov/publications/volcanic-and-structural-evolution-taupo-volcanic-zone-new-zealand-a-review), volcanic zone periods 2–0.34 and 0.34–0. Only this young volcanic sequence is represented. |
| Trans-Mexican volcanic belt | [Ferrari et al.](https://www.sciencedirect.com/science/article/pii/S0040195111003957) and [regional chronology](../trial/METHOD.md), overlapping 20–10, 11–7, 7.5–3 and 3–0 intervals, extension from 7.5 |

## Three independent checks

* [Central Pyrenees](https://doi.org/10.1029/2020TC006614). Distributed shortening from 71 to 40 followed by localized shortening to 20. The two phases span 51 Myr. Earlier convergence after rifting is excluded from this comparison.
* [Northern Taiwan](https://doi.org/10.1016/S0040-1951(97)00157-1). Arc–continent collision since roughly 6.5 Ma. Ongoing duration is only a lower bound.
* [Cascades](https://pubs.usgs.gov/of/1989/0178/report.pdf). Initiation around 43–35 Ma. The younger end gives a minimum established age.

## Lake reference and numerical method

The restored e122883 trial uses [Chen interception](https://www.hec.usace.army.mil/confluence/hmsdocs/hmstrm/erosion-and-sediment-transport-under-construction/reservoir-sediment-methods/chen-sediment-trap), a [Taihu field mean](https://pubmed.ncbi.nlm.nih.gov/27832435/) of 0.11 mm/s, and the [Colorado delta bottomset proportion](https://pubs.usgs.gov/circ/1954/0346/report.pdf#page=28) of about half. The pool-wide depth rule extends [Van Rijn's section method](https://www.leovanrijn-sediment.com/papers/Reservoirsiltation2013.pdf). These continue to be analogues. Only the geometry of the transverse sections changes in this test. The distance calculation is an independent implementation of the upwind method described by [Sethian](https://math.berkeley.edu/~sethian/2006/Papers/SETHIAN-1999-LEVEL-SET-AND-FAST-MARCHING-CAMBRIDGE.pdf).

Real checks use the existing Mapzen / AWS Terrarium DEM pipeline. [Bonneville site](https://ameriflux.lbl.gov/sites/siteinfo/US-UTB) and [Uyuni](https://science.nasa.gov/earth/earth-observatory/salar-de-uyuni-bolivia-6096/) are exposed evaporitic lake beds, not sonar measurements of active freshwater basins. Comparison images, existing regional climate-derived donor lists and raw data remain separate from the new history module. The research harness uses the same matched river magnitudes as the previous study. No worldwide multiplier.
