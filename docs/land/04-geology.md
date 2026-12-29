# 04 Geology: rocks, structures and deposits

**[M]** published figure, mostly read as search extracts rather than whole papers. **[I]** my inference. **[C]** read in our code.

## 1. What is true [M]

**A sheet this size holds many provinces.**

| Province | Real size |
|---|---|
| Fold belt | Jura: 350 km long, to 65 km wide |
| Upfold with scarps | Weald-Artois: 100 x 60 km |
| Coal basin | South Wales: 87 x 30 km, 2,200 km2 |
| Buried granite | Cornwall: 200 x 50 km |
| Vein field | North Pennines: 1,400-1,500 km2 |
| Limestone plateau | Grands Causses park: 3,807 km2, gorges 400-600 m |
| Volcanic field | West Eifel: 600 km2, 236-280 vents |
| Salt domes | Zagros: over 200, each 1-5 km or more |

**Ore is nested and clumped.**
- Black Hills pegmatites (coarse crystal veins): about 24,000 in 711 km2; only 1-2% are zoned.
- One Australian gold fault: rich camps every 30-40 km, barren between.
- Cripple Creek: about 500 mines around an 18 km2 volcanic pipe.
- Butte: 60-65 km2, 74 shafts deeper than 300 m.
- South Wales: 608 collieries in 1904, so about 2 km apart [I].
- Witwatersrand: reef traced for 50 km, a line rather than a blob.

**One mine is small.**

| Object | Size |
|---|---|
| Kimberley Big Hole, closed 1914 | 463 m wide |
| Malakoff hydraulic pit, 1880s giant | 2,100 x 910 x 180 m |
| Comstock ore body | 236 x 37 m |
| Butte headframes | 21-54 m high |
| Aberfan tip, 1966 | 34-40 m high |
| Largest Naica crystal | 11.4 m |

**Decline is fast.** Bodie had 5,417 people in 1880 and under 700 in 1910. At Northwich, salt workings collapsed into lakes from 1880.

## 2. Eight ground types

Shares are [I]; the rest is general geological knowledge.

| Type and cause | On the map; soil, water | Stone | Dug | Share |
|---|---|---|---|---|
| Fold range (Jura): squeezed crust | parallel ridges, trellis streams | grey limestone, slate | lead, slate | 15-25% |
| Old shield (Black Hills core): worn crust | low knobs, lakes; thin acid soil | grey, pink granite | gold, iron, crystal | 10-20% |
| Granite dome (Cornwall): risen melt | round moor, streams run outward; bog | pale granite | tin, copper, **aetherstone** | 3-6% |
| Coal basin (South Wales): buried swamp | flat tops, deep valleys; heavy soil | brown sandstone, brick | coal, iron | 2-6% |
| Scarpland (Weald): tilted beds | steep face, long slope, foot springs | gold limestone, chalk, brick | lime, clay | 25-35% |
| Karst (Causses): dissolved limestone | dry plateau, gorges, few huge springs | white stone | marble, lead | 3-8% |
| Volcanic (Eifel): cracked crust | cones, round lakes; dark rich soil | black basalt | sulphur, gems | 0.5-2% |
| Salt basin (Zagros): dried sea | pans, domes, sinking lakes | mud brick, gypsum | salt, potash | 1-5% |

Vaucluse drains 1,100 km2 through one spring at 17-23 m3/s [M]. Local rock sets town colour: red Dumfries, grey Aberdeen [M].

## 3. Aetherstone

**Best models [M].**
- **Quartz, for charge.** Natural radiation knocks electrons loose and crystal flaws trap them; light or heat frees them. Real energies are tiny.
- **Pegmatite fields, for spread.** Thousands of bodies, few rich.
- **Alpine clefts, for looks.** Crystal pockets from decimetres to metres.

**Proposed geology [I].** A vein crystal grown above slightly radioactive granite, charged slowly since.
- **Daylight empties it.** Outcrops are pale and worthless; ore comes from shafts and moves under cover.
- **Deep heat empties it.** Only a band is live, so lodes bottom out and towns fail.
- **Reburied gravel recharges,** making long, thin reefs.

Three district types follow: **vein** (shaft clusters at a granite edge), **pipe** (one rich volcanic circle), **reef** (a 20-50 km line of mines).

## 4. Rules (values [I], fitted to section 1)

1. If a world is seeded, then lay 5-8 provinces of 600-40,000 km2 before height. Basins lie in front of fold ranges; granite sits by crests.
2. If scarpland, then 2-4 parallel scarps, 10-25 km apart, 100-250 m high. If karst, then no brooks and one great spring per 300-1,000 km2. If volcanic, then 20-80 cones, 0.3-1.5 km wide.
3. If a town stands on a rock, then its walls, roofs and soil take that colour. Brick spreads along railways.
4. If granite, volcanic or old gravel, then aetherstone is possible; elsewhere none. 2-4 fields of 300-1,500 km2; 3-8 districts each, 15-65 km2; 5-60 mines each, 0.3-2 km apart. One district holds about half the ore.
5. If coal basin, then collieries 2-4 km apart along valleys.
6. If a mine works, then yard 100-300 m, tip 100-400 m, siding. Great open cuts 400-900 m, two a sheet at most.
7. If a mine closes, then keep tips, cuts and trackbed; leave 10-20% of peak population after 30 years.
8. If salt or coal is worked 20 years, then sinking lakes 100-800 m.

| Object | Zoom 1 | Zoom 4 | Zoom 16 |
|---|---|---|---|
| Province | colour, landform | texture | soil, stone |
| District, 5-8 km | 11-18 px scar | mines as dots | separate mines |
| Great cut, 463 m | 1 px | 4 px | 17 px |
| Tip, 200 m | none | 2 px | 7 px |
| Headframe | none | none | symbol only |

## 5. What the game does now [C]

- **No rock exists.** Biome comes from height, rain, warmth and rivers (`engine.mjs:1629`); ground colour from biome (`relief.mjs:408`).
- **Roof colours are random** by town quarter (`relief.mjs:593`), so every town is the same mixture.
- **Ore is 2-4 round blobs** at random points, possibly at sea (`engine.mjs:854`). Rich ground (55 or more) spans roughly 37-103 km, against 5-10 km for a real district.
- **Every world's best region scores 100** (`:885`), so no world is poor.
- **One pit per mining town.** My simulation of the formula, with 40 random towns, gave about 3 a sheet.
- **The pit is a giant:** 5.7 km across, 12 times the Big Hole, with crystals 450-790 m long (`relief.mjs:855`).
- **Dead mines vanish.** The pit is drawn only while ore is 55 or more (`app.mjs:514`); I found no painting of exhausted lodes.
- **One kind of hill:** bell-shaped ranges plus round bumps (`engine.mjs:1055`).
- **No coal, salt, stone or common metals,** so railways lack freight.

## 6. Uncertain

- Boundaries and counts differ by author. Whether ore spacing is fractal is disputed; 30-40 km comes from one fault.
- Not confirmed: Comstock total length, tip footprints of 1870-1914, Northwich lake sizes.
- Aberfan is later than our period.

**Owner decides:** may daylight drain aetherstone (shafts instead of glowing pits)? May coal exist beside lumen? May a world be poor in ore?

## 7. Sources

[Jura](https://link.springer.com/10.1186/s00015-023-00435-2), [Weald](https://en.wikipedia.org/wiki/Weald%E2%80%93Artois_Anticline), [South Wales](https://nora.nerc.ac.uk/id/eprint/19813/1/CR10043N.pdf), [608 collieries](https://gracesguide.co.uk/The_Basic_Industries_of_Great_Britain_by_Aberconway:_Chapter_XVII), [Cornubian batholith](https://en.wikipedia.org/wiki/Cornubian_batholith), [North Pennines](https://earthwise.bgs.ac.uk/index.php/Northern_Pennine_Orefield), [Causses](https://www.parc-grands-causses.fr/en/discover/landscape-mosaic), [Tarn gorge](https://en.wikipedia.org/wiki/Gorges_du_Tarn_Causses), [Vaucluse](https://iugs-geoheritage.org/geoheritage_sites/fontaine-de-vaucluse/), [Eifel](https://link.springer.com/article/10.1007/s00445-013-0743-0), [Zagros salt](https://earthobservatory.nasa.gov/images/4168/irans-salt-glaciers), [Black Hills](https://msaweb.org/AmMin/AM75/AM75_631.pdf), [gold camps](https://users.monash.edu/~weinberg/Pages/Yilgarn/Yilgarn_GODS/Exec_Summary.pdf), [Cripple Creek pipe](https://geoinfo.nmt.edu/museum/nmms/abstracts/view.cfm?aid=300), [Cripple Creek mines](https://en.wikipedia.org/wiki/Cripple_Creek,_Colorado), [Butte area](https://pubs.usgs.gov/gf/038/text.pdf), [Butte shafts](https://ftp.mdt.mt.gov/travinfo/docs/roadsigns/BoulderBatholith.pdf), [headframes](https://npgallery.nps.gov/GetAsset/e445155f-282c-4958-b642-3406484bd966), [Witwatersrand](https://en.wikipedia.org/wiki/Witwatersrand), [Big Hole](https://en.wikipedia.org/wiki/Big_Hole), [Malakoff](https://en.wikipedia.org/wiki/Malakoff_Diggins_State_Historic_Park), [Comstock](https://en.wikipedia.org/wiki/Comstock_Lode), [Aberfan](https://en.wikipedia.org/wiki/Aberfan_disaster), [Naica](https://en.wikipedia.org/wiki/Cave_of_the_Crystals), [Bodie](https://en.wikipedia.org/wiki/Bodie,_California), [Northwich](https://en.wikipedia.org/wiki/Northwich), [quartz charge](https://www.nature.com/articles/s43586-021-00068-5), [Alpine clefts](https://link.springer.com/article/10.1186/s00015-021-00391-9), [building stone](https://www.bgs.ac.uk/mineralsuk/minerals/building-stones/)
