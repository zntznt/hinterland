# 33 Mines, oil wells and quarries: what gets dug

**[R]** read in a source, **[C]** my calculation from it, **[K]** memory, unchecked. US dollars, 1900 to 1912. "Ton" = 907 kg (American), t = tonne.

## 1. The relationships

**A. Cost of a ton follows the width of the ore** [R 1, C]
- Underground, w in feet: `c = 2 (4/w)^0.52` above 4 ft; `c = 8/w` below, because a man needs a 4 ft space.
- With milling, simple gold ore: 6 ft $3, 4 ft $3.50, 1 ft $14.
- Open pit: `c = digging + 0.15 + 0.125 x tons of cover per ton of ore`.
- Choose the cheaper. The limit emerges: `strip ratio = (0.90 - pit cost) / 0.125`, or 2 in hard ground and 5 in easy.
- Depth adds little; water up to $0.08.

**B. Jobs.** `men = tons x c x 0.6 / (day wage x days)`. Wages are about 60% of cost almost everywhere [R 1].

**C. Low wages do not make cheap ore.** Kolar (India) paid a tenth of Colorado's wage, got a tenth of the output per man, and had nearly the same cost [R]. So wages move the number of jobs far more than cost.

**D. How fast to dig.** With margin m a ton, plant k per ton of yearly output, interest r, life L:
`value = (T/L) x [m (1 - e^(-rL))/r - k] - shaft and search`
The best L is near `sqrt(2k / (m r))`, but 16 to 43% too short in my cases, so search L directly. Rich ore is dug fast, thin ore slowly. Hoover and Finlay argued this in 1909 [R 1, 2].

**E. Open, run, close.**
- Open if value > 0 at expected prices.
- Keep running while price x recovered metal > running cost.
- Cut-off grade = `running cost / (price x share recovered)`. Railways, methods and prices lower it, so ore appears without discovery.

**F. Finding.** Free entry: people search until chance x value equals cost. P comes from report 26.

**G. Oil.** 209 Oklahoma properties, about 2,000 wells [R 3], give (two printed points, C):
`total barrels = 18,000 x (first-year barrels a day / 16)^0.70`
The remainder obeys the same law, which generates the decline:

| First year | Year 2 | Year 5 | Year 10 | Out by year 7 |
|---|---|---|---|---|
| 100 bbl/day | 31 | 5.5 | 1.2 | 93% |
| 10 | 6 | 2.2 | 0.7 | 80% |

A 1916 statement gives 70% in 7 years [R 4]. A field must keep drilling or fade.

**H. Quarries and brickworks.** Fixed yearly cost F, use q (t/km2), carriage f ($/t-km):
`best radius = (3F / (pi q f))^(1/3)` [C].
With F about $2,000 (fixed crew in [5]): 14 km by cart at 5 t/km2, 7 km at 50. Rail gives 42 and 19 km.

## 2. The constants

All measured. US, 1905 to 1910, unless stated.

| Name | Value | Source |
|---|---|---|
| Big open pit | $0.21 to 0.65 a ton | 1 |
| Underground: iron / soft coal | $0.85 to 1.70 / 0.60 to 0.90 | 1 |
| Gold, all costs: Rand / Kolar | $5.19 / 8.96 | 1 |
| Gold ore 120 m wide / narrow | $1.48 / 12.50 | 1 |
| Dredge | $0.04 to 0.14 a cubic yard | 6 |
| Hydraulic gravel | yields about $0.50 a ton, 15 to 20% lost | 7 |
| Small stone quarry with crusher | 18 men, about 70 t a day, $0.57 a t | 5 |
| Oil well | $0.90 to 1.00 a foot; deep, up to $7,000 | 7 |
| Oil per acre | under 800 bbl Pennsylvania; 2,500 to 8,000 Illinois | 4 |
| Tons per man-day | coal 3.6; iron 2.5 to over 5 | 1 |
| Shaft / tunnel | $100 / $9 a foot | 1 |
| Drill search, Joplin | $100 to 500 an acre | 1 |
| Plant per ton of yearly output | coal 1 to 1.25, anthracite 2.50, copper 3 to 6 | 1 |
| Ore lost in mining | 5 to 30% | 1 |
| Recovered: gravity mills | 60 to 70% | 1, 8 |
| Gold by older mills alone | 90% North Star, 10% El Oro | 1 |
| Gold with cyanide | 86 to 94%; Rand $0.64 a ton | 1 |
| Killed per 1,000 a year, 1911 to 1914 | metal mines 3.5 to 4.2 (underground 4.6 in 1914), coal 3.2 to 3.3, quarries 1.9 to 2.1 | 9 |

**Taylor's rule.** `life = 0.2 T^0.25` years, T in tons. Long tested 1,195 mines: output rises as tonnage^0.65 in pits, ^0.56 underground [R 10].

**Hotelling** (rent per ton rises at the interest rate): I could read no test. Do not force prices upward.

## 3. Inputs and outputs

**Needs:** deposits with tonnes, grade, depth, width (step 5); carriage (6); prices, shocks, interest (outside); wages (7, 8); water inflow (3).
**Gives, per site and year:** found, opened and closed dates; tonnes; men; payroll by group; profit and where its owners live; deaths; hectares; freight.
**Feedback:** freight brings a railway, which lowers the cut-off; payroll makes a town; digging reveals neighbours.

**Moving oil.** Pennsylvania had 25,000 miles of pipe by 1891 [R 7]; cost per km is a gap.

## 4. What emerges

**Test 1, Joplin, zinc and lead, Missouri** [R 1, C]. Concentrate was worth about $49.5 a ton at the mine in 1907. Running cost $1.33 and full cost $1.66 per ton of rock give a yield of 2.7% to keep running and 3.35% to open. The main ground really yielded about 3%. So old works carry on and new ones wait.

**Test 2, Cripple Creek, gold, Colorado** [R 1, 11, C]. 9 million tons broken by 1903 at $10 or more, wages $3.40, about 12 years: average 4,400 men. Recorded at the boom: over 8,000 (a peak, not a mean). Shipped ore fell from $36.73 a ton (1899) to $20.35 (1906) as costs fell. Found 1890; about 500 mines in 1900, 40 in 1920.

**Jobs elsewhere** [C]: Kolar 8,900 to 10,800 (real 8,334); Camp Bird 410 to 560 (real 300).

**Life.**

| | Equation D | Taylor | Period view |
|---|---|---|---|
| Miami copper, 14 million tons | 7.8 years | 12 | best 6 to 9; plan of 20 |
| Kolar's Mysore mine | 5.6 | | proved ore 4.3 |

D explains ore *in sight*; Hoover advised 3 to 6 years. Real mines last longer because they keep finding more. D ignores the time to open ground: take the longer of D and Taylor [my judgement].

**Damage** [C]. Joplin broke 35,000 t per hectare. Waste = rock + ore - product; its hectares follow from heap height. Californian hydraulic mines sent about 1.5 billion cubic yards into rivers until a court limited them in 1884 [R 12]: miners gained, valley farmers paid.

**Who gets the money: the Rand** [R 1, 7, C]. From each $100 of gold: about $25 dividends, $19 white wages, $26 black wages, $30 supplies. There were 9.2 black workers per white; daily pay was $0.66 against $4.60. At Kolar, Europeans were 2% of staff and took 30% of pay; dividends took 44% of the gold.
- *Ordinary rule:* the gold price is fixed, so every cent off wages is profit; owners who live elsewhere spend it elsewhere. Local income = wages + local supplies + tax only.
- *Deliberate:* after the war owners offered little more than half of 1898 pay; old rates came back in 1903, but workers stayed too few. Rather than pay enough to draw them [my reading], they brought over 50,000 Chinese on three-year contracts, barred from skilled work and sent home by law. Africans needed a monthly pass. Lung disease was a leading cause of death in Johannesburg.
- *Model:* labour supply at the offered wage; coercion enters only through state law (step 10).

**Company towns** arise where the mine must build the town. Nacozari's owner held the houses, hospital and a profitable store [R 1]. A 1916 survey of 213 US firms housed 34% of their workers [R 13]. A lone store can overcharge by up to the cost of reaching the next one (27). One study found US coal miners were seldom in debt to it [R 13].

**After closure.** The town keeps what does not depend on the mine: farms, junction, county seat. Cripple Creek: 10,147 people (1900), 6,206, then 2,325 (1920) [R 11]. Waste stays; the profits have left.

## 5. The Cornish tungsten fault

Report 26 drew 1,560,000 t of tungsten oxide against 13,000 recorded. Three causes:
1. **Unlike things were compared.** It set ore in the *ground* against ore *sold*. One deposit, Hemerdon, holds about 400,000 t [R 14]. So the gap in the ground is fourfold, not a hundredfold, and the truth sits at the draw's 10% mark.
2. **Known is not payable.** Hemerdon was found in 1867 and opened only in the war. My cost test also shuts 55% of drawn veins at an unchecked price of $770 a tonne [K].
3. **Small markets.** For copper a region cannot move the price; for tungsten it can. World demand in 1912: gap.

**The barren chance.** Report 26's own clustering law already contains it. If deposits thin as distance^-0.83, a permissive block L km wide holds any with chance about `(L/1000)^0.83` [C]: 15% at 100 km, 45% at 380 km. Draw presence first, then the count. Check: an average petroleum province (about 460 km wide [K]) gives 52%; the record is 43%. Loose support only: it assumes gold and silver's pattern for all, and that no 1,000 km block is empty.
Also, twice the map detail shrinks permissive ground to 29% (porphyry copper) or 50% (massive sulphide) [R 15]: coarse rock maps overdraw.

**Result:** the barren chance corrects the average world, not Cornwall, which is not barren. Hemerdon is large and lean, so rich tungsten veins remain overdrawn.

## 6. Aetherstone as an ordinary ore

No new premise. Tonnes, grade (GJ per tonne) and thickness from report 26, cost from A, life from D, all energy sold (generous). Share of drawn deposits worth opening [C]:

| Paid per GJ of ore | Like | Rock 100 million years | 1,000 | 3,000 |
|---|---|---|---|---|
| $0.10 | coal | 0 | 0 | 0 |
| $1 | motor spirit | 0 | 0.4% | 6% |
| $10 | | 0.4% | 35% | 72% |
| $22 | electricity at 8 c/kWh | 3% | 63% | 89% |

A median billion-year ore needs about $10 per GJ. **As plain fuel aetherstone never pays.** It lives on dear uses: light, small motors, and what only lumen does. Young-rock worlds have almost none; old shields have mines; cheap electricity closes them. Aetherworks losses (30) raise every price needed. For a wider industry, report 26's charge would have to change, not these costs.

## 7. How to compute it

Per year, per known deposit: delivered price - carriage - A = m; try L from 1 to 100 in D; open if positive; else keep, close or reopen by E. A few thousand deposits x 60 years takes under a second (not timed). Oil: one array per well-year class. Quarries: nearest supplier on the cost grid. Decide on past average prices, not foresight: that creates boom and bust. Rivals do too: British tin fell from about 10,000 t to 4,336 (1900) as the Straits rose to 46,795 [R 7].

## 8. Today's engine

`12-hover/src/engine/engine.mjs`: ore falls to 78% each epoch everywhere (2949), whatever the price. Discoveries come at a typed chance (2929). A concession takes a typed half of income (3068). No tonnes or costs.

## 9. Weak points

- Costs are mostly American, from one author; the width rule rests on two points.
- **Gaps:** pipeline cost; dry-hole share; wells' running cost; tungsten price and demand; brickworks; hydraulic cost; ground sinking over coal; search effort; Rand death rates; local share of supplies; store prices.
- Report 26's 850,000 t of Cornish tin may be black tin (ore concentrate): [16] lists 798,696 t black, 457,969 white.
- My own choices, not measured: quarry use, spread of vein widths and tungsten grades, 7% interest, $20,000 for shaft and search.
- Left out on purpose: chemical, explosive and radioactive detail.

## 10. Sources

1 [Finlay, Cost of Mining, 1910](https://archive.org/details/costofminingexhi00finluoft), [1920 edition](https://archive.org/details/costofminingdisc00finluoft); 2 [Hoover, Principles of Mining, 1909](https://archive.org/details/principlesofmini00hoovuoft); 3 [Manual for the Oil and Gas Industry, 1920](https://archive.org/details/manualforoilgasi00unitrich); 4 [Petroleum Resources of the US, 1916](https://archive.org/details/petroleumresourc00requ); 5 [Gillette, Rock Excavation, 1916](https://archive.org/details/handbookofrockex00gillrich); 6 [Dredging for Gold in California, 1907](https://archive.org/details/dredgingforgoldi00weatuoft); 7 Britannica 1911: [Petroleum](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Petroleum), [Gold](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Gold), [Tin](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Tin), [Transvaal](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Transvaal), [Johannesburg](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Johannesburg); 8 [Rickard, Flotation, 1916](https://archive.org/details/flotationprocess00rickrich); 9 Bureau of Mines [61](https://archive.org/details/pub_usgov-bmines-technical-paper_0061), [129](https://archive.org/details/pub_usgov-bmines-technical-paper_0129); 10 [Long 2009, abstract](https://www.usgs.gov/publications/a-test-and-re-estimation-taylors-empirical-capacity-reserve-relationship), [Taylor's form, search extract only](https://pubs.usgs.gov/of/2000/0349/report.pdf); 11 [Cripple Creek](https://en.wikipedia.org/wiki/Cripple_Creek,_Colorado); 12 [Hydraulic mining](https://en.wikipedia.org/wiki/Hydraulic_mining); 13 [Company town](https://en.wikipedia.org/wiki/Company_town); 14 [Hemerdon](https://en.wikipedia.org/wiki/Hemerdon_Mine); 15 [Map scale, abstract](https://www.usgs.gov/publications/map-scale-effects-estimating-number-undiscovered-mineral-deposits); 16 [Cornwall and Devon](https://en.wikipedia.org/wiki/Mining_in_Cornwall_and_Devon)
