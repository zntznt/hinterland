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

## Low sea stands and the fine grid

On the 604 m grid, sea access and river outflow used to be separate permanent masks. The marine mask works only where the bed is below the current sea. During the last fall in sea level, the exposed shelf became a wall. In the incision-only replay of seed 311 the transition from −46.71 to −51.43 m took the wet count from 2,442 to zero across the full padded grid. Discharge at cell 538118 jumped from 45 to 32,491 m³/s. This was about 72,000 years before the end.

The new fine pass rechecks exposed marine cells at every step. It uses the same 45 km search for low points as ordinary river exits and excludes edges that face inland, including ordinary exits. Supplied inlets cannot serve as outlets. Submerged gates still seed the sea flood. When neither ocean nor eligible land exits remain, the lowest non-inlet edge cell serves as the spill point. That fallback assumes exterior drainage and can misrepresent closed basins.

A land outlet now cuts toward the current sea with the existing coarse outlet law. The fine pass applies the cut after uplift and river routing, before settling the rock column. Its effect propagates upstream in the next step. This still uses a guessed downstream distance of one sheet width. No incision is applied to submerged outlets.

### Controlled runs

The runs used the same seed, climate and fine inflow arrays. These were diagnostic runs before the marine routing change below. The boundary choices can be compared in tools/world/history.mjs using both --closed-shore and --fixed-outlets for the earlier boundary, just --closed-shore for incision alone, and no flags for the new rule. All three options now use the corrected marine routing, so the table records historical observations. The two intermediate permissive rules were experimental. The reported area uses cell centres on the sheet and 0.364816 km² per cell. The renderer interpolates depth before applying a lake mask and therefore gives different areas.

| Boundary treatment on macOS | Lake area in km² | Exposed cells below 100 m |
| --- | ---: | ---: |
| Earlier boundary | 71,266 | 15,603 |
| Incision alone | 68,186 | 15,601 |
| Incision plus every exposed marine cell | 6,181 | 45,709 |
| Incision plus immediate shoreline lows | 6,180 | 45,673 |
| Incision plus seaward regional lows | 6,183 | 45,705 |

The two most permissive treatments are poor controls for river length. On the initial interpolated bed at −70 m, opening the entire former shore let the largest river exit east after 81 km. Using regional lows let it reach the sea after 391 km. A similar total lake area can hide a different route. The next sensitivity test should vary the fine margin while holding the visible sheet fixed, measuring river paths and sediment retention at low stands as well as at the end.

### Sediment measurements

The marine ledger counts only the final iteration of each relaxation, across all substeps. It measures incoming load, net bed volume change after creep, material reaching marine boundary cells, and material with no lower wet neighbour that the solver discards. The last category remains a numerical loss. Offshore export is a boundary condition. The volume that crosses the edge has no simulated destination. These measures cover the fine marine stage. A whole-history budget must also include the land solver, regridding, mass wasting, and load still in transit.

In marineM3, offshore counts all wet outlets, including inland-facing ones. The inlandFacing and direct fields are overlapping subsets of offshore. The inlandDirect field is their intersection. Direct means delivery onto a gate without traversing another marine cell that substep. A shelf export may include reworked seabed, so its ratio to imported river supply cannot identify how much of the original river mud was exported.

### Why the first shoreline result failed

The old bed flood searched every cell. Sediment could only follow a lower wet neighbour. When those rules disagreed the solver discarded what could not move. In a 25-cell test with a dry shortcut beside a submerged sill, the old solver stranded 999,988 of 1,000,000 m³. Restricting the flood to the wet mask exported 994,992 m³ and added 5,008 m³ to the bed with none stranded.

Replaying only the fine pass on the saved 311 handoff with seaward regional outlets gave the following results. Both runs received identical external inputs. Marine supply can differ because terrain changes the delivery of sediment from rivers to the sea.

| Fine pass on saved terrain | Unrestricted bed flood | Connected wet cells |
| --- | ---: | ---: |
| Delivered to marine solver, km³ | 522,851 | 517,962 |
| Crossed a marine boundary, km³ | 154,035 | 510,298 |
| Of which inland-facing, km³ | 88,509 | 355,374 |
| Stranded, km³ | 361,466 | 0.00141 |
| Net marine bed change, km³ | 7,350 | 7,664 |
| Final inland lakes, km² | 6,183 | 70,679 |

The earlier reduction in lake area depended on discarding sediment. The correction also leaves an unresolved boundary assumption. About 70% of marine export in this replay passed through submerged cells on edges classified as facing inland. The marine mask describes connection to sea at handoff. The inland classification describes the broad regional gradient. Neither observes where sediment travels outside the grid. Direct delivery to inland-facing marine terminals accounted for only about 145 km³. A test that prohibits all such exits would change the assumed exterior geometry.

### Full regeneration after both changes

The 760 coarse steps now use connected wet cells too. This changes the starting terrain for refinement. On macOS the regenerated seed passed the full history checks and saved-flow replay, including zero stranded volume in the fine marine pass and a fine residual of 16.2 m³ out of 501,498 km³. A separate replay using the older handoff still stranded 0.00141 km³. That small loss remains unresolved and would exceed the new regression threshold.

The regenerated visible sheet contained 13,659 lake cells (4,983 km²), 386,340 exposed cells and no sea cells. Of its 399,999 cell centres, 132,603 rounded to 61 m. Over a kilometre of loose sediment covered 115,966 exposed cells. These are warning signs. The run cannot establish coastal or sediment realism. The lake levelling routine, the open marine boundary, and the constant imported load need controlled tests before accepting the geography.
