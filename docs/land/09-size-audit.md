# 09 The true size of everything drawn

Code: `12-hover/src`, commit 5edaefb. Metres are units x 302. A semicolon parts paired values. "Real" sizes are my own estimates for about 1900, not researched. Files: RE relief, RA rails, RD roads, LU lumen, CO country, CI cities, AP app. S shrink, Y symbol of fixed screen width, R remove, K keep.

**Main finding.** At zoom 16 a pixel is 28 m, so nothing under about 60 m can be drawn true. Roads, rails, pylons, houses, trees and ships must be symbols or go. Towns, works, fields, stations and woods can be true.

## 1. Sizes fixed in world units

|Thing, file:line|Units|Metres|Real m|Factor|Verdict|
|---|---|---|---|---|---|
|**Towns**||||||
|Reach (radius) at 1,000 people, AP:502|13|3,900|180|22|S|
|Reach at 10,600, AP:502|35; capital 41|10,600-12,400|580|18-21|S|
|Old town radius, RE:453|6.6-16.2|2,000-4,900|250-600|8|S|
|Square across, RE:645|3.6|1,090|100|11|S|
|Town wall, RE:829|0.84|254|5|50|Y|
|Street; boulevard, RE:597|0.4;0.84|121;254|12;35|10;7|S|
|District, RE:589, CI:25|15|4,500|400|11|S|
|Terrace plot, RE:599|4.2x2.5|1,270x755|150x70|10|S|
|Terrace house front, RE:677|0.7|211|6|35|R|
|Villa; village house, RE:631|1.04;1.48|314;447|14|22-32|R|
|Great dome; gate dome, RE:737, 741|4.2;1.24|1,270;374|40;15|32;25|R|
|Spire height (shadow), RE:666|3.5-12.5|1,060-3,800|60|18-63|R|
|Village radius, RE:599|11.5|3,500|200|17|S|
|Village to town, RE:1088|34-96|10-29 km|same|1|K|
|Far village roofs, CI:51|1.8x1.1|544x332|12|45|R|
|Town bridge width, RE:815, AP:742|1|302|10|30|Y|
|**Industry, ports, air**||||||
|Aetherworks across, RE:881|20.6|6,200|500|12|S|
|Stacks; spoil heaps, RE:891, 878|1.9;4.2-5.6|574;1,500|7;300|80;5|R; S|
|Smoke length, RE:890|78|23.6 km|5-20 km|1-5|K|
|Mine pit, RE:856|18.8|5,700|500-1,000|6-11|S|
|Crystal blades, RE:868|to 2.6|785|10?|78|R|
|Landing pad;whole ground, RE:853|10;18|3,000;5,400|300;800|10;7|S|
|Airship, RE:915|7.8|2,360|150|13-16|Y|
|Airship spacing, RE:911|130|39 km|same|1|K|
|Pier width; length; spacing, RE:759, 838|1;9-13;4.6|302;3,300;1,390|20;250;150|15;13;9|S|
|Sea ship, RE:846|5.8x1.24|1,750x374|90x12|19-31|R|
|Wharf, RE:810|10|3,000|200|15|S|
|Mill; barge (also weir, race, cranes), RE:797-812|2.5;2.3|755;695|20;25|38;28|R|
|**Roads**||||||
|Highway;road;track width, RD:25|1.24;0.84;0.5|374;254;151|11;6.5;3|34;39;50|Y|
|Verge each side, RD:25|1.6;1.4;0.9|483;423;272|5|54-97|R|
|Lamps, RD:148|9|2,700|40|68|R|
|Inn, depot, tollhouse, RD:160|3.2x2.4|970x725|60|12-16|Y|
|Inn spacing, RD:70|56;84|17;25 km|10-20 km|1.4|K|
|**Railways**||||||
|Gauge, RA:317|0.27|82|1.435|57|R|
|Double bed; siding bed, RA:10, 335|1.5;0.84|453;254|9;5|50|Y|
|Sleeper pitch, RA:317|0.3|91|0.7|130|R|
|Train length; width, RA:351|10-16;0.4|3,100-4,800;121|150;3|26;40|R|
|Train steam, RA:358|5.5|1,660|150|11|R|
|Station roof, RA:363|4.8-7.5x3|1,450-2,270x906|150x40|10-23|S|
|Straight at station, RA:10|16|4,800|400|12|S|
|Goods yard, RA:327|12.4x5.2|3,700x1,570|600x100|6-16|S|
|Station off houses, RA:105|4.6-7.5|1,400-2,300|0-500|5|S|
|Curve radius, RA:10|13|3,900|300-1,000|4-13|S|
|Viaduct arch, RA:341|1.7|513|12|43|Y|
|Distance kept to highway, RA:140|22|6,600|none||R|
|**Lumen**||||||
|Pylon spacing, AP:661|17|5,100|200|26|Y|
|Pylon foot;height, LU:92, 61|1.1;3.1-4.2|332;940-1,270|6;30|55;31-42|Y|
|Receiving tower yard, LU:80|3-3.9|906-1,180|50|18-24|Y|
|Cable pair, LU:103|1.24|374|8|47|Y|
|Ride through woods, LU:136|2.4-3|725-906|40|20|R|
|**Land**||||||
|Field, RE:431|12x16-34|3,600x4,800-10,300|300x500|12-16|S|
|Farmland reach, RE:1072|118|36 km|same|1|K|
|Farm road, RE:1286|0.3+|91+|5|18|Y|
|Timber block, RE:925|21x22-42|6,300x9,700|500|13-19|S|
|Its rides; log piles, RE:1290|1.2;4.2|362;1,270|10;20|36;63|R|
|Single tree, RE:968|0.9-3.2|270-970|10|27-97|Y (texture)|
|Whole woods, RE:979|13-50|4-15 km|same|1|K|
|Dunes: broad; fine, CO:130|2.7;0.63|825;190|100-1,000|1|K|
|Dry stream bed, CO:49|4|1,200|50-300|4|S|
|Marsh channel, CO:120|1.5|450|10-100|5|S|
|Tussocks, stones, CO:136|0.7-1.5|210-450|1|200+|R|
|Sheep-track spacing, CO:111|0.5-2|150-620|1|150+|R|
|Flock; one sheep, CO:74, 151|12x8;0.4|3,600;121|100;1.2|36;100|R|
|Dry wall length; thickness, CO:76-78|7-26;0.26|2,100-7,900;79|300;0.7|7-26;110|R|
|Peat cutting, CO:75|5-12|1,450-3,600|200|7-18|R|
|Drift; sastrugi spacing, RE:1187|4.6;0.95|1,390;287|50;3|28;96|R|
|Gullies; rock ribs, RE:266, 292|15-3.8;7-0.5|4,500-1,130;2,100-156|same|1|K|
|Beach breadth, RE:534|0-3|0-900|50-200|5|S|
|Cliff; surf line, RE:1259, 1347|1.7;2.1|513;634|100|5;6|S|
|River width, AP:342, 378|0.06-1.7|17-507|10-500|1|K|
|Brook, AP:343|0.46|137|3-15|9+|Y|
|Water meadow, RE:1280|3|906|200-2,000|1|K|

Not drawn: clouds, orchards, farmsteads.

## 2. Already in screen pixels: leave alone

- Town marks (`ciMark`), names, all `ctSymbol` marks and model bridge marks.
- Printed roads, rails, stations, lumen lines, borders, sky lanes and their ships, shore, contours.
- Printed water, down to 0.35 units a pixel (AP:702).
- Floors inside the painting: road half-width 1.25 px (RD:85), rail 2.6 px (RA:324), water 1.05 px (RE:482), cable 0.2 px (LU:104). These become the symbols once unit sizes fall.
- Trees, in effect 5.6 px between 0.16 and 0.57 units a pixel.
- But printed roads settle to a world-sized bed (RD:15), and all ink fades out close up (`ctFade`, carto:14; AP:700), just when symbols are needed.

## 3. What leans on these sizes

**The hidden trap: town reach is also a rank.** `S.town` and `S.peak` are tested against fixed numbers: old town 13 (RE:453, 561), great house 9 (RE:736), quays 6 (RE:832), weirs 9 (RE:717), villages 7 and up (RE:1092). Reach is rounded to whole units, and 0 means dead. At true size (0.15 to 1.9) small towns die, and old towns, ports and villages vanish without an error.

**The grid is too coarse.** Placement masks have 604 m cells; a true town covers a few at most. `ciShapes` drops outlines under 24 square units, 2.2 km2 (CI:40): every town would disappear from the far view.

|If this shrinks|These follow|
|---|---|
|Town reach|works, aerie and mine sites (RE:692); rail mask, station and lane search (RA:79, 103, 192); lumen ends (LU:41); bridges, inns, trees; names (AP:799)|
|Works, aerie, mine radius|rail mask (RA:80), siding gates (RA:178), pylons and inns (`rlYards`, RE:767), trees, marks (AP:802, 873), symbol rows (AP:882)|
|Road width and verge|plots cut by roads (RE:619), timber (RE:940), trees, pylons, inns, crossings (RA:321)|
|Fields|inns, marsh pools, walls and flocks (CO:22, 68), trees|
|Rail bed, station, yard|pylons (LU:37), inns (RD:69), trees (`raClear`), station roads, which reset plots (RD:56), names (AP:909)|

Names lean least: their other distances are pixels.

## 4. Order of least breakage

1. Put sizes in one table, in metres. Replace rank tests on `town` and `peak` with population. The picture should not change.
2. Keep ink for roads, rails and lumen at every zoom, before any painted version goes.
3. Remove what little depends on: trains, lamps, crystals, sea ships, barges, mills (with their keep-clear circles), flocks, walls, peat, sheep tracks, drifts, log piles.
4. Give towns a finer mask and lower the 24-unit filter. Then shrink reach, plots, old town, works, aerie, mine and piers in one step.
5. Shrink fields and timber; draw trees as canopy texture.
6. Set road and pylon clearances from the new widths.
7. Rebuild rails last: they need final towns, works and roads. Until then stations stand about 2 km outside their towns.
8. Update key samples (`kyNear`, KEY:42; `rdBed`, RD:27) with each step.

## 5. Checks that stop making sense

- **01:** painted widths, timber counts, "clipped close up" ink.
- **02:** 12-unit curves, 30 units between stations, 60-unit shortest line, 80% near a highway, station distances, 90-unit swing, deck colour. Keep dry track, river bridges, joined ends, same in all years.
- **03:** piers, masts off houses and roads, towers 5 to 26 units out, unbroken painted cable. Keep ink strength.
- **04:** walls, pens, flocks; recalibrate texture contrast. Keep near and far colours matching.
- **05:** "ink is gone at 0.25" reverses; house slivers, barges and 10-unit works circles go. Keep marks and ranks.
- **08:** pixel-to-pixel snow change, which demands drifts.
- **09:** hit areas as wide as painted track (2 units) and station (6).
- **tools/test.mjs, 780 to 868:** 5,000 built pixels and four bridges, 200 quay pixels, weir and wharf, felled-block shares.

Checks 01, 02, 03 and 05 each copy the town reach formula; `test.mjs` hard-codes town sizes.

## 6. Uncertain

- Town sizes assume 100 people a hectare; at 50, radii grow 1.4 times. Raising population changes them too.
- Works, aerie and crystals are invented, so their real size is a decision.
- Marsh channels, dry beds and woods are estimated from noise formulas. I ran no checks or pictures.
