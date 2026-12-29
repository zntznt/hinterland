# Scientific review of nonlinear incision

**Verdict.** A converged river solve can establish that the code solves a chosen
equation on one drainage graph. Its answer still depends on the hillslope
model, unresolved floods, lithology and how sediment moves between cells.

## What the equations actually test

In the river branch of `src/world/lem.mjs`, let `s` be cell area, `A`
upstream area, `U` uplift rate, `E` incision rate and `Δh` bed change.
The volume terms in one accepted step satisfy

    Vout = Vin + s (U Δt − Δh)
    Δh = (U − E) Δt + G Vout / A

The settling term uses **outgoing** sediment volume. The phrase
“sediment arriving” in the historical [relief study](22-relief.md) can
mislead a reference implementation. With no incision, a reach with
A = s and G = 1 retains half its incoming supply. A test that checks
only whole-basin conservation cannot detect the wrong convention.

[Hergarten (2020), discussion](https://esurf.copernicus.org/articles/8/841/2020/)
distinguishes the linear transport solve from the nonlinear iteration
and discusses flow reversal in depressions. Test the actual constitutive
residual after rebuilding fluxes from the accepted bed. Include the
worst cell, low slopes, reversed links and a tributary joining a lake.
A fixed lake level or outlet elevation during the iteration limits the
result to those prescribed boundaries. Shore incision, layer updates
and marine transport follow separately in `land.mjs`.

**Test the low-slope law explicitly.** The legacy coefficient imposes
a floor of 0.001 on the stream-power factor raised to n−1. With no
memory and a positive factor of 0.0001, n = 2.3, that floor alone
multiplies the unfloored incision rate by about 20. Use a manufactured
reach on both sides of the cutoff. State whether a solver comparison
also changes that law. Track the fraction of incision affected before
attributing differences solely to the iteration.

## What calibration cannot establish

- **Exponent.** [Ruetenik et al. (2023)](https://esurf.copernicus.org/articles/11/865/2023/)
  obtained an optimum near 2.3 with hillslope diffusion and near 1.3
  without it. Their fitted exponent depends on diffusivity. Hinterland's
  32° slope limit and deferred slides implement different dynamics.
  Repeat a prescribed uplift transect at 1.3 and 2.3 with K normalized
  to the same erosion rate at one reference slope and discharge.
  Compare relief, headwater contribution and knickpoint travel.
- **Erodibility.** [Campforts et al. (2020)](https://esurf.copernicus.org/articles/8/447/2020/)
  studied the Paute basin in Ecuador. The project's
  [fit script](scripts/relief/fit.mjs) excludes two catchments and
  fits a log intercept to 28. The `measured` label on K in
  `numbers.mjs` overstates that evidence. Treat K as a regional fit.
  Report held-out error by lithology and runoff. State the reference
  runoff of 1 m/yr when interpreting K, since the code sums area times
  annual runoff and the fit uses numerical runoff in m/yr.
- **Sediment cover.** The river balance alone cannot distinguish gross
  incision into bedrock from remobilization of deposited material.
  [Shobe et al. (2017)](https://gmd.copernicus.org/articles/10/4577/2017/)
  explicitly partition these sources. Compare bare rock and a thin
  sediment veneer over the same rock, then force veneer exhaustion
  within a step. Compare exposed rock, exported material and the result
  after subdivision at the exhaustion time.

## Decision

Keep the analytic reference, discrete residual, timestep refinement and
observational validation as separate tests. In particular, an implicit
step can satisfy its discrete equations to machine precision while
smearing a migrating knickpoint. For a fixed graph and forcing, report
front position and width at matched times, then repeat at finer spatial
resolution. A stable basin total can hide both errors.
