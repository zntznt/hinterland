# Why the mountains disappeared

[Claude's nine-stage map sheet](relief.png) · [Change chart](changes.png) · [Seed 11 rock pair](rock.png) · [Published rate checks](RATES.md) · [Method and replay](METHOD.md)

**Two changes account for most of the loss.** The same seeds now draw different tectonic settings. Where an active range survives, the new support rule can slow its uplift much earlier. Together those two steps account for 2,925 of the 3,710 net lost rugged blocks across these five sheets, about 79% along this particular sequence. This is a count of map blocks. It includes former mountain terrain that became partly submerged. It is sensitive to change order and to which five seeds we studied.

A rugged block is 4.832 × 4.832 km, has more than 60% of cells above zero and spans at least 600 m on that positive ground. The 12 real regions span 10.81% to 54.99%. Four archived maps and none of the current maps are inside this interval. The real panel was deliberately selected for variety. It is a demanding comparison for quiet coasts.

|Cumulative change|11|12|13|14|15|Rugged blocks|Change in count|
|---|---:|---:|---:|---:|---:|---:|---:|
|Archived|15.86%|8.62%|40.13%|30.77%|15.85%|4,646| |
|Single clock|14.17%|4.17%|37.34%|31.32%|15.35%|4,300|−346|
|Starting surface|14.21%|4.60%|37.61%|40.69%|20.58%|4,332|+32|
|New history, original setting and support|15.56%|8.48%|43.63%|34.21%|25.83%|4,167|−165|
|Range support|13.24%|8.34%|26.02%|19.35%|22.42%|2,836|−1,331|
|Tectonic setting|1.16%|8.34%|3.03%|19.35%|11.96%|1,242|−1,594|
|Elastic thickness|1.04%|8.34%|3.01%|19.35%|11.99%|1,234|−8|
|Remaining engine changes|1.15%|4.85%|3.75%|10.97%|12.33%|1,097|−137|
|Five accepted fixes|1.20%|4.87%|3.38%|8.56%|10.25%|936|−161|

### Where the effect comes from

- **11 and 13 lost their collision belts.** The activity mapping changed the chance of an active coast from 60% to 34%. Both of the original fast belts became quiet shores. On 11, 384 of 691 rugged blocks no longer pass the land mask at that step and 266 remain land but lose the required relief. On 13 those counts are 256 and 407 out of 694. The rates on these two archived mountains say little about the same seed under a new tectonic regime.
- **12 was already low.** Correcting time is its biggest downward step. The change in history raises its percentage while cutting the number of qualifying land blocks by about half. Only 168 rugged blocks remain versus 188 before that step. The subsequent engine changes remove 46 more, after the support step.
- **14 stayed volcanic.** The new broad-height feedback reduces the rugged count from 1,286 to 760. Just one former rugged block fails the land mask in that step. The other engine changes then reduce it to 527. The five corrections remove another 113 on balance. The two largest steps are genuinely visible in the relief and the changing coastline amplifies the percentage loss.
- **15 changed from volcanic to collision.** The new belt has a different footprint. The count falls from 525 to 203. Even on common land, rugged share falls from 20.50% to 9.74%. The five corrections later take it just below the lowest real share.
- **The corrected clock and starting surface are poor candidates for reversing the overall loss.** The starting surface alone lowered mean elevation in several frames while adding 32 rugged blocks on balance. The five fixes do matter on 14 and 15. Their drops persist at 2.38 and 2.14 percentage points respectively on common cells.

### Report 46 revisited

[Report 46](../../research/46-high-peaks-plan.md) started with overly high peaks. Its opening 14,075 m value for 13 predates the 8,860 m archive used here. Its subsequent tests found a leak in fine-grid feedback, rejected grid size as the main explanation, and showed that finite-lived thrusts alone left high peaks. Sections 12–13 then compared the broader population to 6,000 global windows. Mean height in that test improved while too little low ground remained. Here we ask about short-range relief in five specific lands. Those results can coexist.

The old support law let broad positive relief rise toward 5,145 m before its active forcing reached zero. In the matched test the new zero points were 1,987 m for 11, 1,193 m for 13 and 1,380 m for 14. These values act on regional height, with feedback starting below the zero point. They do not cap summits directly. For 13 the peak fell from 8,256 to 3,082 m at that step, before it lost its belt. This removed real excess and a great deal of mountain country together. A blanket return to the old rule would restore the original problem.

There is no clear evidence for universal over-erosion. The model uses measured erosion as a proxy for uplift in active terrain. That is a weak point when ranges are growing or decaying. On 11 and 13 the main forcing itself is now missing. The remaining three active settings are slowly gaining elevation in their rugged blocks over the last 3–7 million years. See [rate comparisons and limitations](RATES.md).

### Does rock rescue 11?

Normal versus equal bedrock gives 1.197% and 1.190% rugged country. The corresponding summit heights are 1,281 and 1,229 m. Across common land elevation changes by 63.6 m on average, 28.4% of eligible blocks change relief class, and 14 leave the rugged group while 12 enter it. Neighbouring class changes fall from 32.59% to 30.45%. Rock matters locally even on this quieter land. It does not explain the missing mountain belt.

### Decision

The lake experiment is shelved. The five fixes remain the accepted baseline. No heights or physical parameters were tuned. The coast was left alone. The residual step combines multiple engine revisions and remains significant, particularly on 14. These comparisons cannot assign that residual to individual processes.

[All measurements](relief.csv) · [Shared land](matched.csv) · [Where the blocks went](footprint.csv) · [Real frames](real.csv) · [Rock test](rock-pair.csv) · [Rock frames](rock.csv)
