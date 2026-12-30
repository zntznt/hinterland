# How much of the range survives a shared shortening limit?

[Claude's full sheet](lands.png) · [Relief](rugged.csv) · [Rate checks](budget.csv) · [Plain texture](pits.csv) · [Floor checks](floors.csv) · [Travel](ratios.csv) · [Proposed histories](PROPOSAL.md)

Read columns two and three for the shortening experiment. Column one is the earlier research reference, which used a restricted worldwide multiplier and ran on a different machine. Keep it and the comparison sheet out of commercial assets. Column four changes only lake deposition relative to column three.

| Seed | Rugged, open → capped | Highest ground, m | Largest sampled request → allowed, mm/yr |
|---|---:|---:|---:|
| 13 | 22.14 → 18.40% | 3,968 → 3,392 | 43.10 → 13 |
| 14 | 34.24 → 24.53% | 7,724 → 3,807 | 70.99 → 13 |
| 16 | 19.95 → 16.45% | 5,296 → 5,109 | 72.86 → 5 |

Rugged means at least 600 m from lowest to highest dry cell within an 8 × 8 block at 604 m. Only complete blocks with more than 60% land qualify. The coastline changes the denominator. The last four rows of pixels are omitted. Peak is the highest block-averaged 604 m cell. Every growth starts from the beginning with the full sequence and all five accepted corrections.

## What the limit means

* [Pamir synthesis, section 5](https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2022.967529/full) estimates 12–13 mm/yr of shortening over the whole Pamir since about 12 Ma. I use the upper end on 13 and 14. Applying that average as a ceiling, including earlier episodes back to 50 Ma, is a modelling assumption. The estimate is based on reconstructed lost crust.
* [NE Japan geological synthesis](https://www.intechopen.com/chapters/45449) gives 3–5 mm/yr across the arc and warns that assuming a start at 2.4 Ma may overestimate it. I used 5 on the Honshu analogue, extrapolated back through inversion. Both choices concern retained shortening. Neither is a vertical speed or a measured instantaneous maximum. The three Mexican contractions do not overlap and receive no invented ceiling.
* Each thrust contributes its vertical throw times cotangent of 30° divided by turn duration, using the existing triangular along-strike taper and belt termination. Sum these horizontal rates across a section, even for parallel fronts at different offsets. Multiply the active thrust uplift fields by the same fraction wherever their sum demands too much, before the existing elevation feedback. Unspent slip expires with its scheduled turn. Rifts, arc growth and flexure have separate forcing.
* For the differing strikes on 16 the sum of peak rates is a conservative upper bound. This can suppress uplift too far. For 13 and 14 the along-strike coordinate is shared. The limit also catches single over-budget turns. In particular 14 exceeds it on 268 of 800 diagnostic times while only 98 have concurrent thrust turns. The total relief change cannot be attributed solely to overlap.
* The check samples 800 points at 800 evenly spaced times. It verifies section arithmetic against analytic triangles, equal raw uplift arrays, equal donor records and equal widths within each pair. The solver applies the limit at its own steps. No residual topography was clipped.

All collision draws again use the [report 45 range](../trial/METHOD.md) of 65–350 km, a four-belt range with weak distributional evidence. The old 200 km cutoff lacked a recorded justification. [Matched outside rivers](../trial/donors.json) remain in the long histories. The [restricted model series](https://www.hydroshare.org/resource/547dda8a59b345eeb62c24b2cf6511bb/), its preparation script and both time multipliers are gone from the active branch. Ancestor commits and the historical experiment retain research evidence. Exterior supply is constant within each phase with the existing parent-to-fine handoff. The interior drainage still evolves. Seed 11's donor has no incoming channel.

## What dimpled the plains

[The lake branch in the solver](../src/world/lem.mjs) traps incoming load on a routed cell and passes the remainder to one receiver. A deep submerged neighbour off that path gets little sediment. Repeated burial and drainage leave alternating bumps and hollows. These are especially striking because the whole patch can look like a group of volcanic vents. Lava contributes zero in the selected windows.

The first sheet column identifies the areas. On 16 the calculation includes x 630–790 and y 100–270, both ends included. Claude's enlargement ends one cell earlier on each axis. On 13 the north window is x 500–799, y 0–99 and the south is x 400–499, y 400–499. These are selected problem spots. We did not rerun the restricted boundary series for attribution.

I recorded signed height changes at each stage of regional finishing and checked that they reconstruct every native height to within 0.00001 m. The inherited surface includes everything from parent growth. For each raster subtract a one-cell Gaussian blur and project the residual onto the final residual, dividing by final squared residuals. The percentages sum to 100 and can be negative where one process cancels another. They measure contributions to this texture at this scale. They do not count sediment mass or prove that all pits are artificial.

In the matched, uncapped run on 16, 99.4% of 678 local lows were submerged in a lake at least once. Lake deposition accounts for 89.6% of the window's short-scale relief and 94.0% after capping. On 13 the respective north and south shares are 60.2% and 69.2% before, 66.9% and 68.1% after. The inherited landscape also matters, especially in the north.

## Last travel test

[Locked before scoring](LOCK.md) in 22a5e3a. Eight fresh windows. For each productive destination with a finite positive trip, divide the least-time round trip by the least time with land slopes removed. Keep origin, crop weights, coasts, access points, rivers and sea service fixed. Recompute both directions, then average destination ratios by productive weight. The [previous crop, climate and time sources](../travel/README.md) remain unchanged. Excluded unreachable weight ranges from 0.03% to 0.41%. The North China window has two equal centres and uses the frozen first-index tie break.

| Region | People | Messages |
|---|---:|---:|
| Nepal | 1.05933 | 1.05932 |
| Peru | 1.12234 | 1.12599 |
| Eastern Anatolia | 1.05332 | 1.05332 |
| Taiwan | 1.05468 | 1.07008 |
| Saskatchewan | 1.00015 | 1.00015 |
| Central Ukraine | 1.00072 | 1.00072 |
| Pampas | 1.00005 | 1.00003 |
| North China Plain | 1.00876 | 1.00876 |

All 16 mountain–plain pairs passed on both clocks. The two clocks share a slope law and are correlated. The sample tests clear extremes. It does not validate the ranking of mixed terrain, the old Germany comparison, food security or political control. No travel measure was applied to generated maps.

## Reproduction and provenance

* Codeboy Linux, Fleet fleet-8a32cad94b5d48aa, snapshot 3ba17b7c9e72ce2981cb7eaad897d73e2996ef58, passed. Public input rasters prepared by belt/dem.py. Run belt/clim.py then belt/ratio.py in the paired Python environment. Worker used bundled climate paths, NumPy 2.4.6 and SciPy 1.17.1.
* Akihabara Windows Node 22.14.0, Fleet fleet-612eabd77af949ac, snapshot c19583a7ae2d39b643a9d9e03c6957dac2b6a202. Six sequential growths passed time and height closure. Run node trial/check.mjs for the budget and node belt/portable.mjs for the growths. The later guard against archived scenario names has no effect on these modes.
* Read the 800 × 500 little-endian float grids under belt/raw with belt/pits.py and belt/plate.py. The historical references are in the adjacent 19-time worktree and the shared lighting routine is in 16-lakes. Each growth uses a single worker. Keep raw scratch files local.
* Isolated replay on Akihabara, Fleet fleet-0c710a38634b41ac, snapshot 63dc8364f09c3da1acfb017e410f02f6c2f04423, passed both growth and closure checks. Run bash belt/replay.sh from the root to assemble the separate experiment in belt/raw/replay. Run node belt/portable.mjs there. The temporary filename suffix “fixed” identifies a candidate only.

## Lake decision after the controlled replay

**Leave the treatment shelved.** This is a confirmed defect with an unsatisfactory remedy. Replaying the existing e122883 connected sections and pool settling from the beginning removes the dimpled texture in the specified area but leaves conspicuous banding on 16 and much larger near-flat patches on both maps. No third design and no change to active lake code.

| Area | Deep isolated lows, capped → replay | Short-scale RMS, m | Largest near-flat patch, centres |
|---|---:|---:|---:|
| 16 east | 199 → 0 | 33.9 → 8.1 | 64 → 19 |
| 13 north | 151 → 3 | 28.7 → 10.8 | 98 → 214 |
| 13 south | 63 → 3 | 28.7 → 18.1 | 0 → 759 |
| 16 whole | 1,023 → 245 | — | 1,692 → 4,894 |
| 13 whole | 595 → 162 | — | 194 → 1,196 |

Reused the prior 604 m direct screen. An interior land cell must be strictly below its eight neighbours, more than 30 m below their mean, with a neighbour range under 100 m, and need more than 30 m of fill to spill to the frame edge. Some natural depressions also pass. Near-flat means connected centres with local 3 × 3 elevation spread at most 1 m. This allows a gradual slope across a patch. At 1 mm the largest patch on 16 grows from zero to eight centres. Comparing full regrowths includes downstream and inherited changes.
