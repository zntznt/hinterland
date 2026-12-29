# 36 Investment in transport networks

US dollars, tonnes, km. **R** = read in source [n]; **C** = calculated by me; **K** = from memory, not reopened; **I** = my inference. Web search ran out, so known pages were opened directly.

## 1. The relationships

**A. The test every line must pass** (Webb [1], Wellington [2]):
`return = (new receipts - running cost) / building cost >= interest`

- `receipts = sum of (traffic x rate x km on the builder's own track)`
- `running cost per km = max(two trains a day x cost of a train-km, 0.66 x receipts)`

"New receipts" depends on who decides. This one term creates most of the pattern:

|Builder|Counts|
|---|---|
|Existing company|Gain over its whole system, less what it takes from itself|
|Rival|Receipts on its own km, including traffic taken from others|
|Mine or land owner|Also the cartage saved, or the rise in his land|
|State|All users' savings, at the government's interest rate; defence is a purchase from the budget (step 10)|

A guarantee removes the builder's risk and hands it to the taxpayer.

**B. Forecasting, as really done.** Receipts per head x tributary people, each town shared among its railways by their importance (R [1]). Traffic grows roughly with the *square* of the people joined (R [2]). Planners long chased end-to-end traffic and neglected local trips, though a gravity law was found in Belgium in 1846 (R [3]).

**C. Demand and carriage cost.** `share of produce sent = 1 - cartage / price` (I, from report 27). Land value rose with market access, elasticity 1.1. Without railways US farmland in 1890 would have lost 64% (R [4]).

**D. Free entry sets density.** Rivals enter until receipts per km only just pay. Two checks:
- Iowa, 1867 to 1884: length grew six times, from 1,228 to 7,249 miles, while receipts per mile stayed between about $4,400 and $5,900 (R [2]).
- Ten US regions, 1900: `ln(track per area) = 0.67 ln(receipts per area) + constant`, R2 0.92 (C from [1]).

**E. Route through towns.** Bend the line whenever that raises tributary people per km (R [2]). A station a mile from the centre loses 10% of a town's receipts, 25% in a busy town, and the same share of the rest per further mile (R [2]).

**F. Rivals.** A route up to 10 to 15% longer keeps its share (R [2]), so parallel lines divide through traffic. Casson's planned British network needed 35% less route and 25% less cost than the real one (R, quoted in [3]).

**G. Booms and crashes.** Rule A with moving interest and settlement gives waves. Manias add false forecasts: Parliament authorised £4.5 million a year in 1842-43 and £132 million in 1846 (R [5]); a third was never built (R [6]). US building fell from 12,100 km in 1872 to 2,600 in 1875 (R [7]).

**H. Abandonment.** Building money is sunk. A line failing interest goes bankrupt but keeps running. It closes when receipts fall below running cost and renewals. Few old US roads had escaped receivership or serious trouble (R [1]).

**I. Roads, bridges, ropeways, harbours, canals.** One test: `tonnes x saving per tonne > capital x interest + upkeep`. At 5%, report 27's prices give (C):
- Macadam over earth: 3,600 t a year. **Road class therefore follows from traffic.**
- A 200 m steel road bridge over a ferry: about 12,000 t a year, bridge upkeep left out (gap). Build it where saved detour x traffic, less cost of span, is greatest.
- A harbour: the same test with berth and breakwater as capital. The fixed cost favours one big port; each new inland line shifts trade to the port it reaches cheaply. That is how ports concentrate.

**J. Gauge.** Narrow gauge pays only where it lets the line bend round hills. The gauge itself saves almost nothing in engines or cars (R [2]). Add one transfer per tonne where gauges meet; most lines then copy their neighbour.

**What growth models reproduce**

|Model|Result|
|---|---|
|Louf, Jensen, Barthelemy [8]|Greedy link by link, benefit less cost. Gives hubs with their own districts when the two are of like size; eight real railways lie there (0.20 to 1.56). Trees only, never compared with a map (R)|
|Tero, slime mould|Tokyo-like cost, efficiency and resilience (K)|
|Levinson and others|Review of the field [9] (R, abstract); placement on real maps not checked|
|Fogel|Social saving of a few per cent of US income (K)|
|Donaldson, India [10]|Real income rose where lines came; 40,000 km approved but never built show no such effect (R, abstract)|
|Atack and others [11]|Railways did not raise Midwestern density, but caused over half of its urban growth in the 1850s (R, abstract)|

## 2. The constants

|Name|Value|Place, year|Source|Kind|
|---|---|---|---|---|
|Receipts per head|$10.00; 16.80; 19.46|Iowa 1870; 1880; 1884|[2]|measured|
|Same|$19.67; range 10.39 to 35.05|US and regions 1900|[1]|measured|
|Same|$29.91|US 1910|[1]|measured|
|Freight share of receipts|72%|Upper Midwest 1900|[1]|measured|
|Mean freight haul; mean passenger trip|231 km; 52 km|Upper Midwest 1900|[1]|measured|
|Cost per train-km|$0.93|US 1910|[1]|measured|
|Running cost over receipts|0.66|US 1910, per train-mile|[1], C|measured|
|Least service|2 trains a working day||I|**gap**|
|Building, easy country|$14,000 a km|US|27|measured|
|Railway bonds|10.3% 1857; 7.9 1870; 5.6 1880; 3.9 1900|US|[12]|measured|
|Shares|7.4%|US 1870-1913|28|measured|

## 3. Inputs and outputs

**Needs, each year:** produce and people per cell (steps 4, 7, 8); mines and works with dates (5, 7); carrying and building cost per cell (6); interest, prices, outside railheads (outside); who owns land and who votes budgets (10).

**Gives:** each line with route, builder, year, traffic, receipts, state (paying, bankrupt, closed); road class; bridges; port shares; new carrying cost per cell; annual guarantee bill; list of places not served.

**Feedback:** step 6 yearly; farms and towns each decade; guarantees feed debt, and debt feeds interest.

## 4. What emerges

**By hand, Iowa 1884.** $35.7 million of receipts x 0.34, over $14,000 x 6.3% a km, gives 13,800 km if the *average* line only just pays. Real: 11,700 (C).

**By script: Iowa, 1856 to 1911.** Given: real people by county and town, interest (half bonds, half shares), seven Mississippi railheads, trade from Nebraska. Not given: any length, line or number of companies. Compared with Atack's dated map [15] and Wellington's mileages.

|Length, model / real|1865|1870|1875|1880|1890|1900|1911|
|---|---|---|---|---|---|---|---|
|Companies only|2.84|1.21|0.96|0.82|0.57|0.62|0.78|
|Landowners pay their whole gain|6.39|2.35|1.85|1.65|1.07|1.15|1.25|

|Position|Companies|With landowners|Chance or baseline|
|---|---|---|---|
|1872 map: model track within 8 km of real|71%|69%|58%|
|County density, rank correlation, 1872|0.55|0.57|**0.72 from population alone**|
|Same, 1911|0.39|0.42|**0.52 from population alone**|
|Towns over 1,000 served, 1911 (real 181 of 182)|133|182||
|Year each town was reached, rank correlation|0.28|0.49||

**Plainly:** the *amount* of railway emerges within about a quarter by 1911, and the real figure lies between the two builders. The *positions* are weak: a little better than chance, worse than spreading track by population. It does **not** reproduce Iowa's map. Early growth is much too fast, since capital and labour are unlimited; 1880 to 1900 is too slow for companies alone. Iowa's coal, Minnesota and Missouri were left out.

I first sent all freight to Chicago; the 1872 county correlation was only 0.34. Using the measured mean haul was a correction made *after* seeing that, so it is not a blind success.

**Also emergent:** 13 companies; trunks doubled for through trade; 29% of track earning less than its running cost and 47% less than interest, drained by rivals.

### Who gains, who pays, who is passed by

**The rule.** At $14,000 a km and 6%, a line is worth building for *society* at about 11,000 t a year, because each tonne-km saves 12 cents of cartage. A *company* charging the average half cent needs about 475,000 t (C). A thin line may charge more, so the true gap is smaller. Places between those figures would gain from a railway and never get one, though nobody intends it. In the test 49 towns of over 1,000 people went unserved, until landowners could pay.

- **Passed by.** Swedish towns reached first grew at others' expense, and the gap never closed (R, abstract [16]). Prussia: a station meant faster growth (R, abstract [17]). Colonial lines in Africa fixed where cities stand even after the lines collapsed (R, abstract [18]). *Counter-case, Iowa (C from [15] and town censuses):* towns of 300 to 1,500 people without a line in 1872 grew as much to 1910 (1.81 times) as those with one (1.82), since nearly all got one soon. **Being late costs little where the network fills in, and lasts where it does not.** Railways also punished towns: a dispute over about $50,000 of town aid sent one line two or three miles past Springfield, Ohio (R [2]).
- **Land.** US railways were granted 520,000 km2 by the nation and 210,000 by the states (R [13]), land first taken from its peoples. Eastern Iowa, 24,000 km2, was ceded after the Black Hawk War for $640,000, $27 a km2 (R [19]). Near a new line, whoever holds title takes the gain; tenants and the expelled do not (I).
- **Rates.** Where railways competed, long hauls were cheap; the small farmer with one railway paid more. Iowa was among the states that passed laws on this (R [20]), and Congress banned it in 1887 (R [21]). A New York inquiry found rebates on at least half of two railways' long-haul traffic, much of it Standard Oil's (R [22]). Rule: charge what the customer cannot avoid.
- **Forced and unpaid work.** Most US states let rural people pay road tax in labour, while towns paid cash (R [23]). France kept three days a year (R [24]). French West Africa built roads by forced labour, and whole villages fled (R [25]). The Congo-Ocean railway (1921 to 1934, after our date) cost over 17,000 workers' lives (R [26]); several thousand Indian labourers died on the Uganda line (R [27]).
- **Guarantees.** Turkey pledged the *tithes* of the districts crossed, paid to the companies before the treasury saw them (R [28]). Peasants carried the risk, foreign holders the safe income. India promised 5% and free land (R [14]), at its taxpayers' risk (I).

In the model these are results: compute served, unserved, rate paid, and guarantee per taxpayer. Forced labour appears only if step 10 gives a state that power and too little cash.

## 5. How to compute it

Each year:
1. Update people, produce, mines, prices, interest.
2. One Dijkstra outward from ports and railheads over cart and rail layers: each cell's cheapest way, then traffic and receipts on each link.
3. Propose lines from the whole network, each company's track, each gate and mine. A second Dijkstra charges building cost less the custom picked up, so lines bend through towns. Keep the best few, and the best over 60, 120 and 240 km.
4. For each, lay it, repeat step 2, and compute the return for every possible builder.
5. Build the best if it beats interest. Repeat until none does.
6. Then apply test I to roads, bridges, ropeways and harbours; test H to old lines.

**Running time** (JavaScript, 144,000 km2, 56 years, busy machine): companies only 9 s at 8 km cells, 17 s at 6 km (earlier freight version). With landowners 78 to 147 s, too slow. Keeping old returns and re-testing only lines near the last one built should cut this greatly (not tested).

## 6. What today's engine does

- `engine.mjs` 4414: traffic = population x population / distance squared. Keep the idea.
- 4428 to 4430: road classes are quotas, 20% and 40%. 2061: at most two ports. 2010: roads are built before history starts.
- The engine has no railways. `rails.mjs` 90 draws them along "highway" links and skips any that closes a loop. No cost, receipts, builder, date or failure exists: the cause of the owner's complaint.

## 7. Weak points

- **Grid still matters:** 10,200 km at 8 km cells, 13,000 at 6 km. More candidates: 11,200. This breaks the brief's rule and must be solved first.
- **How much of their gain landowners can really pay** decides length and towns served. Not measured: **gap**. It should come from step 10 (local tax powers, size of holdings).
- Population was given, and already contains the railways' effect. Receipts per head came partly from Iowa itself.
- One building cost throughout; flat ground; no terminal charge, coal, seasons or limit on yearly building.
- State strategy, gauge, ports, roads, bridges and abandonment were *not* tested, only derived.
- Not opened: Fogel, Tero, Casson, Levinson's simulations. No data on motor lorries, ropeway traffic, harbour cost or airship lines.
- Iowa is one easy, rich, private case. State-built Victoria or Uruguay should be next.

## 8. Sources

1 [Webb, Economics of Railroad Construction, 1912](https://archive.org/details/economicsofrailr01webb), ch. 2, 5 · 2 [Wellington, Location of Railways](https://archive.org/details/economictheoryl08wellgoog), ch. 3, 4, 7, 21, 22 · 3 [Odlyzko, gravity models](https://journals.openedition.org/oeconomia/1684) · 4 [Donaldson and Hornbeck](https://www.nber.org/papers/w19213), abstract · 5 [EB 1911, Railways](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Railways) · 6 [Railway Mania](https://en.wikipedia.org/wiki/Railway_Mania) · 7 [Panic of 1873](https://en.wikipedia.org/wiki/Panic_of_1873) · 8 [Louf and others](https://arxiv.org/abs/1305.3282) · 9 [Xie and Levinson](https://ideas.repec.org/a/kap/netspa/v9y2009i3p291-307.html) · 10 [Donaldson](https://www.nber.org/papers/w16487) · 11 [Atack and others](https://www.nber.org/papers/w14640) · 12 [FRED, railway bonds](https://fred.stlouisfed.org/series/M1319AUSM156NNBR) · 13 [Land grants](https://en.wikipedia.org/wiki/Railroad_land_grants_in_the_United_States) · 14 [Rail in India](https://en.wikipedia.org/wiki/History_of_rail_transport_in_India) · 15 [Atack, dated US railway map](https://my.vanderbilt.edu/jeremyatack/data-downloads/); [Iowa counties](https://www.iowadatacenter.org/datatables/CountyAll/copopulation18502000.pdf), [towns](https://www.iowadatacenter.org/datatables/PlacesAll/plpopranking18502000.pdf) · 16 [Berger and Enflo](https://ideas.repec.org/a/eee/juecon/v98y2017icp124-138.html) · 17 [Hornung](https://ideas.repec.org/a/bla/jeurec/v13y2015i4p699-736.html) · 18 [Jedwab and Moradi](https://ideas.repec.org/a/tpr/restat/v98y2016i2p268-284.html) · 19 [Black Hawk Purchase](https://en.wikipedia.org/wiki/Black_Hawk_Purchase) · 20 [Granger Laws](https://en.wikipedia.org/wiki/Granger_Laws) · 21 [Interstate Commerce Act](https://en.wikipedia.org/wiki/Interstate_Commerce_Act_of_1887) · 22 [Standard Oil](https://en.wikipedia.org/wiki/Standard_Oil) · 23 [Baker, Roads, 1913](https://distantreader.org/stacks/trust/uc2/uc2_ark+=13960=t3st7ft38.txt) · 24 [Corvée](https://en.wikipedia.org/wiki/Corvée) · 25 [Indigénat](https://en.wikipedia.org/wiki/Indigénat) · 26 [Congo-Ocean](https://en.wikipedia.org/wiki/Congo–Ocean_Railway) · 27 [Uganda Railway](https://en.wikipedia.org/wiki/Uganda_Railway) · 28 [EB 1911, Turkey](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Turkey)
