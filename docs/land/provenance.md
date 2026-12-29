# Where does the sediment come from?

This audit follows the first 770 years of the regional replay through
the [marine opening](marine-storage.md). It starts after the long parent
history. The optional tracer leaves hydraulic rates, total deposition
and terrain unchanged. It uses equivalent cubic metres from the river
solver. These are not dry masses or the pore-corrected grain volumes
from the [burial experiment](burial.md).

## What the tracer can identify

Capture the inherited offset into basement and top-down thicknesses of
sediment and lava at each of 21,600 cells. Rebuild the geological setting
and verify the surface and 10 m rock labels against the capture at every
cell. When a cut exhausts the initial stack, sample the underlying rock
at midpoints of segments at most 25 cm thick. Repeat at 6.25 cm as a
sensitivity check. Sub-grid contacts can be missed. Inherited lava is
identified. The earlier sediment stack and sediment entering over the
regional boundary remain separate unknowns. A river flowing across shale
does not make its entire load shale.

For each two-year solve, start with external supply and material from
the previous step's slope failures. Traverse upstream to downstream.
Use the same nonlinear settling term as the terrain solver. In a river
cell, gross deposition is outgoing volume times G times cell area divided
by contributing area. Gross erosion is deposition minus signed storage.
Strip the surface before mixing with the incoming river. A net-zero bed
change can still exchange material. Each new deposit retains a vector of
sources and can be stripped later, youngest first. Removing this material
is recycling and does not count again as primary supply.

Lake trapping uses the original total. Move its source labels through
the same four exchanges as the terrain calculation. Freeze donor
composition at the start of each pass to avoid moving newly received
material twice. Track slope failures separately after river deposition,
and carry the slide load to the receiving cell on the following step.
At each checkpoint reconcile each source with remaining deposits, pending
slides, marine exits and open land exits. River and lake deposition are
gross throughput. The sill measurement counts outgoing passages before
the sill becomes marine. None of these three fluxes is a separate sink.

## Grain-size assumptions

The [USGS overview of sedimentary rocks](https://www.usgs.gov/faqs/what-are-sedimentary-rocks)
describes the contrast between sandstone and shale constituents. It
does not establish a weathered grain yield. The fine fractions in
src/world/provenance.mjs are deliberately hypothetical. No observed
grain distributions, chemical dissolution, abrasion or carbonate
reactions are available. Limestone provenance is preserved, but all
its eroded volume is treated as particulate here.

The neutral case captures every class in proportion to its incoming
volume. The selective control gives the modeled coarse fraction four
times the trapping weight of the other particles in lakes, limited by
availability. Unclassified material has unit weight in this control.
Neither case changes total erosion or deposition. The fine-fraction
range assigns all unknown material first to coarse and then to fine at
the reporting point. These are accounting bounds for each replay, not
bounds on a different hydraulic solution.

## What the source labels show

Seed 548, two-year steps, no grain preference. The volume unit below is
km³ over 770 years. Percentages are relative to each row's volume.

| Quantity | Volume | External | Inherited | Rock identified |
|---|---:|---:|---:|---:|
| New supply to tracer | 36.651 | 24.15% | 65.12% | 10.73% |
| Retained at end | 30.801 | 28.51% | 60.37% | 11.11% |
| Marine export | 1.467 | 1.07% | 65.14% | 33.79% |
| Land boundary export | 4.383 | 1.22% | 98.44% | 0.34% |
| Gross river deposits | 9.424 | 0.05% | 80.03% | 19.92% |
| Gross lake deposits | 30.413 | 29.60% | 59.68% | 10.72% |

New supply includes inherited cover when first stripped. It does not
include material excavated a second time in the tracked interval.
No slides occurred in this replay. A synthetic fixture checks delayed
delivery, alongside a zero-net-change test of gross turnover.

Shale and limestone account for 4.79% and 3.64% of all tracer supply.
Limestone alone makes up 29.60% of all marine export. Through cell 1318
the outgoing flux totals only 135,821 m³. Of that 79.21% traces to shale
and 20.79% to inherited deposits. With selective lake trapping the shale
share falls to 77.69% and essentially none of the modeled coarse shale
passes this point. This is a local throughflow sample. It cannot assign
a composition to the [older 660 m stack](burial.md).

## Sensitivity and limits

Refining the bedrock samples from 25 cm to 6.25 cm changed source
proportions by less than 1e-8 in total variation for each reported flux.
This checks the sampling on this history, not the correctness of the
geological map. Annual routing reaches the marine opening in year 770
and delivers 133,366 m³ through the sill with 80.44% shale. The two-year
and annual controls agree on regional identified supply to two decimals
in percent. This does not resolve other drainage or timestep sensitivities.

Under neutral trapping only 10.72% of gross lake deposition is identified.
Within that fraction 63.55% is assigned to fines by the test coefficients.
Across the entire lake load the compatible fine fraction spans 6.81% to
96.09%. To expose the downstream effect, treat the two bounds as the
mud fractions of separate one-metre test beds buried to 100 m, using
mechanical compaction only. The retained thicknesses are 0.973 and
0.925 m. These are standardized sensitivity tests, not estimates of
the actual lake depth or composition. The dominant uncertainty lies
upstream of this replay. Resolving it requires retaining sources during
the parent history and crossing the regional boundary with tagged loads.

## Reproduction

    node tools/world/provenance-check.mjs
    node tools/world/provenance-report.mjs

These use tracked files. For a full rebuild use the original platform
and generate the basin fixture first. The source capture checks the
parent geometry and forcing against that fixture. Save its stdout as
docs/land/marine/sources.jsonl before running the four replays.

    node tools/world/capture-basin.mjs 548
    node tools/world/lake-refine.mjs 548 0 fleet-results --column --sources
    node tools/world/lake-refine.mjs 548 0 fleet-results --provenance
    node tools/world/lake-refine.mjs 548 0 fleet-results --provenance --sorted
    node tools/world/lake-refine.mjs 548 0 fleet-results --provenance --fine-rock
    node tools/world/lake-refine.mjs 548 0 fleet-results --provenance --annual

Job IDs, snapshot revisions, hashes and platform are in the matching
JSON metadata files beside the logs. The logs for the four transport
runs are neutral, sorted, fine-source and annual. The two-year checks
require the captured opening footprint to reproduce its wetness and
elevations exactly. The annual run is a sensitivity control with its own
terrain and initial routing times. None of the replays models remobilization
after export to the sea.
