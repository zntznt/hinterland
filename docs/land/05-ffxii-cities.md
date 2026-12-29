# The game's cities and their real counterparts

[1] = source; [I] = my inference; [R] = my unsourced memory of the game.

## 1. What is true

**What the makers said.** Staff visited Turkey for background designs (Kamikokuryo); India, the Middle East and New York also inspired environments (Matsuno): press event, November 2003 [1]. Minaba named Arabic culture; the Mediterranean was cited too [2]. All second-hand; original interviews unreachable. A fan transcript ties New York's art deco to the imperial capital [3]. I found none linking the desert city to one place.

**The settlements** ([4], [5], guides)

| Place | Purpose, people, politics | Form, climate | Real counterpart | Feasible version |
|---|---|---|---|---|
| Desert royal city | Conquered trade capital | Walled, dry, stone [R] | Tunis: 227,519 (1906) [6]; old city 280 ha [7] | Walled market, railway quarter |
| Under-city | Subjects pushed underground | Cellars [R] | Matera caves: 16,000 at peak [8] | Rock-cut terraces |
| Imperial capital | Senate masking monarchy; trades information | Three tiers; temperate [R] | Budapest: 360,551 (1880), 732,322 (1900) [9] | Lifts, riverside |
| Its old quarter | The poor left behind | Low, crowded | New York's Tenth Ward: 1,640 per ha (1903) [10] | Tenements |
| Laboratory | State weapons research | Tower | Edison's West Orange: six buildings, 200 staff (1887) [11] | Fenced campus |
| Floating mining city | Neutral ore colony; ruling family | Merchants high, homes low, mine below | Kimberley: 34,331 (1904), mines 73 ha [12] | See below |
| Pirate port | Self-ruled [R] | Cobbled, round hills | Tangier: 40,000, between two hills [14] | Free port |
| Forest village | One closed people | Timber, giant trees [R] | Borneo longhouses: to 400 m, 500 to 600 people [15] | One long building |
| Hunters' village | Clan, war-chief | Huts, dry plain [R] | Zulu homestead: hut ring round cattle pen [16] | Rings by a ford |
| Temple refuge | Pilgrims, refugees [R] | Cold summit | Lhasa: 30,000, under 1.6 km across [17] | Monastery town |
| Nomad camp | Herders | Tents; plain floods | Urga: 25,000 plus 13,000 monks [18] | Seasonal fair |
| Border fortress | Frontier, town below | Desert stone [R] | Przemysl: 54,078 (1910), 45 km fort ring [19] | Low forts |

**The floating city.** Hydrogen lifts 1.1 kg per m3 [20]. At 50 tonnes of building per head [I], 10,000 people need a gas cube 770 m wide; a 1911 airship held 17,800 m3 [21]. It must stand on ground: a mine on a mesa or steep mountain, served by cable and airship. Sewell, Chile (1905, 2,200 m) had stairs for streets and over 12,000 people by 1918 [22]. Longyearbyen's cableway ran 1.2 km [23]. Kolar goldfield (38,204 in 1901) took electric power from 150 km away [13], like a pylon line.

**Yardsticks.** Sfax's walls: 600 x 400 m [24]. Fez: 550 per ha (2002) [25]. Manhattan: 405 per ha (1910) [10]. Simla: 13,960 in winter, 35,250 in summer, on a 10 km ridge [26]. Barry docks: 500 people (1881), 27,030 (1901) [27]. Biskra: 10,413 people, 150,000 date palms, oasis under 5 x 1.6 km [28].

## 2. What makes them differ: ten archetypes

Original. Sizes and conditions are my inference, for about 5,000 people. Real examples: section 1. NEW = no such field.

| # | Archetype | Engine condition | Outline, site, surroundings | Size |
|---|---|---|---|---|
| 1 | **Twin town** | dry (rainfall < 42), high founding_age, high market_access | Round knot touching a square grid; station on the seam; orchard belt | 25 ha + 25 ha |
| 2 | **Terrace seat** | capital, on_river | Half-moon on the high bank; bridges; works opposite | 60 ha |
| 3 | **Pit town** | endowment >= 55, low ruggedness | Ragged ring round a pit; square compounds; spoil | 50 ha + 70 ha pit |
| 4 | **Stair town** | endowment >= 55, elevation >= 58 or high ruggedness | Narrow comb across contours; 1 to 3 km cable to a station | 1,000 x 200 m |
| 5 | **Works colony** | aetherworks > 0, not capital | Parallel rows against the works; poor rows downwind | 1,200 x 400 m |
| 6 | **Free quay** | is_freeport | Crescent round a cove, no railway, many jetties | 900 m arc, 250 m deep |
| 7 | **Coal-dock town** | is_port, rail to mine (NEW) | Square basins; fan of sidings; grid inland | 40 ha + 45 ha basins |
| 8 | **Bell town** | sanctuary or sanctioned site | Round core on a spur; cloisters 3 to 10 km off | 35 ha |
| 9 | **Fair ground** | steppe, low population, on a road | Tiny core; pale ring of tent ground; converging tracks | 10 ha core, 1 km ring |
| 10 | **Ring-fort town** | high force_projection, is_pass or frontier | Dense town, empty belt, 6 to 12 forts 3 to 7 km out | 30 ha |

Villages: **long houses** (forest, off-grid: one to three 100 to 300 m buildings in a river clearing) and **ring steads** (badland or steppe: scattered 50 to 150 m rings). A **sealed institute** (high arcane_services, near the capital) is a 5 to 10 ha fenced campus on its own pylon spur, not a town.

## 3. Rules

1. If a town has p people, then area = p / density: 60 per ha in open villages, 100 by default, 250 inside walls, 400 or more only in a large capital's poor quarter [I]. At 100 per ha, radius = 5.6 x sqrt(p) m.
2. If several conditions hold, then take pit or stair, port, sanctuary, fortress, works, then climate types, in that order.
3. If two neighbouring towns get one type, then vary site, growth direction and age; require at least five types per sheet [I].
4. If exhausted_lode, then keep the pit and draw a quarter to half of the blocks empty.
5. If occupied, then add a detached straight-streeted quarter 300 to 800 m from the old one.

**Visible** (10,600 people, 106 ha, radius 580 m)
- Zoom 1: 1.3 pixel radius. Symbol and surroundings only.
- Zoom 4: 5 pixels. Blob, crescent or strip; pit, basins, cable line.
- Zoom 16: 21 pixels. Outline, two quarters, main streets. No houses.

## 4. What is wrong now

- `src/app.mjs:502`: radius is 4 + 0.3 x sqrt(p) units, plus 6 for the capital. The 10,600 city reaches 41 units, 12.4 km: 21 times too wide by rule 1.
- `src/cities.mjs`, ciQuarters: districts sit on a 15-unit lattice, 4.5 km each. A whole town fits inside one.
- `src/relief.mjs:559`: larger towns all draw the same six quarter types by distance and chance, ignoring function and climate: the monolith.
- `src/relief.mjs:644`: every old town has eight gates and eight avenues.
- `src/engine/engine.mjs:4725`: site_character already names holy, market, fortress and works towns, but only labels and the data overlay in `app.mjs` use it.
- `engine.mjs:2254`: population is set to 3,800 a town; Tunis and Budapest were 21 and 69 times our biggest city.

## 5. Uncertain

- Game details rest on fan guides and [R].
- Population figures cover municipalities, so few densities are given. Matera's peak is undated.
- Sources disagree on Sewell (12,000 or 14,000), old Tunis (270 to 296 ha) and Przemysl's ring (45 to 48 km).

## 6. Sources

EB = Encyclopaedia Britannica 1911. S = search extract only.
1. [Square News 173](http://individual.utoronto.ca/mkhan/squarenews/news173.html)
2. [Wikipedia, the game](https://en.wikipedia.org/wiki/Final_Fantasy_XII)
3. [GameFAQs thread](https://gamefaqs.gamespot.com/boards/459841-final-fantasy-xii/60317610) S
4. [Winds of Change primer](https://xii.ivalice.org/primer/empires-kingdoms)
5. [Inverse](https://www.inverse.com/gaming/final-fantasy-12-anniversary-worldbuilding); [Jegged](https://jegged.com/Games/Final-Fantasy-XII/Walkthrough/Section-4/46-Balfonheim-Port.html) S
6. [EB Tunis](https://kwx.liehendr.com/content/wikisource_en_all_maxi_2022-09/A/1911_Encyclop%C3%A6dia_Britannica/Tunis) S
7. [UNESCO Tunis](https://whc.unesco.org/en/list/36/) S
8. [Smithsonian, Matera](https://www.smithsonianmag.com/travel/mater-went-from-ancient-civilization-slum-hidden-gem-180949445/) S
9. [EB Budapest](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Budapest)
10. [Skyscraper Museum](https://skyscraper.org/housing-density/crowding/); [NYC 1910 density](https://assets.documentcloud.org/documents/2997625/New-York-City-Population-Density-1910-2010.pdf) S
11. [NPS Edison](https://www.nps.gov/edis/learn/kidsyouth/edison-and-his-era.htm) S
12. [EB Kimberley](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kimberley)
13. [EB Kolar](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kolar)
14. [EB Tangier](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tangier)
15. [Smithsonian Folklife 1991](https://folklife-media.si.edu/docs/festival/program-book-articles/FESTBK1991_14.pdf) S
16. Search extract; paper not identified
17. [EB Lhasa](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Lhasa)
18. [EB Urga](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Urga)
19. [Przemysl Fortress](https://en.wikipedia.org/wiki/Przemy%C5%9Bl_Fortress) S
20. [Airship](https://en.wikipedia.org/wiki/Airship) S
21. [LZ 10](https://en.wikipedia.org/wiki/LZ_10_Schwaben)
22. [Sewell](https://en.wikipedia.org/wiki/Sewell,_Chile) S
23. [Longyearbyen](https://en.wikipedia.org/wiki/Longyearbyen)
24. [UNESCO Sfax](https://whc.unesco.org/en/tentativelists/5689/) S
25. [Fez report, blog copy](https://theglobalculture.blogspot.com/2015/12/carfree-medina-ancient-city-fes.html) S
26. [EB Simla](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Simla)
27. [EB Barry](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Barry)
28. [EB Biskra](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Biskra)
