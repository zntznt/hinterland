# Can a river reopen a sediment bar?

The [seed 548 opening](marine-storage.md) now has an experimental evolving
cross-section. Every step solves water exchange using the current width
and crest. Erosion and deposition update both for the next step. This is
a local continuation of the captured opening. It leaves the regional DEM,
normal generation and saves untouched.

## Twenty years after connection

The same 400,000 m³ of solid coastal sediment is delivered in the first
two years of each drift case. Weak means 1% of the captured annual river
supply, a deliberate stress test. Restored flow returns to 92.336 km³/yr
at year four. Results below use the finest schedule.

| River and material | Final crest relative to sea (m) | Width (m) | Pool surface (m) |
|---|---:|---:|---:|
| Full, fixed opening | 0 | 500 | 2.28 |
| Full, erodible | −2.23 | 522.28 | 1.30 |
| Full, resistant | 0 | 500 | 2.28 |
| Full, erodible with drift | −2.23 | 522.28 | 1.30 |
| Weak, no drift | 0 | 500 | 0.11 |
| Weak with drift | +1.33 | 500 | 1.16 |
| Restored with drift, erodible | −1.88 | 518.77 | 1.39 |
| Restored with drift, resistant | 0 | 500 | 2.28 |

At full flow, about 396,431 m³ bypasses the opening alongshore. Almost
all the rest settles briefly and is stripped. At weak flow, almost the
entire delivery stays and blocks surface exchange through year 20.
The trapped river keeps raising the lake, so this does not imply permanent
closure. With restored flow the lake overtops the bar at year 4.19 on both
materials. Loose sediment washes out. The erodible section cuts below
mean sea level at year 5.62. The resistant bed remains at the original
crest. A submerged crest alone does not establish ocean inflow.

Two other controls exercise flow direction and suspended load. A +3 m sea
pulse for two years sends about 8,662 m³ of eroded solids into the pool.
Weak outflow with 0.0001 m³ of solids per m³ of water raises the sill by
0.91 m without fully blocking flow.

## Physical assumptions

This is a sensitivity study. The bed and inherited water come from the
replay. The geometry and material constants below are assumed. No observed
strait was used to calibrate the rates or event times.

- A 1 km long rectangular channel starts 500 m wide. Bounds are 3,020 m
  width, −3 m floor, +6 m bank top. Overbank flow is rejected. The pool
  storage curve excludes changes to water stored in the short channel.
- Mean speed is absolute discharge divided by width and estimated depth
  (larger of critical depth and downstream depth). Stress is 1,000 times
  0.004 times speed squared in Pa. Advance erosion linearly with excess
  stress, following the [HEC-RAS excess shear formulation](https://www.hec.usace.army.mil/confluence/rasdocs/rassed1d/1d-sediment-transport-technical-reference-manual/cohesive-transport/krone-and-partheniades-methods/kd-vs-m).
  Loose cover starts moving above 5 Pa. Only after removal can the bed and
  both banks erode above 8 Pa (80 in resistant controls). Rates in m per
  Pa per year are 0.02 for cover, 0.004 for bed, 0.02 for each bank.
  Full-height bank collapse and shielding of bank toes are assumptions.
- Capture falls linearly from unity at zero stress to zero at 5 Pa.
  Advected material settles only up to the higher water surface.
  Prescribed coastal drift can strand above it. Drift is an external
  source, with no waves or alongshore supply model. Sediment sent into
  the pool or sea exits the reach budget. Its subsequent deposition is
  unmodeled. There is no grain sorting or transport capacity limit on
  export. The strong dependence on material resistance needs testing
  against mapped rock and actual loose thickness.
- All sediment volumes exclude pores (40% porosity). Check input plus
  the change in channel void times solid fraction against all three
  exports. Also reconcile cover, water and ocean-origin tracer separately.

## Checks

    node tools/world/strait-check.mjs
    node tools/world/strait-replay.mjs | node tools/world/strait-archive-check.mjs

Ten controls run at 12, 48, 192 and 768 nominal steps per year. Initial
bar outflow and drift trapping were sensitive to the first few steps.
The replay uses 32 times finer steps for a quarter year after years 0,
2 and 4, and 1,024 times finer for the first 1/192 year. This uses known
forcing times, not automatic event detection. The two finest schedules
agree within 5 mm for final geometry and level, within 1 m³ plus 1% for
checked fluxes and marine stock, and within 1/192 year for event samples.
These are numerical checks only. The Windows Fleet metadata and results
are in marine/strait.json and marine/strait.jsonl.
