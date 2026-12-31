# 31 · Rain, rivers and the wet lowlands

[Before and after](overview.png) · [Four climates](control.png) · [83001–04](first.png) · [83005–08](second.png) · [83009–12](third.png) · [Every coast and every land](ALL.md) · [Evidence, sources and limitations](METHOD.md)

**Keep the extra rain sources in the research generator. Keep the storm law experimental.** The strongest correction is Veracruz. Changing supply alone takes 83005 from 2,831 to 1,495 mm and from 8.2% to 28.1% rugged ground. With both changes it ends at 1,529 mm and 26.8%. The biggest unresolved issue is still the contrast between dry and wet climates.

## Where the water comes from

On identical real topography, median multiplicative error across 20 whole boxes falls from 1.26× to 1.10× against 1991–2020 CRU. Fifteen improve. Portugal, western Norway, KwaZulu-Natal, Primorye and Labrador worsen. Beyond 250 km, 15 of 16 occupied bands improve. The supply change includes a longer period, daily weather classes, inland sources and removal of estimated coarse mountain effects. Their individual contributions are not isolated. No rain totals were fitted.

* Veracruz starts with 2,455 mm offshore, imposed even deep inland. The 30-year offshore value remains 2,200, while inland stations give 886–1,075. On real terrain the old and new models give 2,650 and 1,551 against 1,256 mm observed.
* Namibia moves from 39 to 197 against 195 mm on real ground. Central Chile's observed decade mean of 294 becomes 369 mm over 30 years.
* Peru improves from 13 to 269 against 779 mm. Winds from land supply about 164 mm. Beyond 250 km the model still supplies 651 against 1,474. The single transect misses much of the wet interior. Both synthetic Peru worlds remain suspect.

## Measured erosion

The [locked rule](LOCK.md) passed. In 1,742 usable basins the partial log slope on rain was 0.328 at fixed steepness. The corresponding slope on estimated runoff was 0.163. Neither number entered the code. The [published storm threshold](https://esurf.copernicus.org/articles/8/447/2020/) lowered equally weighted mean absolute log error across the three group medians from 2.312 to 1.786. [Typical error factors](basins.csv) went from 68.9 to 19.6 dry, 4.63 to 3.12 middle and 3.22 to 3.48 wet. The wet result worsened. Typical dry prediction still gives only 5% of measured denudation. This comparison changes the entire incision law including slope dependence. It cannot isolate the effect of rare floods. The measured data stayed offline.

## Which lands changed

Median share of 4.8 km land blocks with at least 600 m of relief. Keep the original groups fixed for comparison, with boundaries at 250 and 2,000 mm/year. The control is excluded.

| Original group | Original | Supply alone | Storm alone | Both | Final range |
|---|---:|---:|---:|---:|---:|
| Dry (4) | 41.9% | 38.3% | 39.9% | 37.0% | 27.6–66.5% |
| Middle (5) | 12.4% | 15.7% | 15.4% | 17.3% | 13.6–20.9% |
| Wet (3) | 8.2% | 14.1% | 12.3% | 22.2% | 4.5–26.8% |
| All (12) | 13.2% | 16.1% | 18.2% | 21.5% | 4.5–66.5% |

[Regrouping by final rain](groups.csv) gives dry 44.3% (3), middle 19.8% (6) and wet 17.3% (3). 83001 moves from dry to middle, 83005 from wet to middle and 83004 from middle to wet. The dramatic improvement for the originally wet group includes a land that is no longer wet. These samples are small.

## Is the remaining difference uplift?

**Only part of it can plausibly be blamed on differences in geological history.** On 83000 the same history yields 41.6% rugged under Namibia, 37.7% Central Chile, 20.5% Konkan and 16.4% western Norway. The Namibia–Norway gap shrinks from 34 to 25 percentage points. Even with the same history the wet pair is smoother. These are whole climate changes, including temperatures. Feedback through the evolving surface remains active.

All histories have volcanic activity during the last 5 Myr. Five have recent compression. [The calculated footprint](building.csv) is capped thrust forcing before terrain feedback, sampled at block centres. It is neither observed uplift nor net height gained.

* Honshu compression continues from 3.5 Ma to today on 83004 and 83007.
* East Java compression on 83006, 83009 and 83010 ends 2.58 Ma ago. In the last 5 Myr their potential thrust contributions averaged 195, 52 and 244 m over their frames. Wet 83006 remains smoothest at 4.5% despite thrust forcing over 64% of the frame. It has a subsiding coast and no ongoing compression. Equally wet 83002 reaches 22.2% with no young compression and a rising coast. A shortage of recent compression alone cannot explain the difference.
* 83000, 83005 and 83012 also have rifting. 83001, 83002, 83003, 83008 and 83011 have arc activity alone among the three mechanisms. Local coastal rise and fall are listed separately in [the table](ALL.md).

No uplift rule changed. Coastal placement depends on the evolving surface. On 83009 only the original missed the coastal starting depth, so the three regrowths activate a local rise of roughly 1.1 km at its centre. Comparisons include this feedback.

## Run record

[Six successful batches](jobs.txt) on Akihabara, Windows 11, two workers, serial batches. Storm snapshot 98e1daef9f496506a3432d5654aadd69f68e1906 from 4354201. Supply and combined snapshot 7177d76ddf1f93a56b845a7612a6689e1d6b3a2a from 66e071e. The 16 originals matched round 30 height hashes. All 48 new 604 m surfaces matched their original histories, clocks, river inputs, orientation and seed. Every frame retained ocean with zero shift. [Measurements and hashes](results.csv) · [Generated rainfall by distance](distances.csv). Claude authored the sheets. Raw grids and restricted benchmarks remain local. No live defaults changed.
