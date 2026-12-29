# 19. Skyways

Web search ran out early; most figures come from pages read directly, many on Wikipedia. "(Inf.)" is inference.

## 1. The real world

**Ships**

|Ship|Length x width, m|Speed, km/h|People|Useful lift|
|---|---|---|---|---|
|Schwaben 1911|140x14|77 top|20 + 13 crew|not found|
|Bodensee 1919|121x19|132 top|27|9.6 t|
|Graf Zeppelin 1928|237x30|117 cruise|20 berths + 36 crew|15 t over 10,000 km|
|Hindenburg 1936|245x41|125 cruise|50, later 72|not compared|

**Height.** The Graf cruised at 200 m, but climbed to 1,830 m for a Stanovoy pass. Air at 3,000 m has 74% of sea-level density, so a gas ship loses a quarter of its gross lift and over half its payload (inf.).

**Weather.** A gust threw Deutschland II into its shed in 1911; a gale pushed the Graf 320 km off course; an updraught destroyed Shenandoah in 1925.

**Ground.**
- Cardington shed: 248 m long, 84 m wide with annexes, 55 m high.
- Cardington mast: 61 m high. About 12 men moored a ship there; without one the Graf needed 200 to 300.
- Croydon's runways: 1,000 to 1,200 m. Tempelhof's first field: about 150 ha, 4 to 5 km from central Berlin.

**Networks.**
- German line before 1914: 1,588 flights, 34,028 people, 172,535 km, or 109 km a flight. Only 10,197 paid; most flights were outings. Eight base cities.
- Berlin to Friedrichshafen, 1919: about 600 km in 4 to 9 hours, against 18 to 24 by rail.
- Hindenburg, 1936: 2,798 passengers on 17 ocean round trips.
- American airway: beacons 16 km apart (some sources say 24 to 40), closer in mountains. Emergency fields: every 24 to 32 km (others say 40 or 80).
- Empire flying boats used harbours, such as Southampton and Alexandria.

**Who flew.** Pleasure flights of 1.5 to 2 hours cost 200 marks. London to Paris cost 21 pounds in 1919. Germany to Rio cost 1,500 marks in 1934. Only the rich, officials and mail flew (inf.).

**Ropeways**

|Line|Length|Detail|
|---|---|---|
|Chilecito, Argentina|34.3 km|9 stations, 3,300 m climb, 12,000 t a month|
|Forsby-Koping, Sweden|42 km|235 towers (one per 180 m), 1.2 t buckets, 90 t an hour|
|Kristineberg-Boliden, Sweden|96 km|longest|
|Michilla, Chile|5.3 km|50 towers, 385 m span, 930 m drop; two cars carried people|

The Swedish lines are from the 1940s, the others 1904 to 1909.

## 2. Types

1. **Capital aerie.** Government, mail; two or three sheds, works. (Berlin.)
2. **Resort aerie.** Rich visitors; one shed. (Baden-Baden.)
3. **Water aerie.** Harbour or lake, little flat ground. (Southampton; the floating shed on Lake Constance.)
4. **Relay mast.** Long stage over empty land; no shed. (Ismailia.)
5. **Freight mast.** Rich ore or lumen behind mountains; no waiting hall. (Invented.)
6. **Emergency field.** Grass, light, hut. (American airway.)
7. **Ropeway head.** Bulk ore in steep land. (Chilecito.)
8. **Dead field.** Exhausted lode or lost ship; empty shed. (Karachi, built for R101, which never arrived.)

## 3. Rules (values are inference unless cited above)

Range is no limit: the 570 km diagonal is one Bodensee stage. Money, height and weather decide.

- **Count.** Germany's eight cities in about 540,000 km2 (area from memory) would give this sheet two. Lumen lift may justify **4 to 6 passenger aeries**, plus 3 to 8 freight masts, 0 to 3 relay masts and 15 to 30 emergency fields.
- **Spacing.** If a railway joins two aeries under 120 km apart, then no lane. If mountain or strait doubles the ground trip, then allow 60 km. Usual stage 120 to 300 km.
- **Who gets one.** Capital; towns over 30,000 or of top wealth; one isolated rich ore or lumen town; a great port or sanctuary. Each needs 1 km of flat ground within 3 to 6 km.
- **Who never does.** Market towns; towns within two hours by rail of an aerie; gorges; ground above 2,000 m; blight; stilled air. A steep mining town gets a ropeway to a mast below.
- **Shape.** Link each aerie to the capital or nearest hub. Add one cross lane if both ends are large.
- **Course.** If ground is above 1,500 m, then go round; if a pass below 1,800 m saves over 25%, use it. Keep over 10 km clear on the downwind side of high crests, and out of stilled air. Follow valleys, coasts and railways; bend at beacons.
- **Along it.** Beacons every 16 km, 8 to 10 in mountains. An emergency field every 30 to 40 km. One or two wrecks a world, at passes.
- **Freight or passenger.** Passenger lanes join rich cities by timetable, avoiding peaks. Freight lanes run from mine or aetherworks to capital or port, shorter and higher, with lumen, instruments and mail. Ten tonnes a flight is about one railway wagon; bulk ore goes by rail or ropeway.
- **Ropeway.** If a mine is 500 m above its railhead and 3 to 35 km away, then draw one; towers 100 to 200 m apart, spans to 400 m.
- **Traffic.** 3 to 6 ships, 50 to 150 passengers a day over the sheet.

**Sizes to draw**

|Thing|True size|Zoom 1|Zoom 4|Zoom 16|
|---|---|---|---|---|
|Main field|1,000 to 1,200 m|symbol|9 to 11 px, symbol|36 to 43 px, true|
|Shed|250x85 m|no|no|9x3 px, true|
|Moored ship|120 to 245 m|no|no|4 to 9 px, true, at most one per aerie|
|Mast, beacon|21 m base at most|no|no|dot symbol|
|Lane|no width|1 px, passenger only|1 px dashed, freight differs|1 px with beacons|
|Emergency field|600 m|no|small open ring|21 px, true|
|Ropeway|no width|no|1 px, long ones|1 px ticked, stations|
|Flying ship|as moored|never|never|never|

At zoom 64 (7 m a pixel) a shed is 35 px and a ship 17 to 35 px; hall and works could be drawn.

Fields sit outside the houses, by railway or main road, upwind of smoke.

## 4. What the game does now

In 12-hover/src:

- **Choice** (engine/engine.mjs:2340-2357). The capital plus the best of "distance saved x value", for 2, 3 or 4 aeries by region count. Logic and count are sound. Missing: population, flat land, spacing, railways, freight as a separate kind.
- **Cost** (engine.mjs:30-31). Boarding is 35 and flight 0.3 a unit, so on easy ground flying wins after 50 units, 15 km: far too short.
- **Stilled air** (engine.mjs:2324-2348). Bars landing only; a lane may cross it.
- **Lanes** (engine.mjs:5402; app.mjs:755). Every pair is joined by one arc that ignores mountains; four aeries give six lanes.
- **Drawn ships** (key.mjs:25-33). About 18 px long, or 8 km at zoom 1.
- **Painted ships** (relief.mjs:911-915). One flies per 39 km of lane, 1.9 km long; the resting one is 2.4 km, ten times the Hindenburg.
- **Landing ground** (relief.mjs:685, 853). Main disc 3 km wide, reserved circle 6 km; 1.4 km is enough. Upwind siting is good. No sheds, masts or beacons.

## 5. Uncertain

- Does lumen lift weaken with height? If not, mountains stop being walls. I assumed gas-like limits.
- Regular point-to-point service (1919) is later than the setting's 1870 to 1914 model.
- Not found: Hindenburg fares, shed wind limits, prewar German sheds, seaplane stages, gasworks size.
- I ran no worlds, so real aerie spacing is unmeasured.

## 6. Sources

(*) seen only as a search result.

- [DELAG](https://www.airships.net/delag-passenger-zeppelins); [totals](https://en.wikipedia.org/wiki/DELAG)
- [Schwaben](https://en.wikipedia.org/wiki/LZ_10_Schwaben); [Bodensee](https://en.wikipedia.org/wiki/LZ_120_Bodensee)
- [Graf Zeppelin](https://en.wikipedia.org/wiki/LZ_127_Graf_Zeppelin); [operations](https://en.wikipedia.org/wiki/LZ_127_Graf_Zeppelin_operational_history)
- [Hindenburg](https://airships.net/hindenburg/size-speed/); [1936](https://en.wikipedia.org/wiki/Hindenburg-class_airship); [Shenandoah](https://en.wikipedia.org/wiki/USS_Shenandoah_(ZR-1))
- [Cardington shed](https://historicengland.org.uk/listing/the-list/list-entry/1114165) (*); [other sheds](https://en.wikipedia.org/wiki/Airship_hangar); [masts](https://en.wikipedia.org/wiki/Mooring_mast)
- [Beacons](https://en.wikipedia.org/wiki/Transcontinental_Airway_System); [40 km fields](https://www.smithsonianmag.com/air-space-magazine/no-longer-afraid-of-the-dark-11347460/) and [80 km fields](https://www.faa.gov/about/history/photo_album/foundation?cid=building) (*)
- [Croydon](https://en.wikipedia.org/wiki/Croydon_Airport); [Tempelhof](https://de.wikipedia.org/wiki/Flughafen_Berlin-Tempelhof); [Paris fare](https://en.wikipedia.org/wiki/Aircraft_Transport_and_Travel); [Empire routes](https://en.wikipedia.org/wiki/Imperial_Airways)
- [Chilecito](https://www.argentina.gob.ar/node/407777) and [its tonnage](https://billiken.lat/mi-pais/sabias-que-el-cable-carril-mas-largo-y-alto-del-mundo-esta-en-argentina/) (*); [ropeways](https://en.wikipedia.org/wiki/Aerial_tramway); [Forsby-Koping](https://en.wikipedia.org/wiki/Forsby-K%C3%B6ping_limestone_cableway); [Chile](https://books.openedition.org/iheal/10469)
- [Air density](https://en.wikipedia.org/wiki/Barometric_formula)
