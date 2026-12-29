# 11 Railways

M = sourced figure; C = my calculation; I = my inference.

## 1. What is true

**Length**

|Region|Route km|km per 1,000 km2|
|---|---|---|
|Tunisia 1909|1,706 M|10 C|
|Uruguay 1912-13|2,577 M|13.5 M|
|Victoria 1905|5,462 M|24 C|
|Old Romania 1914|3,500 M|27 C|
|Cuba 1912|about 3,800 C|33 M|
|Catherine Railway (Donets, Krivoi Rog) 1913|3,016, a third double track M|-|
|Pennsylvania 1908|18,303 M|153 C|

**Growth comes in one boom.** Victoria: 409 km in 1864, 1,810 in 1879, 4,670 in 1891, 5,462 in 1905. Uruguay opened 44% of its 1913 length in 1885-91. Eastern Cuba, two thirds of the island, had under 100 km in 1900; a 600 km trunk came in 1902, and 1,700 km by 1910.

**Shape** (M). Uruguay, Victoria: rays from the port capital. Romania: one long trunk, branches up valleys and to Danube ports. Tunisia: lines from mines to ports.

**Junctions** (C). Bendigo trunk: five branches in 124 km, one each 25 km. Mildura trunk: one each 59 km, some after 1914.

**Station spacing** (C). Bendigo trunk 6.5 km; goldfield towns 6.9; dry wheat country 9.3; Whitfield narrow branch 3.

**Length over straight line** (C)

|Ground|Ratio|
|---|---|
|Plain: Traralgon-Sale, Ararat, Echuca, Wodonga|1.04-1.08|
|Desert mine line, Sfax-Metlaoui|1.10|
|Over a low range, Gisborne-Bendigo|1.20|
|Trunk bent through towns: Bucharest-Iasi, -Varciorova|1.26, 1.34|
|Mountain pass, Semmering|1.9|
|Narrow mountain line, Kalka-Shimla|2.6|

**Engineering** (M)

|Line|Steepest|Tightest curve|
|---|---|---|
|United States subsidised trunks|2.2%|-|
|Semmering, 1.4 km summit tunnel|2.5%|190 m|
|Gotthard|2.7%, 7 spirals, 15 km tunnel|-|
|Victorian narrow, 762 mm|3.3%|40 m|
|Kalka-Shimla, 762 mm|3%|37 m|
|Transandine, metre gauge with rack|8%; summit 3,176 m|-|

Rack lay only on steep pieces, 1 to 16 km each. The Danube crossing at Cernavoda, with marsh viaducts, is 20 km. Plains: 0.5 to 1%, curves over 400 m (I).

**Towns** (I, except the Puebla case below). The station stands at the old town's edge, 0.3 to 1 km from the centre; that distance is still a guess. Ports and the capital have termini; other towns through stations. Works and large yards: the capital and one main junction. Country loops were 90 to 170 m (M).

**One real case: Puebla, Mexico, 1869** (M, [museum article](https://miradaferroviaria.cultura.gob.mx/revista_digital/numero/36/articulo/150-anos-de-la-estacion-del-ferrocarril-mexicano-en-puebla)). The government and the company first chose San Javier, which the article puts in the city centre. The final site was in the north-west, outside the built-up area, because land was available there and the city's harmony was not interrupted. The colonial street plan was left alone. The yard had service tracks, workshops and water; a hotel stood opposite; for about ten years this one station took all passengers and freight. Later companies built nearby, and the station zone became the line between the old city and the modern one. The article gives no distance to the centre.

**One small yard: San Marcos, Puebla state** (M, [plan, p. 26](https://miradaferroviaria.cultura.gob.mx/files/revistas/mf_13.pdf#page=26)). The drawing shows a main line, a short parallel track, the station beside them and a second line curving away. The text calls such a yard a widening of the railway's strip of land. In this small copy the scale and labels cannot be read, so take no lengths, gauge or date from it.

**Freight.** Uruguay: stone and sand, livestock and animal products were 58% of tonnage; average haul 163 km. Tunisia: phosphate. Catherine: ore and coal. Cuba: cane, from up to 100 km away. Victoria's narrow lines: timber, potatoes, never a profit.

## 2. Types

|Type|Cause and builder|Example|
|---|---|---|
|Fan|One port capital; foreign companies under state plan|Uruguay|
|Spine with ribs|Range beside plain; state|Romania|
|Comb|Mines, several ports; concession companies|Tunisia|
|Mesh|Ore and coal apart, heavy industry|Donets, Pennsylvania|
|Gold then grain fan|Mining towns, then farm votes; state|Victoria|
|Late spine|Empty interior opened by one company|Eastern Cuba|

One main type to a world.

## 3. Recipe

**Target.** Public km = land in thousands of km2 x 25 (poor or empty 12, rich and industrial 40), at most 10 km per 10,000 people. For 130,000 km2 of land: **3,200 km**, range 1,600 to 4,000. Add 200 to 600 km of narrow and mine line (I).

**Ground cost**, on the 604 m grid, in metres of true height:
- Ruling grade 1% plain, 2.5% mountain, 3.3% narrow, 8% rack. On steeper ground, length = climb / grade.
- Allow 20 m of cutting or bank, and crest tunnels of 1.5 km (15 km at most once).
- Keep above flood level. Cross large rivers square, at the bridge town. Marsh costs 4 times, track already laid 0.3.

**Order**
1. **1st trunk:** capital to best port (`is_port`, `market_access`). If they are one, to the richest inland city.
2. **Trunks:** capital to each city over 30,000, then to each land frontier or `is_pass`. Bend for a town only if it adds under 10% or has over 10,000 people.
3. **Mine lines:** each ore district with `aetherstone_endowment` over 50 goes to the nearest port, or to a works with `aetherworks_capacity`, whichever is cheaper, not to the capital. Under `concession` it may stay apart, in narrow gauge.
4. **Branches:** repeat: add the line serving most (people, ore, farms within 10 km) per cost. Length 15 to 80 km. One junction per 25 to 60 km.
5. **Links:** join two lines where the trip by rail is over 2.5 times the straight line and both ends exceed 10,000. Aim for 5 to 10.
6. **Mountain:** if a town of 5,000 or a mine lies above the 2.5% limit, narrow gauge; if still too steep, rack up to 16 km. One or two.
7. **Army line:** to a contested or `occupied` region.
8. **Failures:** 3 to 6% of length. `exhausted_lode` or `ore_depleted`: abandoned. `concession_ended`: unfinished, stopping at a river or pass.
9. **Stations:** every 6 to 8 km on farmed trunks, 9 to 15 in dry land, 3 to 5 on narrow lines.

**Dates:** trunks first 25% of length, boom of 15 years 50%, rest later.

**Seen**

|Zoom|Shown|
|---|---|
|1|Trunks, mine lines; branches thinner; no stations|
|4|All lines, narrow gauge distinct, town stations, junctions, tunnels|
|16|All halts, sidings, yards (600 m = 21 px), docks, dismantled lines; curves over 100 m|
|64|Yard tracks, platforms|

**Checks**
- Length within 15% of target; one main network holds 85% or more.
- Joined: all cities over 20,000; 95% over 10,000; 80% over 5,000; 40 to 60% of market towns (I).
- Line over straight: plain 1.03 to 1.12, hill 1.15 to 1.35, mountain 1.5 to 2.6.
- No grade over its class limit.
- 35 to 55 junctions, 25 to 45 termini (I), each with a reason.
- No farmland over 25 people per km2 lies over 30 km from track. Empty steppe, desert and alpine may.
- Every port and large ore district has track.

**Suggested for the sample stretch, if the owner approves one** (a test of purpose, not a decision): one passenger approach from the town to its station; one named freight siding into a works; one line a train could really run, leaving the road for a stated reason such as grade; and a note saying which widths are drawn larger than life.

## 4. What rails.mjs does now

- **It cannot be long.** It follows only highways (RA:90), the busiest 20% of roads (engine:4428). In six saved 12-region worlds these total 134 to 494 km (C); the usual 24 give more. Rails not measured.
- **No loops.** RA:90 skips any highway that would close one.
- **Roads lead it.** Track over 22 units (6.6 km) from a highway is forbidden (RA:140), 80% must lie within 12 (check 02). Real lines follow grade and freight.
- **No freight.** Ore, ports and passes never choose a route. Works get a siding only if the town has a station (RA:176).
- **Lines that cannot be laid are dropped** (RA:162, 170).
- **Slope is only a cost** (RA:45), with no limit or tunnel.
- **Curves 3.9 km** (RA:10) are 10 to 20 times too wide.
- **Same in all years** (check 02).
- One station per town, none between.

Keep turnouts and easing. Replace route choice, lines 89 to 168.

## 5. Uncertain

- Cuba's sources conflict: 1,300 km in 1900, or 1,973 public plus 1,402 private.
- Areas for C densities are from memory. Victoria 1879 and 1891 come from search summaries.
- Victorian distances use today's routes.
- No source for share of towns served or junction totals; web search ran out.
- Station position rests on one city, Puebla. It supports "at the edge, where land is free", not a distance and not a general rule.
- Poor in ore: drop step 3, use the fan. Coal: add a mesh there.

## 6. Sources

- [Uruguay, Cuba 1912](https://diposit.ub.edu/handle/2445/46027)
- [Cuba Company paper](https://ebhsoc.org/journal/index.php/ebhs/article/download/88/72/183)
- Britannica 1911: [Cuba](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Cuba), [Tunisia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunisia), [Victoria](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Victoria_(Australia)), [Pennsylvania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Pennsylvania), [Rumania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Rumania)
- Victoria 1879: [Stout pamphlets](https://nzetc.victoria.ac.nz/tm/scholarly/tei-Stout41-t10-body-d11-d37.html)
- [Romania, HotNews](https://hotnews.ro/?p=347008)
- Wikipedia: [Catherine Railway](https://ru.wikipedia.org/wiki/Екатерининская_железная_дорога), [Victorian Railways](https://en.wikipedia.org/wiki/Victorian_Railways), [Bendigo](https://en.wikipedia.org/wiki/Bendigo_railway_line), [Mildura](https://en.wikipedia.org/wiki/Mildura_railway_line), [Whitfield](https://en.wikipedia.org/wiki/Whitfield_railway_line), [narrow lines](https://en.wikipedia.org/wiki/Narrow-gauge_lines_of_the_Victorian_Railways), [Semmering](https://en.wikipedia.org/wiki/Semmering_railway), [Gotthard](https://en.wikipedia.org/wiki/Gotthard_railway), [Kalka-Shimla](https://en.wikipedia.org/wiki/Kalka–Shimla_Railway), [Transandine](https://en.wikipedia.org/wiki/Transandine_Railway), [ruling gradient](https://en.wikipedia.org/wiki/Ruling_gradient)
