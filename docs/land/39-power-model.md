# 39 Power, ownership and conflict

**R** = read in source [n]. **C** = my calculation from R. **I** = inferred. **K** = general knowledge, unchecked. Dollars of about 1912. Social science is weak here: these are tendencies, not laws. How wealth and income spread apart is report 44's subject.

## 1. The relationships

**A. The capital.** Among towns existing when the state was founded, cost of town j:
`cost_j = sum over places i of (people_i x travel time_ij) / people`
Capitals stand near the minimum, not at it (test in section 4). So rank towns by cost and **draw** the capital's rank from the measured distribution. It then stays put (I).

**B. Lesser seats.** Stephan: districts are sized to waste the least time in travel and administration, so area falls as density to the power 2/3 [1] (R). My fit to 48 US states, 1910 (C, R2 0.82, typical error a factor of 1.5):
`seats = exp(-10.2) x people^0.56 x km2^0.53`
Place each next seat where it saves most travel time.

**C. Reach of the state.** Boulding: strength falls with distance; he gave no measured rate. Best test: Africa, 1966 to 2016, the same places over time, h = hours to the capital [2] (R):
- Children with primary schooling, points: `-2.67 ln(1+h)` national, `-1.25 ln(1+h)` regional capital.
- Infant deaths per 100: `+0.88 ln(1+h)` national; regional not significant.

The first hours matter most, so railways extend the state (I). Groups 10% harder to reach had 1.8% more armed groups and 1.3% more battles with the state [3] (R).

**D. Revenue.** 52 countries and colonies, about 1912 (C from [4], R2 0.73):
`revenue per head = 1.11 x (exports per head)^0.71`
Income per head alone explains less (R2 0.53, 42 countries) and adds nothing significant once exports are known. States tax what passes a gate. A dependency raised about 26% less at equal exports (not significant).
**Where the state collects:** where a district's yield exceeds an official's pay and travel (I). Thin, poor, distant land is therefore left alone, or taxed through a chief, landlord or company.
**Legibility** (Scott, K): it taxes what it can count: ports, stills, mines, titled land.

**E. Who is taxed, who decides.** Customs and excise fall on spending. With food shares from report 28, they take a larger part of a poor income. A flat hut tax ignores income and forces people to seek wages. Voting weight decides which tax is chosen (I).

**F. Who owns.** I found no measured equation. Usable rule (I, from asset pricing): the buyer who pays most gets it, `price = yearly profit / that buyer's cost of capital`. A mine earning $100,000 is worth $1.56 million to a buyer content with 6.4%, and $0.63 million to one needing 16% (report 28). **Cheap foreign money buys the mine without any plot.** Two exceptions:
- *Title.* Land held by custom has no seller on paper and can be granted away.
- *State ownership.* The state builds or buys where a line's wider gain exceeds interest but fares do not (I).

**G. Income leaving.** `leaving = foreign share x (profit + rent) + interest owed abroad`. This gives report 29 its y.

**H. Debt.** `interest = debt x (safe rate + spread)`, spread from report 28, equation D. Default comes when interest due exceeds revenue less unavoidable spending and nobody will lend more (I). Foreign control may follow: creditors take named revenues, chiefly customs and monopolies. Afterwards the chance of default on new loans fell over 60% and spreads about 8 points [5] (R, abstract).

**I. Ceiling on inequality.** `highest Gini = (a - 1) / a`, a = mean income / subsistence [6] (R). Use as a check only.

**J. Civil war.** 1,373 country-years, 44 countries, 1870 to 1913 (C from [7, 8, 9]):
`chance a year = 1 / (1 + exp(-(4.12 - 1.16 ln income + 0.13 ln population)))`
(2011 dollars; thousands of people.) Income is clearly significant, but the fit is poor (McFadden 0.06): it gives odds, never dates.
**Bad years.** Africa, 1981 to 1999: a fall of 5 points in growth raised the chance of conflict the next year by over 12 points [10] (R). China, 1470 to 1900: drought raised peasant revolts by about 10%; a new hardy crop weakened this [11] (R, abstract). Across 55 studies, rainfall shocks add 3.5% per standard deviation, heat 11.3% [12] (R, abstract).
Roll the yearly chance, moved by harvest and price shocks.

**K. Strikes.** Worth it if `raise x contract days > wage x days lost` (I). US soft coal, 1912: 35 days lost a striker, 223 worked a year [4]. On a two-year contract the break-even raise is 7.8% (C).

**L. Feedback to growth.** War, default and weak exports raise interest (report 28: +0.64, +3.49 points); dearer money builds less in step 9. Besley and Persson: common purposes, stability and wide representation build tax capacity [13] (R, abstract). A separate "institutions" bonus would count this twice.

## 2. The constants

| Name | Value | Place, year | Source | Kind |
|---|---|---|---|---|
| Capital's rank among sites | median 12th percentile, mean 16th; 45% in best tenth, 77% in best quarter | 44 US states, 1910 | C [14] | drawn |
| Revenue per head | UK 20.1, France 23.1, Italy 15.1, Russia 10.9, Mexico 4.3, India 1.2, China 0.6 | c. 1912 | [4] R | check |
| Interest / revenue | median 19%, quartiles 11 and 26%, top 50% | 50 states | C [4] | check |
| Debt / revenue | median 3.7 years, quartiles 2.3 and 5.6 | same | C [4] | drawn at start |
| UK taxes | customs 22%, excise 25%, income and super-tax 29%, estates 16% | 1912-13 | C [15] | measured |
| US duties | 40% on taxed goods, 18% on all; $3.15 a head | 1912 | [4] R, C | measured |
| Hut tax | 14 shillings a hut (Natal, 1857) | | [16] R | measured |
| Soldiers per 1,000 people | median 6.1, quartiles 2.9 and 9.9 | 42 states, 1912 | C [7] | drawn |
| Civil war starts | 3.0% of country-years; 6.6, 3.3, 0.4% in the poorest, middle, richest third | 1870 to 1913 | C [7, 8, 9] | measured |
| Length | median: touches 2 calendar years | same | C [8] | drawn |
| Entering a war between states | 3.0% of country-years | same | C [7, 8] | drawn |
| Coal miners on strike | mean 34% in even years, 6% in odd | US 1902 to 1912 (1909 missing) | C [4] | measured |
| British strikes | 1.46 million workers, 40.9 million days; then 0.66 and 9.8 | 1912; 1913 | [15] R | check |
| Gini / its ceiling | mean 77%, range 48 to 113% | 28 societies, to 1947 | [6] R | check |
| Vote weight | richest 4.4% of voters chose as many electors as the poorest 79.8%: 18 to 1 | Prussia, 1913 | [17] R, C | drawn as law |

The even-year peaks fit two-year wage agreements lapsing (I). **Strikes follow contracts, not dice.**

**Export surplus.** Exports not matched by imports, 32 primary exporters (C [4]): median 20%, quartiles 1 and 32%; Mexico 35, India 33, Egypt 25, Bolivia 45, South Africa 42. It is a rough floor for income leaving, since new foreign loans hide some of it.

**How it was done, as history**
- *Land.* Mexico's survey companies kept a third of the "unoccupied" land they mapped; most villages had lost land by 1910 (an encyclopaedia says 95%, doubtful) [18]. South Africa's 1913 act left Black people less than a tenth of the country [19].
- *Forced labour.* In 1898 Alabama drew 73% of state revenue from leasing convicts, many held under vagrancy laws aimed at Black people [20].
- *Company towns.* At Pullman pay fell about 25% in 1893 to 1894; rents did not [21].
- *Creditors.* The Ottoman debt office grew to 9,000 staff, more than the finance ministry [22]. Greece's took salt, oil, matches, tobacco tax, stamps and Piraeus customs [23].
- *Revolt.* Romania, 1907: large owners held over half the arable land, rents were rising, and one lessee held about 75% of it in three counties. Officially 419 died; the popular figure of 10,000 is unproven [24].
- *Railways.* Prussia bought its main lines from 1879, Italy in 1905, Japan 4,525 km in 1906 to 1907 [25].

## 3. Inputs and outputs

| From step | Needs |
|---|---|
| 6 | travel hours between places, by year |
| 7 | exports, profits, rents, income per head |
| 8 | people per cell; towns with founding dates |
| 2, 7 | harvest and price shocks |
| Report 28 | safe rate, spread, flag |

**Passes on:** capital and seats; officials and soldiers (jobs for step 8); hours to each seat; revenue, tax by source, debt, interest; owner of each large asset; share of income leaving; events with cause, date, dead and cost. Yearly, by district; reach by cell.

**Feedback:** exports raise revenue and cheapen loans, which build railways, which extend reach and exports. A price fall runs it backwards.

**Must be drawn:** flag (empire or independent), founding date, past default, opening debt, voting law, land law, who held land before, share held by the church. Nothing earlier in the chain yields them.

**The four powers.** Crown: B to D. Magnates: whoever F makes owner. Dominion: cheap foreign capital (F), lender (H), or ruler by the drawn flag. Church: land and tithe. A tithe took a tenth of farm output in Mexico until 1833 [26]. Where two overlap, show both.

**Borders and garrisons.** The outer border is drawn. Inner ones follow least travel time to a seat. Soldiers come from revenue, and stood mostly at capitals, ports, frontiers and railway junctions (K).

## 4. What emerges

**Test: do capitals stand where equation A says?** US counties of 1910, modern boundaries, straight-line distance, 44 states with 10 or more counties.

| | Result |
|---|---|
| Capital's percentile, 0 best, chance 50 | median 12, mean 16 (7.8 standard errors from chance) |
| Weighted by land, not people | median 22 |
| Largest county instead | median 22 |
| Extra distance over the best site | median 7%; a middling site has 35% |
| Capital in the largest county | 13 of 44 |

Nearly exact: Colorado, Missouri, Indiana. Des Moines: 4th percentile. Failures: Illinois, New York, New Jersey, Florida, South Dakota, Wyoming. New York's people shifted after Albany was chosen (K), so use the population **of the founding year**. **Being capital does not make a town largest:** drop the engine's rule.

**Stephan's test.** My slope is -0.51 (standard error 0.04), not -0.67. The direction holds, the exact theory does not. Iowa: formula 74 seats, real 99, each about 22 km in radius.

**Revenue by hand.** Argentina: 1.11 x 53.28^0.71 = $18.7; real 16.7. Mexico: $5.6; real 4.3.

**Civil war by hand.** For 3 million people: 5.6% a year at income 1,000, 2.6% at 2,000, 1.2% at 4,000. Over 40 years a poor state probably sees one, a rich one probably not.

**Different worlds.** *Rich port, foreign mines:* ample customs, strong coast, weak interior, much income paid away. *Farm region with many owners:* less revenue at the gate, little leaving, cheap loans. *Indebted one-crop state:* a price fall brings default and foreign collectors. Nobody intends the interior's lack of schools: officials cost more there than the district yields.

## 5. How to compute it

1. One shortest-time walk from each candidate town; choose the capital by A.
2. Add seats one by one until B's number (a few hundred walks at 4 ms, about a second).
3. Each year: exports, revenue, interest, budget, reach, yearly odds, events.
4. Auction each new mine, works or line once, by F. Keep the owner until sale, default or seizure.

One seeded stream per event type and year.

## 6. What today's engine does

`engine.mjs`: capital by fertility and ruggedness (1943 to 1951); three exponential reaches with typed lengths and an outright winner (2695 to 2722, bars at 140 to 141); fixed tolls (2761 to 2779); a coin for the Dominion (2888); revolt over a drawn bar, once (2863, 4094 to 4190). Keep least-cost reach, holdings, interest that leaves with the ore, and the event ledger.

## 7. Weak points

- C is modern Africa, not 1912. It measures schools and deaths, not tax or force.
- B and the capital test are American, where many seats were chosen by law. Old kingdoms may differ. B mixes modern land areas with 1910 people.
- D: exports and revenue cause each other. Some federal states are missing or understated.
- J uses whole countries. A region inside one shares its wars; its own rate is a **gap**.
- J and D were fitted by me and not tested on other data.
- **Gaps:** banditry rates; share of land held by church, state and foreigners; customs share of poor states; cost of collecting; size of trade loss from war or occupation; how often default led to control; police numbers.
- Colonial Origins credits institutions with three quarters of income gaps between former colonies [27] (abstract); its data are disputed (K). Do not use it.
- Scott, Herbst, Tilly and Boulding's own book were not read here. Web search ran out; NBER refused access.

## 8. Sources

1. [Stephan 1979](https://www.gwern.net/doc/sociology/technology/1979-stephan.pdf)
2. [Müller-Crepon, State Reach](https://ora.ox.ac.uk/objects/uuid:a2154a9f-fcc2-48ae-a314-2bb3dc456612)
3. [Müller-Crepon and others, Roads to Rule](https://ora.ox.ac.uk/objects/uuid:1a1a6ab0-eb94-4684-b808-d85477b2ba7e)
4. [Statistical Abstract of the US, 1913](https://archive.org/details/statisticalabstr0000vari_f5i2), pp. 635, 694, 695; tables 166 to 168
5. [Mitchener and Weidenmier](https://ideas.repec.org/p/nbr/nberwo/11472.html)
6. [Milanovic, Lindert, Williamson](https://stonecenter.gc.cuny.edu/files/2011/03/Milanovic-pre-industrial-inequality-2011.pdf)
7. [Correlates of War, capabilities 5.0](https://correlatesofwar.org/data-sets/national-material-capabilities/)
8. [Correlates of War, war lists](https://correlatesofwar.org/data-sets/cow-war/)
9. [Maddison incomes](https://ourworldindata.org/grapher/gdp-per-capita-maddison)
10. [Miguel, Satyanath, Sergenti](https://emiguel.econ.berkeley.edu/wordpress/wp-content/uploads/2021/03/Paper__Economic_Shocks_and_Civil_Conflict.pdf)
11. [Jia](https://ideas.repec.org/a/wly/econjl/v124y2014i575p92-118.html)
12. [Burke, Hsiang, Miguel](https://econpapers.repec.org/RePEc:nbr:nberwo:20598)
13. [Besley and Persson](https://ideas.repec.org/a/aea/aecrev/v99y2009i4p1218-44.html)
14. [Census county populations](https://data.nber.org/census/population/cencounts/cencounts.csv); [Census county positions](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/Gaz_counties_national.zip)
15. [Statistical Abstract for the UK, 1912 to 1926](https://archive.org/details/annual-abstract-of-statistics-gb_1912-1926_71), tables 78, 91

Encyclopaedia: 16 [Hut tax](https://en.wikipedia.org/wiki/Hut_tax), 17 [Prussian franchise](https://en.wikipedia.org/wiki/Prussian_three-class_franchise), 18 [Land in Mexico](https://en.wikipedia.org/wiki/Land_reform_in_Mexico), 19 [Natives Land Act](https://en.wikipedia.org/wiki/Natives_Land_Act,_1913), 20 [Convict leasing](https://en.wikipedia.org/wiki/Convict_leasing), 21 [Company town](https://en.wikipedia.org/wiki/Company_town), 22 [Ottoman debt](https://en.wikipedia.org/wiki/Ottoman_Public_Debt_Administration), 23 [Greek debt](https://en.wikipedia.org/wiki/International_Financial_Commission), 24 [Romania 1907](https://en.wikipedia.org/wiki/1907_Romanian_Peasants%27_revolt), 25 [Railway nationalisation](https://en.wikipedia.org/wiki/Railway_nationalization), 26 [Economy of Mexico](https://en.wikipedia.org/wiki/Economic_history_of_Mexico)

27. [Acemoglu, Johnson, Robinson](https://ideas.repec.org/p/nbr/nberwo/7771.html)
