# A record is a dated episode at a site, not its entire tectonic history

Sign is up. Heights in m, ages before present and elapsed durations in Myr. W is cross-shore width of the documented deformation and D is distance to the coast, both km. A dash means missing or not identified as that quantity in the work checked. Zero identifies a shoreline/coastal marker, not a measured distance to a crest. Distances from a trench, alongshore lengths, depths below the sea and widths of geological provinces cannot fill these gaps. [Our separate estimates of surviving ridge geometry](geometry.csv) describe modern relief. They were never supplied to generation.

## Applied deck

Six records on or subsequently exposed near the coast, all younger than the shortest uninterrupted recent subduction window of these six recipients. These are the six inputs, not a random geological census. Sorted library order fixed in [records.mjs](../src/world/records.mjs), then a seeded shuffle within blocks of six consecutive seeds. One draw per seed without replacement. The signed total, time windows and any missing values travel together. Published alternatives within a row are never mixed with other rows. The deck does not represent how frequently coasts sink.

| Site and source | Age and elapsed duration | Signed change and interpretation | W | D | Rights check |
|---|---|---|---:|---:|---|
| [Southern Peru, Regard et al. 2021](https://doi.org/10.5194/egusphere-egu21-7172) | 11–0, 11 including two pauses | +1,000 from former shorelines. Allocate by time within 11–8, 7–5, 2.5–0, 7.5 active. The 500 km is alongshore. | — | 0 | BY4, [EGU abstract policy](https://egu21.eu/abstracts_and_programme/licence_and_copyright.html) |
| [Central Chile, Farías et al. 2008](https://doi.org/10.1029/2006TC002046) | 7.6–5.6, 2 | +1,500 to +2,100 on the eastern Coastal Cordillera at 33–34°S. Use midpoint +1,800 and central model onset, end derived from duration. Alternative onset near 4 Ma. | — | — | W |
| [South-central Chile, Melnick 2007, ch. 4](https://webdoc.sub.gwdg.de/ebook/dissts/Potsdam/Melnick2007.pdf#page=44) and [Melnick & Echtler 2006](https://doi.org/10.1130/G22440.1) | 10.9–3.6, 7.3 | More than 1,500 down in coastal and shelf basins, use −1,500 limiting case. Only this subsidence episode. Later inversion is not included in this number. [Water depth interpretation disputed](https://www.scielo.cl/scielo.php?pid=S0718-71062014000300007&script=sci_arttext). | — | 0, coastal portion | R |
| [Crete, Zachariasse et al. 2008](https://doi.org/10.1130/B26175.1) | approximately 5–3, 2 | +500 to +700 from reconstructed water depths, use +600. A regional envelope over a heterogeneous island. | — | — | R |
| [Viqueque, Timor, Tate et al. 2014](https://doi.org/10.1002/2013TC003436) | 3.35–0, 3.35 | Bathyal depth 1,000–2,000 to elevation 50 gives +1,050 to +2,050. Use +1,550. Exact acceleration unresolved, spreading the net smooths a rapid early rise. | — | — | R |
| [East Sumba, Fortuin et al. 1997](https://doi.org/10.1016/S1367-9120(97)90107-3) | post-Miocene, [5.333](https://stratigraphy.org/ICSchart/ChronostratChart2023-06.pdf)–0 | +3,733 derived from the authors' approximate 0.7 mm/yr mean over that interval only. Emergence itself is younger. | — | — | R |

## Other documented margins

These constrain what is possible but use different datums, cover earlier history, or describe offshore sites, whole arc roots, or ranges without a unique time series. They are not six more opportunities to tune individual seeds.

| Site and source | Age and elapsed duration | Signed change and interpretation | W | D | Rights check |
|---|---|---|---:|---:|---|
| [Barbados prism, Jones 2009](https://doi.org/10.1144/jm.28.1.37) | 43–0, 43 or alternative 23–0, 23 | +5,000 from oceanic deposits, competing age and water-depth reconstructions, rates not constant. | — | — | BY4 |
| [Nicoya, Costa Rica, Vannucchi et al. 2003](https://doi.org/10.1029/2002JB002207) | 16.5–0, 16.5 | ≈−3,900 shallow-water carbonate marker to buried offshore horizon. Includes burial. | — | — | W |
| [Guatemala slope, Vannucchi et al. 2004](https://doi.org/10.1130/G20422.1) | 19–0, 19 | At least 1,000 down, from ~1,000 to over 2,000 water depth. Shelf-to-slope subsidence already underway at start. | — | — | R |
| [Japan Trench, Regalla et al. 2010](https://doi.org/10.1029/2009JB006603) and [2013](https://doi.org/10.1002/2013GC005008) | basal Miocene to now, ~23 | −5,000 to −6,000 approximate marker depth equivalent if initially emergent. The 15–30 km offset is from the trench. | — | — | W |
| [Izu–Bonin, Lallemand 2016](https://doi.org/10.1186/s40645-016-0085-6) | ~40–0, 40 | More than 2,000 down in offshore forearc, microfossil constraint. | — | — | BY4 |
| [Mariana, Lallemand 2016](https://doi.org/10.1186/s40645-016-0085-6) | ~24–0, 24 | More than 2,000 down, younger separate segment of the same western Pacific system. | — | — | BY4 |
| [Tonga, Site 841](https://doi.org/10.2973/odp.proc.ir.135.111.1992), [Clift synthesis](https://dusk.geo.orst.edu/tonga/), [Gurnis et al. 2004](https://doi.org/10.1029/2003GC000681) | ~34–0, 34 | At least −5,400 apparent subsidence from shallow volcanic basement. Backstripping gives a different quantity. | — | ~150 east of Ata island | R/W |
| [Luzon arc at Taiwan, Lai et al. 2022](https://doi.org/10.1038/s43247-022-00429-2) | 3.4–0.5, 2.9 | Basement as deep as 6,530–7,780 below present sea level after sinking from the forebulge, later rapid reversal. Not a present surface displacement. | — | — | BY4 |
| [Hikurangi upper plate, Pulford & Stern 2004](https://doi.org/10.1029/2003JF000046) | 5–0, 5 | Central North Island up to +2,500 rock rise, including ~2,000 exhumation and ~500 rise of the surface. Broad inland signal. | ~400 wavelength | 100–150 to coastal terraces | W |
| [Northern Lord Howe Rise, Sutherland et al. 2019](https://doi.org/10.14379/iodp.proc.371.101.2019) and [2020](https://doi.org/10.1130/G47008.1) | ~50–45, 5 | Sea level to bathyal, ~600–1,000 down in the site synthesis. A drowned high during subduction initiation. | — | 0 at emergence | R |
| [New Caledonia Trough, Sutherland et al. 2020](https://doi.org/10.1130/G47008.1) | 55–45, 10 in abstract | ~2,000–3,000 down in abstract. Article discusses 1,000–3,000 with uncertain onset. Regional offshore evidence. | — | — | R |
| [Calabrian margin, Dorsey et al. 2026](https://doi.org/10.1029/2025TC009008) | 15–2, 13 | Reviewed older slow uplift estimate below 0.4 mm/yr, giving only an upper bound under +5,200. Disputed history. No measured total for this interval, exclude the much younger terrace rate. | — | — | BY4 |

Thus 18 regional entries, with shared systems and multiple sources of uncertainty. They do not constitute 18 independent modern onshore measurements. Neither the older record library nor a present-day hill width gives a measured cross-shore function of accumulated uplift for the drawn six. The synthetic fallback is an explicit model assumption.

## Licence and copying boundary

BY4 means [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Commercial reuse is allowed with attribution, licence link and indication of changes. Credits and conversions are above. W means publisher terms found, no general open reuse assumed. R means no affirmative commercial content licence verified for the material used. Use only individual reported physical facts and independently calculated quantities, not any publisher's text, tables, figures, software or compiled database. These rows are not offered as licensed source assets. [US Copyright Office on facts](https://www.copyright.gov/help/faq/faq-protect.html). This distinction does not certify a release across jurisdictions. If release requires an affirmative open licence for every underlying paper, only the Peruvian row of the draw deck has it confirmed. The local experiment does not authorize distribution of the other papers.

Checked article notices, publisher terms and [Crossref lookups](rights.py). An empty licence field is not a waiver. [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS supply separate offline checks. Do not bundle the DEMs or the [noncommercial OCTOPUS collection](https://researchdata.edu.au/octopus-database-v23-collection-2024/4037538). No scraping or copying of third-party software was needed.

## What replaces the collision rate

[The audit](times.py) checks the hash of the local international OCTOPUS export and repeats the original geographical selection. Of 1,247 positive entries before filtering, 63 groups by study ID had five or more. Median of study medians 593.635 mm/kyr, log standard deviation 0.95436. These are cosmogenic denudation estimates. For a diagnostic time scale divide the effective attenuation depth (160 g/cm² divided by rock density 2.7 g/cm³) by each basin rate, then take each study's median. [Method background](https://doi.org/10.1029/2023JF007271). Shortest, median and longest study estimates are approximately 145, 1,000 and 11,760 years. 62 of 63 fall below 10,000. These are inferred averaging times, not reported durations or evidence of steady rock uplift. [International CRN v2.3](https://researchdata.edu.au/octopus-database-v23-collection-2024/4037538) is CC BY-NC-SA 4.0. The export stays out of the repository. Neither historical nor standalone collision generation uses its rise calibration now. An unused random draw preserves stream position.

## Restoration evidence in kilometres

These are separate section constraints. A range can describe lateral differences or minimum restorations. It need not bracket the actual total. One uniform draw per belt is a modelling choice. Values in the last column use the rights convention above. No section diagrams, text or compiled datasets imported.

| Belt | Input | Basis and limits | Rights |
|---|---:|---|---|
| [Brooks](https://dggs.alaska.gov/pubs/id/28873) | 500–600 | Minimum shortening above the décollement at upper and intermediate levels. | R |
| [Sevier](https://geoscience.unlv.edu/files/Wells_and_Hoisch_GSAB2008.pdf#page=4) | 100–200 | Along-strike variation from Las Vegas to Utah/Wyoming. | R |
| [Laramide](https://doi.org/10.1002/2016TC004122) | 40–50 | Wyoming estimate. | W |
| [Mexican fold belt](https://experts.umn.edu/en/publications/the-role-of-folding-in-the-development-of-the-mexican-fold-a/) | 146.7–222.9 | Calculated from 55–65% and a [120 km section](https://www.nature.com/articles/s41598-025-19660-w), 120 f/(1−f). Assumes a representative shortening fraction across the whole present width. | R |
| [Tell–Rif](https://doi.org/10.1016/j.crte.2005.11.005) | 25–26 | External Tell Miocene estimate used as a regional proxy. Does not date the Eocene event in the library. | R |
| [Southern Tibet](https://doi.org/10.1155/2013/784361) | 49–67 | Minimum thrust displacements, 46 ± 9 plus 12. Approximate horizontal equivalent. | CC BY 3.0 |
| [New Caledonia](https://doi.org/10.1002/2015TC003884) | ~40 | Published obduction transport only. **No defensible shortening range found.** Point proxy on 2101 and 2104. | W |
| [Patagonia](https://www.vtsedsystems.org/wp-content/uploads/2012/05/2011-Fosdick-etal-Patagonia-fold-thrust-belt.pdf#page=19) | 32–40 | Minimum shortening of the retroforeland section. | R |
| [Honshu inversion](https://cais.gsi.go.jp/YOCHIREN/report/kaihou86/03_14.pdf#page=1) | 4–15 | NE Japan backarc since the Pliocene. Only inversion in this library. Assigned across the existing 15–0 Ma phase, so the timing is approximate. | R |

The [calendar](ledger.json) divides each draw by total active phase time. At each section the horizontal rate is distributed among existing thrusts in proportion to their tapered slip. Vertical forcing follows the existing dip and cross-fault kernels. The simultaneous horizontal rate limit still applies. Erosion, the height feedback and the moving surface affect how much of this becomes relief. [Section totals](shortening.csv) integrate over event boundaries before taking the largest section on the map. Different phases can peak at different positions. [Event maxima](events.csv) cannot simply be added.

## Magma

[Parcutela et al. 2023](https://doi.org/10.3389/feart.2023.1107833), BY4. Use long-run island-arc magmatic growth brackets 28–60 for direct Pacific subduction and 12–25 elsewhere, in km³ per km of strike per Myr. Use the midpoints 44 and 18.5. Net growth is a conservative proxy for available new rock. Transfer to continental settings is uncertain. [Perkins et al.](https://doi.org/10.1038/ncomms13185), BY4, supply density assumptions. Apply only the change due to new retained material, thickness increment times (3250−2800)/3250.

[Supply accounting](../src/world/supply.mjs) integrates the in-frame band and limits effective length by the projected grid extent. Split supply among concurrent phases, debit the rasterized cones first, reduce them proportionally when necessary, intrude all remaining material. Full retention, no explicit recycling. A coastal marker can already include the effects of magmatism or shortening. These observations cannot partition the mechanisms and overlapping contributions may double count some motion. No absolute elevation from crust thickness.
