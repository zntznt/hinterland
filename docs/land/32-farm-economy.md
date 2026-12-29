# 32. The farm economy

[R] read in the numbered source. [C] calculated here from sourced figures. [K] textbook knowledge, not opened. [I] my inference. "25" to "29" are the earlier reports. US dollars.

**In one line:** each hectare goes to the use leaving the highest rent; wages against prices set labour and yield; rent goes to whoever holds the land, and that split makes most of the inequality.

## 1. The relationships

**A. Rent (von Thunen).** For each crop c and method k:
`R = Y (P - t d) - w h - M - n (Pn + t d)`
Y yield, P market price, t d carriage (27), w wage per hour, h hours per ha, M animals, tools and seed, n nitrogen bought, Pn its price. Highest R wins; all negative means forest or waste.
*Evidence:* across 338 Prussian counties, 1865, nearness to town demand alone explained 44% of land rent; with soil, horses, transport and law, 69% [1].

**B. Labour and yield.** With `Y = A h^s`, the best effort is `h = s P Y / w`. So:
- labour's share of output is s;
- **`Y` rises with `(P/w)^(s/(1-s))`**: cheap labour gives high yields, dear labour low ones.
- s: 0.31 across eight Prussian provinces (R2 0.32) [1, C]; 0.40 across countries, 1960 [2].

**C. Nitrogen.** Buy when `P x 11.7 > Pn (1 + i)`; 11.7 kg of wheat per kg N is 25's line.

**D. Closing the yield gap.**
`Y = average over years of min(water ceiling that year, Y0 + 11.7 N), x (h / h full)^s`
On Broadbalk 1893 to 1912 the well-fed plot averaged 2.69 t/ha. Its best year on record was 4.05, and 25's ceiling is 4.1. **The ceiling is a best year; an ordinary year gives 0.66 of it** [3, C]. The rest is nitrogen, then labour. `h full` is Broadbalk's own labour, which I could not find, so the last factor only compares places.

**E. Method (induced innovation).** Choose the k with the lowest `w h + M`. Machines need area to spread M. In the US, land and power per worker followed their prices (over 80% of variation) [4].

**F. Workers per km2** `= s V / w` (29). w is what these people could *really* earn elsewhere.

**G. Farm size.** A family farms `workers x hours a year / hours per ha`. Hired hands need watching, so family farms usually beat large hired ones [5]. Large units need a reason: a mill that must be fed fast (cane), dry range, or law and force.

**H. Contract** [K, I]. Cash rent: tenant carries all risk. Wages: owner carries it and must supervise. Half shares split both, so they appear where workers own no stock and harvests are risky.

**I. Fallow and rotation.** Fallow is the cheapest nitrogen, water store and weeding where land is cheap. Clover and roots replace it when rent exceeds their labour. Rotation also spreads work over the year [6]. Stock eat what is too bulky to cart and return manure: mixed farming.

**J. Selling or eating.** A farm sells at `P - t d` but buys at `P + t d`. Far from rail the gap is wide, so growing one's own food is rational there.

**K. Fields.** Turning and fencing costs fall as 1/length; walking rises with distance.
- Team plough: long strips. A furlong is 201 m (15); a team ploughed about 0.4 ha a day [7].
- Hoe and paddy: small level plots edged by foot-wide ridges [8].
- Binder and gang plough: long, straight, large.
- Divided inheritance splits plots; law merges them, as Japan's did from 1900 [8].
- Survey before settlement gives squares; boundaries by landmark follow the ground. Grids raised land value and cut disputes in Ohio [9].

## 2. The constants

**Hours of work, US average 1910 to 1914** [10, C]

| | h/ha | h/t | | h/ha | h/t |
|---|---|---|---|---|---|
| Wheat | 38 | 39 | Potatoes | 188 | 28 |
| Maize | 87 | 53 | Sugar beet | 316 | 13 |
| Oats | 39 | 37 | Cotton (lint) | 287 | 1,275 |
| Barley | 42 | 36 | Tobacco | 880 | 970 |
| Rice | 136 | 75 | Hay | 29 | 11 |

Milk 84 h/t, 146 h a cow; pigs 79 h/t live [11].
**Wheat by method:** hand, 1830: 159 h/ha, $3.71 an acre. Machine, 1896: 7 h/ha, $0.72 [12]. That is a large outfit, far below the average above.

| Constant | Value | Source |
|---|---|---|
| Hours a year per farm worker, US 1910 | 1,777 | 11, 13, C |
| Labour's share if paid factory wages, 1909 | 0.53 Iowa, 0.54 Kansas | C |
| Outside wage, Iowa factory | $528 a year; about $0.18 an hour | 29; hours I |
| Farm wage, US 1899, no board | $20.23 a month; South Carolina $10.06 | 12 |
| Farm wage, Japan 1912; Chekiang about 1909 | $0.22 a day; $21.50 a year with board | 28; 14 |
| Arable per male worker, 1900 | US 13 ha, Japan 0.68 | 4 |
| Nitrogen, as nitrate | $310 a tonne at $48 nitrate | 28, C |
| Bad years, spread / mean | 0.33 starved plot, 0.25 well fed | 3, C |
| Rice rent, Japan | half the usual crop, fixed | 14 |

## 3. Inputs and outputs

**Needs.** 25: yearly water ceiling, Y0, nitrogen slope, grazing. 27: carriage both ways. 28: port prices, interest, wages abroad. 29: town demand, people. Step 10: who holds land, and what law allows.

**Gives,** per 1 km cell and year: use shares, yield, hours, stock, nitrogen, rent ($/ha), V, s, workers per km2, farm size, contract, share sold, share in debt, field length and width.

**Feedback.** Rent to clearing; ploughing to soil and silt; freight to railways; debt to landholding; landholding to local wages.

## 4. What emerges

**Test 1. Three American states, 1909** (census [15]; C)

| | Iowa | Kansas | Mississippi |
|---|---|---|---|
| Output V, $ per km2 of state | 2,460 | 1,263 | 1,140 |
| Output per worker, $ | 999 | 975 | 201 |
| Workers per km2: `0.6 V / 528` | 2.8 | 1.4 | 1.3 |
| **Real** | **2.5** | **1.3** | **5.7** |
| Left after labour and tools, $/ha | 11.1 | 6.6 | - |
| 5% on land value, $/ha | 10.2 | 4.4 | 2.2 |
| Farm size from G, ha | 57 | 86 | 69 |
| **Real** | **63** | **99** | **27** |

Bought animals are counted twice, so V is a little high. The two family-farm states come out within 14%. **Mississippi fails, and the failure is the finding:** four times too many workers for a free labour market. People were not reaching the outside wage: at labour's share they earned about $120 a year.

**Test 2. Crop choice.** Value less labour, $ per acre at 18 cents an hour:
- Iowa: wheat 11.9, maize 11.8, hay 9.6, oats 7.7. Maize led in fact, partly because it also feeds pigs.
- Kansas: wheat 9.7, oats 7.6, hay 5.9, maize 3.6. Wheat was up 57% in ten years; maize was still larger, but shrinking.
- **Mississippi: cotton beats maize only while an hour costs under 20 cents.** At 5 cents it earns double. So cotton owners gain when other work stays out.

**Test 3. Nitrogen.** At port, buying pays above $26 a tonne of wheat; with $10 carriage and 6% credit, above $34.

| | Wheat, $/t | Pays? | Yield, t/ha |
|---|---|---|---|
| US farm, 1890s | 24 | no | about 0.96 (1904 to 1913) |
| US farm, 1909 | 35 | barely | same |
| Britain, 1912 | 41 | yes | 2.21 |

Only 0.8% of Iowa and Kansas farms bought fertiliser; 29% did in Mississippi, for cotton. American wheat sits on Broadbalk's unfertilised line (1.03).

**Test 4. Kansas and Hyogo, Japan.** An hour of labour cost about eight times less in Japan. B then predicts 2.6 to 4.1 times the output per hectare. Measured: 7.2 times ($193, rice plus barley, against $27 for Kansas grain) [14, 15]. Labour explains half to 70% of the gap in logs; water and a second crop the rest. F with s = 0.5 and 312 days gives 141 workers per km2 of cropland; the national figure is 147 men.

**Rings.** Iowa costs, carts at $0.13 per tonne-km: potatoes to 73 km, maize to 96, then only what walks. Rail stretches that 25 times; demand caps potatoes sooner.

**Hand or machine.** Hand wheat is cheaper below about 0.8 cents an hour, near an Indian mill labourer's wage. Above that the machine wins, if the holding can carry it; Japan's 0.7 ha could not.

### How inequality arises

Nobody need intend it, except where marked.

1. **Rent follows the owner.** Iowa land rose from $36 to $83 an acre in ten years. An average owner gained $7,200, or 14 years of factory pay, by holding; the 38% who were tenants gained nothing [15, C].
2. **Debt after bad harvests.** Script: 1,000 *equal* farms, Broadbalk's harvest spread, 40 years, lender stops at half the land's value.

| Mean harvest over need | 5% interest, selling price 10% off market | 40% interest, 30% off |
|---|---|---|
| 1.1 | 9% in debt, 2% lost half their land | 80%, 14% |
| 1.25 | 0, 0 | 12%, 12% |
| 1.5 and over | 0, 0 | 0, 1% |

   **The margin over need decides.** Half-share rent, tax or divided inheritance uses it up. Interest, price gaps, the half-value limit and a 0.4 rent share are test values, not sourced.
3. **Sharecropping and the crop lien.** A cropper without cash borrows food against the crop; the merchant insists on cotton [16]. In Mississippi 85% of Black farmers were tenants, against 38% of white. Black tenants worked the *dearer* land, $27.00 an acre against $17.69 [15].
4. **Landlessness by arithmetic.** Russia: a quarter of peasants in the central provinces got 2.9 acres a man where a family needed 28 to 42. They grew rye for about 200 days, and 28% of households had no horse [17]. Romania: average holding 3.42 ha in 1896 and falling; 60% had little or no land, large owners over half. Land hunger raised rents until the revolt of 1907 [18].
5. **Absentee rent.** By 1900 most large Romanian owners lived in town and let through middlemen, who squeezed rents when grain fell [18]. That lowers 29's y.
6. **Enclosure and seizure [deliberate].** Title raises rent, and whoever can register it takes it. By 1910, 95% of Mexican villages are said to have lost their lands [19].
7. **Plantation labour [deliberate].** Where land is open, free people farm for themselves [K], so planters used bondage. Over 1.6 million Indians went overseas under indenture, commonly for five years. After the 1876 to 1878 famine many labourers signed on [20].

**Estates persist by law and history.** Holdings over 100 ha held 61% of Pomerania's farmland and 3% of the Rhineland's in 1882 [1].

**Who eats in a bad year.** Owners with stores sell dear; smallholders sell stock, then land; the landless lose work first. Of India, Britannica says the food was there but the labourer had no money to buy it [21]. India exported a record 320,000 t of wheat during a famine that killed about 8 million [20]. Rule: food goes to whoever can pay `P + t d`; track cash, not only grain.

## 5. How to compute it

1. Per cell, 12 uses x 3 methods x 4 nitrogen levels: R by A. 21 million sums, about a second [I].
2. Yields: average 20 to 30 drawn weather years.
3. Workers by F. If people exceed jobs and cannot leave, lower the local wage until work clears. Small farms, high yields and high rents follow.
4. Farm size by G; contract by H; field shape by K.
5. Land and cash: hold 20 household classes per district, not every family; one pass a year from 1850.
6. Tests: no result may depend on class count or cell size.

## 6. What today's engine does

`12-hover/src/engine/engine.mjs`: 1645 fertility from chosen weights; 2226 country people drawn as 15 to 60% of the *town*; 4686 tenure "contested" by typed cut-offs on centrality and ore. I found no crop, rent, farm wage, farm size, harvest or debt.

## 7. Weak points

- Test 1 takes s = 0.6 from 29, but V and w from the same census as the answer: it checks consistency more than it predicts.
- **Hours outside the US:** none found for Europe, Russia, Japan or India around 1910. Largest gap.
- **M:** no sourced yearly cost of horse, binder or fence, so Test 2 leaves it out.
- Nitrogen in manure and clover per animal and hectare: not sourced. Britain's 2.21 t implies about 100 kg N/ha on wheat land; I cannot confirm it.
- Gaps: village credit rates; how much bad luck neighbours share (I used half).
- No Gini index of land around 1910 was reachable. Tenure shares stand in.
- The 95% for Mexico, the famine deaths and Romania's shares come from Wikipedia.
- Yield risk rests on one English field; drought country is worse.
- Census scans are imperfect; I checked the main figures by division. Web search ran out partway.

## 8. Sources

1. [Kopsidis and Wolf 2012](https://ehes.org/wp/EHES_No13.pdf)
2. [Hayami and Ruttan, productivity differences](https://ageconsearch.umn.edu/record/157970/files/Agricultural%20productivity.pdf)
3. [Broadbalk yields](https://vincentarelbundock.github.io/Rdatasets/csv/agridat/broadbalk.wheat.csv)
4. [Hayami and Ruttan, US and Japan](https://ageconsearch.umn.edu/record/13967/files/21065.pdf)
5. [Binswanger, Deininger and Feder 1993](https://ideas.repec.org/p/wbk/wbrwps/1164.html), abstract
6. Britannica 1911, [Rotation](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Agriculture/The_Rotation_of_Crops)
7. [Open fields](https://en.wikipedia.org/wiki/Open-field_system)
8. Britannica, [Japan](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Japan/05_Economic_Conditions)
9. [Libecap and Lueck 2009](https://ideas.repec.org/p/nbr/nberwo/14942.html), abstract
10. [USDA Statistical Bulletin 144](https://ageconsearch.umn.edu/record/153284/files/sb144.pdf)
11. [USDA Technical Bulletin 1020](https://ageconsearch.umn.edu/record/156360/files/tb1020.pdf)
12. Britannica, [US agriculture](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Agriculture/Agriculture_in_the_United_States)
13. [Census 1910, occupations](https://www2.census.gov/library/publications/decennial/1910/volume-4/volume-4-p2.pdf)
14. [King, Farmers of Forty Centuries, 1911](https://www.gutenberg.org/ebooks/5350)
15. Census 1910: [Iowa](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-iowa.pdf), [Kansas](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-kansas.pdf), [Mississippi](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-mississippi.pdf)
16. [Crop lien](https://en.wikipedia.org/wiki/Crop-lien_system), [sharecropping](https://en.wikipedia.org/wiki/Sharecropping)
17. Britannica, [Russia](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Russia)
18. [Romanian revolt, 1907](https://en.wikipedia.org/wiki/1907_Romanian_Peasants%27_revolt)
19. [Land reform in Mexico](https://en.wikipedia.org/wiki/Land_reform_in_Mexico)
20. [Indian indenture](https://en.wikipedia.org/wiki/Indian_indenture_system), [famine of 1876 to 1878](https://en.wikipedia.org/wiki/Great_Famine_of_1876%E2%80%931878)
21. Britannica, [Famine](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Famine)
