# 42. The new machines of 1912: motors, tractors, airships, aeroplanes

US dollars of about 1912 ($4.87 a pound, $0.238 a mark), tonnes, km. **M** = read in source [n]; **C** = calculated from M; **I** = inferred; **K** = general knowledge, unchecked. Web search ran out early; I opened known books directly.

**Main findings.** A lorry beats a horse on almost any haul, but only if it is kept busy. An airship's cost is wrecks, ground crew and shed; gas is about 4%. So lumen lift helps little, and most worlds should get few aeries or none.

## 1. The relationships

**A. Lorry cost** (C, fitted to five English sizes, 0.5 to 5 t [1]; L = load in t)
- standing, $ a week, driver included: `9.7 + 2.26 L` (R2 0.97)
- running, cents per km: `2.56 + 1.41 L` (R2 0.99)
- petrol, litres per km: `0.135 + 0.068 L` (R2 0.99)

`cost per tonne-km = (standing / km a week + running) / (L x share of km loaded)`

**B. Horse or motor.** `cost per tonne = [standing per hour x (2d/v + loading hours) + 2d x running] / load`, d = haul. Horses are cheap to keep waiting, motors cheap to keep moving. So two tests:
- *Distance:* with US costs the lines cross at about 1 km (C), if both are busy all day.
- *Work:* `tonne-km a year > yearly standing cost / saving per tonne-km`. For a 2 t US lorry: $732 / $0.12 = **about 6,000** (C; driver paid only while driving).

**C. Road and slope.** `pull = weight x (mu + g)`, as in report 27. Fuel follows pull; speed uphill = power / pull. mu on rubber tyres [2]: asphalt 0.010, hard gravel 0.025, soft macadam 0.038, clay road 0.05, sand 0.075, deep sand 0.14. Fuel is only 15% of lorry cost, so hills hurt far less than they hurt horses:

|3 t, loaded one way, macadam (C)|Flat|6% grade|
|---|---|---|
|Two-horse wagon (report 27, US)|5 c per t-km|46|
|Lorry (England)|6.5|about 10|

Mud acts by stopping motors altogether (table).

**D. Airship lift.** `gross = volume x 1.1 kg` [3, 4]. Payload = gross - ship - crew - fuel. Lift falls with air density: 1% per 80 m near the ground [4, 5]. `density(z) / density(0) = (1 - 0.0000226 z)^4.256` (K).

**E. Airship drag.** Power grows with speed cubed, so fuel per km with speed squared. Round trip against and with wind w at airspeed v takes `1 / (1 - (w/v)^2)` times as long: 1.28 at w 8, v 17 m/s.

**F. Airship cost** (I, from its parts)
`per km = [interest x (ship + sheds) + crews + ground parties] / km a year + ship price x wrecks per flight / stage length + fuel + gas`

**G. Who flies.** `value of a day x days saved + ground fare saved > air fare`. For goods, interest on the time saved is negligible (silver: $2.7 a tonne-day at 5%, C), so freight flies only where the ground is dearer.

## 2. The constants

### Motors

|Thing|Value|Place, year|Source|
|---|---|---|---|
|Lorry price, 1 / 3 / 5 t|$1,500 / 3,000 / 5,000; garage 15 to 25 a month|US 1913|6|
|Cost per km, 0.5 / 1 / 2 / 3 / 5 t|4.5 / 6.1 / 7.9 / 9.9 / 13.9 c (C)|England 1910|1|
|Shares of cost, 3 t|tyres 19%, depreciation 17, fuel 16, repairs 15, driver 14 (C)|same|1|
|Petrol, retail|4.5 c a litre; US 3.2|1910; 1913|1, 6|
|Distance a day|1 t 129 km, 5 t 80; two users: 52 and 68|US 1911 to 1913|6|
|Depreciation|10 to 20% a year|US|6|
|Team and driver|$5.6 to 8.3 a day, 16 to 32 km|US 1912|6|
|City horse's keep|$0.78 to 0.98 a day|US 1912|6|
|Ford car|$590; 11 to 18 litres per 100 km|US 1912|7|
|Weeks a year stopped by mud|under 7 on air tyres, over 9 on solid|US Corn Belt 1920 (late)|8|
|Farm lorry round trip|15 km/h; wagon 4.8 (C)|same|8|
|30 hp tractor; 10-furrow plough|$2,750; $850|US 1913|6|
|Ploughing, tractor / horses|$2.6 / 4.0 a hectare|US 1913, promoters' estimate|6|

**In use:** Britain 84,840 private cars and 23,900 trade and public vehicles registered, 1909; only two thirds of registered cars were licensed (C). France 46,000 vehicles, 1909. Germany 41,900, 1910, 45% motorcycles [1]. Canada 8,900 in 1910, 90,000 in 1915 [9]. The Ford fell from $900 to $590 in two years [7].

**A private car** (C) costs $300 to 360 a year standing (interest, 15% depreciation, garage) plus 2.2 c per km. At 5,000 km a year that is 1.1 to 1.6 city horses, so whoever keeps two horses switches first.

**Petrol supply** limits little: 0.35 litres a km is 0.25 kg, so carting it 200 km by earth road adds $26 to a $39 tonne (C).

### Airships

|Thing|Value|Source|
|---|---|---|
|Zeppelin of 19,300 m3, 1910|$131,000|10|
|Shed, 191 x 57 m, Dresden 1913|$119,000|11|
|Useful load, 18,700 m3|6.5 t, of which fuel 1.2 to 1.5 t for 800 to 1,000 km|4|
|Speed, power|61 km/h cruise, 72 top; 330 kW|4|
|Crew|8 or 9|10|
|Hydrogen, prewar|2 to 3.4 c a m3 from a fixed plant, 17 in the field (C)|12|
|Gas valved|about 1 m3 per kg of fuel burnt|13|
|Ground party|"several hundred" for a 60 t ship; **100 for 20 t is my scaling (I)**|9|
|Same with a mast, 1921 (late)|8 men|9|
|Line's record 1910 to 1914|172,535 km, 1,588 flights, 34,028 people, no one hurt|14, 3|
|Line's ships lost|4 of 7; last four ships: 1 in 1,531 flights (C)|15|
|All 11 Zeppelins lost 1906 to June 1914|about 8 by wind or forced landing, 3 by fire (C)|15, 3|
|German military airship deaths, 1913|45|16|
|Wind under 10 m/s near Paris|258 days a year; under 17.5, 342|5|
|1919 airship timetable (late)|493 km a day over 104 days (C)|17|

Size pays: an Italian design study gives 4.5 t useful at 10,000 m3, 9.7 at 20,000, 24.9 at 50,000 (72 km/h, 1921, late) [18].

### Aeroplanes
Price $2,200 to 2,900 (45 hp) [16]. British service: 975,000 km in the year to May 1914 on about 140 machines; 52 of 113 struck off in seven months. So wear and interest alone cost **at least 16 c per km for one passenger** (C), before pilot and repairs. Deaths: one per 110,000 to 240,000 km (C, garbled table). Quoted cost for 450 kg of mail, 1917 (late): $0.71 a km, or $1.6 per t-km [19]. In 1912 it serves war, sport and prizes; draw a field, not a lane.

## 3. Inputs and outputs

**In:** slope, surface, wet weeks, wind by direction (2, 3, 6); wages, fodder, freight flows, incomes, interest (7, 8); lumen price and lines (report 30).
**Out:** c per t-km and passenger-km by lorry, bus, airship; which users own motors; tonne-km threshold for tractors and lorries; aeries, lanes, ceilings.
**Feedback:** good surfaces and motors pay for each other; a railway kills a lane; a lumen line allows an aerie.

## 4. Lumen lift

**The one further premise.** *A charged lift cell pushes up exactly as a gas cell of its size does, by displacing air, but does not burn, and its charge can be raised or lowered.* Analogue: the hydrogen cell. Energy must be conserved: pushing air aside costs at least RT/M = **23 Wh per kg of lift**, whatever the height (C, physics).

What follows, with no further number:

1. **It must still stay low.** Displacement weakens with thin air. For the 18,700 m3 ship, payload after crew and fuel is 4.5 t at 300 m, 3.1 at 1,000, 1.3 at 2,000, none near 2,750 (C). Passes near 2,000 m triple the cost per tonne. High ranges stay walls.
2. **It keeps petrol engines.** Cruising needs 3.3 kWh per km. Canisters at report 30's 37 Wh/kg weigh 89 kg per km, petrol 1.5. Canisters replacing payload and fuel would carry the ship 65 km.
3. **An aerie needs a lumen line or works.** One full charge is 470 kWh, 13 t of canisters. It costs about $15 at most.
4. **It saves little:** gas, and the 3 in 11 ships lost to fire.
5. **It still needs a shed and men.** Even with lift turned off, a side wind of 7 to 9 m/s would slide the ship (C, drag coefficient 1 and friction 0.3 to 0.5 assumed).

**Cost, 300 km stage, two aeries, 129,000 km a year** (C; 5% interest, wages report 28)

|$ per km|Hydrogen|Lumen|
|---|---|---|
|Ground parties|0.36|0.36|
|Wrecks|0.29|0.21|
|Fuel and gas|0.13|0.09|
|Sheds|0.09|0.09|
|Crews|0.07|0.07|
|Interest on ship|0.05|0.05|
|**Total**|**0.99**|**0.87**|
|Per t-km, full|0.22|0.20|
|Per passenger-km, 20 seats full|0.050|0.044|

**Who gets an aerie**
- *Towns joined by rail:* no. Rail costs 1.2 c. Over 300 km the flyer pays $11 more to save about 2.6 hours (rail at 40 km/h, K).
- *Towns joined only by coach road:* three days become five hours. A $15 fare pays anyone worth over about $5 a day. Regular travellers must fill 20 seats.
- *Freight:* a lane beats mules (0.28 to 1.0) and muddy hill carts (0.54 at 4%), not rail, river or a good road. Against mules loaded one way, on a path 1.4 times the air line, it needs about 107,000 t-km a year: 360 t over 300 km.
- *Mail:* a flight costs $297, or 15,000 penny letters.
- *Spa or show town:* yes, for outings (test 2).
- *Rival:* a 420 km macadam road costs $131,000 a year (interest, upkeep); the lane's fixed cost is $74,000. So lanes suit thin traffic in rough country, as Nobile argued in 1921 [18], and die when road or rail arrives.

## 5. Tests against real services

**1. London motor bus.** Equation A for 3 t, at the real 117 miles a day [20], plus a conductor paid as the driver: 6.9 pence a mile. Britannica's all-in figure, with administration, is 9 to 10 pence (1910) [1]. Mine is 23 to 31% low, partly administration. Without interest and depreciation: 10.9 cents; reported "less than 15" [20]. At a penny a mile, 7 to 10 riders in 34 seats cover it.

**2. German passenger airships.** Equation F at the line's own low use (25,000 km per ship-year): total cost $735,000, of which wrecks 524,000. Fares: 10,197 payers at 150 to 200 marks [14, 10] = $364,000 to 485,000. It should lose $250,000 to 370,000 of its $714,000 capital. With one wreck instead of four it breaks even: $1.98 a km against $2.10 to 2.80. I found no accounts to check this.

**3. Farm lorries, Corn Belt 1920.** They moved about 950 t-km a year (C), far below the 6,000 of test B. The survey found them $60 to 70 a year dearer than the horses and labour saved [8]. Right sign, later prices.

**Tractors.** Fixed cost $325 a year, saving $2.2 a hectare: pays above about 150 ha ploughed a year (C). So large, flat, dry, high-wage farms only.

## 6. How to compute it

1. Per road cell: lorry cost by A and C beside report 27's cart; same Dijkstra.
2. Per user (firm, estate, bus route): own a motor if yearly work passes B. No adoption curve.
3. Per town pair without rail: Dijkstra over cells whose height leaves payload; cost by F. Seconds at most (I).
4. Add passengers, mail and freight that gain; build the lane if yearly gain exceeds its fixed cost. Repeat after each road or railway.

## 7. What today's engine does

`12-hover/src/engine/engine.mjs`: flight is 0.3 per unit plus 35 (30, 31). The number of aeries is a quota of 2, 3 or 4 by region count (2340); the capital always has one unless stilled; others rank by typed weights 0.5, 0.3, 0.2 and a random term (2352 to 2356). Every pair is joined (5401). No height, wind, wreck, shed or volume of traffic. I found no motors in it.

## 8. Weak points

- **Ground party of 100** is a scaling, and the largest cost. At 50 men the lumen lane costs $0.69. A 1921-style mast would give about $0.54; its price is a gap.
- **Wreck rate** rests on one loss in 1,531 flights.
- Lorry costs come from trade sources; [6] favours motors.
- One shed price, one ship price, one place's winds.
- **Gaps:** shed upkeep, normal ship life, how long a lumen charge holds, repairs by road surface, garage networks, tractors in use, coach fares, days actually lost to weather.
- "Stilled air" would be another premise; nothing here supports it.

## 9. Sources

1 [EB 1911, Motor Vehicles](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Motor_Vehicles); 2 [Norton, Motor Truck, 1918](https://archive.org/details/motortruckasana00nortgoog); 3 [Vissering, Zeppelin, 1922](https://www.gutenberg.org/ebooks/32570); 4 [LZ 11](https://de.wikipedia.org/wiki/LZ_11), [D'Orcy, 1917](https://archive.org/details/dorcysairshipma00dorgoog); 5 [Berget, Conquest of the Air, 1911](https://archive.org/details/conquestofairaer00bergrich); 6 [Casson, Hutchinson, Ellis, Horse, Truck and Tractor, 1913](https://archive.org/details/horsetruckandtr00elligoog); 7 [Ford Model T](https://en.wikipedia.org/wiki/Ford_Model_T); 8 [USDA Bulletin 931, 1921](https://archive.org/details/cornbeltfarmerse931toll); 9 EB 1922, [Motor Vehicles](https://en.wikisource.org/wiki/1922_Encyclopædia_Britannica/Motor_Vehicles), [Aeronautics](https://en.wikisource.org/wiki/1922_Encyclopædia_Britannica/Aeronautics); 10 [LZ 7](https://de.wikipedia.org/wiki/LZ_7), [LZ 17](https://de.wikipedia.org/wiki/LZ_17); 11 [Airship sheds](https://de.wikipedia.org/wiki/Luftschiffhalle); 12 [Greenwood, Industrial Gases](https://archive.org/details/industrialgases00greerich); 13 [Crocco, NACA TM 208](https://ntrs.nasa.gov/citations/19930084036); 14 [DELAG](https://de.wikipedia.org/wiki/DELAG), [payers](https://www.airships.net/delag-passenger-zeppelins) (via report 19); 15 [Zeppelin lists](https://de.wikipedia.org/wiki/Liste_der_Zeppeline), [English](https://en.wikipedia.org/wiki/List_of_Zeppelins); 16 [Flight, 1914](https://archive.org/details/flight6roya); 17 [LZ 120](https://de.wikipedia.org/wiki/LZ_120); 18 [Airships for passengers, NACA, 1921](https://ntrs.nasa.gov/citations/19930080851); 19 [Civil Aerial Transport Committee, 1918](https://archive.org/details/ReportsOfTheUKCivilAerialTransportCommitteeWithAppendices1918); 20 [McCollum, Motor Bus, 1914](https://archive.org/details/communicationfran00newy)
