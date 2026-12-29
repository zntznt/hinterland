# Peoples and cultural regions

[n] = source; [I] = my inference; [M] = my memory, unconfirmed.

## 1. What is true

| Region | km2 | Groups side by side |
|---|---|---|
| Galicia, 1900 | 78,500 | Poles 45% (west, big towns), Ruthenians 42% (east), over 770,000 Jews among 7.3 million [1] |
| Transylvania, 1900 | 54,000 | Romanians 57%, Hungarians with Szeklers 33%, Saxons 9.5% [2] |
| Bosnia, 1895 | 51,000 | Orthodox 43%, Muslim 35%, Catholic 21%; townspeople mostly Muslim [3] |
| Bukovina, 1910 | 10,400 | Ruthenians 39%, Romanians 34%, Jews 13%, other Germans 8%, Poles 5% [4] |
| Dagestan, 1897 | 29,000 | 587,000 people [5]; over 30 languages today [6] |
| Dalmatia, 1900 | 12,800 | Slavs 96%, Italians 3%, mostly urban [7] |
| Tunisia, 1906 | 129,500 | Arabs, Berbers, 68,000 Jews, 81,156 Italians, 34,610 French, 10,330 Maltese [8] |

So a sheet would hold 3 to 6 large peoples of 10,000 to 50,000 km2 each, plus small ones [I]. Gottschee, a German-speaking island among Slovenes: about 860 km2, 177 settlements [9]. Archi: one village and six hamlets, 1,712 speakers (2020) [10].

**What drew the lines**
- *Mountains:* isolated valleys multiplied Dagestan's dialects [5]. One disputed theory: hill peoples fled valley states [11].
- *Settlement schemes:* about 14,400 Germans came to Galicia in the 1780s [12]. Saxons were invited from the 12th century to guard borders, trade and mine [13]. Punjab's Chenab canal colony (from 1892) covered 7,400 km2, over 60% granted to settlers from seven other districts [14].
- *Old borders:* Austria's Military Frontier was half Orthodox and 40% Catholic in 1828 [15].
- *Rivers* join; watersheds divide [I].

**What newcomers left**
- *Empire:* about 20,000 troops in Bosnia [3]; a 212 km military road over the Caucasus [16]; Lyallpur, 3 km2, eight streets from a clock tower, 19,578 people by 1911 [17].
- *Church:* Kairouan, 20,000 people, walled, five gates, pilgrims, on a branch railway [18]. Czestochowa drew up to 60,000 for one 1910 ceremony [19].
- *Companies:* Yuzovka, a Welsh foundation of 1869, had 28,100 people by 1897 and an "English Colony" [20]. The Gafsa phosphate company built 250 km of railway from 1896 [21]. Kimberley housed mine workers in fenced compounds, white workmen in a model village [22].
- *Names:* Hermannstadt, Sibiu and Härmeschtat are one town [13].

**How sharp?** Language lines are firm only where neighbours cannot understand each other; otherwise speech shades gradually [23]. Islands come from invitation, mining, or towns settled apart from their countryside [I].

**Core, frontier, borderland** [I]. Core: old, dense, one way of life. Frontier: thin and recent, facing barely held land. Borderland: settled, but between two centres, so names and faiths double.

## 2. What makes places differ

These follow ground and history; none ranks above another.

| Working label | Cause | On the ground | Real example |
|---|---|---|---|
| **Row country** | cleared upland forest | farms along a stream, long strips | Saxony's uplands: strings to 25 km, 24 ha a farm [24] |
| **Keep-church country** | invited settlers, raided border | street village, walled holy place | about 300 Saxon villages [13] |
| **Basin country** | limestone | stone villages in flat hollows, bare land between | Bosnian poljes [3] |
| **Drove country** | summer and winter pasture far apart | few villages, wide tracks | Spain: 550 to 750 km treks [25]; Italian tracks to 100 m wide [26] |
| **Quay country** | sea trade | harbour towns unlike their interior | Dalmatia [7] |
| **Survey country** | canal or railway, state grants | square villages, square fields, new town | Chenab [14, 17] |
| **Pit islands** | mine labour | several quarters, several holy places | Yuzovka [20] |

## 3. Rules (all values [I])

**Grow them**
1. If the sheet is new, then choose 3 to 6 seeds: fertile, gentle or coastal regions 120 km apart or more. Spread from all at once over the engine's travel cost, to 8,000 to 60,000 km2 each.
2. If a crest lies between two, then the border is 2 to 5 km wide. If open plain, 20 to 40 km. Along a road or railway, add 10 km.
3. If a region is `recent_frontier`, dry and on a railway, then make it survey country, settled from the two nearest cultures.
4. If land is old, high and hard to reach, then keep it as a small culture of 500 to 3,000 km2.
5. If there is ore or a pass, then allow an island of 50 to 900 km2; 2 to 5 a sheet.
6. Culture must not equal bloc. If crown-held, then add barracks, a straight quarter, an official second name. If temple-held, a sanctioned site, hostels, a pilgrim road. If magnate-held, a works colony. If occupied, border posts 10 to 20 km apart. Each is a layer over the older place, never its identity.

**What each culture sets for its whole area**

| Item | Choice |
|---|---|
| Names | own sounds, and own words for river, hill, village and ford |
| Villages | row, street, cluster, scattered or square; 1 to 2 km apart, or 5 to 10 in dry country |
| Fields | strips 100 m x 2.4 km; squares 300 to 500 m; terraces; small closed plots; open pasture |
| Building | roof pitch and colour, wall stone from the rock province |
| Town plan | walled knot, long market street, stepped quay or grid |
| Holy sites | hilltop, spring, village centre or roadside |
| Traffic | grain trains, seasonal flocks, pilgrims, coasters, labour trains |

7. If a town over 10,000 is mixed, a port or a pit town, then add one or two minority quarters, 5 to 25% of its area.
8. If two cultures share a place, then print two names, the local one larger.
9. If grassland and mountain are 50 to 300 km apart, then join them by a drove road.

**What shows**

| Zoom | Visible |
|---|---|
| 1 | Names changing sound; field tint; a whole island (29 km is 65 pixels). A small key map of peoples; no coloured borders |
| 4 | Second names; pilgrim and drove roads as symbols; new grid beside old knot (1.7 km is 15 pixels); village dots |
| 16 | Strips 3 to 4 pixels wide; drove roads at true width; quarters, barracks and holy places as outlines |
| 64+ | House rows, courtyards, wayside shrines |

## 4. What is wrong now

In `src/engine/engine.mjs`:
- **Line 554:** two naming styles, chosen region by region from ore (50 or more) or ruggedness (60 or more). No connected name-land is guaranteed.
- **Lines 540 to 550:** both styles share one stock of English endings (-ford, -by, Fell). This does most to make every world read as one people [I].
- **Lines 4770 and 4775:** every ridge gets the rough style, every river the soft one.
- **From line 365:** the ore and mountain list is harsh and monstrous in sound ("grommurk", "gnathrok"), the temple list silken. That casts hill people as brutes. Replace it.
- **Lines 2710 to 2716:** a bloc is the strongest of three reaches, fading from shrines, works and capital. That is power, not culture.
- **Line 4670:** `culturalDistance` is mostly distance from the capital. It says "far", never "different".
- `src/relief.mjs:416` to 435: one kind of rectangular field everywhere, 12 units (3.6 km) deep. Line 564: every village follows its road.

A code comment says names must survive moving the capital. `foundingAge` (line 4629) depends partly on works and pylon lines, so it may shift. Seed cultures from land alone; use founding age for added layers.

## 5. Uncertain

- Web search was unavailable (shared allowance used up). I read encyclopaedia pages through a summarising tool, not censuses.
- Some censuses counted speech, others faith. Galicia's 1910 figure (Polish 58.6%, Ruthenian 40.2% [27]) had no Yiddish option [M].
- Not confirmed: Punjab village sizes, mine workers' origins, border-post spacing, Yunnan's peoples by height. Catalonia not studied.
- No source gave a border width; those above are mine.

## 6. Sources

EB = Encyclopaedia Britannica 1911 (Wikisource); W = Wikipedia. Percentages in [2] are computed from its counts; areas are converted.
1. [EB Galicia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Galicia_(Austria))
2. [EB Transylvania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Transylvania)
3. [EB Bosnia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Bosnia_and_Herzegovina)
4. [W Bukovina](https://en.wikipedia.org/wiki/Bukovina)
5. [EB Daghestan](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Daghestan)
6. [W Languages of Dagestan](https://en.wikipedia.org/wiki/Languages_of_Dagestan)
7. [EB Dalmatia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Dalmatia)
8. [EB Tunisia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunisia)
9. [W Gottschee](https://en.wikipedia.org/wiki/Gottschee)
10. [W Archi](https://en.wikipedia.org/wiki/Archi_language)
11. [W Zomia](https://en.wikipedia.org/wiki/Zomia_(region))
12. [W Galician Germans](https://en.wikipedia.org/wiki/Galician_Germans)
13. [W Transylvanian Saxons](https://en.wikipedia.org/wiki/Transylvanian_Saxons)
14. [W Punjab Canal Colonies](https://en.wikipedia.org/wiki/Punjab_Canal_Colonies)
15. [W Military Frontier](https://en.wikipedia.org/wiki/Military_Frontier)
16. [W Georgian Military Road](https://en.wikipedia.org/wiki/Georgian_Military_Road)
17. [W Faisalabad](https://en.wikipedia.org/wiki/Faisalabad)
18. [EB Kairawan](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kairawan)
19. [W Jasna Gora](https://en.wikipedia.org/wiki/Jasna_G%C3%B3ra_Monastery)
20. [W Donetsk](https://en.wikipedia.org/wiki/Donetsk)
21. [W Metlaoui](https://en.wikipedia.org/wiki/M%C3%A9tlaoui)
22. [EB Kimberley](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kimberley)
23. [W Language border](https://en.wikipedia.org/wiki/Language_border)
24. [W Waldhufendorf](https://en.wikipedia.org/wiki/Waldhufendorf)
25. [W Mesta](https://en.wikipedia.org/wiki/Mesta)
26. [W Transhumance](https://en.wikipedia.org/wiki/Transhumance)
27. [W Galicia and Lodomeria](https://en.wikipedia.org/wiki/Kingdom_of_Galicia_and_Lodomeria)
