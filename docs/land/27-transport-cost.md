# 27 The cost of moving things

US dollars of about 1906 to 1910 (1 pound = 4.87), tonnes, km. M = read in source [n]; C = calculated from M; I = inferred; K = general knowledge, unchecked. Web search ran out; most figures come from handbooks of the period.

## 1. The relationships

**A. Animals on wheels** (Baker's equation 3, M [1]): `gross load = (t - g) x W / (mu + g)`
W = weight of the animals; t = pull as a share of it (0.10 all day, 0.25 on a short hill); mu = surface resistance; g = grade. Mud, slope and load are one equation: no "difficulty score".
`cost per tonne-km = (animals x upkeep + drivers x wage) / (net load x km per day x share of the day loaded)`

**B. Feet.** The load is fixed; a metre climbed takes the time of 8 m along (Naismith [12]). Double the cost if the return is empty.

**C. Trains** (M [2]). `train behind engine = 0.225 x weight on drivers / (0.003 + g) - engine weight`
g is the **ruling grade**, the steepest long climb, which limits the train for the whole division. A train-mile costs much the same everywhere ($1.49 in 1910), so cost per tonne is that over net load. This returns the source's own 435 tons at 1.9% (C).

**D. A line's average cost** = (capital x interest + fixed upkeep) / tonnes a year + C. Interest comes from outside.

**E. Rivers.** Cost per hour is fixed, so `cost = still-water cost x v / (v +/- current)`. Rhine craft made 14 to 18 km/h down, 5 to 6 up (M [3]): upstream costs about three times as much. Twice the displacement needs 1.59 times the power (M [3]), so depth sets cost.

**F. Sea.** Twelve wheat routes to Britain in 1900 (rates M [4], distances K) fit `$ per tonne = 1.00 + 0.00030 x km`, R2 0.96 (C). The first term is port and waiting. Coasters are the short end: $1.40 to 1.70 from Germany and France.

**G. Building** = track + earth + bridges + tunnels + land.
- *Length:* `max(straight line, climb / ruling grade)`.
- *Earth:* section `b h + s h2` (h height, b bed width, s side slope). If ground departs from the grade line with standard deviation d, and cuttings feed banks, `m3 per km = 500 x (0.8 b d + s d2)` (C).
- *Tunnel:* where cutting costs more than boring: deeper than 8 to 13 m for a short tunnel, 18 to 31 m for a long one (C, prices below).
- *Bridge:* the best span makes piers cost as much as trusses (M [6]), so deep, soft or fast water costs more.
- *Marsh:* same section, h = flood height + soft depth (I); or trestle.

**H. Time and reach.** Goods in transit cost `value x interest x days`. They stop where carriage equals the price difference. Each change of carrier adds a loading.

## 2. The constants

**mu** (M [1]): iron rails 0.005; macadam 0.010 to 0.050 (best 0.017); gravel 0.025 to 0.05; earth 0.025 dry, 0.05 ordinary, 0.10 muddy; sand 0.05 to 0.10.

**Carrying, level ground**

|Mode|$ per tonne-km|Load|Per day or hour|Source|
|---|---|---|---|---|
|Porter|0.31|27 kg K|24 km K|Coast to Uganda, 60 pounds a ton M [7]; C over rail length|
|Pack mule|0.28 full both ways, 0.56 one way; bad trail 1.0|91 to 113 kg|32 to 40 km; bad trail 16 to 24|M [8]; cost C|
|Camel|gap|227 to 454 kg|37 to 45 km|M [7]|
|Cart, earth road|0.13|1.5 t|30 km|US mean, M [9]|
|Wagon, macadam|0.05|4 t|30 km|C by A|
|Steam lorry|0.041 one way, 0.020 both|5 t|290 km a week|M [10]|
|Traction train, dry plain|0.024, no capital|36 t|68 km|M [6]|
|Main line|0.0027 working, 0.0052 charged|345 t|freight 32 km/h|US 1910, M [2]|
|German rail, coal|0.0059|||M [3]|
|600 t canal|0.0045; 0.0087 with State's loss||2.7 to 5 km/h|M [3]|
|Big river, tows|0.0006|||Ohio estimate, M [3]|
|Ocean|0.0003 + $1.00|2,600 to 12,000 t|19 km/h|C; M [13]|
|Ropeway|gap|20 to 85 t/h|6 to 10 km/h|M [5, 6]|

**Loading, per tonne:** wagon $0.11 with waiting; heavy pipe from rail cars $0.33 to 0.36 (M [6]); ship to rail $0.11, too low by its own source (M [3]).

**People, per km:** train 1.2 cents (M [2]); motor bus 12 cents a vehicle (M [10]); walking, a day's wage per 30 km. Airship outings about 44 cents (C from report 19).

**Messages:** British telegram a halfpenny a word, sixpence minimum, any distance (M [11]). Atlantic cable costs $660 to 790 a km to make; public wireless crossed the Atlantic from 1907, below cable rates (M [7]).

**Building** (M [3, 6, 7], units converted)

|Thing|$|
|---|---|
|Earth; cemented gravel; solid rock|0.22 to 0.28; 0.50; 1.24 to 1.37 a m3|
|Tunnel, single track: short; long|148; 541 to 600 a metre|
|Alpine double track|575 to 1,200 a metre|
|Steel rail bridge|(650 + 7 x span in ft) lb a foot, 3.6 cents a lb|
|Highway bridge: steel; timber|262; 66 a metre|
|Railway: cheapest; logging, rough hills|2,140; 5,650 a km|
|Easy country; mountain branch; Cascades trunk|14,000; 22,700; 27,600|
|Uganda, metre gauge|28,700|
|Macadam, 4.3 m wide|4,400|
|Log road over swamp|125 to 155|
|Ropeway, 3.1 km falling 1,090 m|6,200|
|Telegraph; telephone, one wire|56; 75|
|Canal, 600 t; river improvement|71,000 to 163,000; 44,000|

**Upkeep, $ per km a year:** dragged earth road 1 to 4, undragged 26, macadam 62 to 124 (M [6]); New York Central 2,050, Dutch canals 1,330, Erie 3,520 (M [3]). Poles last 12.5 years (M [6]).

**Wages behind these:** labourer $1.50, team and driver $3.00 to 3.50, mule upkeep $0.45 a day (M [6, 9]). Replace by local wages and fodder. Do not simply scale building costs: road repair at a third of US wages cost almost as much per yard (M [6]).

## 3. Inputs and outputs

**Needs:** heights on the 604 m grid and roughness inside a cell (step 1); river width, depth, current, flood height, wet and frozen months (2, 3); soil and soft depth (4); wages, fodder, coal (7, 8); interest and ocean rates (outside).

**Gives:** per cell and mode, $ per tonne-km up, down, wet and dry; capital and upkeep per km; days; cheapest chain between any two places.

**Feedback:** wages and fodder change cart cost; traffic lowers rail cost; a railhead cheapens steel, coal and stone for the next line.

## 4. What emerges

**Two horses, $3 a day, loaded one way** (C)

|Grade|Mud|Earth|Macadam|
|---|---|---|---|
|0|0.23|0.12|0.05|
|2%|0.34|0.20|0.12|
|4%|0.54|0.34|0.23|
|6%|0.92|0.63|0.46|

Macadam saves 60% on the flat but 27% at 6%, so good roads seek gentle lines. Pack mules beat a muddy cart above about 4%. Nobody has to write either rule.

**Rail, full both ways, by ruling grade** (C): 0.5% $0.0011; 1% 0.0019; 2% 0.0037; 3% 0.0060; 4% 0.0090.

**Tests**
1. *US farm haulage, 1906.* Predicted load 3,600 lb, seen 3,323; predicted 17 cents a ton-mile, seen 19. Wagon weight (25% of gross) is assumed.
2. *Idaho ore road, 137 km.* Twelve animals, two men, empty return: $10.3 a ton; teams really charged $10 to 12. Crew and wages are mine.
3. *US trains.* 1% gives 540 net tons if full; the real average was 380.
4. *Uganda railway.* Earth formula (d 2.9 to 3.3 m) plus the Cascades line's other costs: $27,700 to 29,400 a km; real 28,700. Partly luck, since wages and gauge differed.

**d from real lines** (C): easy 1.8 m, rugged 2.9, mountain 3.3. Engineers bend the line to keep d small, so mountains cost length, tunnels and bridges.

**Distance at which carriage eats the whole price** (C; prices [3, 9])

|Good|$ a tonne|Porter|Cart|Rail|
|---|---|---|---|---|
|Coal|3.3|11 km|25|640|
|Maize|16|53|124|3,100|
|Wheat|28|90|212|5,300|
|Cotton|252|820|1,900|any|
|Wool|359|1,170|2,800|any|

Farmers really hauled maize 12 km and wool 64. So a dry inland world ships wool and metals; a river world ships grain; coal needs water or rail.

**Thin railways.** An $8,000 line at 5% (upkeep $300 assumed) costs $0.07 a tonne-km at 10,000 t a year, under $0.01 at 200,000 t.

## 5. How to compute it

1. Per cell: slope, wet share of the year, soft depth, roughness. About 400,000 cells.
2. Cart, mule, porter: Dijkstra on 8 neighbours with typed arrays, edge cost by A or B, up and down kept apart. Too steep: zigzag, length = climb / grade. Seconds at most (I, not timed).
3. Year's mean = wet share x wet cost + the rest x dry cost. Goods that can wait use the dry cost.
4. Rail, canal, ropeway: search on building cost for each ruling grade (0.5 to 4%). Hand over capital and working cost for each; the later researcher chooses. Finer steps must not change the answer.
5. A layered graph joins modes; changing layer costs one loading.
6. Crossings: ford where shallow, closed in flood; ferry = two loadings and a wait; bridge = shared capital.

## 6. What today's engine does

`12-hover/src/engine/engine.mjs`: multipliers without units.
- 1766: slope `14 s + 40 s2`, same up and down, for all traffic. 1745: tolls 60 sea, 9 river, 0.5 bridge.
- 34, 137, 138: ford 2.2, ridge 4.5, pass 1.4. 1620 to 1626: a factor per biome.
- 36: barges cost 0.6 of land; a real big river costs about 1/200 of a cart, a canal 1/15 to 1/30.
- 30, 31: sky 0.3 of land plus 35. 4428: road class is a quota.
- No load, wage, season or return trip.

## 7. Weak points

- **Porter** load, march and wage are not sourced; only the Uganda total is.
- **American bias:** wages were high; colonial splits of men and fodder are missing.
- **Baker doubts the 19 cents:** farmers with idle teams took 6 to 12.
- **d on unbuilt ground:** no law from relief. Use depth of cut on the height grid until the landform report gives roughness.
- **Gaps:** freight by aeroplane and airship; petrol lorry and motor car; wireless stations; telephone charges; ferries; camel cost; narrow gauge running; ropeway cost per tonne (one line only, 60 cents a cord).
- **Coasters** rest on two routes.
- **Lumen:** weight, value, leakage and lift are premises for its own report; then these functions apply.

## 8. Sources

1 [Baker, Roads, 1913](https://distantreader.org/stacks/trust/uc2/uc2_ark+=13960=t3st7ft38.txt); 2 [Webb, Railroad Economics, 1912](https://archive.org/details/economicsofrailr01webb); 3 [Moulton, Waterways, 1912](https://archive.org/details/waterwaysversusr00mouluoft); 4 [EB Grain](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Grain_Trade); 5 [EB Conveyors](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Conveyors); 6 [Gillette, Cost Data, 1910](https://archive.org/details/handbookofcostda00gillrich); 7 EB [East Africa](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/British_East_Africa), [Tunnel](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tunnel), [Telegraph](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Telegraph), [Camel](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Camel), [Caravan](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Caravan); 8 [Daly, Pack Transportation, 1908](https://archive.org/details/packtransportat00dalygoog); 9 [USDA Bulletin 49, 1907](https://archive.org/details/costsofhaulingcr49andr); 10 [EB Motors](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Motor_Vehicles); 11 [EB Post](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Post_and_Postal_Service); 12 [Naismith](https://en.wikipedia.org/wiki/Naismith%27s_rule); 13 [EB Ship](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Ship). EB = Britannica, 1911.
