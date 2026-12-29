# Cartography

I measured scans and official map images directly [M]. Counts are by eye, plus or minus 15 percent. 1 pixel = 0.265 mm.

## 1. What real maps do

**How full they are, per 100 cm2 of paper**

| Map | Scale | Named places |
|---|---|---|
| Stieler 1891, Bohemia [1] | 1:1,500,000 | 330 |
| Stieler 1891, Tyrol | 1:1,500,000 | 150 |
| Swiss, round Bern [2] | 1:1,000,000 | 87 |
| Swiss, Grisons Alps | 1:1,000,000 | 62, plus 45 peaks, passes, rivers |
| Swiss, Bern / Alps | 1:500,000 | 112 / 61 |
| Dufour, 19th century, Bern / Chur [3] | 1:100,000 | 68 / 55 |

- On Swiss sheets the count per page barely changes with scale: each doubling of zoom shows about 4 times as many places on the same ground (3.9 and 5.1). The textbook square-root law [4] predicts 1.4.
- Our whole plate is about 500 cm2 with 24 to 50 towns: 5 to 10 per 100 cm2. **Printed plates hold 6 to 60 times more.**

**Towns**
- Stieler gives a true outline only above 100,000 people. The rest are rings, 0.9 mm (village) to 1.5 mm (town), with rank in the lettering.
- Swiss 1:1,000,000 and 1:500,000: rings; flat tint for larger towns.
- Single buildings: one study stops them at 1:150,000 [5]. Swiss 1:200,000 still draws blocks, as a pattern.
- German manual, 1:100,000 [6]: the smallest building is 0.35 mm (35 m on the ground), gaps 0.2 mm; one mark may stand for 3 to 5 houses.
- Chur had 8,753 people in 1880 [7]. On Dufour its core is about 0.8 km, or 8 mm.

**Lines** (true width assumed 8 m)

| Symbol | Paper | On the ground | Exaggeration |
|---|---|---|---|
| Railway, Stieler 1:1,500,000 | 0.36 mm | 550 m | 70x |
| Railway, Swiss 1:500,000 | 0.25 mm | 125 m | 15x |
| Railway, German 1:100,000 | 0.30 mm | 30 m | 4x |
| Main road, German 1:100,000 | 0.75 mm | 75 m | 9x |

A line stays 1 to 3 pixels wide at every scale; only the exaggeration shrinks.

**Symbols**
- Railway: Stieler double line with ticks; Dufour solid black; German chequer, station a 2.5 mm box, banks shown from 5 m high and 250 m long; Swiss red.
- Roads: two lines, filled by class; tracks one line.
- Rivers taper. Frontiers: dashes and a colour band.
- Forest: flat green, smallest patch 0.1 km2 at 1:100,000; none at Swiss 1:1,000,000. Dufour stipples tiny tree signs.
- German manual: marsh is blue dashes with green tufts, from 0.25 km2; orchards rows of tiny tree signs; quarries from 0.25 km2; fields, meadows and sand left blank.

**Relief:** hachures on Stieler and Dufour; shading on Swiss sheets, with contours every 50 m at 1:100,000, none at 1:500,000.

**Colours sampled:** Stieler paper #F0E8D0; Swiss forest #C8E0B0, lit slope #F8F8E8, shaded slope #D0D8E0.

**Changing level without jumps:** the hard break is houses to tint. Proposed cures: show both together, keep landmarks fixed, add levels between [8]. A user test: added levels cut zooming, with no firm gain in speed [9].

**Why an open plate looks rich:** relief fills it; peaks, passes, rivers and districts are named; spaced region names cross the gaps; insets add cities (Stieler: Prague at 1:150,000).

## 2. What makes places look different on a map

| Type | Cause | Mark | Example |
|---|---|---|---|
| Alpine | steep ground | black relief, valley-only names | Tyrol |
| Farmed plain | even, dense villages | rings everywhere, white ground | Bohemia |
| Scattered farms | pasture | single black squares, no core | Swiss Jura |
| Dry basin | little water | pale ground, lone ranges, named mines | Nevada [10] |
| Marsh | poor drainage | dashes, straight canals | Belpmoos, Bern |
| Works town | rail, industry | sidings, big blocks | Regensburg [6] |

## 3. Rules for the generator

Draw the larger of true width and symbol width. Values are pixels; multiply by the heading for metres.

| Feature (true size) | z1, 453 m/px | z2, 226 | z4, 113 | z8, 57 | z16, 28 |
|---|---|---|---|---|---|
| City of 10,000 (0.9 km) | 7 ring | 7 ring | 8 outline, tint | 16 outline, main streets | 32 block plan |
| Town of 2,000 (0.4 km) | 5 ring | 6 | 6 | 7 outline | 14 blocks |
| Village (0.2 km) | 2 dot | 3 dot | 4 ring | 4 | 7, clustered marks |
| Farm (30 m) | none | none | none | none | 2 square |
| Highway (10 m) | 2.5 | 2.5 | 3 | 3 | 3, cased |
| Road (6 m) | 1 | 1.5 | 2 | 2 | 2.5, cased |
| Track (3 m) | none | none | 1 | 1 | 1 |
| Main railway (9 m) | 1.5 | 1.5 | 2 ticked | 2 | 2 chequer |
| Branch, mine line (5 m) | 1 | 1 | 1 | 1.5 | 1.5 |
| Station (300 m) | none | 3 | 4 box | 6 box | 10 box, sidings |
| Pylon line | 0.7 | 0.8 | 1 | 1, sparse dots | 1, dots |
| Works, mine, aerie (0.3 to 1 km) | 8 sign, major | 9 sign | 10 sign | 5 to 18 outline, sign | 11 to 35 plan |
| River (50 to 300 m) | 1 to 3 | 1 to 3 | 1 to 3 | 1 to 5 | 2 to 11, banks |
| Frontier, colour band | 1, 6 | 1, 6 | 1.2, 7 | 1.2, 8 | 1.5, 8 |
| Province, brook | 0.7 | 0.7 | 1 | 1 | 1 |
| Forest | tint | tint | tint, edge | tint, edge | tint, faint stipple |
| Marsh, sand, orchard | tint | tint | sparse pattern | pattern, 4 px marks | same |
| Fields (100 to 300 m) | none | none | tint | tint | faint lines, 4 to 11 |
| Relief | shading | shading | shading | plus 100 m contours | plus 50 m contours |
| Places named in view | 100 to 150 | same | same | same | same, with farms, woods |

- If the true outline exceeds the ring, then change to outline, blending over one doubling.
- If metres per pixel is above 40, then draw no single houses. Never draw single trees or trains.
- If a view has under 8 names per 100 cm2, then add peaks, passes, woods, brooks, ruins and halts first.
- If land is alpine or badland, then halve the place density.
- Screen type is larger than print, so cap names near 25 per 100 cm2.

**Beyond zoom 16?** Yes, if painted towns are to stay: at zoom 16 a 12 m house is 0.4 pixel.
- Zoom 64 (7 m, about 1:27,000) matches 1:25,000 surveys: true streets, separate buildings.
- Zoom 128 (3.5 m) gives a house 3 to 4 pixels, the first honest scale for today's painting.
- Or keep 16 and open a separate 1:25,000 town plan, like Stieler's insets.

## 4. What the game does now

- Ink fades into painting between 0.70 and 0.28 units a pixel (`src/carto.mjs:14`), about zoom 2 to 5. Houses belong after zoom 11.
- Painted highway 1.24 units = 374 m (`src/roads.mjs:25`); rail bed 1.5 units = 453 m (`src/rails.mjs:10`), 16 pixels at zoom 16. Print uses 1.
- Smallest tree size 0.9 unit = 272 m (`src/relief.mjs:968`).
- In a saved picture (`shots/j3-whole.png`, perhaps older code) the plate has 18 names, and town outlines some 20 km wide.
- The zoom 1 ink roads are near atlas practice. Keep them at every zoom.

## 5. Uncertain

- Not measured: British, Austrian, French and American period sheets, and National Geographic.
- Swiss colour sheets are modern; the Dufour image mixes revision dates.
- Counts cover different ground at each scale. I counted no truly empty country and confirmed no mine sign.
- Section 3 values are my design, fitted to the measurements.

## 6. Sources

1. [Stieler 1891, sheet 18](https://commons.wikimedia.org/wiki/File:Stielers_Handatlas_1891_18.jpg) [M]
2. [Swiss national maps, map service](https://wms.geo.admin.ch/) [M]; [signs](https://www.swisstopo.admin.ch/dam/en/sd-web/WxsMJ4yE7xeV/Zeichenerklaerung_2008_e.pdf)
3. Dufour map, same service, layer hiks-dufour [M]
4. [Jiang, scaling and the radical law](https://arxiv.org/pdf/1102.1561)
5. [Cecconi and others 2002](https://www.isprs.org/proceedings/XXXIV/Part4/pdfpapers/138.pdf)
6. [German 1:100,000 manual, 1980](https://www.lgln.niedersachsen.de/download/126560/Musterblatt_TK100_Ausgabe_1980.pdf)
7. [Chur, Historical Dictionary of Switzerland](https://hls-dhs-dss.ch/de/articles/001581/)
8. [Dumont and others 2018](https://ica-proc.copernicus.org/articles/1/33/2018/ica-proc-1-33-2018.pdf)
9. [Dumont and others 2023](https://josis.org/index.php/josis/article/download/277/184)
10. [USA topographic tiles](https://services.arcgisonline.com/ArcGIS/rest/services/USA_Topo_Maps/MapServer)
