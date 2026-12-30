> Historical experiment at 4e63254. The worldwide curve has been withdrawn from this worktree. Do not ship its products or use the former travel rankings. See [current study](../belt/README.md).

# Longer histories changed the terrain more reliably than travel

[Claude's comparison sheet](lands.png) · [Experimental design, chronology and sources](METHOD.md) · [Travel validation](../travel/README.md) · [All scores](times.csv) · [Separate effects](effects.csv) · [Width, supply and area audit](audit.csv) · [Local elevation archive](raw/lands.zip)

The early decision to dismiss stacking on the evidence of a short extra event was premature. All six longer schedules have more rugged ground than their short counterparts under the original settings. Trips for people and dispatches both lengthened on 11, 13 and 16. The other three split or shortened. No country was selected or tuned. On this sheet, 16 shows the most striking change from its earlier subdued land. On 14 the steep southern belt still leaves a broad lower interior. On 11 the volcanic alignment is still conspicuous.

The validation passed the specified Mexico/Japan versus Poland test and failed both comparisons against the other easy region, Germany. That makes these **travel experiments**, with weak evidence about political centralization. Germany's winning centre lies about 32 km from the southern edge of the window. A single hub strongly rewards centrally placed farms. The fast relay clock also relies on stations throughout the country.

## Rugged share of land blocks, percent

| Seed | Earlier short | Long | Width alone | Rivers alone | Both |
|---|---:|---:|---:|---:|---:|
| 11 | 7.34 | 10.39 | 10.21 | 10.71 | 9.77 |
| 12 | 9.20 | 11.79 | 12.79 | 12.75 | 13.90 |
| 13 | 6.80 | 17.89 | 17.53 | 23.32 | 22.08 |
| 14 | 16.76 | 27.56 | 34.55 | 26.97 | 35.46 |
| 15 | 30.43 | 36.84 | 32.80 | 43.80 | 36.21 |
| 16 | 2.36 | 18.68 | 18.05 | 19.25 | 19.32 |

## People, mean round-trip days including boats

| Seed | Earlier short | Long | Width alone | Rivers alone | Both |
|---|---:|---:|---:|---:|---:|
| 11 | 13.25 | 13.78 | 14.01 | 13.87 | 13.97 |
| 12 | 7.36 | 10.52 | 14.24 | 14.34 | 13.99 |
| 13 | 9.44 | 11.45 | 10.68 | 9.80 | 10.96 |
| 14 | 9.92 | 8.02 | 8.31 | 8.47 | 7.91 |
| 15 | 6.08 | 6.06 | 10.60 | 5.34 | 8.44 |
| 16 | 9.67 | 16.88 | 16.11 | 17.13 | 17.09 |

## Messages, mean round-trip days including boats

| Seed | Earlier short | Long | Width alone | Rivers alone | Both |
|---|---:|---:|---:|---:|---:|
| 11 | 1.61 | 1.68 | 1.70 | 1.69 | 1.70 |
| 12 | 1.57 | 1.42 | 2.06 | 2.09 | 2.02 |
| 13 | 1.36 | 1.57 | 1.40 | 1.54 | 1.50 |
| 14 | 1.26 | 1.03 | 1.04 | 1.08 | 1.02 |
| 15 | 1.48 | 1.96 | 2.72 | 1.84 | 1.41 |
| 16 | 1.21 | 2.04 | 2.03 | 2.09 | 2.10 |

All columns after the short control use the long history. Long retains the original belt range and outside supply. The 11 baseline has a longer total clock than its short predecessor so its change cannot be attributed purely to extra events.

* **Width.** On 14 the cap removal adds 494 rugged blocks. The peak rises from 5,084 to 7,705 m. Multiple overlapping thrust histories may be doing too much work. On 15 width alone adds 147 rugged blocks yet the share falls four points because land area increases even faster. Width is a real control on shapes, with no consistent effect on access.
* **Rivers.** On 13 the revised supply adds 82 rugged blocks while removing 578 land blocks. On 15 the rugged share rises nearly seven points with one fewer rugged block. Lowlands disappeared. The two interventions interact. In 11 the separate results would suggest a slight net increase, but together they lower the share.
* **Access.** Wider belts alone shift 15's winning centre 321 km. From that new centre 81% of potential is unreachable over land alone, compared with 0.24% once water routes are included. The short land-only mean of 2.90 days is misleading. On 12 all three interventions shift the chosen centre more than 210 km. Times include those changes of origin. For 14 with both changes, 35.46% of land blocks are rugged but the round trip averages just 7.91 days, faster than Poland. On 16 the corresponding values are 19.32% and 17.09 days.

The study schedules use existing physical proxies, including thrust uplift in place of actual folding. The time-dependent boundary uses regional donors and published global model trends. The adjusted [flux series](flux.json) is restricted to [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) under the terms of [Salles et al.](https://www.hydroshare.org/resource/547dda8a59b345eeb62c24b2cf6511bb/). Keep this material in research. No live engine settings changed.
