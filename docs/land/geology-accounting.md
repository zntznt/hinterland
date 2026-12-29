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
