# 12 Roads and roadmaking

Numbered: sourced. [C] my calculation, [J] my judgement. Search was unavailable; I read known pages only.

## 1. What is true

**Made road** (density in km per km2 [C]; last column, the same on our sheet)

| Place | Built length | Density | Ours |
|---|---|---|---|
| Tunisia, about 1909 [1] | 3,200 km | 0.025 | 3,600 |
| France, state roads, 1905 [2] | 38,600 km | 0.07 | 10,500 |
| Spain, all public roads, 1908 [3] | 64,000 km | 0.13 | 18,500 |
| Italy: north, centre, south, Sicily [4] | | 0.52, 0.35, 0.14, 0.09 | |

| Class | Width | Steepest | Surface, upkeep |
|---|---|---|---|
| State highway | 4.6 m, 9 to 15 near towns [5]; France 16 overall [2] | 3.3% [5]; passes 7%, at most 12% [6] | 15 to 25 cm rolled stone [5]; state |
| Metalled road | 4 to 5 m [J] | 5 to 7% [J] | thinner stone; district |
| Earth road, cart track | 2.5 to 4 m [J] | 10 to 12% [J] | none; parish labour |
| Mule path | 1 to 2 m [J] | 20% and more [J] | steps, cobbles |
| Drove trail | 12 to 27 m Britain [7]; 72 m Spain [8] | any | grass |

**Good roads follow stone.** Romania's were excellent in mountains, poor in lowlands where stone was dear [9].

**Against railways.** Cape main lines climbed at 2.2 to 2.5% [10], pass roads at 7%: a third of the distance. The Stelvio has 48 hairpins in 28 km [11], one per 600 m.

**Longer than the straight line** [C]

| Road | Ratio |
|---|---|
| Kazvin to Teheran, plain [12] | 1.05 |
| Meshed to Askabad, hills [12] | 1.13 |
| Teheran to Kum, dry plain [12] | 1.18 |
| Isfahan to Ahvaz, ranges [12] | 1.4 |
| Georgian Military Road, one pass [13] | 1.45 |
| Resht to Teheran, high range [12] | 1.5 |

**A day's travel:** ox carts 30 km [14]; pack mules 32 [15]; caravans 37 to 45 [16]; coaches 100 to 110 [17].

**Spacing:** coach stages 13 to 32 km [18]; desert stations 14 to 26 [19]; caravanserais 30 to 40 on plains, 10 in mountains [20]; desert stock wells 38 [21, C]; English toll gates 6 [22, C]. A cart goes 15 km to market and home in a day; larger towns sit a day apart, 30 to 40 km [J].

**What railways did.** Parallel roads collapsed: one trust lost 70% of its income in three years [22]. Feeders grew: from 1903 Italy paid half the cost of roads to stations [4].

## 2. Why road patterns differ

| Type | Cause | Shape | Example |
|---|---|---|---|
| Radial | strong capital, state engineers | long straight spokes | France |
| Imperial line | old empire, plain | dead straight for tens of km | Roman roads |
| Survey grid | new settlement on empty plain | squares of 1.6 by 3.2 km, verge to verge 20 m [23] | Canadian prairie |
| Enclosure | commons redivided | short straight lanes, 9 to 18 m between hedges [24] | English Midlands |
| Lane web | old dense farming | crooked star at every village | northern Italy |
| Well to well | drought | loose tracks pinching at water | Persia |
| Pass road | trade over a range | one line, hairpins, inns | Stelvio, Gotthard |
| Military | conquest | fort to fort, narrow, steep | Scottish Highlands: 1,800 km, 5 m wide [25] |

## 3. Rules

**Budget: 10,000 to 15,000 km of made road** [J], of which highway 3,000 to 4,000 km. Joining 300 market towns takes about 11,000 km [C].

**Made road, km per km2** [J, fitted to Italy and Tunisia]: watered grassland 0.35; dry farmland 0.15; forest, moor 0.08; marsh 0.05; steppe 0.03; alpine 0.03, valleys only; badland, desert 0.01.

**Choosing links and class**
1. If two market towns are neighbours and the way round is over 1.4 times longer, then join them.
2. If a town is a capital, port, pass or among the ten largest, then highway, in unbroken chains. Capital: 5 to 8 spokes if the crown dominates, else 3 or 4.
3. If a lesser link has good stone, wealth or market access, then metalled; else earth.
4. If a mine, works, aerie or port has no road, then join it to the nearest station or town.
5. If a railway runs within 5 km for over 20 km, then drop the road one class, halve its inns, and add feeders of 5 to 25 km to each station.
6. If the sheet's edge is land, then run 3 to 6 roads off it.

**Choosing the line**
7. If ground is steeper than the class limit, then traverse: length grows by slope divided by limit; if gentler, then climbing is cheap. Limits: highway 3.3%, passes 7%; metalled 7%; track 12%; mule 20%.
8. Aim for length ratios of 1.05 to 1.2 on plains, 1.15 to 1.35 in hills, 1.4 to 1.6 across ranges.
9. If old and plain, then straight runs of 10 to 40 km. If newly settled steppe, then a grid patch. If desert, then well to well, 25 to 40 km apart.
10. If a river is under 30 m wide, then bridge for highway and metalled, ford for track. If 30 to 150 m, then bridge for highway, ferry for the rest. If wider, then bridges only at great towns, ferries every 10 to 20 km. In marsh, a causeway.

**Roadside**
11. Inns every 12 to 20 km on highways, 10 km on passes, caravanserais every 30 to 40 km in dry country. If tariffs, then tolls at bridges, passes and town edges.

**Drawing** (pixels)

| Class | Zoom 1 | Zoom 4 | Zoom 16 |
|---|---|---|---|
| Highway | 2, solid, all | 3, cased | 3 to 4, cased, filled |
| Metalled | 1, solid, main links | 2, solid | 2.5, cased, pale |
| Earth road | none | 1, solid thin | 1.5, one side dashed |
| Track, mule, caravan | long desert routes only | 1, dashed; dotted for mule | same, forking |
| Farm lane | none | none | 0.7, where rural people exceed 25 per km2 |
| Drove trail | none | none | 2.5, pale green band, true width |

- Hairpins, legs 40 to 100 m apart [J]: zoom 16 only, a third of them, legs 4 pixels apart.
- Inns, wells, ferries, fords, tolls: 5 to 7 pixel signs at zoom 16. Passes and lone wells from zoom 4.
- Zoom 64 to 128: true widths begin (5 m is 0.7 to 1.4 pixels).

## 4. What is wrong now

Measured in Node, six seeds, 24 towns.

**Engine, `src/engine/engine.mjs`**
- **Too little road:** 2,400 to 2,950 km, 0.02 per km2, nearly half of it "track".
- **Class is a quota** (4427-4430): 20% highway, 40% road in every world. Highways stop dead at 3 to 8 towns.
- **Only neighbouring towns are joined** (2014, 2050). The capital had 1 to 4 roads.
- **Every class walks the same line** (1776).
- **Climbing is overpriced** (1766): a metre climbed costs at least 124 m of level road; walkers reckon 8 [26]. The 3 km grid shows no slope over 4.5%, so hairpins never arise.
- **Short links are laid first and attract later ones** (1774, 1779), so great roads bend to local tracks.
- **One or two bridges per river** (1721); any other crossing costs 27 km (1745).
- Median length ratio 1.16 to 1.21: fair.

**Painter, `src/roads.mjs`**
- 25: widths of 151 to 374 m.
- 15: printed width follows traffic, not class; the ink fades close up, when needed.
- 16: "road" is dashed, which reads as unmade.
- 114-128: every crossing gets a deck; no fords or ferries.
- 134, 147: highways have setts and lamps in open country.
- 70-77: inn spacing (17 and 25 km) is fair; toll houses fall at random; no wells.

## 5. Uncertain

- Length ratios rest on six roads; straight lines use approximate town positions.
- Not confirmed: Russian, American, Indian and French parish mileages; curve radii.
- Italian densities are undated; Tunisia's roads are French-built only.
- England's turnpikes: 29,000 or 48,000 km, by source.
- Section 3 thresholds are judgement.

## 6. Sources

EB = Encyclopaedia Britannica 1911 on Wikisource; W = Wikipedia.

1 [EB Tunisia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunisia) · 2 [EB France](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/France) · 3 [EB Spain](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Spain) · 4 [EB Italy](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Italy) · 5 [EB Roads](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Roads_and_Streets) · 6 [W Galibier](https://fr.wikipedia.org/wiki/Col_du_Galibier) · 7 [W Drovers](https://en.wikipedia.org/wiki/Drovers%27_road) · 8 [W Cañada](https://es.wikipedia.org/wiki/Cañada_real) · 9 [EB Rumania](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Rumania) · 10 [EB Cape](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Cape_Colony) · 11 [W Stelvio](https://en.wikipedia.org/wiki/Stelvio_Pass) · 12 [EB Persia](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Persia) · 13 [W Georgian road](https://en.wikipedia.org/wiki/Georgian_Military_Road) · 14 [W Red River](https://en.wikipedia.org/wiki/Red_River_Trails) · 15 [W Pack animal](https://en.wikipedia.org/wiki/Pack_animal) · 16 [EB Caravan](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Caravan) · 17 [W Stagecoach](https://en.wikipedia.org/wiki/Stagecoach) · 18 [W Stage station](https://en.wikipedia.org/wiki/Stage_station) · 19 [W Butterfield](https://en.wikipedia.org/wiki/Butterfield_Overland_Mail) · 20 [W Caravanserai](https://en.wikipedia.org/wiki/Caravanserai) · 21 [W Canning](https://en.wikipedia.org/wiki/Canning_Stock_Route) · 22 [W Turnpikes](https://en.wikipedia.org/wiki/Turnpike_trusts) · 23 [W Land survey](https://en.wikipedia.org/wiki/Dominion_Land_Survey) · 24 [W Enclosure](https://en.wikipedia.org/wiki/Enclosure) · 25 [W Military roads](https://en.wikipedia.org/wiki/Military_roads_of_Scotland) · 26 [W Naismith](https://en.wikipedia.org/wiki/Naismith%27s_rule)
