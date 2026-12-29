# 17 Urban form: how towns get their shape

[n] = source. **I** = my inference. **M** = general knowledge, unchecked: web search was unavailable.

## 1. What is true

- **Growth.** Odessa: 2,250 (1795), 25,000 (1814), 100,000 (1850), 449,673 (1900) [1], almost exactly our capital. Middlesbrough: 154 (1831) to 91,302 (1901) [2].
- **People per hectare, 1900.** Cairo 607, Algiers 401, Santiago 190, Buenos Aires 133, Johannesburg 43 [3].
- **Streets.** Old Barcelona mostly 3 m; its extension 20 m, main roads 50 m, blocks 113 m square [4]. New York: blocks 61 by 186 to 280 m, streets 18 m, avenues 30 m [5].
- **Walls.** Vienna's cleared belt was about 500 m wide; its 5.3 km ring took from 1857 to 1913 [6].

## 2. Seventeen plan families

Uncited sizes and densities are I or M.

| Family | Cause; example | Outline | Block/street, m | People per ha; open space |
|---|---|---|---|---|
| Walled core | Slow growth; Bern, river loop [8] | Lobed knot | 40-80/3-8 | 250-400; market |
| Medina | Family compounds; Tunis, 270 ha [9] | Kidney, dead ends | 50-150/2-4 | 300-600; courts |
| Ring boulevard | Walls removed; Vienna [6] | Knot, ring, wedges | 80-150/15-57 | 150-300; ring parks |
| Grid extension | Planned growth; Barcelona [4] | Sheet to a barrier | 113/20-50 | 150-300; squares |
| Dual city | Foreign rule; Tashkent, 1865 [10] | Knot beside leafy grid | old 3-6, new 20-30 | 200, 40; avenues |
| Company town | One employer; Saltaire, 4,389 people, 20 ha [11] | Rectangle by works | 30x100/8-12 | 220; park |
| Linear valley | Narrow floor; Rhondda, 113,735 in 27 km [12] | Beads 100-300 m wide | rows/8-10 | 150; hillside |
| River terraces | Flood, bluff; Budapest [7] | Half-moon | 60-120/6-20 | 150; quay |
| Port fan | Quays; Odessa [1] | Half disc, comb | 100-200/15-30 | 130-200; esplanade |
| Railway town | Company plat; White City, Kansas [13] | T | 90x120/24-30 | 30-60; depot ground |
| Cantonment | Army; Peshawar [14] | Loose rectangle | 200-400/20-30 | 10-30; parade |
| Bastide, fort | Frontier; Neuf-Brisach, grid in octagon [15] | Polygon | 50-80/6-10 [16] | 150; 50-70 m square [16] |
| Planned capital | Ruler's will; Karlsruhe, 14 streets from the palace [17]; La Plata [18] | Fan, or square with diagonals | 120/18-30 | 60-130; plaza every six blocks [18] |
| Mining camp | Rush; Kimberley [19] | Ragged ring | any/6-15 | 40-80; spoil |
| Monastery | Pilgrims; Lhasa, under 1.6 km [20] | Knot round shrine | 40-80/4-10 | 200; groves |
| Fair | Season; Nizhny, 4,000 shops on 130 ha in a canal [21] | Bars, tent halo | rows/10-20 | 0 or 300; all |
| Garden suburb | Reform; Letchworth, 1,545 ha for 32,000 [22] | Curves | 100-250/12-15 | 25-40; greens |

**Rich and poor (I).** The rich take height (Tunis's kasbah [9]), then upwind, then palace or park. The poor get smoke, flood, ravines (Odessa [1]) and the far side of the tracks. Johannesburg's fashionable suburbs lay north and east, its mines south, east and west [23].

**Landmarks (I).** Station: at the built edge of its year, later swallowed. Works: downwind, downstream, flat, 10 to 40 ha. Market: the first crossing. Palace: edge or height, central only if founded with the town. Temple: centre. Barracks: in the wall, on cleared wall ground, or 3 to 5 km out (Peshawar 3.2 [14], Lucknow 4.8 [24]).

**Growth (I).**

| Family | 5,000 | 50,000 | 450,000 |
|---|---|---|---|
| Core, medina, bastide, terraces, monastery | Inside | Full; suburbs at gates | Core 5-10% of area; ring or dual city |
| Grid, port, capital | Plan half empty | Full; second dock | Several grids meet at seams |
| Railway, company, camp, fair | One side of track or works | Both sides; regridded | Survives as a sector |
| Valley | One bead | Chain | Impossible |
| Cantonment, garden | Alone | Satellite | Outer quarter |

## 3. The grammar (I)

Build each town once, as polygons in metres; growth only reveals more. **Parameters:**

1. `seed`: knot, medina, grid, T, strip, arc, camp, shrine.
2. `core`: min(P, 3,000 to 40,000 by founding_age) people, 250 to 400 per ha.
3. `edge`: none, wall, boulevard 50 to 100 m, belt 300 to 500 m.
4. `additions`: 0 to 4 sectors with bearing, block, street. Grids align to their road, shore or track.
5. `gap`: 0 to 500 m; cantonment 3 to 5 km.
6. `stretch`: 1 to 12, from flat ground.
7. `void`: pit, basin, parade, fair, plaza.
8. `bearings`: rich, works, station, from height, wind, river, rail.

**Rules**

- If founding_age >= 60, then knot (medina if rainfall < 42); 30 to 60, grid; below 30, T or camp.
- If age >= 60 and P > 30,000, then wall becomes boulevard; if is_pass or high force_projection, it stands.
- If flat ground is too narrow, then stretch. At Rhondda's 4,200 people per km, 50,000 needs 12 km: split into named beads above 15,000.
- If on_river, then high bank first; cross above 20,000 people.
- If occupied, then add a leafy grid and a cantonment.
- If rail arrives, then station on the core edge, yard 100 to 300 by 1,000 m.
- If aetherworks > 0, then works downwind, poor beside it, rich opposite and uphill.
- If wealth is high and P > 50,000, then garden suburb 1 to 3 km upwind.
- If neighbours match, then change `edge`, `stretch` or `void`.

| Digest kind | Plan family | Settings |
|---|---|---|
| Twin town | Medina + dual city | station on seam |
| Terrace seat | River terraces + ring; planned capital if young | palace on bluff |
| Pit town | Mining camp, then grid | void = pit |
| Stair town | Linear valley | stretch 5-12 |
| Works colony | Company town | one park |
| Free quay | Port fan, organic | stretch 3-4, no yard |
| Dock town | Port fan, grid | basins, sidings |
| Bell town | Monastery | circuit road |
| Fair ground | Fair + T | tent halo |
| Ring-fort town | Bastide or walled core | wall, belt, cantonment |
| No kind | Railway T, or core + station quarter | most common |

| | Zoom 16, 28 m a pixel | Zoom 64, 7 m |
|---|---|---|
| 5,000 | 28 px: outline, one void or works, 1-3 streets | 112 px: blocks, square, station |
| 50,000 | 90 px: core, 3-5 sectors, rail, ring | 360 px: every grid block, yards |
| 450,000 | 270 px: 8-15 sectors, avenues, docks | 1,080 px: full street plan |

A Barcelona block plus street is 4.7 px at zoom 16, 19 at 64; its street 0.7 and 2.8. So at 16 draw every third street as a hairline. A medina lane is 0.4 px even at 64: draw a solid mass and its through streets. A 500 m belt is 18 px at 16. Zoom 4: outline. Zoom 1: symbols.

## 4. What the game does now

- `src/relief.mjs:450`, `:644`: eight avenues and ring streets in every old town. The square is 1.1 km across, wider than a town of 5,000 (0.8 km).
- `:453`: the core reaches 4.5 km radius, beyond the capital's intended 3.8.
- `:559` `rlQuarter`: distance and hash only; never wind, height, water, rail or wealth.
- `:588`: districts are 4.5 km. Grids never turn to shore or track.
- `src/cities.mjs`: repeats all this.
- `RL_CELL` is 604 m: a town of 5,000 covers about one cell. **Shrinking constants will not work; plans must leave the terrain grid.**
- `engine.mjs:4622`: rich ore regions always get `relic_era`, age about 88, so no mining camp could appear. Date the camp separately.

## 5. Uncertain

- "28 px" assumes a round town. A 5,000 strip 200 m wide is 88 by 7 px.
- Report 05's 300 to 800 m gap suits civilians, not cantonments.
- Unconfirmed: smoke sorting rich from poor, medina lane widths, plat sizes, cantonment density. Thresholds need tuning.

## 6. Sources

EB = Encyclopaedia Britannica 1911; W = Wikipedia.
1 [EB Odessa](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Odessa) · 2 [EB Middlesbrough](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Middlesbrough) · 3 [Angel et al., Annex IV](https://www.lincolninst.edu/app/uploads/2024/04/1834_1085_angel_final_1.pdf) · 4 [W Grid plan](https://en.wikipedia.org/wiki/Grid_plan) · 5 [W Commissioners' Plan](https://en.wikipedia.org/wiki/Commissioners'_Plan_of_1811) · 6 [W Vienna Ring Road](https://en.wikipedia.org/wiki/Vienna_Ring_Road) (57 m width is M) · 7 [EB Budapest](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Budapest) · 8 [EB Bern](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Bern_(city)) · 9 [W Medina of Tunis](https://en.wikipedia.org/wiki/Medina_of_Tunis) · 10 [EB Tashkent](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tashkent) · 11 [W Saltaire](https://en.wikipedia.org/wiki/Saltaire) · 12 [EB Rhondda](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Rhondda) (people per km is my division) · 13 [Encyclopedia of the Great Plains](https://plainshumanities.unl.edu/encyclopedia/doc/egp.ct.050.html) · 14 [EB Peshawar](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Peshawar) · 15 [W Neuf-Brisach](https://en.wikipedia.org/wiki/Neuf-Brisach) · 16 [W Bastide](https://en.wikipedia.org/wiki/Bastide) (streets and square only) · 17 [EB Karlsruhe](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Karlsruhe) · 18 [W La Plata](https://en.wikipedia.org/wiki/La_Plata) · 19 [EB Kimberley](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Kimberley) · 20 [EB Lhasa](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Lhasa) (size as read in report 05) · 21 [EB Nizhniy-Novgorod](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Nizhniy-Novgorod_(town)) · 22 [W Letchworth](https://en.wikipedia.org/wiki/Letchworth) (whole estate) · 23 [EB Johannesburg](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Johannesburg) · 24 [EB Lucknow](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Lucknow)
