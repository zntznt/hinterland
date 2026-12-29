# 35 Demography through time

Marks: **R** = read in source [n]; **S** = search extract only; **C** = calculated by me from R data; **M** = from memory; **I** = my inference.

## 1. The relationships

Each year, for each place and class: **P(t+1) = P + births - deaths + arrivals - leavers.**

**A. Joining report 29.** Report 29 gives the population L\* at which local pay equals pay elsewhere. From its F = sV/w, with land and prices fixed:
`local wage / outside wage = L* / P` (I)
Below L\* the place pays more and draws people. Above it, it sends them away. So L\* is the resting point, and demography only sets the speed.

**B. Arrivals: friends and family, times room left.**
`arrivals = c x S x (1 - P/L*)`, c = 0.127 a year
- S: people here who came from outside. They write home, lend the fare and find the job.
- c is measured: 1,000 more earlier migrants drew 127 more a year in the long run, 33 at first (Britain to three destinations, 1872 to 1913, within R2 0.96 [1] R). Net of returns: 79 (C). European averages gave 20 [2] R.
- The factor (1 - P/L\*), share of places still open, is my link (I).

Above L\*: `leavers = c x P x (P/L* - 1)` (I). A region with natural increase n therefore rests about n/c above L\*: 12% at 1.5% a year, with pay about 11% below outside. This is a prediction, not a measured fact.

**C. Leaving for abroad.** Report 28, equation F. Births 20 years ago push, home wages hold, earlier leavers pull.

**D. Moves inside the region.** Share of leavers going from i to j is proportional to `P_j x distance^-b`, b = 1.2 to 1.5 (moves to Paris; it fell as railways came [3] S).

**E. Deaths.** One table of death rates by age (2B), multiplied by:
- **Crowding:** `deaths per 1,000 = 7.0 x (people per km2)^0.168`, corrected for age; 632 English districts, 1880s to 1890s, in 15 groups, R2 0.97 (C from [4]). Farr's older exponent was 0.12. Crowding stands in for bad water, poor rooms and poverty. It is not itself the cause.
- **Income of the country:** life expectancy = -19 + 8.1 ln(income per head, 2011 dollars). Weak: 13 countries, 1900 to 1913, R2 0.25 (C from [5]).
- **Father's pay:** `infant deaths per 1,000 births = 6,460 x (dollars a year)^-0.61`; 6 pay groups in one US town, about 1915, R2 0.89 (C from [6]). Doubling pay goes with a third fewer deaths. Pay also carries housing and origin with it.

**F. Bad harvests.**
`fall in real wage = food's share of spending x rise in food price` (I; share from report 28)
`extra deaths per 1,000 (infants left out) = 22 x fall in ln(real wage)`: Germany, 1730 to 1799. In 1815 to 1870 it was 1 and not significant [7] R.
Births fall 8 and 5 per 1,000 in the same year. So the link from price to death broke during the 19th century. My reading (I) is that trade and transport broke it. Where step 6 leaves a district cut off, use the older value.

**G. Births.** Before the transition income hardly predicts them: 1870s, slope not significant (C). Then they fall for good.
- `year of a lasting 10% fall = 2026 - 14.9 ln(income)`, scatter 9 years; 14 countries, R2 0.32 (C from [5]). Then about 1.2% a year.
- Accepted drivers: fewer child deaths, schooling, women's paid work, cost of land and children. Their separate weights are disputed [8] R.

## 2. The constants

### 2A. Births, deaths and life by place and people

| Place | Births per 1,000 | Deaths per 1,000 | Infant deaths per 1,000 births | Life expectancy |
|---|---|---|---|---|
| US white, 1850 / 1880 / 1910 [8] | 43 / 35 / 29 | | 217 / 215 / 97 | 40 / 41 / 55 |
| US Black, 1850 / 1880 / 1910 [8] | 59 / 52 / 39 | | 340 / gap / 143 | 23 / gap / 47 |
| England, towns, 1850s / 1896 [4] | | 22.2 / 17.1 | | |
| England, country, 1850s / 1896 [4] | | 19.9 / 15.3 | | |
| York, 1898, poorest area [9] | 40 | 27.8 | 247 | |
| York, middle | 40 | 20.7 | 184 | |
| York, best-paid workers | 29 | 13.5 | 173 | |
| York, families with servants | | | 94 | |
| Glasgow, 1885: 1 to 2 rooms / 3 to 4 / 5 or more [4] | | 27.7 / 19.5 / 11.2 | | |
| US town, father under $450 / over $1,250 [6] | | | 153 / 68 | |

Men aged 25 to 65, England, 1890 to 1892, all men = 1,000: clergy 533, farmers 563, farm labourers 666, general labourers 1,221, coal heavers 1,528, file makers 1,810 [4] R.

### 2B. Deaths per 1,000 by age, England (mean of men and women, C from [4])

| | 0-4 | 5-9 | 10-14 | 15-19 | 20-24 | 25-34 | 35-44 | 45-54 | 55-64 | 65-74 | 75-84 | 85+ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1841-50 | 66 | 9.1 | 5.3 | 7.5 | 9.3 | 10.3 | 12.9 | 17.2 | 30 | 64 | 142 | 303 |
| 1891-95 | 57 | 4.5 | 2.6 | 4.0 | 5.1 | 7.0 | 11.3 | 17.6 | 33 | 67 | 143 | 277 |

Children gained first; people over 45 gained nothing.

### 2C. Water, bad years, hunger, movement

| Name | Value | Source | Kind |
|---|---|---|---|
| Filtered town water, US 1900 to 1940 | infant deaths -11 to -13%; typhoid deaths sharply down; all deaths -1 to -3%, not significant | [10] S | measured, disputed: an earlier study said -35% |
| Years with death rates over 10% above normal | 1845 to 1879: 18 of 226 country-years; 1880 to 1913: 2 of 336 | ten European countries, C from [5]* | drawn |
| The same, Iceland alone | 11 of 35; 8 of 34; twice about double | C | drawn |
| Cholera, Hamburg, 1892 | about 8,600 dead; town water blamed | [11] R | check |
| Plague, India, from 1896 | about 10 million dead, over decades | [12] R | check |
| Ireland, 1846 to 1852 | 1 in 8 died; a quarter in some western counties, almost none in parts of the east | [13] R | check |
| Finland, 1866 to 1868 | 8.5% died; up to 20% locally | [14] R | check |
| India, 1876 to 1878 | 5.6 to 9.6 million excess deaths | [15] R | check |
| Migrants aged 16 to 40 | over 3 in 4; two thirds men | [2] R | measured |
| Leavers per 1,000 a year | Ireland 13 (1850 to 1913), Norway and Sweden near 5, Germany under 2 | [2] R | check |

\*Rise in 1 / life expectancy against the 11-year median: close to the death rate, not the same.

**Epidemics** enter only this way: draw good and bad years from the recorded table, by period and isolation. Nothing here describes how disease spreads.

## 3. Inputs and outputs

| From | Needs |
|---|---|
| 4, 7 | Harvest and food price, by district and year |
| 6, 9 | Whether a district can buy grain from outside; year each place is reached |
| 7, 28 | Wages by class; home and outside incomes |
| 11 | People per km2 by town quarter; piped water and its date |
| 29 | L\* and town sizes, each decade |
| 10 | Land taken, people expelled, laws on who may move or own |

**Passes on:** each year, per cell and town and by class: people by five-year age group, births, deaths, arrivals, birthplace mix. Also workers per inhabitant.

**Workers per inhabitant:** `a = sum(people of each age x share of that age at work)`. In 1910, 69% of Iowans were 15 or over [16], so 54% of them count as workers. The US average is 0.415 (M) at almost the same ages. So age explains little of the difference; who is counted or sent to work explains more, women and children above all (I).

**Feedback:** people raise farm output, rents and traffic, which move L\*. Arrivals lower wages, which slows arrivals. Crowding raises deaths until pipes are paid for.

## 4. What emerges

**Test: Iowa, 1840 to 1910,** with Kansas and Nebraska. I gave the model only the first population, all taken as migrants, US birth rates and life expectancy, c from the British study, and L\*. For Iowa, L\* is report 29's 2.16 million. For the other two I used their real 1910 population, so their last figures prove little.

| Thousands | 1850 | 1860 | 1870 | 1880 | 1890 | 1900 | 1910 |
|---|---|---|---|---|---|---|---|
| Iowa, real [16] | 192 | 675 | 1,194 | 1,625 | 1,912 | 2,232 | 2,225 |
| Iowa, model | 153 | 423 | 943 | 1,569 | 2,048 | 2,329 | 2,393 |
| Kansas, real [17] | | 107 | 364 | 996 | 1,428 | 1,470 | 1,691 |
| Kansas, model | | 107 | 351 | 795 | 1,295 | 1,676 | 1,852 |
| Nebraska, real [18] | | 29 | 123 | 452 | 1,063 | 1,066 | 1,192 |
| Nebraska, model | | 29 | 102 | 273 | 574 | 928 | 1,197 |

- **Good:** an S-shaped filling in 40 to 50 years, with no speed fitted to these states. Births alone would give Iowa 156,000 in 1910.
- **Poor:** rushes are too slow (Nebraska's 1880s), probably because railways opened land in jumps. The drought and slump of the 1890s are missing. With c = 0.079, Iowa reaches only 1.76 million; with 0.020, 274,000.
- Iowans born elsewhere: model 24%, real 36%. Under 15: 34%, real 31%.
- L\* 20% higher or lower moves 1910 by 20%, so report 29 fixes the size and this report the date.

**A bad harvest, by hand.** Grain up 14% (report 28's usual swing), and a labourer's family spending 65% on food: real pay falls 9%. In a cut-off district of the older kind, 2 more deaths per 1,000 that year. On a railway, about 0.1.

**Who gains, who pays, who decides**
- **Hunger follows pay, not only harvest.** A farmer with grain to sell gains from the high price; the labourer who buys it loses. India exported a record 320,000 t of wheat to England during the famine of 1876 to 1878, and relief pay was cut by officials [15] R. In Ireland the landless died first [13] R. The model must therefore hold sellers and buyers of food apart.
- **The poor lose more children and grow no faster.** York's poorest had 40 births and 28 deaths: +12 per 1,000. The best-paid had 29 and 13: +16. The middle, +19.
- **Pipes follow votes and rates.** Water comes where a town can pay and those who decide live there. Until then crowding costs lives in the cheapest rooms.
- **Migration costs a fare.** The poorest often cannot leave; as home wages rise, more can [2] R. Bad places keep their poorest.
- **Colour.** Black Americans in 1900 lived 10 years less than white (42 against 52) [8] R. No single cause explains it: wages, housing, land and law all differ.

**Frontiers were not empty.** Start every world with its earlier peoples, at the density its land and trades support. Removal is a decision from step 10, never a random event. Recorded: about 60,000 people were forced west in the US in the 1830s, and 13,200 to 16,700 died [19] R. After the 1887 allotment law, Native Americans lost about 100 million acres by 1934, two thirds of what they had held [20] R. That loss worked largely through ordinary sales, debts and "surplus" land. Refugees arrive as people without land or savings, wherever kin already live (I).

**Different worlds (I):** new land, a young boom region; old crowded farmland, steady leavers and low pay; one great port, high deaths made good by arrivals; a cut-off valley, hunger that others escape.

## 5. How to compute it

1. Per cell or town and three or four pay classes: 18 age groups in a flat array.
2. Each year: price, real wage by class, births, deaths, moves. Every five years, shift ages.
3. Scale table 2B by one factor until it gives the wanted life expectancy (50 halvings).
4. Once a decade, run report 29 for a new L\*.

My script ran each state in well under a second. About 1,000 cells x 4 classes x 70 years x 18 ages is 5 million small steps. Gravity between towns only; country people use the nearest twenty. Moving people in tenths of a year instead of whole years changed 1910 by under 1%, rushes by up to 6%. Use one seeded generator.

## 6. What today's engine does instead

`12-hover/src/engine/engine.mjs`:
- 2227 to 2247: towns start with 60 to 180 people and grow by chosen weights (0.05, 0.16).
- 2253 to 2259: all are rescaled to a set total; country people are a fixed share of the town.
- 3222: emigration is 3% times a typed pull.
- 3828: plague strikes once, where filth and crowds are greatest.
- I found no birth rates, death rates by age, or age groups.

## 7. Weak points

- The "room left" factor and the leavers' rule are mine. Tested on three American states in one boom, not on an old country.
- c comes from overseas moves by Britons.
- Iowa's 1840 population (43,112) is from memory. War, drought and prices were left out.
- Income fits rest on 13 or 14 mostly European countries. Colonies and the tropics are a **gap**.
- **Malaria and climate:** no recorded death rates by temperature or swamp found. **Gap.**
- Class death rates come from single towns. No rural class table found. York's areas were not corrected for age.
- Distance to a doctor against death rates: **gap.** Mining camps and seasonal labour: no measured rates found. **Gap.**
- Influenza of 1918 falls outside the period and is left out, as are all spread calculations, by the safety rule.
- Several journals and US health archives refused access, and web search ran out.

## 8. Sources

1. [Hatton 2019, UK emigration](https://cbe.anu.edu.au/researchpapers/CEH/WP201907.pdf)
2. [Hatton and Williamson, UN paper 2003/23](https://digitallibrary.un.org/record/536473/files/dp2003-23.pdf)
3. [Kelly and O Grada, migration to Paris](https://www.ucd.ie/t4cms/WP18_10.pdf) (S)
4. [Newsholme, Elements of Vital Statistics, 1899](https://archive.org/details/elementsofvitals00news)
5. Our World in Data: [life expectancy](https://ourworldindata.org/grapher/life-expectancy), [income](https://ourworldindata.org/grapher/gdp-per-capita-maddison); [Gapminder birth rates](https://github.com/open-numbers/ddf--gapminder--systema_globalis)
6. [US Children's Bureau, Waterbury](https://archive.org/details/infantmortalityr00unit)
7. [Checks in Germany, 1730 to 1870](https://www.wiwi.uni-muenster.de/wisoge/sites/wisoge/files/downloads/aktuelle-Projekte/malthusian_checks.pdf), table 3
8. [Haines, Fertility and Mortality in the US](https://eh.net/encyclopedia/fertility-and-mortality-in-the-united-states/)
9. [Rowntree, Poverty](https://archive.org/details/povertyastudyto00rowngoog), chapter 7
10. [Anderson, Charles and Rees](https://www.nber.org/papers/w25027) (S)
11. [Fifth cholera pandemic](https://en.wikipedia.org/wiki/Fifth_cholera_pandemic)
12. [Third plague pandemic](https://en.wikipedia.org/wiki/Third_plague_pandemic)
13. [O Grada, Ireland's Great Famine](https://eh.net/encyclopedia/irelands-great-famine/)
14. [Finnish famine](https://en.wikipedia.org/wiki/Finnish_famine_of_1866%E2%80%931868)
15. [Indian famine, 1876 to 1878](https://en.wikipedia.org/wiki/Great_Famine_of_1876%E2%80%931878)
16. [Census 1910, Iowa](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-iowa.pdf)
17. [Census 1910, Kansas](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-kansas.pdf)
18. [Census 1910, Nebraska](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-nebraska.pdf)
19. [Trail of Tears](https://en.wikipedia.org/wiki/Trail_of_Tears)
20. [Dawes Act](https://en.wikipedia.org/wiki/Dawes_Act)
