# 14. The lumen grid

[S] sourced, [M] measured in the engine, [I] my inference. Code paths are in `12-hover/src`.

**Main finding.** Our history ends with one net reaching almost everybody. Real lines around 1905 were separate islands with a few big customers; most country was dark.

## 1. What is true

**Growth [S]**

| Date | Line | km | kV |
|---|---|---|---|
| 1891 | Ames to Gold King mine, Colorado | 4 | 3 |
| 1891 | Lauffen to Frankfurt, about 3,000 poles | 175 | 8 to 25 (sources differ) |
| by 1901 | Niagara to Buffalo | 32 to 37 | 22 |
| 1901 | Colgate to Oakland | 229 | 40, built for 60 |
| about 1904 | Canon Ferry to Butte (smelters, mines) | 105 | 50 to 55 |
| 1913 | Big Creek to Los Angeles | 390 | 150 |

In 1914 only 55 systems ran above 70 kV.

**Before it.** Town gas stayed inside each town (London, 1819: 463 km of mains). Telegraphs followed railways. The first oil pipe (1860s, 10 km) fed a station.

**Supports, about 1905 [S].** Nearly all wood: poles usually 11 m, 21 to 43 m apart. Steel towers (use for trunks only) were new: 12 to 15 m high, 122 to 134 m apart. Private strips were 9 m wide (Buffalo) to over 60 m in Californian forest.

**Route.** Long lines ran as straight as possible on private strips, local ones along streets. Lauffen roughly followed a railway.

**Water.** Carquinez: 1,349 m between towers of 69 m and 20 m. In New Hampshire a 1.5 km sea arm was crossed by underwater cable.

**Losses.** Lauffen 25%. The manual plans 10% at full load over 160 km.

**Substations.** Buffalo: one terminal house at the city limit, then 77 km of buried cable to seven substations.

**Who came first.** Buffalo's load was about two thirds factories, a quarter trams, an eighth lighting and small motors. Mines and smelters led in Butte. Farms waited longest: in 1930, one US farm in ten had power, other homes nearly nine in ten.

**Why islands.** Direct current reached under 1.6 km; owners and standards differed (ten frequencies in London, 1918). Merging came by purchase (California, 1903 to 1905), public body (Ontario, 1906) and law (Britain: 6,400 km finished 1933, run as one from 1938).

**Wire against fuel.** Wire wins for large steady loads and where no railway goes (Ames). Bottles win for small, scattered or moving users: by 1888, 23,500 railway carriages burned bottled gas. Colgate's 11 MW equals roughly 500 t of coal a day, one or two trains [I].

## 2. Types

| Type | Cause | Example |
|---|---|---|
| City feeder | large city, cheap source 30 to 40 km off | Buffalo |
| Mountain trunk | source and city 150 km or more apart | Colgate, Big Creek |
| Mine line | rich mine, no railway | Ames, Butte |
| Public ring | towns join to buy | Ontario |
| Lamp island | town too far or poor | gas towns |
| Dark country | few customers per km | US farms |

## 3. Rules (values are [I] unless sourced above)

**Joining**
1. If a place has an aetherworks, it starts its own island. No founding tie to the capital.
2. Score = load / km. Load = town people + large extras for mines, yards, trams and works. Order: capital, ore districts, ports and works towns, towns above 20,000, then any within 10 km of a trunk.
3. If a town is under 10,000 and over 25 km from a line, it stays dark unless chartered.
4. If a line would exceed 100 km in the first third of history, or 250 km later, do not build it.
5. If two islands come within 60 km, merge them only in the last third, under one owner or a crown charter. Finish with 1 to 4.

**Owners**
6. Magnate: works to mine, passing towns unserved. Crown: town to town. Temple: one spur to a sanctuary. Dominion: mine to quay. Ungoverned: nothing new.

**Length**
7. Trunks 500 to 900 km, branches 300 to 600: **800 to 1,500 km in all**, joining 12 to 20 of about 35 towns. Ore-poor world 300 to 600; chartered, up to 2,000. About 20% of people then live in a served town, perhaps 7 to 10% with it at home.

**Route**
8. Trunks run straight and bend at towns, passes and wide water, never along a road. Branches under 25 km may follow a road or railway.
9. Every river is one span. Wider water: tall towers to 1.3 km, underwater cable to 1.5 km, beyond that go round.
10. Cross ranges at a pass. Stop at a terminal house on the town's edge; inside is buried.

**Canisters**
11. If a dark town has a station or quay, it gets canisters for lamps and clinics, not heavy machines: good within 30 km of the railhead, scarce beyond 60.
12. If ore and works share a railway, energy moves by rail; a mine line serves only the mine's machines.

**Lines that die**
13. If a lode is exhausted or a works shuts, its line dies after one epoch unless it serves a town, leaving a forest strip for about 50 years. War, revolt or snow can cut a live line.

**What shows**

| Zoom | Trunk | Branch | Rest |
|---|---|---|---|
| 1 (453 m/px) | 1 px line | none, or faint | no ticks |
| 4 (113 m/px) | 1.5 px, a sparse symbolic tick | 1 px | dead line broken; terminal dot |
| 16 (28 m/px) | 1.5 to 2 px, tick every 30 to 40 px | 1 px | strip in forest 1 to 2 px; terminal yard 2 to 4 px |
| 64 (7 m/px), if built | towers 17 px apart, each 1 px | poles too close: line only | strip 4 to 9 px |

True towers at zoom 16 would be 4 px apart, so ticks are symbols.

## 4. What the game does now

Engine run alone in Node: 4 seeds, 24 and 40 regions, 10 epochs, threshold 35.

| [M] | Now |
|---|---|
| Total line | 1,550 to 2,170 km |
| Trunk share | 4 to 17% |
| Islands | always 1 |
| People in wired regions | over 99% |

- **Everyone is lit:** the bar eases each epoch and lines are never removed (`engine.mjs` 2436, 3425).
- **One island by construction:** each works is tied to the capital (2424 to 2434, 3470).
- **No line is built for a mine:** score is people x wealth / cost (2447).
- **Right already:** wires run straight, 1.01 to 1.05 of the direct distance (1804). Keep.
- **Canisters** are only decay from the nearest wired town, 37% at about 100 km of weighted distance (4294). They ignore railways and ports.
- **Shut works keep their trunks.** `app.mjs` 663 and `engine.mjs` 5561 read lines by build count, so add a "dead since" date; do not delete edges.
- **Drawing:** pylons every 5.1 km (`app.mjs` 663), cables 940 to 1,270 m up (`lumen.mjs` 61), piers across open water (58, 88). At zoom 16 and below keep `luDraw`, retire `luPaint`.

## 5. Uncertain

- Search ran out after one query. **Not confirmed:** northern Italy beyond one 40 kV wood-pole line (Gromo to Nembro), Rand lines before 1914 (its company had 2,106 km by 1948), home connection before 1914, cost of wire against rail.
- Carquinez span: 840 m in one source, 1,349 m in another.
- The glossary counts canisters as grid, yet calls off-grid places dark. I read: lamps, no meter.
- If daylight drains ore, works move to the mines and trunks lengthen. If coal exists, dark towns have gas and steam.

## 6. Sources

- [Adams, Electric Transmission of Water Power, 1906](https://archive.org/stream/electrictransmis00adamrich/electrictransmis00adamrich_djvu.txt): all pole, strip, loss and American line figures
- [Frankfurt exhibition](https://en.wikipedia.org/wiki/International_Electrotechnical_Exhibition); [Edison Tech Center](https://edisontechcenter.org/lauffen-frankfurt/): Lauffen
- [Power transmission](https://en.wikipedia.org/wiki/Electric_power_transmission)
- [Ames](https://en.wikipedia.org/wiki/Ames_Hydroelectric_Generating_Plant); [Big Creek](https://en.wikipedia.org/wiki/Big_Creek_Hydroelectric_Project); [Carquinez](https://en.wikipedia.org/wiki/Carquinez_Strait_Powerline_Crossing)
- [Rand](https://en.wikipedia.org/wiki/Victoria_Falls_and_Transvaal_Power_Company); [Ontario](https://en.wikipedia.org/wiki/Hydro-Electric_Power_Commission_of_Ontario); [California mergers](https://en.wikipedia.org/wiki/Pacific_Gas_and_Electric_Company)
- [British grid](https://en.wikipedia.org/wiki/National_Grid_(Great_Britain)); [Frequencies](https://en.wikipedia.org/wiki/Utility_frequency); [Direct current](https://en.wikipedia.org/wiki/War_of_the_currents)
- [Farm power, Richmond Fed](https://www.richmondfed.org/publications/research/econ_focus/2020/q1/economic_history)
- [Town gas](https://en.wikipedia.org/wiki/History_of_manufactured_fuel_gases); [Pintsch gas](https://en.wikipedia.org/wiki/Pintsch_gas); [Telegraph](https://en.wikipedia.org/wiki/Electrical_telegraph); [Oil pipe](https://en.wikipedia.org/wiki/Pipeline)
