# Drainage, shoreline and final hydrology audit

Static review of b50db34. The code establishes several confounds.
Their contribution to either seed's observed divergence requires replay.

## What changes when routing runs

- **Three boundary states.** The initial terrain seeds ocean gates
  and non-gate low outlets. Later `refreshShore` updates gate outlets
  and the emergency outlet only. Independently, `route` flood-fills
  all ocean-connected cells below sea level from the gates. Freezing
  the rim openings alone still allows ocean migration. A fallback
  can also suppress tectonic rise at a non-gate cell. Record gate,
  open, fallback, wet, and integrated rise separately
  (`land.mjs` 230–241, 366–397, 415–421 and `lem.mjs` 63–78).
- **A retained graph has different fill rules.** The priority flood
  adds an epoch-dependent offset to flats. Reuse propagates a fixed
  one-micrometre gradient along selected links. Both feed the one-mm
  lake test. On an unchanged bed, compare fill and lake classification
  under the two methods before blaming receiver changes. A synthetic
  flat chain longer than 1,000 links tests the accumulated gradient
  (`lem.mjs` 78, 133–146).
- **Avulsion memory is consumed.** Before rebuilding discharge and
  area, routing tests the old values against accumulated bed growth
  and can clear that growth. Reusing an epoch repeats the random
  field but still allows extra channel switches. Record tested and
  triggered counts, actual receiver changes and the pre-reset margin
  above channel depth (`lem.mjs` 91–102, 239).
- **A delayed effect crosses phases.** The final early wet mask is
  copied into `mud` before the ice history, controlling later creep
  even on land exposed by falling sea level. Compare this inherited
  mask explicitly at the transition (`land.mjs` 112, 445–446).

## Tests in order

1. Capture hashes or own copies after the last geological step, after
   the final shore refresh and annual runoff route, and after monthly
   hydrology. Final hydrology calls `route` again with a new default
   epoch. The existing coupled study reads changed links after this
   call. The geological lake mask is only updated by `step`, whereas
   the final lake depths use evaporation, grouping and marsh thresholds.
   Compare these as separate quantities (`land.mjs` 447–450,
   `water.mjs` 5–31, `coupled-incision.mjs` 40–55).
2. Measure annual versus monthly runoff on separate forks of the same
   pre-route memory with identical epoch, sea level, bed and open mask.
   For a single pass the receiver choice precedes the new runoff sums.
   Expect equal receivers and potentially different discharge. Repeat
   with only the epoch changed, then test the effect of a second route
   on the same instance. Never invoke `water` as a passive probe on a
   live trajectory. The memory getter aliases `built`, so clone it
   immediately (`lem.mjs` 264–269).
3. In a replay with changing links and fixed shore, freeze both rim
   openings and the interior wet mask. For changing shore and fixed
   links, compare proposed terminals with actual graph roots before
   solving. Reject incompatible states, record the first affected
   outlet and contributing area, and treat any local graph repair as
   a separate experiment. Assert all cells reached, every nonterminal
   has a downstream-first receiver, and all roots are valid. Track
   catchment transfers by terminal as well as neighbour-link changes.
