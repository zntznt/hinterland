# How sensitive is the lake bed to the placement of sediment?

The [outlet-switch study](basin-548.md) found a kilometre of fill on a
single cell. This experiment tests three routing treatments, two deposit
rules, two widths and six subdivisions on the same seed 548 input. Runoff,
weather, imported rates, rock coefficients and imposed vertical motion
remain prescribed. The drainage graph, slide carry and sediment routing
update every substep with the same random epoch. There is no marine
settlement, outlet cutting, stratigraphy update or flexure feedback in
this replay. It isolates one 229,367-year interval at 3,020 m spacing.

## What the map shows

The left side keeps the original cellwise trapping calculation. The right
side takes exactly the same retained volumes, then shares them across
eight-connected submerged lake cells having exactly the same projected
spill level. Equal thickness is capped by remaining space and excess goes
to deeper cells. This is an extreme mixing assumption. It tests how much
depends on a single flow line crossing a lake. It does not model grain size,
mixing time or settling distance. Because this happens after each solve,
downstream export for that solve is unchanged. Later routes can change.
The additional transfers are booked separately from the solver balance.

At the marked bed the local rule deposits 1,037.42 m and the redistribution
leaves 9.51 m. The mixed bed ends at −497.79 m, compared with +530.12 m locally.
Both have the same original bed and vertical forcing. The difference layer
shows bed elevation changes after redistribution. It does not show water
depth. The graph and flows are those used to compute the step. Numerical
net imbalance from redistribution stays below 0.007 m³ per run.

## Time refinement

Bed elevation in metres at the same site, original width unless marked east.

| Routing | Deposits | 1 | 2 | 4 | 8 | 16 | 32 |
|---|---|---:|---:|---:|---:|---:|---:|
| Original | Local | 530.12 | −321.42 | −507.30 | −507.30 | −359.71 | −360.00 |
| Original | Shared | −497.79 | −496.90 | −495.50 | −474.95 | −446.53 | −429.07 |
| Normal rim | Shared | −496.27 | −493.54 | −492.14 | −484.65 | −444.44 | −389.10 |
| Parent stage | Shared | −496.27 | −493.54 | −492.14 | −486.86 | −481.34 | −477.22 |
| Parent stage, east +30.2 km | Shared | −496.39 | −485.58 | −477.32 | −470.69 | −465.07 | −462.31 |

The parent treatment uses the normal rim and supplies a fixed lower bound
on escape elevation at land terminal 169. The nearest exterior parent sample
whose archived path stays north of the grid has a filled elevation near
223.44 m. Only that one terminal receives a floor. Marine cells still follow
sea level. Parent topography and the archived graph were measured at
different stages. This is a one-way sensitivity test. There is no continuous
exchange or matching of the full exterior boundary.

Going from 16 to 32 steps moves the shared bed by 55.34 m under the normal
rim and 4.12 m with the parent stage. The two parent widths still disagree
by 14.91 m at 32 steps. No convergence threshold has been met or inferred.
The first-step match across widths alone would give a misleading impression
of stability. Keep the experiments optional.

## Reproduction

Use the two captures from the outlet study (basin-0 and basin-10 JSON in
fleet-results). The optional atlas export runs only the two one-step
original-width cases. Load lake-atlas.json in the regional viewer. Its
second frame is a treatment on the same domain.

    node tools/world/lake-window.mjs fleet-results
    node tools/world/lake-window.mjs fleet-results --atlas
    node tools/world/lake-window-check.mjs

[Archived rows](basin-data/lake-window.jsonl) record heights, transfers,
largest mixed group, volume moved and signed imbalance. Fleet job
fleet-2049958ce6424e1b ran on Akihabara Windows 11 x64 and exited 0.
Experiment snapshot 2062ca4dab4dde17c014413467f0b2545f7f0533,
input SHA256 7075a44022030eca8caef345ef37e0e0c6e6058b3e5c9f39c50c88f971b19b0c.
