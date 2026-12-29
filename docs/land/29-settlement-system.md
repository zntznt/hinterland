# 29 Settlement system: how the total population and the towns emerge

Marks: **R** = read in the source; **M** = from memory, not reopened; **I** = my inference or calculation.

## 1. The relationships

### What the rival models say

| Model | Predicts | Fit with evidence |
|---|---|---|
| Rosen and Roback spatial equilibrium | People move until wages, rents and amenities balance; fixes totals, says nothing about spacing | Standard and well supported (M) |
| Allen and Arkolakis | Same, plus trade over any geography. One equilibrium if agglomeration + congestion ≤ 0, several are possible above | Location explained 43% of US income variation in 1930, 24% in 2000 (R) |
| Krugman, Fujita | Small differences snowball into core and edge | Explains primacy; outcomes jump (M) |
| Christaller; Hsu 2012 | A hierarchy, because trades need different numbers of customers; Zipf's law if scale economies are spread widely enough | Hsu R (abstract only) |
| Harris and Wilson | Shops grow where takings exceed costs; towns appear or vanish suddenly | M |
| Gravity, Reilly | Trade falls with distance; Reilly: with its square, in proportion to town size | R (encyclopaedia) |
| Radiation (Simini) | Flows from population alone | For commuting, not for shops (M) |
| Random growth (Gibrat, Gabaix) | Zipf's law, but no positions | M |

**Historical tests.**
- US railways: farmland value rose with market access, elasticity 1.1 (R).
- Europe 800 to 1800: water and land routes seeded cities; a rival site within 20 km lowered a place's chance, an existing city 20 to 100 km away raised it (R, draft).
- US portage towns kept their lead long after portage ended (R, abstract).
- Bombed Japanese cities returned to their old rank: land sets the pattern, increasing returns the degree (R, abstract).

### Recommendation: a chain of two

**A. Total population: open region, mobile labour.**

Farm workers per km2 at place i: **F = s V / w** (I, from Cobb-Douglas demand for labour)
- V: farm output value per km2 after transport; w: wage a migrant could earn outside, less the cost of moving; s: labour's share.

Total workers: **L = [F + X + m(y - 1)F] / (1 - m)**. Population = L / a.
- X: jobs paid from outside (mines, works, port, garrison).
- m: share of spending that pays for local services.
- y: income kept per farm worker, divided by w. Rent sent to absent owners lowers y.
- a: workers per inhabitant.

**B. Towns: free entry of services, history, and plants of real size.** This is Harris and Wilson with several trades, each with its own minimum size (Hsu).

For each trade k, takings of town j:

R_j = sum over i of [ E_i n_j g_j d_ij^-b / sum over m of (n_m g_m d_im^-b) ]

- E_i: spending at i on trade k, in workers' pay, by farmers **and** townspeople.
- n_j: workers of that trade in j. d: travel distance; within a town, 2/3 of its radius.
- g_j = P_j^[(e - z(P_j)) (sigma - 1)]: productivity gain less crowding cost.

Workers move in while R_j > n_j, out while R_j < n_j. A trade leaves a town that cannot support one shop, weakest first. Export jobs arrive decade by decade in **plants drawn from the measured size table**.

Step 7 should say where a plant goes. Where it is indifferent, choose a town with chance proportional to its size (Ellison and Glaeser's "dartboard", M). This is where random growth enters.

## 2. The constants

| Name | Value | Place, year | Source | Kind |
|---|---|---|---|---|
| Labour share in farming, s | 0.60 | US, 20th c. | Caselli and Coleman (M) | measured |
| Local service share, m | 0.442 | US 1910 | all workers less farm, mine and factory [1][2] | derived |
| Workers per inhabitant, a | 0.371 Iowa; 0.415 US (US: M) | 1910 | [1]; later from demography | measured |
| Distance exponent, shopping, b | 2 | US 1920s | Reilly [3]; Huff found about 2.7 to 3.2 (M) | measured |
| Trade elasticity, sigma - 1 | 3.8 | India, about 1900 | in [4]; modern work uses 8 [5] | measured |
| Agglomeration, e | 0.045 | modern | mean 0.046, median 0.043, range -0.80 to 0.66 [6]* | measured |
| Crowding cost, z | 0.03 at 100,000 people, 0.08 at Paris size | France, modern | [7] | measured |
| The same two, by long US change | +0.35, -0.34 (other method: +1.5, -1.6) | US 1930 to 2000 | [5], draft | disputed |
| Rail; water; wagon | 0.63; 0.49; 23.1 cents per ton-mile | US 1890 | [4] | measured |
| Each transfer | 50 cents per ton | US 1890 | [4] | measured |
| Factory sizes | 51% have 1 to 5 workers; 0.2% have over 1,000, with 15% of workers | US 1909 | [2] | drawn |
| Service trades | merchants 919,987; smiths about 247,000; physicians 157,966; bankers 71,191; undertakers 20,734; architects 16,613 | US 1910 | [1], Table 15 | measured |

e and z nearly cancel, so access, minimum scale and history set city size, not a "big city bonus" (I).

**Thresholds are derived:** US workers divided by practitioners. A physician needs about 240 workers' custom, an undertaker 1,840.

## 3. Inputs and outputs

| From | Needs |
|---|---|
| 4, 7 | V per km2 on each cell; export jobs X, plants, sites and dates |
| 6 | Travel cost between places, replacing straight-line distance |
| 7 and outside | Outside wage; prices are already in V |
| 10 | Share of rent leaving the region; seats of government |
| Demography | a; how fast migrants really come |

**Passes on:** rural people per km2 (cells of 6 to 12 km); each town's position, population and trades; total; largest-to-second ratio.

**Feedback:** towns create traffic, so step 9 builds lines, which change step 6 and V. Repeat each decade to 1912.

**How history enters:** each decade starts from the last one's towns. A place that began early keeps custom after its first reason has gone.

## 4. What emerges

**Iowa, 1910** (144,000 km2, almost our sheet [12][13]). The test used a plain 483 x 302 km rectangle without rivers.

*Rural density by hand.* Farm output was about $340 million in 1909 (animals, feed sold, dairy, eggs, poultry [12]). Bought animals are not deducted and other crops sold are not added, so this is rough. That is $2,360 per km2. Times 0.60, divided by the Iowa factory wage of $528: **2.7 workers per km2; real 2.46.**

*Total by hand.* 354,499 farm workers and 94,088 mine and factory workers. (354,499 + 94,088) / 0.558 / 0.371 = **2.16 million; real 2,224,771 (3% low).** This tests the multiplier, since farm and export jobs were given.

*Towns by script.* Land filled from the east at the pace of the real censuses, and export jobs grew in step with it (my assumption). Soil varied by 15% (also assumed). Every plant landed by the dartboard. No town count or size was given.

| 1910 | Real | Model, 12 random histories | Same, all at once, no history |
|---|---|---|---|
| Largest town | 86,400 | 28,500 to 61,300 | 16,400 |
| Largest / second | 1.8 | 1.0 to 2.8 | 1.0 |
| Over 25,000 | 8 | 1 to 4 | 0 |
| Over 8,000 | 19 | 19 to 26 | 12 |
| Over 2,500 | 69 | 109 to 127 | 168 |
| Over 1,000 | 183 | 366 to 388 | 422 |
| Over 500 | 395 | 366 to 392 | 432 |
| Share in places over 2,500 | 30.6% | 34 to 36% | - |
| Rank-size slope | -1.10 | -1.39 to -1.67 | - |

**Good:** total, number of centres, number above 8,000. **Poor:** too many towns of 1,000 to 5,000, and the top too small. Likely causes (I): no state capital, no railway junctions, no wholesale trade, equal staffing for all trades.

**Other worlds from the same rules**
- **One port.** All export jobs at one harbour: 471,000 people there, the next town 3,000. Montevideo had 352,000 against 21,000 (report 01). Primacy comes from a single gate, not a rule.
- **Portage.** 500 jobs at an empty spot until 1870, then none. In three trials the site held 5,300, 10,100 and 10,300 people in 1910, against 0, 0 and 1,300 without. Part of this is plants later drawn to it.
- **Bombing.** Halving the largest town's services in 1900, with its export jobs left in place: it returned to exactly its old size.

**Stability.** The same seed gives the same result. Cell size hardly matters: 419, 435 and 439 centres with cells of 12, 8 and 6 km (services only). More iterations changed nothing important.

**Sensitivity.** Exponent 1.5 gives 272 towns over 500; exponent 3 gives 561. Adding a fixed cost per trip worth 3 km gives 169 to 180 (164 to 177 over 1,000, near the real 183). That number is missing.

## 5. How to compute it

1. Cells of about 12 km. Compute F from V and w.
2. For each decade: add new land and new export plants, start from last decade's towns.
3. Repeat about 80 times: takings, then n = n (R/n)^0.7, then close the weakest 20% of shops below minimum size. The 0.7, 20% and 80 are numerical, though the 20% can affect which rival survives.
4. Place each town inside its cell on the best site: ford, harbour, junction, spring (step 6).

Seven decades took 12 to 18 seconds at 12 km while other jobs were running. Grouping far customers into blocks should cut this to a few seconds (not tested). Break ties by cell number and use one seeded generator.

## 6. What today's engine does instead

`12-hover/src/engine/engine.mjs`:
- The number of regions, each with one town, is fixed first (stage 1; comment at 1327).
- Total fixed at 3,800 per region (2250 to 2264).
- Rural people are a random 15 to 60% of the **town** (2226). Cause and effect are reversed.
- Founding growth uses chosen weights 0.5, 0.3, 8, 10, 10 (2221 to 2223).
- Tiers are quotas, 20% and 40% (2283); the capital is "metropolis" by office (2269).
- Traffic already uses distance squared (4415): keep the idea.

All but the last break the rule.

## 7. Weak points

- **Factories cannot be placed by access alone.** With rail freight so cheap, my full trade version gave either none or far too many. Raw materials, power and labour must decide, in step 7.
- Agglomeration estimates are modern and widely spread. No 1912 value found.
- Reilly's exponent is from the 1920s, partly motor age. No horse-age value found. **Gap.**
- Fixed cost of a shopping trip: **gap.**
- Staff per shop is a national average (7.2) used for every trade. **Gap** by trade.
- m is American. A poorer region spends more on food, so m should come from its own income (Engel's law); I did not test this.
- Government, garrisons and temples must come from step 10. They probably explain part of Des Moines.
- Towns just beyond the sheet edge are ignored. Iowa's 1870 population is from memory.
- Several journals refused access; web search ran out. Krugman, Harris and Wilson, Gabaix, Rosen and Roback, Simini, Huff, Ellison and Glaeser, and Caselli and Coleman were not reopened.

## 8. Sources

\* = seen only as a search extract.

1. [US Census 1910, vol. 4, Occupations](https://www2.census.gov/library/publications/decennial/1910/volume-4/volume-4-p2.pdf)
2. [Census abstract 1910, Manufactures](https://www2.census.gov/library/publications/decennial/1910/abstract/1910-abstract-3-manufactures.pdf), Tables 2, 26
3. [Reilly's law](https://en.wikipedia.org/wiki/Reilly%27s_law_of_retail_gravitation)
4. Donaldson and Hornbeck: [2013 paper](https://topcat.aeaweb.org/conference/2014/retrieve.php?pdfid=648) and [2012 draft](https://conference.nber.org/conf_papers/f62593/f62593.pdf) (freight rates)
5. [Allen and Arkolakis, 2013 draft](https://topcat.aeaweb.org/conference/2014/retrieve.php?pdfid=723)
6. Graham and Gibbons 2018 *
7. [Combes, Duranton and Gobillon](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/11/UrbanCost.pdf)
8. [Bosker and Buringh, draft](https://aeaweb.org/conference/2012/retrieve.php?pdfid=203); [final abstract](https://ideas.repec.org/a/eee/juecon/v98y2017icp139-157.html)
9. [Bleakley and Lin](https://ideas.repec.org/a/oup/qjecon/v127y2012i2p587-644.html)
10. [Davis and Weinstein](https://ideas.repec.org/a/aea/aecrev/v92y2002i5p1269-1289.html)
11. [Hsu 2012](https://ink.library.smu.edu.sg/soe_research/1994) *
12. [Census 1910, Supplement for Iowa](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-iowa.pdf)
13. [Iowa places ranked, 1850 to 2000](https://www.iowadatacenter.org/datatables/PlacesAll/plpopranking18502000.pdf)
14. [Allen and Donaldson, path dependence](https://ideas.repec.org/p/nbr/nberwo/28059.html) (abstract)
