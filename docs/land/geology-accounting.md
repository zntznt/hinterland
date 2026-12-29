# Checking the land across resolutions

The coarse grid hands off at a completed marine step. The fine grid owns the remaining interval including the 119,000-year sea-level record. With the default 800 steps and 4-step marine batches, the first 760 steps run on the coarse grid. A caller requesting a full coarse-only run can pass stop equal to steps. Such a result has no time left for finish. The fine grid samples uplift at the midpoint of each step. Eruptions advance over contiguous windows on both grids.

Rivers outside the map supply water and sediment at constant rates. A donor entry rounded to zero mm/year is excluded because its discharge is unresolved. This can omit small real flows. The rule does not recover closed drainage basins in the donor data. At the inner boundary the final coarse river flux uses the actual uplift of the last step. The marine stage has no uplift of its own. The boundary supply is still a snapshot held constant during refinement.

Granite searches include cover plus any additional distance from the base of the cover to the granite roof. Tin and tungsten report that combined depth. The resulting mask describes suitable host rock only.

## Reproduction

From the repository root, run the following under the host's workload lock or through Fleet.

- `node tools/world/accounting.mjs` checks dry and wet donors, drilling depth, sediment transfer, elapsed time and volcanic event windows on a synthetic ramp.
- `node tools/world/history.mjs` grows seed 311 at 1,500 m and finishes at 604 m. It checks elapsed time, routing coverage, finite heights, sediment input, replayed river discharge and reported tin and tungsten depths.
- `node tools/world/delta.mjs` compares sediment retention, shallow area and reach at three input rates. At the largest rate the front can hit the edge. The printed reach is then a lower bound.
- `node tools/world/mass.mjs` checks a synthetic catchment. Its result does not cover material waiting for the next step, regridding, or sediment exiting through the sea.

## Open checks

At 5 million cubic metres per year the two delta runs retained about 85% of the supply, yet produced 4,124 versus 5,606 cells above −20 m. Shape convergence remains open. Before attributing lowland area to a mechanism, compare fixed boundaries under multiple sediment loads, verify the drainage donor against terminal basins, and track transfers and end-of-step storage across the entire history. No change here implements compaction, lithification or a shared stratigraphic column.

## Rivers that cross the boundary more than once

The coarse routing order runs downstream when traversed backwards. Mark the water, area and outgoing sediment of each river leaving the fine footprint. Carry those contributions downstream across the exterior and subtract them if the same river enters again. Tributaries and erosion outside the footprint still contribute. A fine inlet appears once in the list even if several crossings feed it.

This treats the fine grid as a one-way boundary. Water that leaves is not routed dynamically back in. Carried sediment is capped at the outgoing load at each step. That assumes returning material survives preferentially when material mixes and settles. Lake outlets now report the overflow calculated by the solver. Transport inside a lake spanning the boundary remains unresolved. This accounting does not track grain provenance.

On the Mac, seed 311 traced from coarse cell 97522 into the footprint, out via lake outlet 94539 and back via 93688. The latter had 1,773,462 square kilometres upstream. Only 672.75 square kilometres were additional. Without lake overflow the second crossing still supplied 147.13 million cubic metres per year. With overflow it supplies about 9,119. The test in tools/world/accounting.mjs covers a tributary on a returning river and the overflow of a one-cell lake. The history check also bounds imported area by the entire coarse catchment plus its external donors.

## Repeatability

Fleet job fleet-d17d95591adc4597 ran tools/world/history.mjs on Akihabara, Windows 11, source snapshot 5ba62a0f9c (engine at 80728d6). It passed, with 383,753 nonmarine cells and 89,439 over a kilometre of loose cover. The same seed and engine on macOS produced 381,403 and 100,088. The Windows run imported 136.39 million cubic metres per year versus 298.58 million on the Mac. Reloading a saved land within a run and generating the same land across environments are different checks. The cause of this divergence is open. The later returning-river correction has only been checked locally.

After the boundary correction the Mac run imported 151.44 million cubic metres per year, including 147.12 million at one inlet. Nonmarine cells numbered 381,404, including 88,108 with over a kilometre of loose material. The eastern basin became a large inland lake. The rendered lake area grew from about 6,328 square kilometres on the original map to 73,888 after both fixes. Pixels outside sea and lakes fell from 55.6% to 44.7% of the sheet. Among those pixels, the fraction below 100 m fell from 18.4% to 8.7%. These estimates use the 2,400 by 1,500 rasters, sea above 0.5 and lake depth above zero. A nonmarine count includes lake beds. The fine solver holds open boundary cells at zero tectonic rate plus bending, whereas the coarse solver applies the outlet incision law. A controlled comparison of outlet elevations and sediment export is needed before using the resulting lowland statistics.
