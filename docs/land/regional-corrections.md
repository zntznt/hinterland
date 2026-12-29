# Review of the five regional corrections

For newly generated regional lands, tools/world/grow.mjs now uses the existing constrained river and lake options, both marine stock limits and the edge-normal sample. The public finish function keeps its original defaults so historical controls remain reproducible. The parent, save schema and existing worlds do not change. The code digest includes land.mjs. The optional --forward-only argument still controls the parent and is recorded separately as coarseForwardOnly.

## Checks

Run `node tools/world/regional-corrections-check.mjs` for the positive-incision, moving-sill, newly available storage, cover and rim fixtures including their historical counterexamples. Run `node tools/world/nonlinear-check.mjs` for the independent analytical regression. The five switches do not change which nonlinear solver is selected.

The local review used full 149-interval finishes at 604 m from identical nonvolcanic past/nz parent checkpoints. Each finished state was serialized, read back and checked against the original for height, marine mask, flow and lake depth after hydrology. Signed negative export events below −0.00001 m³ fell from 365,031 and 580,675 to zero for seeds 311 and 548 respectively. Marine settlement removed 168.42 and 169.55 km³ of basement before the change and less than 10⁻¹² km³ afterward. These measures include the simulation margin.

## Release risk

Those corrections change geography. On the displayed sheet, estimated lake water rises from 665 to 837 km³ on 311 and falls from 2,302 to 777 km³ on 548. Large changes in sea connectivity, including a straight reach of eastern coastline on 311, warrant visual review. A successful conservation check cannot validate shoreline shape. The runs combine all five switches, so these shifts cannot be attributed to one fix. These checks do not establish convergence or test volcanic parents. No target for terrain variety was used.
