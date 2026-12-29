# 30. Energy supply: which places get wired

[R] read in the source, [D] my calculation from it, [I] inference, [K] general knowledge, not checked. Money is US dollars and cents of about 1908 to 1916.

**Main finding.** No threshold is needed. A place is wired when the yearly saving over its cheapest other energy exceeds the yearly charge on the line.

## 1. The relationships

**A. Cost at the works** (cents per kWh)
`c = O(K) x (LF/0.2)^-0.25 + 100 x a x k / (8760 x LF)`
K = capacity in kW; LF = load factor (average over peak load); a = yearly charge on capital; k = capital per kW.
- `O(K) = 5.76 x K^-0.168`, fitted [D] to 13 size classes of British steam stations, 1911 (R2 0.91). Fuel (K^-0.145 alone) scales with local coal price, wages with the local wage.
- Below 250 kW the fit is an extrapolation and too cheap: it gives 3 to 4 cents, where 20 small Wisconsin utilities averaged 5.42 [R].

**B. The line.** Kelvin's law: the best wire is the one whose yearly capital charge equals the yearly cost of the energy it wastes. So volts lost per km depend only on copper and energy prices, not load [R]. At Still's 1913 prices:
`loss per km = 3.73% / kV` [D], so 0.17% at 22 kV and 0.03% at 110 kV. It reproduces his 193 km example (9%). Voltage: `kV = 5.5 x sqrt(miles + hp/200)`, his rule of thumb.

**C. Build test**
`E x (c_rival - c_works / (1 - loss)) > a x (line x km + substation)`
E = kWh a year. Break-even distance makes the sides equal. A shared line counts the E of every place beyond it.

**D. Demand.** `Q = Q0 x (p/p0)^-0.7 x (y/y0)^2.5` per head for light, using the UK estimates for 1910 [R]. So rich towns light first. Motors: a workshop switches when power costs less than its own engine (table).

**E. Price.** Lighting demand is inelastic by 1910, so a monopoly would raise its price until gas, oil or an own engine stops it. Price = the rival's cost, unless a public owner sells at cost [I from D].

**F. Growth and merging** (Hughes's story [K]). Large works need varied customers, because their peaks do not coincide. In an Illinois plan, separate peaks of 305 MW made a joint peak of 225, and 437.5 MW of small plant at $100 a kW became 270 at $75 [R]. That saves about $5.60 a year per kW of old plant [D]. Two 500 kW islands could thus justify at most about 40 km of joining line. Schultz and others grow realistic grids this way: cheapest tree first, extra links later [R].

## 2. The constants

Measured unless marked.

| Name | Value | Place, year | Source |
|---|---|---|---|
| Operating cost, 250 / 1,000 / 10,000 / 50,000 kW | 2.86 / 1.78 / 1.12 / 0.92 c per kWh sold | Britain 1911 | 1 |
| Coal burnt | 1.08 kg per kWh (95 MW); 3.3 (575 kW) [D] | New York 1908; Massachusetts about 1911 | 1 |
| Steam plant capital | $75 to $100 per kW; range $55 to $150 | US 1913 | 2, 3 |
| Water plant capital | $100 to $300 per kW; energy 0.35 to 1.05 c | US | 1 |
| Yearly charge a | 10.5% works (interest 5%); 12 to 13% lines (interest 7%) | US | 1 |
| Load factor | small lighting town under 20%; with motors 30 to 35%; big mixed city 40 to 45% | US | 3 |
| 22 kV wood pole line | $1,182 per km, clearing included | US 1913 | 4 |
| Steel tower line | $2,852 per km | US 1913 | 4 |
| Farm line | $186 per km | Indiana 1915 | 1 |
| Substation, 45 to 150 kW | $29 to $12 per kW | US 1915 | 1 |
| To serve one house | $30 share of street line, $20 service and meter; $12.10 a year with billing | California | 1 |
| Usual house price | about 8 c per kWh | US | 1 |
| Own steam engine, 10 / 20 / 80 hp | 7.6 / 5.7 / 3.7 c per kWh of shaft work [D], coal $4 | US 1908 | 1 |
| Light parity with gas at $1 per 1,000 cu ft | electricity at 3.3 to 4.2 c [D] | US 1914 | 1 |
| Light used per head | 255,000 lumen-hours, about 28 kWh in tungsten lamps [D] | UK 1900 | 5 |
| Rail freight | step 6; I use 0.51 c per t-km [K] | US | gap |

**Rivals.** Gas light cost about half as much as electric [R], so gas towns wire for motors and trams first. Gas mains cost $950 to $1,230 per km, so they need dense streets. Oil lamps need no network and take the rest.

**Coal train or wire?** Wire replaces coal haulage only above about 26 GWh a year on wood poles, 62 on steel [D, unchecked freight rate]. So coal goes by rail; wires serve water power and roadless mines.

**Water power** travels by wire or is used at the fall. At about 0.17 c per kWh for steady use ($11.25 per hp-year, Norway) [D], it draws electrochemistry to itself.

**Ownership.** British municipal and private suppliers cost nearly the same once size and density are allowed for (source 7, abstract only). So ownership changes three inputs, not efficiency:
- interest rate paid;
- price (cost, or the rival's cost);
- area and term: a franchise stops at the town limit and expires (Britain: 21 years in 1882, 42 from 1888; effect disputed).

## 3. Lumen: the same equations

| Premise (least set) | Real analogue, measured | What it decides |
|---|---|---|
| 1. Energy per tonne of pure aetherstone | Good steam coal, 32.6 GJ/t (14,000 Btu/lb) | reach of ore by rail |
| 2. Share that becomes lumen; best plant size | Steam-electric: 10% in the best plant [D]. Gas from coal: about 22% [D, London 1913]. Size: equation A | lumen price; few or many works |
| 3. Loss per km | Same as copper line, equation B | trunk length |
| 4. Canister energy per kg | Lead battery, 35 to 40 Wh/kg (modern figure) | who gets lamps |
| 5. What only lumen does: **it can be stored cheaply at the works** | Gasholder | load factor |

Ore grade is not a premise: draw it from a real ore-grade distribution (step 5). Low grade puts works at the mine, high grade at the market (weight loss).

**Premise 5 matters most.** Without it, lumen is simply electricity. Storage lets a works run steadily: at 10,000 kW, load factor 0.9 instead of 0.35 cuts cost from 1.32 to 0.94 c [D]. At 115 kW (from 0.2) it cuts 3.19 to 1.91. Small works gain more, so storable lumen gives more islands and shorter lines. Demand for healing, wards or lift is a **gap**, not a number to type in.

**Canister or line?** By rail, with empties returned, a battery-like canister costs about 0.03 c per kWh-km; by wagon about 0.9 (at an unchecked 15.8 c per t-km). A 22 kV line beats rail canisters above roughly 490,000 kWh a year, and wagons above 16,000 [D]. So small rail towns get canisters, roadless mines get lines.

**Sharing the market.** Each use in each place takes the cheapest delivered carrier. Expect [I]: coal engines in large works on rail; gas in dense streets near coal; oil for scattered users; water power in steep wet land; lumen near ore and far from coal, for small motors and uses only it can do.

**Does electricity exist beside lumen?** Telegraph, telephone, wireless and car ignition all need it, so the physics is known.
- **Yes (recommended).** Two wire systems compete. Ore-poor worlds are electric; lumen's price is capped by electricity.
- **No.** Water power stays at the fall, aluminium-like trades too. Gas and steam last longer. Lumen earns more, so more works are built. The world must then explain why nobody built a dynamo.

The equations are the same either way.

## 4. Inputs and outputs

**In:** water power by site, kW by month (3); ore, coal, oil by site and grade (5); slope, land cover, freight cost (6); wages, incomes, loads, interest (7, 8); streets and density (11).
**Out:** works (kW, fuel, owner, year); lines (kV, km, load, loss); delivered price per carrier and place; share of homes served; smoke and blight in tonnes.
**Resolution:** places, 1 km cells, yearly steps.
**Feedback:** cheap power moves mines, mills and wages (7), then load, then lines.

## 5. What emerges: a worked example

**Lake County, Illinois.** Joining small town plants cut production cost from 7.08 to 2.87 c; price fell from 9.4 to 7.7 c; use rose from 40 to 85 kWh a head [R].

Town of 2,600 people, by hand:
1. Load: 2,600 x 40 = 104,000 kWh a year.
2. Saving: 104,000 x (7.08 - 2.87) c = $4,378.
3. Line charge: 12% x $1,182 = $142 per km a year.
4. Break-even: **31 km**. For 1,000 people, 12 km. (A substation takes off about 1 km.)

Towns there lie well inside that [K], so they were joined. The general model (10,000 kW works, 10% losses, substations) gives:

| People | Break-even at 40 kWh | at 85 kWh |
|---|---|---|
| 1,000 | 7 km | 12 km |
| 2,600 | 14 | 24 |
| 25,000 | 70 | 113 |
| Mine, 500 kW, LF 0.3 | 63 | |

**Farms.** $36 a year per mile of line, with 40% of bills left after running costs, needs four farms a mile paying $1.88 a month [D]. Below that density farms stay dark.

**Different worlds.** Wet mountains: early long trunks. Dense coalfield: gas, many small stations, late merging. Rich ore, no coal: lumen islands at mines. Poor, empty plain: dark, with canisters along the railway.

## 6. How to compute it

1. Price every rival, per place and use.
2. Cheapest routes between nearby places (Dijkstra, 1 km cells).
3. Each year, list candidate works, lines, chains and island joins. Rank by return on capital.
4. Build the best while return exceeds interest, updating loads and prices. Ties by place number.
5. Close what no longer covers running cost, and keep the date.

A few hundred places with near-neighbour links should take seconds [I]. Test branches as whole chains, or greedy search misses them.

## 7. What today's engine does

`12-hover/src/engine/engine.mjs`: works are tied to the capital by rule (2424 to 2436); the bar is a typed threshold to the fourth power that eases by 2 each epoch (2435, 3425); score is people x wealth / cost (2447); canister access is a typed decay length, 334 (4298); new works use chosen weights (3462).

## 8. Weak points

- The web search limit was reached. Unread: Hughes, Merz, Klingenberg.
- Costs are mostly American. The British table gives no coal price.
- **Gaps:** oil lamp cost, checked freight rates, battery weight in 1912, gas works running cost by size, output of uses only lumen has.
- The elasticities are national, not town-level.
- Capital per kW by size rests on two points. The fourth-root rule comes from large plants. The 22% for gas ignores the coke sold.
- I took 2.87 c as cost before any new line charge; the source does not say.

## 9. Sources

1. [Gillette and Dana, Mechanical and Electrical Cost Data](https://archive.org/details/handbookofmechan00gill): British station table, Stott and Gorsuch, Webber, Noblesville, Baehr, Wisconsin
2. [US Census, Central Electric Stations 1912](https://archive.org/details/cu31924030113058): Illinois, national totals
3. [Standard Handbook for Electrical Engineers, 1922](https://archive.org/details/StandardHandbookElectricalEngineers)
4. [Still, Overhead Electric Power Transmission, 1913](https://archive.org/details/overheadelectric00stilrich)
5. [Fouquet and Pearson, demand for lighting](https://www.cccep.ac.uk/wp-content/uploads/2015/10/DemLigEEEP2012.pdf)
6. [Schultz, Heitzig, Kurths, growth of grids](https://arxiv.org/pdf/1602.02562)
7. [Millward and Ward 1987, abstract](https://ideas.repec.org/a/oup/oxecpp/v39y1987i4p719-37.html)
8. [Electric Lighting Act 1882](https://en.wikipedia.org/wiki/Electric_Lighting_Act_1882); [Coal gas](https://en.wikipedia.org/wiki/Coal_gas); [Lead battery](https://en.wikipedia.org/wiki/Lead%E2%80%93acid_battery)
