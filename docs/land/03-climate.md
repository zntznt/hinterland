# 03. Climate and wild vegetation

[M] measured, [I] my inference, * read only as a search extract.

## 1. What is true

**Temperature.** At 45 degrees it falls about 6.9 C per 1,000 km towards the pole, but 5 to 6.5 C per 1,000 m of height [M*, 1]. The sheet is 302 km, or 2.7 degrees, tall, so north to south it changes by only about 2 C [I]. Appalachian treeline drops 83 m per degree of latitude [M*, 2]: about 225 m over the sheet [I]. A 3,000 m range is worth 15 to 20 C. **Height makes the belts; latitude barely tilts them.**

**Rain behind a range** [M]:

| Place | Wet | Dry | Distance |
|---|---|---|---|
| Olympics, USA* [3] | 3,600 mm | 410 mm | under 56 km |
| Southern Alps, NZ* [4] | 10,000+ mm | about 1,000 mm | 30 km past the divide |
| North Patagonia* [5] | 2,000 mm | 200 mm | 80 km |
| Oregon Cascades* [6] | over 1,500 mm | 500 mm or less | 29 km |

New Zealand's maximum lies just windward of the crest [4]. Patagonian rain falls exponentially eastward* [8].

**Sea.** Coast redwood, tied to summer fog, forms a strip 8 to 56 km wide* [9]. Santa Monica and Burbank, 16 km apart, differ by 11 C in August highs* [10]. So strong sea influence reaches 10 to 60 km, less behind hills [I].

**Belt widths and edges.** One measured transect (Patagonia, 44 to 45 S) [M, 11]:

| Belt | km from dry end* | Rain | Cover |
|---|---|---|---|
| Desert scrub | 0 | 125 mm | 80% bare |
| Shrub steppe | 38 | about 165 mm | 56% bare |
| Grassland | 119 | 290 mm | 52% bare |
| Low woodland | 139 | 520 mm | closed |
| Tall forest | 150 | 770 mm | closed |

Dry belts are tens of km wide; wet ones squeeze into 10 to 20 km. Treeline is a few to a few hundred metres wide* [12].

**Regions with most variety**
- Georgia, half our sheet: Batumi 2,500 mm, Tbilisi 460 mm* [13]; semi-desert at 400 to 600 m, beech to 1,600 m, then meadow* [14].
- Sierra Nevada de Santa Marta: permanent snow about 60 km from the sea, the Guajira desert in its lee* [15].

So snow, wet forest, steppe and desert can honestly share our sheet, if a high range crosses a wet wind.

## 2. The seven biomes, and their varieties

Colours are my judgement.

| Biome | Varieties, cause and place | From above |
|---|---|---|
| Alpine | meadow (Caucasus); bare rock (dry Andes); ice (NZ) | meadow yellow-green, rock grey, ice white; no trees |
| Badland | clay gullies (Dakota: about 46% bare, 46% prairie* [16]); canyon plateaus (Utah) | pale buff; ragged fringe between grassy flats |
| Moor | heather (east Scotland); blanket bog (Flow Country, 1,900 to 4,000 km2* [7]); upland grass (Wales) | purple-brown patchwork; dark olive; straw. Trees near 0 |
| Marsh | sawgrass ridges (Everglades); string bog (Finland); reed delta (Danube); salt marsh | dark water; stripes along flow (Everglades) or across it (bog) |
| Forest | rain forest (Olympics); beech and oak (Colchis); conifer (Cascades); larch islands (Mongolia) | near black, mid green, blue-green; closed cover |
| Steppe | bunch grass (Patagonia); sagebrush (Oregon); banded bush (Niger) | straw, grey-green, striped |
| Grassland | tall prairie (Kansas); forest-steppe (Hungary); mountain pasture (Georgia) | green or gold, smooth, dotted with groves |

**Measured patch sizes**
- Mongolian larch islands: under 0.1 to over 5 km2, on shaded slopes, grass on sunny ones* [17].
- Hungarian groves: under 0.1 to over 0.5 ha* [18].
- Banded bush: 60 to 120 m apart, slope about 1% [19].
- Everglades ridges: 50 to 200 m wide* [20].
- Burnt heather strips: about 30 m wide, 0.5 ha* [21].
- Flow Country pools: 15 to 850 m2* [7].

**Are seven enough?** Nearly. Add four, best first:
1. **Dry woodland**: open trees over grass (Californian oak, savanna). The missing step between forest and steppe. In Africa rain caps tree cover below about 650 mm* [22].
2. **Conifer forest**: cold or high. The painter already tints it.
3. **Desert**: gravel, salt flat, some sand. Sand covers only 10 to 25% of deserts* [23]. Badland should mean soft gullied rock, not merely drought.
4. **Dry-summer scrub** (maquis, chaparral): rain about 250 to 1,000 mm, mostly in winter* [24].

## 3. Rules for the generator

Values are proposals [I].

1. If the sheet is made, pick one base climate (sea-level mean 4 to 20 C), then change at most 2 C north to south and 5.5 to 6 C per 1,000 m.
2. If wind meets rising ground, multiply rain 2 to 4 times, peaking 0 to 15 km before the crest. Past it, drop to a quarter or less within 30 to 60 km. z1: a green flank and a tan one.
3. If land is within 10 to 60 km of a windward sea, cool summers and add fog forest.
4. If rain divided by evaporation is under 0.2, desert; 0.2 to 0.5, steppe; 0.5 to 0.65, dry woodland or grassland; above, forest. (Limits are the UN dryland classes* [25]; the match is mine.)
5. If ground is above treeline, meadow, then rock, then snow, set by point height. A 500 m belt on a 5% slope is 10 km: 22 pixels at z1.
6. If cool, wet and gently sloping, moor. If cold and dry, cold steppe.
7. If flat and poorly drained (river, delta, lake, coast), marsh in a strip 1 to 15 km wide, never a whole region.
8. If near the dry edge of forest, put trees on shaded slopes and streams, in islands 0.1 to 5 km2. z1: mottling; z4: islands to 20 pixels; z16: shaped edges.
9. If soft rock and dry, badland fringe beside streams, about half bare.
10. If z16, show banded bush (2 to 4 pixels), marsh ridges (2 to 7) and burn strips (1, a speckle). Never single trees or bog pools.
11. Edges: treeline 1 pixel at z1; forest to steppe 10 to 30 km of thinning; steppe to desert 40 km or more.

## 4. What the game does now (src/engine/engine.mjs)

- **Line 1551: latitude far too strong.** 46 points south to north, against 35 for the entire height range. If height 100 means 3,000 m (my assumption), that is about 22 C, ten times reality. Every sheet has the same hot south.
- **Lines 875, 1559 to 1560: wind ignores the sea.** Wind is random. Dry wind starts at 50, sea wind at 92, and forest needs 48. By geometry, the centre gets sea wind in one world in three. In four of six stored default worlds rain never passes 51; badland is the commonest biome, 20 of 72 regions.
- **Lines 1557 to 1560: a hard jump.** 92 or 50 depends on which sheet edge the wind line crosses: 42 points between neighbours for no physical cause.
- **Line 1559: shadow only.** No extra rain on windward slopes, though the comment at 1544 says so. The shadow never fades. Distance to the real sea is absent.
- **Line 1632:** any cold land is moor, however dry. **1633:** any low river region is marsh. **1631:** all dry land is badland, whatever its rock. **1635:** grassland is 6 points wide.
- **Line 1417:** height is a regional mean, so narrow high crests vanish. Region centres there average 73 km apart, wider than most real belts.
- src/relief.mjs 1019 to 1033 eases these well, but inherits the regional numbers.

## 5. Uncertain

- Rule 11 rests on one transect. I found no figure for how far milder winters reach inland.
- What fixes forest edges is contested: the Patagonian authors could not explain their belts by water supply [11].
- Badland bareness: another park survey calls 70% prairie*, not 46%.

## 6. Sources

1. [Jump 2009, altitude for latitude](https://typeset.io/pdf/the-altitude-for-latitude-disparity-in-the-range-retractions-4lfq41gmsc.pdf)
2. [Appalachian ecotones](https://link.springer.com/doi/10.1007/BF00032629)
3. [NPS Olympic weather](https://www.nps.gov/olym/planyourvisit/weather-brochure.htm)
4. [Te Ara, Southern Alps rain](https://teara.govt.nz/en/graph/4872/rainfall-across-the-southern-alps); [Wikipedia](https://en.wikipedia.org/wiki/Southern_Alps)
5. [Andean Patagonian forest](https://www.wikipedia.org/wiki/Bosque_Andino_Patag%C3%B3nico)
6. [Oregon transition forest, 1973](https://www.fsl.orst.edu/rna/Documents/publications/A%20Transition%20coniferous%20forest%20in%20the%20Cascade%20mountains%20of%20Northern%20Oregon%201973.pdf)
7. [The Flow Country](https://data.jncc.gov.uk/data/4dd92d53-e015-433b-b5fb-c38d350e6e82/ncc-flow-country.pdf); [NASA](https://science.nasa.gov/earth/earth-observatory/scotlands-flow-country/); [pools](https://unesco.org.uk/site/assets/files/5136/ukncfswhs11v1_1_the_flow_country.pdf)
8. [Climate of Patagonia](https://typeset.io/pdf/the-climate-of-patagonia-general-patterns-and-controls-on-3ecwtr9izf.pdf)
9. [USFS Redwood](https://research.fs.usda.gov/silvics/redwood)
10. [Climate of California](https://www.wikipedia.org/wiki/Climate_of_California)
11. [Schulze 1996](https://jacksonlab.stanford.edu/sites/g/files/sbiybj20871/files/media/file/oecol96e.pdf)
12. [NPS Glacier](https://www.nps.gov/articles/000/upload/Alpine-vegetation-resource-brief-GLAC.pdf)
13. [Georgia climate](https://www.climatestotravel.com/climate/georgia); [Bradt](https://bradtguides.com/?p=50995)
14. [Central Caucasus transect](https://link.springer.com/chapter/10.1007/978-3-319-55777-9_2)
15. [Santa Marta](https://en.wikipedia.org/wiki/Santa_Marta_montane_forests)
16. [NPS Badlands inventory](https://www.nps.gov/im/ngpn/badl.htm)
17. [Mongolian larch](https://doi.org/10.1007/s13595-018-0701-2)
18. [Hungarian forest-steppe](https://www.frontiersin.org/articles/10.3389/fpls.2020.00236)
19. [Tiger bush](https://en.wikipedia.org/wiki/Tiger_bush)
20. [Everglades ridges](https://softel.fiu.edu/reports/ERSTIM_AR_Y4.pdf)
21. [English Nature report 550](https://publications.naturalengland.org.uk/file/142002)
22. [Sankaran 2005](https://www.doi.org/10.1038/nature04070)
23. [Deserts and dunes](https://ebsco.com/research-starters/earth-and-atmospheric-sciences/deserts-and-dunes)
24. [USGS vegetation classification](https://www1.usgs.gov/csas/nvcs/unitDetails/860273)
25. [Aridity index](https://en.wikipedia.org/wiki/Aridity_index)
