# 34 Industry: which trades, where, how large

**R** read in source [n]; **C** calculated from R; **K** from memory; **I** inferred. US dollars, 1909.

**Main finding.** Freight, fuel and wages say where a works *could* stand. Sunk capital, neighbouring trades and an early start say where it *does*. Costs alone gave the wrong iron map (section 4), so the model needs history.

## 1. The relationships

**A. Delivered cost at site j** (Weber, as an equation):
`c_j = sum(a_m (p_m + f_mj)) + e x fuel_j + l x w_j + (r + d) k`
a = tonnes of material, e = coal, l = workers, k = capital, all per tonne made; p = price at source; f = freight (step 6); w = wage; r = interest; d = wear.

**B. Weber's two rules** (R [1]).
- *Material index* = localised materials / product. At 1 or below, stand at the buyer. Water and other ubiquities do not count.
- *Labour*: move to cheap workers if `wage saving per tonne > freight rate x extra tonne-km`. A 20% lower wage pays for hauling everything about 940 km for cotton cloth, 90 km for steel (C).

**C. Plant size.** `profit = sum over buyers of (rival's delivered price - c_j - f_jx) q_x - (r + d) K`. Build if positive at a size drawn from the table.

**D. Choice among sites.** `P_j = c_j^-t / sum of c^-t`. t measures how much hidden differences matter: about 4 to 8 (report 29; Eaton and Kortum, K).

**E. Clustering.** Ellison and Glaeser: `g = g_nature + g_spill - g_nature x g_spill` (K). Nearly all trades cluster more than chance, often only slightly (R [2]). Observed natural advantages explain about a fifth; the authors guess at least half in truth (search extract [3]). A large new plant raised its neighbours' productivity 12% within five years (R, modern [4]).

**F. What about 1900 shows**

|Study|Finding|
|---|---|
|Klein and Crafts, US 1880 to 1920 (R [5])|Market potential beat resources, through plant size and links between trades. Halving it cut a state's factory share 41 to 45%; adding half raised it 34 to 55%|
|Crafts and Mulatu, Britain (R, abstract [6])|Resources, chiefly coal, beat markets; markets drew large plants|
|Kim, US (R, abstract [7])|Scale and resources, not spillovers|

They disagree; A contains both forces, so distance decides (I).

**G. Why a settled trade stays.** Its capital is sunk. It runs while price covers materials, fuel and wages; a newcomer must also earn `r k`. That head start in rail km is `r k / freight`: 270 km for pig iron, 240 cement, 530 steel (C, at 7.4%, report 28; wear would add more). Each outside-paid job also supports about 0.8 local jobs (report 29).

## 2. The constants: input table

US census, 1909 (C from [8, 9, 10]). Coal includes coke and oil as coal. Size = workers at the plant of the 10th, 50th and 75th percentile *worker*, interpolated. Kind: measured; size is drawn.

**Per tonne made**

|Trade|Materials, t|Coal, t|Workers per 1,000 t a year|Capital, $|Size|
|---|---|---|---|---|---|
|Pig iron|1.88 ore, 0.53 flux, 0.08 scrap|1.1 coke|1.5|19|80/290/550|
|Rolled steel|0.71 pig, 0.18 scrap|0.73 plus gas|8.8|37|270/1,080/2,080|
|Oil products|1.14 crude|0.20|0.8|11|40/380/770|
|Cement|rock, clay (gap)|0.44|2.4|17|110/340/670|
|Brick, 2.5 kg (K)|local clay|0.18|2.5|6|7/40/95|
|Flour and feed|1.05 grain|0.09|2.0|18|2/9/35|
|Beet sugar|7.9 beet|1.5|16|285|60/170/290|
|Meat and lard|1.54 live animal|0.56|18|79|35/1,020/2,020|
|Paper|1.05 cords wood, 0.29 bought pulp, 0.38 rags, waste, straw|1.5|20|107|40/180/370|
|Sawn wood, 0.55 t/m3 (K)|logs (gap)|mill waste|12|20|6/80/250|
|Cotton goods, per t cotton used|1|3.2|358|776|125/630/1,460|
|Woollens, per t fibre used|1|13|900|2,300|80/450/1,400|
|Glass, per t material|1|1.2 plus gas worth 1.1 (K)|47|87|90/320/600|
|Motor car, each|gap|2.6|0.6 a car|1,370|55/550/1,380|

**Per $1,000 of product**, where tonnage is not reported

|Trade|Workers|Capital, $|Coal, t|Size|
|---|---|---|---|---|
|Copper smelting|0.04|294|6.2|160/690/1,170|
|Lead smelting|0.04|790|4.5|160/390/570|
|Chemicals, general|0.20|1,320|23|30/360/850|
|Explosives|0.16|1,250|-|30/220/1,010|
|Firearms and ammunition|0.43|1,150|-|120/810/1,760|
|Beer|0.15|1,790|7.7|15/80/250|
|Leather|0.19|1,020|3.2|30/170/480|
|Foundries, machines|0.43|1,230|5.2|20/180/530|
|Railway shops|0.70|590|14|125/590/1,130|
|Ships, with repairs|0.55|1,720|-|20/680/1,820|
|Printing|0.35|800|0.7|3/40/160|
|Men's clothing|0.42|485|0.2|14/100/400|
|Women's clothing|0.40|340|0.1|12/60/150|

The smallest size shows survival, not an engineering optimum.

## 3. Inputs and outputs

**Needs:** ore, coal, stone with grade (5); crops, animals, timber (4, 7); freight and transfer (6); coal and power price (energy report); world prices, interest (outside); wages, hands, buyers by place (8); last decade's works.
**Gives, per plant:** trade, place, year, tonnes, workers by group, capital, owner's home, coal, water, freight each way, smoke source.
**Resolution:** candidate towns, mines, falls, ports, junctions; decades.
**Feedback:** jobs make towns (8), towns make buyers (C), freight pays for railways (9), which change f.

## 4. What emerges

**Test 1: pig iron, US.** I costed 13 sites using report 27's freights and the inputs above, with ore grades and distances from memory.

|Site|Model: haulage of materials, $ per t iron|Census: all materials, $ per long ton, by state (C)|
|---|---|---|
|Birmingham, Alabama|0.9|8.8|
|Cleveland (Ohio)|5.8|12.6|
|Buffalo (New York)|6.5|12.2|
|Pittsburgh (Pennsylvania)|6.9|13.0|
|Chicago (Illinois)|8.9|12.5|
|Des Moines (Iowa)|15.5|no furnaces|

*Costs: right only at the extremes.* Alabama is cheapest and Iowa hopeless; the four between are out of order.
*Shares: wrong.* Equation D gives Alabama 18 to 28% of output; it had 6.9%. It gives Pittsburgh 7 to 9%; that district made 41.6% (R). Makers used 62% of pig iron themselves (C), so furnaces probably followed steelworks (I). Iron quality and "Pittsburgh plus" pricing probably also held Alabama back (K).

**Test 2: Iowa and Alabama.** Shares of national jobs came only from the material (cows, cotton seed, animals), townspeople, or all people. "Free" trades follow people x market potential^0.8 (my reading of Klein and Crafts).

|Workers, model/real|Iowa|Alabama|
|---|---|---|
|Butter, cheese|1,257/1,231|350/hidden|
|Cotton-seed oil|0/0|1,811/1,618|
|Meat packing|9,501/4,144|1,706/hidden|
|Bread|1,599/1,647|871/574|
|Printing|4,123/4,853|2,246/1,117|
|Gas|594/806|323/259|
|Ice|257/151|140/343|
|Wagons|1,692/1,441|1,626/424|
|Brick|1,851/3,158|1,779/1,353|
|Railway shops|6,826/6,909|6,560/6,308|
|Free trades (10; 9 in Alabama)|43,300/11,643|34,261/19,034|
|Of these, cotton cloth|7,707/0|6,359/12,731|

**Partly passes:** of 16 tied cases with data, leaving out meat, 10 fall within a third of the real figure. **Fails:** meat, probably because animals rode to Chicago's giant plants (I); and free trades, 1.8 to 3.7 times too many. Alabama's one free trade above prediction was cotton, beside cheap labour: Weber's labour rule.

**So** (I): use A to C for tied trades. For free trades start in 1850, carry works forward (G), and import from older regions outside.

**Different worlds** (I). Coal beside ore: a steel city. Ore without coal: concentrate leaves, few jobs stay. Beet: many scattered mills. Poor uplands with many hands: textiles.

**The aetherworks**, same equations, only report 26 and 30's premises (energy per tonne; 10 to 22% becomes lumen) (C). Concentrate is taken as pure crystal, the best case.

|Crust|What travels|1 cent per kWh of freight is reached at|
|---|---|---|
|Old, 1,000 million years|raw ore|11 to 25 km|
||concentrate|2,300 to 5,200 km|
|Young, 100 million|raw ore|1 to 2 km|
||concentrate|235 to 520 km|

- Dressing always stands at the mine.
- Old crust: concentrate by rail costs 0.0002 to 0.0004 cents per kWh-km, a 26 GWh line about 0.0022 (report 30's line charge and loss, lumen at 1 cent). The works goes to its customers.
- Young crust: rail 0.0019 to 0.0043. Near a tie, or the line wins and the works stays at the mine.

Workers and plant size: borrow copper smelting's until something better exists. No new premise.

## 5. Who gains, who pays, who decides

**Share of value added** (C [8]; the rest is salaries, rent, taxes, sundries). "Owners" is before interest and wear.

|Trade|Materials, % of price|Wages, % of value added|Owners|
|---|---|---|---|
|All industry|59|40|26|
|Copper|88|30|56|
|Steel|67|50|29|
|Cotton|59|52|29|
|Meat|88|31|32|
|Flour|87|19|48|
|Brick|26|54|25|

Capital-heavy trades pay out little in wages. If owners live elsewhere, their share leaves too.

**Weekly pay, US, about 1908 to 1910** (R [11]): native white men $14.37; foreign-born men 11.92; Black men 10.66; Greek men 8.41; native white women 7.91; foreign-born women 7.90; white boys 14 to 17, 6.60; girls 5.25. Jobs differed, so this is not equal work compared.

**Who was hired** (R [8, 10]). Women: 39% in cotton, 56% men's clothing, 63% women's clothing, none at blast furnaces. Under 16: 10% in US cotton, 19% in Alabama's (C). Rule: trades with high l and low skill seek the cheapest hands, so child labour appears where law and family income allow it. The colour bar was also deliberate, by custom and law (K).

**Beside the works: Homestead, 1907** (R [12]). Of 6,772 men, 58% were unskilled; 85% of Slavs, 23% of native whites. Labourers got 16.5 cents an hour, about $9.90 a week, below a family's living wage, the study judged. The Second Ward lay between the mill and a steep hill, where smoke settled; newcomers filled it. There one child under two died for every three born; in the Third Ward, one for every eight.

**England, 1881:** past smoke explains up to 15% of deprivation differences within cities, and this persisted (R, abstract [13]).

**Rule** (I): smoke lowers rent; the lowest paid must walk to work; so they take the smoke. Step 11 should compute this from rent, wage and wind. Owners choose the site; neighbours without votes choose nothing.

## 6. How to compute it

1. Per decade, per trade: delivered cost at about 300 candidate places, from step 6's cost tables.
2. Running works close if price is below running cost.
3. Seeded entry: draw a size, choose a site by D, keep if C is positive, update wages, buyers and suppliers.
4. Unmet demand is imported at port price.

About 30 trades x 300 places x 7 decades is under a second (I, untimed).

## 7. What today's engine does

`12-hover/src/engine/engine.mjs`: aetherworks count = regions / 16 (1989); site = 0.7 centrality + 0.3 flatness plus chance, "never the ore" (1988 to 1992); capacity a random 60 to 100 (1998); rebuilding by weights 0.5, 0.3, 0.2 (3462). No other trade exists. Keep: a works needs hands (3441).

## 8. Weak points

- **Gap:** strength of spillovers and links in 1912. Probably why test 1 fails.
- **Gap:** log, rock and copper ore tonnes per tonne; footprints; lumen labour.
- Pig iron demand: factory hands per region stood in.
- Test 2: I chose each trade's driver by judgement, not by running A to C, so A to C is untested there. Market potential is for 1920. Hidden Alabama figures were counted as zero.
- American, high-wage coefficients; no rule given for substituting labour, coal and capital.
- Census capital is unreliable by its own account.
- Beer in Iowa and Alabama was limited by prohibition.
- Safety: arms, explosives and chemicals have only jobs, capital, fuel and size. Their materials, and how aetherstone is dressed or refined, are left out on purpose.

## 9. Sources

1 [Weber, Theory of the Location of Industries](https://archive.org/details/alfredweberstheo00webe); 2 [Ellison and Glaeser 1997](https://ideas.repec.org/a/ucp/jpolec/v105y1997i5p889-927.html), abstract; 3 [same, 1999](https://economics.mit.edu/research/publications/geographic-concentration-industry-does-natural-advantage-explain); 4 [Greenstone and others](https://ideas.repec.org/a/ucp/jpolec/v118y2010i3p536-598.html), abstract; 5 [Klein and Crafts](https://ei.cerge-ei.cz/pdf/events/papers/110207_t.pdf); 6 [Crafts and Mulatu 2006](https://ideas.repec.org/a/cup/jechis/v66y2006i03p575-607_00.html); 7 [Kim 1995](https://ideas.repec.org/a/oup/qjecon/v110y1995i4p881-908..html); 8 US Census 1910, vol. 8: [Table II](https://www2.census.gov/library/publications/decennial/1910/volume-8/volume-8-p6.pdf), [plant sizes](https://www2.census.gov/library/publications/decennial/1910/volume-8/volume-8-p3.pdf), [fuel](https://www2.census.gov/library/publications/decennial/1910/volume-8/volume-8-p4.pdf); 9 [Abstract, Manufactures](https://www2.census.gov/library/publications/decennial/1910/abstract/1910-abstract-3-manufactures.pdf) and [vol. 10, iron and steel](https://www2.census.gov/library/publications/decennial/1910/volume-10/volume-10-p3.pdf); 10 [Iowa](https://www2.census.gov/library/publications/decennial/1910/abstract/supplement-iowa.pdf), [Alabama](https://www2.census.gov/library/publications/decennial/1910/volume-9/volume-9-p2.pdf); 11 [Immigration Commission, vol. 19](https://archive.org/details/reportsofimmigra19unitrich); 12 [Byington, Homestead](https://archive.org/details/homesteadhouseho00byinuoft); 13 [Heblich, Trew, Zylberberg](https://ideas.repec.org/p/ces/ceswps/_6166.html)
