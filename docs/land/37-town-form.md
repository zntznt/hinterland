# 37 The inside of towns

Marks: **R** read in source [n]; **C** calculated by me from R; **M** memory, not reopened; **I** inference. Money: pounds (£), shillings (s, 20 to £1), pence (d, 12 to 1s). p/ha = people per hectare.

## 1. The relationships

**A. Rent falls with travel** (Alonso, Muth, Mills; M). In group g, everyone must be equally well off everywhere:
`p(r) = p0 (1 - T(r)/y)^(1/b)`
p: rent per room; y: household income a week; b: share of income spent on rent; T: weekly cost of reaching work at distance r. Land goes to the group bidding most.

**B. Travel.** `T = the cheaper of: walk (12 trips x 1.27 r / 5 km/h x v x hourly wage); tram (12 fares + time)`. 1.27 = mean detour on a grid; v = value of an hour's travel against an hour's pay. A tram has a flat fare but takes less time per km, so it flattens the town and first serves those for whom the fare is small.

**C. Building answers rent** (Muth). `rooms per ha = H* (p/p*)^((1-l)/l)`
l = land's share of house cost. H* and p* come from **one ordinary new house**: its plot, rooms and cost. Height obeys the same rule: up to five floors, building 1% higher raises cost about 0.25% [1] (R, summary; modern).

**D. The edge** is where rent just pays for land plus streets. Combining the rules (C):
`edge density = households' size x net share x weekly rent of land and streets per ha / (l b y)`
Dear streets make tight towns; higher incomes make loose ones.

**E. Closing.** Raise p0 until step 8's population fits. Area, density and rent follow.

**F. Houses last.** A lot is fixed on the day it is sold. Build each decade's ring at that decade's lot, and rebuild old ground only when new rent exceeds old rent plus clearance. Without this, new towns come out far too dense (section 4).

**G. Streets come from land sales.**
- *Slow growth, many owners:* the parameter-free model of Barthelemy and Flammini joins each new building to the nearest street by the shortest addition. Total length: model 1.90 sqrt(area x junctions), real towns about 1.51 (R [2]). It matches real block sizes only if buildings cluster at the centre.
- *One owner, sold at once:* a grid, because equal lots are cheap to survey and sell (I). Middlesbrough: a company bought 500 acres in 1829; 154 people in 1831, 5,709 in 1841 (R [3]). US land was already cut into 640-acre squares (R [4]).
- *Several owners:* one grid each, not meeting. Milwaukee's rival sides platted streets that missed each other at the river (R [3]).
- *Block depth is derived:* two lots plus any alley. English by-law: about 31 m; Milwaukee: about 80 m; New York: 61 m (C).
- North of Milan, over two centuries, new roads explored, then filled in; old main roads stayed central (R [5]). So country roads become main streets.
- Space syntax is disputed; not used.

**H. Walls** cap the area. Prices rise inside until the state gives them up.

**I. Station, yard, works:** each takes the site with least `land price + carting + levelling + workers' walk`. That normally means the flat edge of its year, swallowed later (I).

**J. Smoke, as recorded** (70 English cities, 1881; R [6]). Share of low-skilled workers: 10 points higher at 100 m from a chimney than at 1,500 m; 1.5 points higher on the downwind side; 3.4 points per standard deviation of smoke; 16 points between Manchester's cleanest and dirtiest tenths.

## 2. The constants

| Name | Value | Place, year | Kind |
|---|---|---|---|
| Rent share b by weekly income | 10s: 29%; 19s: 18; 23s: 17; 28s: 16; 36s: 14; 46s: 13; 57s: 12; 75s: 9 | York 1899 [7] | measured |
| Land share l | 0.2 to 0.3 [8]; York about 0.23, Milwaukee 0.29 (C) | | measured |
| Travel time value v | 0.5 of wage | modern, M | weak |
| Surface tram | 11.4 km/h; flat fare 2.5d | Manhattan 1907; US 1909 [9] | measured |
| New house, York | £370, 5 rooms, 134 m2, front 4.9 m | 1899 [7] | measured |
| New house, Tournai | £240, 5 rooms, 217 m2 | 1908 [10] | measured |
| New house, Milwaukee | 6 rooms £300 to 325; lot £125 to 250, 9.1 x 37 to 43 m | 1909 [9] | measured |
| Gross rent on cost | 4 to 5% England, Belgium; about 8% Milwaukee | C | derived |
| Streets and drains | £7.25 a yard; £29 a house at 84 houses/ha, £29 at 38 | England 1912 [11] | measured |
| Raw land; ready plots | £60 to 80 an acre; 6s a square yard | York 1899 [7] | measured |
| Streets' share of land | 10% medieval; 25 to 40% modern | [12] | measured |
| Parks wanted | 5 to 10% | US [12] | measured |

**One house and street**

| | Front | Street | Houses/ha |
|---|---|---|---|
| York, poor courts | gap | passages 0.9 to 1.2 m; one street 4.9 m | nine districts of |
| York, ordinary | 3.8 to 4 m | "moderate" | all classes: |
| York, good artisan | 4.6 to 5.2 m | 9 to 10.7 m | 24 to 225 |
| English by-law, best practice 1912 | 4.9 m | 12.8 m | 84 |
| Milwaukee | 7 m on a 9.1 m lot | "broad" | about 17 (C) |

**Density gradients, 1910, per km** (C from Mills [13]): Philadelphia 0.28, Denver 0.54, Milwaukee 0.55, Baltimore 0.60, Rochester 0.89. Clark's cities: density falls to 37% over 0.7 to 8 km, mean 3.2 (R [14]).
**Built-up density, 1900** (R [15]): Cairo 607, Algiers 401, London 211, Buenos Aires 133, Chicago 48.

## 3. Inputs and outputs

**Needs:** population, jobs and incomes by group each decade (7, 8); heights, rivers, flood line (1, 3); prevailing wind (2); interest, materials and farmland price (outside, 7); rail, tram and works dates (9); parcels and who may own or vote (10).
**Gives,** in metres: outline; dated rings with density, height, lot and street; rent, crowding and class by place; streets served or not.
**Feedback:** rent changes real wages, so migration (8); land value decides trams (9); deaths return to population.

## 4. What emerges

**Test 1: Tournai, old walled Belgian town.** Inputs: 35,004 people; wages 14.4s and 20.2s for 72 hours; its own rents and new cottage. Assumed: half the households in each group, 4.3 people a household, 60% net land.

| | Model | Real [10] |
|---|---|---|
| Built area, 1900 | 160 ha | about 183 ha (C) |
| Density, 1900 | 219 p/ha | 188 |
| Density, 1866 | 216 without a wall | 240, walled |
| Edge | 144 p/ha | gap |

Range over my doubtful inputs: 182 to 246. In 1866 the model wants 136 ha; the town had 124 (C). Once the wall was gone (1870) density fell by a fifth. The model shows that fall only with rising wages: doubled pay at fixed building cost gives 113 p/ha.

**Test 2: Milwaukee, American tram city.** Rules A to E, 400,000 people on a half circle: 201 p/ha, gradient 0.43 per km. Real: gradient 0.55, a good match; but the whole municipality averaged 64 p/ha, and a ward called very overcrowded had only 89. **Too dense by two or three times.** With rule F: 1.3 families on a 362 m2 lot, 60% net, gives **101 p/ha** built. At that density 63% of the city's land holds everybody; the rest is parks (6%), works, rail and unsold lots. So lot size at the sale date, not today's rent, sets American density.

**Held out: York, 1899.** Nine working-class districts: 320 p/ha together (C). Model: 440.

**The order of classes fails.** With falling b, rules A to E put the rich in the centre of walking towns. York had poor courts inside the walls, workers around them, wealth beyond. The sources show why: in both towns big old houses were left for newer ones and let by the room. So new houses go to those able to pay, and old ones pass down.

### How unequal towns arise

| Outcome | Ordinary rule | Record |
|---|---|---|
| Crowding | Rooms = b y / p; low pay buys few rooms | York: 4,705 people above two to a room, 6.4% of the town; 94.5% of those families in poverty [7] |
| The poor pay most | A room has a least price | 29% of 10s, 9% of 75s |
| Death | Crowding, bad drains, poor food together | York deaths per 1,000: 27.8 poorest, 20.7, 13.5 best-paid workers. Infants: 247, 184, 173; servant-keeping class 94 |
| Water and drains last | Streets and drains cost £29 a house: 5d a week at 4% (C). That is 4% of 10s, 0.6% of 75s | Poorest area: 809 of 1,642 houses had their own tap, 742 their own closet. Middle area: 89% had a tap |
| Trams pass the poor | Twelve 2.5d fares = 2s 6d a week | 6% of a Milwaukee labourer's 42s; no workmen's tickets there |
| Clearance | The site is worth more empty; tenants own nothing | London, Old Nichol: 730 houses, 5,719 people, no help to rehouse [16] |
| By custom | Owners refuse; buyers flee | Baltimore: a £300 house sold for £125 after a Black family came into the row. Black tenants paid more for equal rooms, and usually got worse ones [9] |
| By law | Those with votes write it (I) | US cities passed racial zoning, 1910 to 1915; struck down 1917 [17] |

Owners gain; tenants pay in rooms, water and years of life. Mostly nobody intended it. The laws were deliberate, and appear only if step 10 produces such a government. Dual colonial towns likewise: 318 African cities still show their founders' planning, French ones more compact than British (R, abstract [18]).

## 5. How to compute it

1. **Radial solve** per town and decade: 60 rings or so; bisect p0 for each group. 120 towns x 10 decades: 5.3 s measured on this machine; finer rings changed Tournai's area by 3%.
2. **Shape:** walking-cost field (Dijkstra, about 4,000 used cells a town at most, 25 m or larger; a metre climbed = 8 m; rivers only at bridges). Fill cheapest cells to the area found, decade by decade. 120 towns: 0.3 s. Half discs on shores, strips in valleys and fingers along trams should follow (I; I timed only slopes and rivers).
3. **Lots:** give each cell its decade's lot, height and street width. Never change them unless F says so.
4. **Classes:** new cells to the highest bidders, old cells handed down; then recorded smoke differences.
5. **Services:** go down a street when payments cover interest on pipe or track. The rest wait.
6. **Streets:** old roads first; then per parcel, G. Compute only when a town is viewed; seed by town.

## 6. What today's engine does

`12-hover/src/relief.mjs`: eight avenues in every old town (450), a core size from a typed formula (453), quarters by nearest lattice point and hash (559, 588), gates and ring streets (644). `app.mjs` 502: radius 4 + 0.3 sqrt(p). `engine.mjs` 2254: population typed at 3,800 a town. No rent, wage, date, wind or owner.

## 7. Weak points

- **Class order** needs a price for old houses against new, and for clean air. No 1912 value found. **Gap.**
- **v = 0.5** is modern. From 0.25 to 1, Tournai runs 200 to 246 p/ha.
- **Small towns:** no measured built area found for any place under 30,000. Most of the sheet then rests on lot size alone, and my model is untested there. **Biggest gap.**
- **Net share 60%** joins streets and parks; works should be added from jobs.
- **Vacant lots** in boom towns: no rate found. **Gap.**
- **Family size** in Tournai and Milwaukee is assumed.
- **Pipe, tram and wall costs, market squares, churches:** no figures found. **Gap.** Take shops from report 29.
- **Who voted on drains; dates of service by district; flood discount on rent:** not found. Offices displacing homes: not modelled.
- Smoke: recorded outcomes only, by the safety rule.

## 8. Sources

1 [Ahlfeldt and McMillen, summary](https://cepr.org/article/tall-buildings-and-land-values) · 2 [Barthelemy and Flammini](https://arxiv.org/abs/0708.4360) · 3 Britannica 1911: [Middlesbrough](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Middlesbrough), [Milwaukee](https://en.wikisource.org/wiki/1911_Encyclopædia_Britannica/Milwaukee) · 4 [Public Land Survey](https://en.wikipedia.org/wiki/Public_Land_Survey_System) · 5 [Strano and others](https://arxiv.org/abs/1203.0300) · 6 [Heblich, Trew, Zylberberg](https://eprints.gla.ac.uk/223823/1/223823.pdf) · 7 [Rowntree, Poverty, 1901](https://archive.org/details/povertyastudyto02rowngoog) · 8 [Coeurdacier and others](https://www.restud.com/wp-content/uploads/2025/10/MS31434manuscript.pdf) · 9 [Board of Trade, American Towns, 1911](https://archive.org/details/costoflivinginam00grearich) · 10 [Board of Trade, Belgian Towns, 1910](https://archive.org/details/cu31924002402844) · 11 [Unwin, Nothing Gained by Overcrowding, 1912](https://archive.org/details/cu31924014454833) · 12 [Robinson, Width of Streets, 1911](https://archive.org/details/widtharrangement00robiiala) · 13 [Mills, Urban Density Functions](https://cooperative-individualism.org/mills-edwin_urban-density-functions-1970-feb.pdf) · 14 [Review of city growth models](https://arxiv.org/abs/2510.03045) · 15 [Angel and others](https://www.lincolninst.edu/app/uploads/2024/04/1834_1085_angel_final_1.pdf) · 16 [Old Nichol](https://en.wikipedia.org/wiki/Old_Nichol) · 17 [Residential segregation](https://en.wikipedia.org/wiki/Residential_segregation_in_the_United_States), [Buchanan v. Warley](https://en.wikipedia.org/wiki/Buchanan_v._Warley) · 18 [Baruah, Henderson, Peng](https://researchonline.lse.ac.uk/id/eprint/106621)
