# 01 Population: how many people, and how they are spread

Brackets are sources; "inference" is mine. Densities are my division.

## 1. What is true

**Regions**

| Region, date | 1,000 km2 | People | Per km2 | Largest / second city |
|---|---|---|---|---|
| Java 1905 [1] | 132 | 30.1M | 228 | 147k / 116k |
| Galicia 1900 [2] | 78 | 7.3M | 93 | 160k / 91k = 1.7 |
| Pennsylvania 1910 [3] | 117 | 7.7M | 66 | 1,294k / 322k = 4.0 (1900) |
| Romania 1910 [4] | 131 | 6.9M | 52 | 300k / 80k = 3.8 |
| Yekaterinoslav (Donets coal, iron) 1897 [5] | 63 | 2.1M | 33 | 113k / 31k = 3.6 [6] |
| Cuba 1907 [7] | 114 | 2.05M | 18 | 297k / 45k = 6.5 |
| Tunisia c.1906 [8] | 130 | 2.0M | 15 | 228k [9] / unconfirmed |
| Uruguay 1908 [10] | 187 | 1.04M | 5.6 | 352k / 21k = 17 (1912) [11] |
| Victoria 1905 [12] | 228 | 1.22M | 5.4 | 512k / 50k = 10 |
| Transvaal 1904 [13] | 288 | 1.27M | 4.4 | 156k / 37k = 4.2 |
| Colorado 1900 [14] | 269 | 0.54M | 2.0 | 134k / 28k = 4.8 |

**Best matches:** Cuba (export region, dominant capital), Yekaterinoslav (coal and iron, imperial rule) and Tunisia (mines, dry south, French rule).

**Town share.** Java about 4% [1]. Yekaterinoslav 11% [15]. Ferghana 18% [16]. Cuba 44% in places over 1,000, but 30% over 8,000 [7]. Pennsylvania 51% over 4,000 [3]. England and Wales about 70%, with 406 towns over 10,000, in 1911 [17].

**Town numbers.** Cuba had 19 places over 8,000 [7]; Galicia's listed towns include 27 [2]. Scaled to our sheet: 24 and 50. So today's 24 to 50 are credible as **towns above 5,000 to 8,000**, not as all towns.

**Market towns.** Medieval England: half of small-town dealings lay within 10 km [18], and about 10,000 country people used each town of about 800 [19]. Great Plains railway towns stood 13 to 16 km apart [20]. Inference: catchment *population* stays near 10,000, so spacing follows density: 15 km at 50 per km2, 24 km at 20, 48 km at 5.

Radnorshire's market towns had 1,200 to 2,100 people [21], so a capital of 300,000 is 150 to 250 times larger.

**City footprints**

| People | Evidence (persons per hectare) | Area | Radius if round |
|---|---|---|---|
| 5,000 | Nairobi 106 [22] | 0.3 to 1 km2 | 0.3 to 0.6 km |
| 50,000 | Crewe 42,074 on 884 ha, whole borough [23]; Guatemala City 77 | 3 to 10 | 1 to 1.8 |
| 200,000 | Johannesburg 43, Sao Paulo 130, Manila 560 | 4 to 45 | 1.1 to 3.8 |
| 800,000 | Buenos Aires 133 (61 km2), Warsaw 497 (16 km2) | 16 to 60 | 2.2 to 4.4 |

Densities are for 1900 [22]; the ranges are inference.

## 2. What makes places differ

Within Wales, coal-bearing Glamorgan had 409 people per km2 and upland Radnorshire 19 [24][21].

1. **Mining valley:** one deposit; jumps, then may crash. Yuzovka 5,500 (1884), 32,000 (1897), 50,000 to 70,000 (1913-14) [25]. Kimberley 34,331 [26]. Leadville 12,455; Creede down to 741 [14].
2. **Railway works town:** company choice at a junction. Crewe: one farmhouse in 1841, 42,074 in 1901 [23].
3. **Port:** size follows what it ships. Port Pirie (ore smelter) 7,988 [27]; Mariupol 31,772 [5]; Cardiff (coal) 164,333 [24].
4. **Garrison town:** state choice. Aldershot 30,974 [28].
5. **Irrigated oasis:** water, not rain. Ferghana averaged 11 per km2, yet held five towns of 37,000 to 87,000 [16].
6. **Rain-fed farmland:** even net of market towns. Galicia, Romania.
7. **Grazing country:** few people, few towns. Uruguay's Tacuarembo 2.2 per km2, against 18.5 in Canelones beside the capital [10].
8. **Primate capital:** government, port, rail hub. Havana, Montevideo.

## 3. Rules for the generator

All inference.

- **If** biome is known, **then** rural people per km2: watered grassland 25 to 50; steppe 3 to 8; forest and moor 5 to 10; marsh 5; badland and alpine 1. Triple steppe or badland within 5 km of a large river. Add 100 to 400 within 5 km of a working mine or aetherworks.
- **If** a cell's rural population is known, **then** give it one small market town per 10,000 rural people, 800 to 3,000 inhabitants, spaced sqrt(11,500 / density) km.
- **If** a town is the capital, **then** it is always the largest, 3 to 8 times the second. The nth of the others = second x (n)^-0.8.
- **If** a town is a mine, port, junction or garrison, **then** use the sizes above and let mines boom or empty.
- **If** population is P, **then** built radius = 5.6 x sqrt(P) metres (100 persons per hectare): 5,000 gives 0.4 km; 50,000, 1.3; 450,000, 3.8; 800,000, 5.0. Vary 0.7 (old, walled) to 1.5 (mining).

| Diameter in pixels | Zoom 1 | Zoom 4 | Zoom 16 |
|---|---|---|---|
| Capital, 450,000 | 17 | 67 | 270 |
| City, 50,000 | 6 | 22 | 90 |
| Town, 5,000 | 2 (symbol) | 7 | 28 |
| Market town, 1,500 | hide | 4 | 15 |

## 4. Three totals

| | A. Frontier | **B. Extractive hinterland** | C. Industrial |
|---|---|---|---|
| Total | 1.2M | **4M** | 8M |
| Per km2 | 8 | **27** | 55 |
| Capital | 250,000 | **450,000 (11%)** | 800,000 (10%) |
| Next | 40k, 23k, 17k, 13k | **90k, 52k, 37k, 30k** | 250k, 144k, 104k, 82k |
| Named towns, smallest | 24, 3,300 | **35, 5,400** | 50, 11,000 |
| Share in named towns | 37% | **24%** | 30% |
| Resembles | Uruguay, Victoria | **between Cuba and Yekaterinoslav** | Romania to Pennsylvania |

**I choose B.** It keeps today's town count, gives 21 towns above 8,000 (Cuba scaled: 24), and allows both crowded coalfield and empty moor. Add about 270 unnamed market towns: roughly one-third urban altogether.

**The "75 times, 10 million" idea.** The total is possible: 68 per km2, about Pennsylvania in 1910. But that is a great industrial region, not a hinterland. As a flat multiplier it fails: the median town (about 1,900) becomes 143,000, and several near-equal cities pass 500,000. Capital and total are separate: Victoria kept 512,000 in Melbourne on 5 people per km2. An 800,000 capital over 4 to 5 million is defensible.

## 5. What the game does now

Tested in Node, 30 seeds, 35 regions, after 12 epochs.

- **Country almost empty.** Rural people are 15 to 60% of the *town* figure (`engine.mjs:2226`, `2259`), so the sheet is 72% urban at 1 person per km2. The main fault.
- **No dominant city.** The largest is typically 1.2 times the second.
- **The capital is often small.** It is the largest town in only 10 of 30 worlds, yet labelled "metropolis" (`2267`).
- **Total is fixed** at 3,800 per region (`2252`), whatever the land.
- **Footprint** (`src/app.mjs:502`): reach = 4 + 0.3 x sqrt(P) units, plus 6 for the capital. For 10,600 people that is 35 units, about 10.6 km on easy ground; it should be 0.6 km. It must change *before* population rises.

## 6. Uncertain

- Christaller's spacing table and English 19th-century market-town spacing: not confirmed. The catchment rule rests on medieval evidence.
- Colonial counts are rough; Yuzovka sources disagree.
- Small-town footprints are thinly sourced; borough areas include open land.
- Plague and per-1,000 rates are tuned to today's totals (comment, `2250`).

## 7. Sources

EB = Encyclopaedia Britannica 1911. * = seen only as a search extract.

1 [EB:Java](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Java) · 2 [EB:Galicia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Galicia_(Austria)) · 3 [EB:Pennsylvania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Pennsylvania) · 4 [EB:Rumania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Rumania) · 5 [EB:Ekaterinoslav](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Ekaterinoslav_(government)) · 6 [Russian cities 1897](https://en.wikipedia.org/wiki/List_of_cities_of_the_Russian_Empire_in_1897) · 7 [EB:Cuba](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Cuba) · 8 [EB:Tunisia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunisia) · 9 [EB:Tunis](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunis) · 10 [EB:Uruguay](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Uruguay) · 11 [Statesman's Year-Book 1913](https://kwx.liehendr.com/content/wikisource_en_all_maxi_2022-09/A/Page%3AStatesman's_Year-Book_1913.djvu/1471) * · 12 [EB:Victoria](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Victoria_(Australia)) · 13 [EB:Transvaal](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Transvaal) · 14 [EB:Colorado](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Colorado) · 15 [Yekaterinoslav Governorate](https://en.wikipedia.org/wiki/Yekaterinoslav_Governorate) * · 16 [EB:Ferghana](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Ferghana) · 17 [Towns in Victorian England and Wales](https://doi.org/10.1017/S0963926818000020) · 18 [Dyer, Trade, urban hinterlands](https://sas-space.sas.ac.uk/40/1/dyer.pdf) * · 19 [Short history of market towns](https://www.oreilly.com/library/view/market-towns/9780415389624/xhtml/ap01.xhtml) * · 20 [Encyclopedia of the Great Plains](https://plainshumanities.unl.edu/encyclopedia/doc/egp.ct.050.html) * · 21 [EB:Radnorshire](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Radnorshire) · 22 [Angel et al., Persistent Decline in Urban Densities](https://www.lincolninst.edu/app/uploads/2024/04/1834_1085_angel_final_1.pdf), Table 3.2, Annex IV · 23 [EB:Crewe](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Crewe) · 24 [EB:Glamorganshire](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Glamorganshire) · 25 [Encyclopedia of Ukraine](https://www.encyclopediaofukraine.com/pages%5CD%5CO%5CDonetsk.htm) · 26 [EB:Kimberley](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kimberley) · 27 [BITRE report 136](https://www.bitre.gov.au/sites/default/files/report_136_CHAPTER_5_WEB_FA.pdf) * · 28 [EB:Aldershot](https://kwx.liehendr.com/content/wikisource_en_all_maxi_2022-09/A/Page%3AEB1911_-_Volume_01.djvu/574) *
