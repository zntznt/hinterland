# 31. Audit of the present engine

Read: `12-hover/src/engine/engine.mjs` lines 1 to 5065 in full, the exports and findings (5067 to 6285), and the prose, app and checks only where they read values. Also `docs/attribute-model.md` and `docs/direction.md`. Line numbers are in `engine.mjs` unless another file is named. No code was changed and no test was run.

**Measured** means I ran the engine from a scratch script on 40 seeds (`audit-0` to `audit-39`), default knobs, 10 epochs. **Inferred** marks my own judgement.

## 1. The verdict

The engine has honest procedures and dishonest numbers. Water runs downhill, roads follow the ground, contamination builds up, people follow expected income. But nearly every quantity is an index from 0 to 100 with chosen weights, and nearly every facility exists because a count says so.

Five findings matter most:

1. **The number of cells makes the country.** Population is `3800 * regions.length` (2254). Measured medians (20 seeds): 45,519 people at 12 regions, 96,056 at 24, 203,094 at 50. The brief says results must not depend on the grid. Here the grid is the main cause.
2. **Facilities are quotas.** At 24 regions, all 40 worlds had exactly 2 aetherworks, 5 cities, 3 aeries, 2 named rivers, 3 garrisons and 2 shrines when founded.
3. **There is no economy.** Nothing is grown, sold, priced, eaten or paid for. There are no wages, rents, interest or goods. "Wealth" is a weighted average of four indices (2141). "Trade" is closeness to a port and the capital (2139).
4. **Nobody is born after the founding.** Growth is in the founding centuries only (2232). In the yearly loop people move, leave or die. The additions are a won revolt (4157) and small resettlements (3413). Measured: the median 24-region world falls from 125,688 people to 95,607.
5. **About half of all events are dated by dice, then given a place** (measured: 18 of 37 in an average world). The world outside is also typed in: a six-row table of prices and moods (298 to 305). The default outside world is one fixed chain that opens with two trade-war epochs, so all 40 worlds had an embargo.

## 2. Stage by stage

Kinds: **R** real relationship, **W** weighted score, **Q** quota or cap, **T** typed threshold, **D** draw from an invented range, **V** forced variety. "Step" is the brief's chain.

| Stage | What decides it | Kind | Lines | Replace with |
|---|---|---|---|---|
| Topology | A typed number of random points, evened out by relaxation | Q, D | 593-618; slider 5 to 64 at 10829 | Fixed fine lattice; settlements emerge (steps 7, 8) |
| Ore lodes | 2 to 4 live, 1 or 2 dead, 1 hidden, as random blobs; divided by the richest town, squared | Q, D, V | 853-888 | Deposits by rock and crustal history, in tonnes and grade (5). Today the best town is always exactly 100 |
| Ranges | 1 or 2 walked lines, each with a drawn length; a fallback guarantees one | D, V | 895-988 | Crust type, uplift and time (1) |
| Passes | 1 or 2 per range, at its lowest saddle | Q; saddle choice R | 980-987 | Lowest saddles found in the real relief |
| Sea side | One random side, a second at 35% | D | 870-874 | Position on a continental margin (1) |
| Raw height | Tilt, ridge bump, nine noise fields and three waves with typed strengths | D, W | 1033-1124 | Uplift, rock strength, erosion (1), in metres |
| Sea level | Drawn, then moved until water covers 3% to 24% | Q | 1137-1140 | Sea level against crustal height; no share fixed |
| Drainage | Priority flood: water leaves by the lowest way | **R, keep** | 1146-1164 | Keep; add rain as the weight |
| Valleys | Cut grows with the root of drained area, 9 rounds | **R in form** | 1170-1181 | Keep the form; erodibility from rock, real time, run to a stopping test |
| Lakes | Two broadest hollows of 14 to 160 nodes | Q, T | 1183-1197 | Every closed basin, by inflow against evaporation (3) |
| River courses | Largest drained area upstream | **R, keep** | 1292-1316 | Head threshold (1293) from runoff and slope |
| Named rivers | 1 to 3 by region count | Q | 1451, 1461 | All rivers above a discharge that matters for use |
| Town sites | Slope, height and water weights; then a score with bank, harbour and confluence bonuses | W | 1345-1390 | Land rent and market access choose the site (7, 8) |
| Territory | Walking cost outward from each town | **R, keep** | 739-829, 1393-1405 | Keep the method; costs from step 6, extent from trade areas |
| Temperature | Falls 46 points south to north, 0.35 per height point, plus noise | W | 1551 | Lapse rate, latitude, sea distance in C (2) |
| Rainfall | Start 92 or 50 by whether the wind comes off the sea, less distance and highest ground upwind | **R in idea**, W | 1552-1560 | Moisture budget along the wind in mm (2) |
| Discharge | Sum of rainfall indices over regions | R in idea | 1567-1573 | Rain less evaporation over drained cells, m3/s (3). `river_navigable` (40) is read by nothing in the simulation |
| Water access | Distance to water to 140 units; aquifer where a noise field passes 0.25 | T, D | 1584-1614 | Runoff and groundwater by rock (3) |
| Biome | Seven ordered cutoffs | T | 1628-1635 | Temperature, rain, evaporation (4). `stress.mjs:531` says forest was lowered from 68 to 48 so default seeds grow woodland: V |
| Fertility | 0.48 rain, 0.26 warmth, 0.08 water, 0.12 habitability | W | 1645 | Crop yields in t/ha by soil and season (4) |
| Bridges | 1 or 2 per river by score | Q, W | 1716-1732 | Build where traffic saves more than the span costs (9) |
| Ways | Least-cost path over slope, water, walls; used ground is cheaper | **R, keep** | 1742-1799 | Keep search and reuse; costs per tonne-km (6) |
| Wires | Least-cost line in the air | **R, keep** | 1800-1813 | Keep; cost per km and span |
| Relics | A delve and a tomb always, a third ruin at 75%; peril and yield typed | V, W, D | 1820-1845 | A starting history of older settlement, with few premises |
| Maelstrom | Half of worlds | D | 1850 | Premise tied to tide and strait, or remove |
| Travel cost | Distance x way x wall (4.5, 1.4, 2.2, 0.6) | **R in form** | 1868-1892; constants 34-36, 137-139 | Mode costs, handling, gradient (6). `FRICTION` (142) and `biome_move_cost` (1624) are never used |
| Capital | Best of fertility less 0.7 ruggedness, plus noise | W, D | 1943-1951 | Outcome of size, access and state history (8, 10) |
| Centrality | 100 at the capital, 0 at the farthest town | R, wrongly scaled | 1970-1977 | Keep the cost; drop the 0 to 100 |
| Aetherworks | One per 16 regions, by 0.7 centrality and 0.3 flat ground; capacity 60 to 100 | Q, W, D | 1989-1999 | Weber least cost: ore, water, fuel, freight, market, interest (7, 9) |
| Retention | 15 + 60 works + 25 centrality | W | 2003-2008 | Accounts: wages, rent, profit, who owns it (7, 10) |
| Roads | Cheapest tree joining everybody, plus links where the way round is 1.6 times longer | R; T | 2013-2052 | Build when saved freight repays cost (9). The method is good; "everybody" is the assumption |
| Ports | None, 1 or 2 by coastal count; best score | Q, W | 2061-2086 | Depth, shelter, hinterland freight, works cost (9) |
| Freeport | 65% of worlds with a pool | D, V | 2097-2108 | Follows from tariff difference and weak reach, or not at all |
| Founding wealth | Income mix by four sliders, ±5 noise | W, D | 2123-2202 | Output x price less cost, per head (7) |
| Artifice | 60 plus three weights, ±12 | W, D | 2199 | Capital stock and schooling (7, 9) |
| Founding population | 30 rounds of growth and moves; then rescaled to a total | R idea; Q | 2212-2263 | Births, deaths, food and wages (8). **Remove the rescale first** |
| Country share | 15% to 60% of town, drawn | D | 2226 | Farm labour demand (7, 8). Measured towns hold 73% of people, which is backwards |
| Tiers | Capital by office; next 20% cities, 40% works-towns | Q | 2278-2285, 4265-4275 | Labels from functions held, after the fact |
| Owners' share | 24 + works + ore + tier | W | 2303-2312 | Land and firm ownership (10) |
| Stillair | 45% of worlds; tract of radius 175 | D, V | 2325-2339 | One premise tied to a rock or a deposit |
| Skyway | 2 to 4 aeries; only where flight beats ground, then gain x value | **R test**, Q | 2340-2380 | Keep the test (2350-2351); fares and yearly return decide the count (9) |
| Grid | Trunk to works, then connect while people x wealth over cost passes a bar | **R shape**, T | 2412-2456 | Keep greedy return search; bar is interest, load, tariff and losses (9) |
| Blight | Plume by distance, wind, slope; stock that decays; river carries it on | **R, keep form** | 2498-2604 | Emission per tonne refined, soil half-lives |
| Disposal | Typed doctrine; sacrifice zone; ramp over 6 epochs; poverty weight squared | T, W, V | 2487-2551 | Cheapest disposal given land price and liability |
| Livability | Six weights less blight plus draw | W | 2618-2644 | Delete; use real income, food and mortality (8) |
| Blocs | Highest of three reaches; tie within 12 contested; under 25 ungoverned | R idea, T | 2695-2722; 140-141 | Force and revenue against distance cost (10) |
| Shrines, towers, garrisons, camps, sanctuary | Counts by region number, or a dice count, then score | Q, D, V | 2674-2684, 2730-2739, 4313-4322, 4521-4533, 4592 | Budgets, or believers and threats, that pay for them |
| Tolls | Each held gate on the least-cost path takes 15 or 10 | R path, T rate | 2761-2779 | Toll that maximises the holder's take |

**The yearly loop (2947 to 4208; one step is 25 years)**

| Part | What decides it | Kind | Lines | Replace with |
|---|---|---|---|---|
| Ore | Every mine loses 22% a step, worked or not | T | 2949 | Extraction chosen by price and cost; reserve falls by tonnes |
| Investment | Owners' share x wealth x typed development share | R idea, W | 2957-3000 | Return against interest (9) |
| Water denial | Hostile bloc 0.45, richer neighbour 0.7 | W | 3014-3033 | Rights and flow; mostly delete |
| Embargo, concession | Regime name; attention x reach x ore over 0.40, out under 0.20 | T; ore link **R** | 3047-3099 | Outside price and expected profit. Keep: interest leaves with the ore |
| Wealth | 60% old, 40% income, less tolls, plus gate income | W | 3100-3118 | Savings and accounts |
| Owners' drift | Return less growth, both signs | **R in form** | 3150-3203 | Keep; both terms from real accounts |
| Migration | Expected income (Harris-Todaro) plus amenities, then frontier and rush bonuses | **R core**, W | 3205-3294 | Keep the core with real wages and moving cost; delete `frontier` and `rush` (3274-3286) |
| Sorting from blight | Richer households leave first | **R** | 3328-3353 | Keep; rate from moving cost |
| Abandon, resettle | Livability under 20, or 45 and over | T | 3369, 3408 | People leave when wages elsewhere, less moving cost, are better |
| Works close | Town empty: **R**. Otherwise when ore falls below a drawn share | R; D | 3444-3455 | Close when price is below running cost |
| Works reopen | Two steps later, by score | T, W | 3458-3483 | Investment rule (9) |
| Strike, calamity, war coin, Dominion | Coins of 50%, 65%, 55%, 33% on drawn dates | D | 2829-2891, 3485-3609 | Prospecting spend; stock failure; bargaining; a power's cost and gain |
| Seizure, tension, treaty | Reach x taste less 22; war at 55 to 75 grievance | W, T | 2843-2856, 3626-3751 | Revenue at stake against cost of force (10). Keep the ledger |
| Drought, flood, quake, storm, discovery, ascendancy | Coins, then the most exposed place | D, then R | 2924-2935, 3758-3808 | Frequency from climate variance and fault slip; place already right |
| Crossing decay | Unfunded spans lose 0.22 a step | **R idea** | 3815-3819 | Upkeep cost and wear |
| Plague | Blight 70 and 500 people | T | 3842 | Mortality from water, crowding, dose |
| Reform | A dice roll against `iq`, then a ladder of cutoffs | D, T | 3872-3960 | Interests and revenue (10) |
| Revolt | Weighted grievance over a drawn bar; once a run; not before step 4 | W, D, Q | 4094-4190 | Relative income, repression and cost of rising |
| Succession | Reigns of 3 to 7 steps, so 75 to 175 years | D | 2900-2909 | Life tables; the step is wrong |

**After the loop**

| Part | What decides it | Kind | Lines | Replace with |
|---|---|---|---|---|
| Services, health | Grid distance and wealth; weights set to a published share | W, partly calibrated | 4294-4399 | Mortality by water, food, dose, crowding |
| Traffic | Gravity flows on least-cost roads | **R, keep** | 4409-4426 | Real tonnes and trips |
| Road class | Busiest 20%, next 40% | Q | 4427-4430 | Traffic that repays the surface |
| Market access | Hansen sum over road cost | **R, keep** | 4437-4446 | Keep raw, stop scaling to 100 |
| Smuggling, delvers, pilgrims | Mass on least-cost routes | R routes, W mass | 4466-4583 | Price gap times goods |
| Institutions | Cutoffs of 55, 60, 45; richest 15% get finance | T, Q | 4709-4746 | Demand thresholds in income and people |
| Culture | Distance from capital, grid, tier, noise | W, D | 4655-4696 | Descent, isolation, contact and schooling (10) |
| Names | Sound chains by land type | **R, keep** | 335-555, 4748-4979 | Keep; register from culture, not ore 50 |
| Epithets | First cutoff that matches | T | 4984-5004 | Keep the idea; ranks or real units |

**Three small faults found on the way.** Drought, flood and quake add blight (3786, 3790, 3793), but `computeBlight` overwrites it in the same step (3826), so those lines do nothing. The founding places towns that livability then deletes in year one, as the code admits (3370). Default epochs are 10 in the direction document and 0 in the code (153).

## 3. What already emerges and should stay

- **Hydrology:** priority flood, stream order, valley cutting, marching-squares shores.
- **Movement:** the heap, the path walk, the wire walk, territory by travel cost, tolls along the path really used.
- **Flows:** gravity traffic, Hansen access, routed smugglers and pilgrims.
- **Feedbacks:** blight as a decaying stock; expected-income migration; selective flight from blight; r minus g; foreign interest that leaves with the ore; grid and skyway only where they pay.
- **Bookkeeping:** named streams, events, holdings, per-epoch snapshots.

Keep the structure. Every coefficient inside still needs a source, a derivation or removal.

One principle in the old documents conflicts with the new rule. `attribute-model.md` section 8 requires every mechanism to reach both signs, and `direction.md` section 7 requires variety of verdicts. That is forced variety. It explains the sacrifice-zone ramp and the rush bonus. A real relationship may have one sign.

The sliders conflict too. The income weights, `bias`, `gt`, `iq` and `regions` set outcomes. They should go. `order`, `openness` and disposal can remain only as laws a government chooses, whose effects are then worked out.

## 4. Who reads each value, and what breaks

**General breakage.** Stage 3 clamps and rounds almost everything to whole numbers from 0 to 100. Most map lenses divide by 100 (`app.mjs:148-150`). `stress.mjs` rejects values outside 0 to 100 in at least ten places (first at 136). All 30 stored worlds are compared exactly (`tools/fixtures.matrix.mjs`), so any change fails them until they are remade.

- **Height.** Read by climate, biome, passes, stillair, sanctuary, floods, livability, contours at fixed levels (1678), hachures from 45, range kinds (4772), pass kinds (4863) and names from 62. In metres, all these cutoffs fire at once. The relief drawing takes the grid itself, so its scaling must be checked too.
- **Temperature and rain.** Read by biome, fertility, discharge and ground colour (`app.mjs:370`, `relief.mjs:1025`), the rain finding (needs a gap of 8, line 9171) and river kinds (4780). `stress.mjs:533-550` recalculates biome and fertility with the same formula and fails at once.
- **Ore** (`E`, `endowment`). Read by income, concessions (`E/40`), owners' yield, strike, war, reform (60), smuggling (30), tenure and era (50), name register (50), the drawn mine (`app.mjs:514`, 55) and voices (40). In tonnes, every cutoff is always true.
- **Population.** Read by grid score, sacrifice zone (1,200), jobs (`/900`), plague (500), tavern (120), abandonment (22), traffic, access, burden and findings. Town size on the map is `4 + 0.3 * sqrt(p)` (`app.mjs:502`) and fields fill at 6,000 people (508). With real cities the drawn capital would cover its neighbours. **Population breaks the drawing first.**
- **Wealth.** The most read value. Income, investment, migration, blocs' prizes, services, health, reform, revolt and segregation use it. So do Gini, floor, verdict (±8% and ±0.04, 6213-6222) and voices, which treat 60 as rich (9307). Measured median is 14. Ratios such as Gini survive a change to money per head. Sums such as `100 - wealth` and `injustice` (2602) do not.
- **Centrality and travel cost.** Decay lengths 400, 334, 374, 534, 600 and 1,068 are all in today's cost units. In money or hours, every reach goes to 0 or 100.
- **Blight, tolls, owners' share, trust, legibility.** More than 30 voice and ledger conditions use cutoffs of 20 to 50 (9384 to 9688, 9887 on).
- **Grid, port, aerie, works, tier.** Yes or no values and labels. Safe if kept as labels, but prose lists their names, so 300 of them would flood a sentence. `stress.mjs:77` recalculates the 20% city quota.
- **Epoch.** The year is `1000 + 25 * epoch` in the engine, app and series export. The default ends in 1000, ten steps in 1250, the maximum in 1600. None reaches 1912.

**The safe way.** Hold real values under new names with their unit (`pop_people`, `elev_m`, `rain_mm`, `income_per_head`). Build the old 0 to 100 fields from them in one adapter, used only by prose, drawing, exports and checks. No cause may read an adapted value. When a reader is rewritten, its old field dies. The adapter's scales are display choices, so they are allowed, but only at the edge.

## 5. Is the region graph good enough?

**No.** It can carry politics and history. It cannot carry an economy.

Measured straight distance between neighbours averages 83 km at 24 regions and 57 km at 50. The 73 km figure lies between them. One region averages 6,080 km2 at 24 and 2,919 km2 at 50.

- Report 01 puts most small-town trade within 10 km and railway towns 13 to 16 km apart. An 83 km link hides four to six market towns.
- One region holds one rainfall, one soil, one ore figure and one price. Rent falling with distance to market, which decides crops and towns, happens entirely inside a cell.
- A mine, its coal and its port share or miss a cell by luck.

**Use the grid that already exists.** The relief lattice is 161 x 101 = 16,261 nodes, 3.02 km apart, about 9.1 km2 each. Measured land is 12,003 to 15,336 nodes, median 12,480. That gives three to four nodes across a 10 km market radius, which I judge (inferred) the coarsest that shows a market area. The heights, water and path finder are already there.

Three levels, each doing one job:

1. **Lattice, about 12,500 land cells:** climate, soil, yields, deposits, farm rent, rural people.
2. **Markets, a few hundred, number not set:** any cell may become one where trade covers its fixed costs. Prices, wages, freight, works, railways and lines live here.
3. **Districts, 24 to 50 or whatever emerges:** sums of cells. State, blocs, events, names and prose stay here.

**Time.** A one-source path walk took 3.8 ms on this lattice, 11.7 ms at 1.5 km and 82 ms at 0.6 km. Giving every cell its nearest market is one walk. Costs between 400 markets are 400 walks, about 1.5 seconds, needed only when the network changes, and a sparse market graph makes yearly updates far cheaper. Today geology takes about 200 ms and society 3 to 7 ms. The app reruns society for each decision and counterfactual (`app.mjs:1738`, `1815`), so a society costing seconds must be cached by year or run off the main thread.

**Two cautions.** A 3 km step cannot see a railway grade or hairpin; grade must be read along the finer path. And the brief needs a proof: run the same world at 6, 3 and 1.5 km and require totals, town sizes and line lengths to agree. If they do not, the model is wrong, not the grid.

## 6. What survives

- **Determinism: all of it.** The same settings gave a byte-identical export twice. The random generator and named streams stay. Two repairs: give each deposit, fault and year its own stream, because today lodes share one stream in order (853-879); and key streams to position, not region number, or a changed town list renames everybody.
- **Seeds:** the link format, the three seeds (land, luck, outside world) and `ch` stay. Old links open a different world, which the owner accepts. The outside seed should draw price, interest and wage series from measured ones, replacing the regime table.
- **History loop:** keep the shape (state, update, event, snapshot). Change the step to one year for investment, harvest and prices, which needs a warm-up from an earlier date to 1912. Railways, a boom and a generation do not fit in 25 years. Event dates also depend on run length (`evWindow`, 2828), so a shorter run is not the start of a longer one. That must end, and it will let any year be shown honestly.
- **Events:** keep type, place, year, names and consequences. Change the trigger from a coin to a state being reached. Keep dice for real chance: weather, quakes, finds, deaths. Event counts then vary, which prose must accept.
- **The reign:** choices stay as laws and contracts. The rule that option 0 is what would have happened anyway still works.
- **Prose:** the composition engine, the audit of every number against the export, names and grammar stay. Conditions and number formats must change. Claims about regions become claims about districts.
- **Checks:** keep those on geometry, determinism, purity, accounts and honest numbers. Drop those that repeat a weighted formula or assert a quota. Add checks for conservation (people, tonnes, money), grid independence, and believable totals against real regions.

## 7. Order of replacement

Each step ends with a world that opens, draws, exports and tells its story.

| Step | Change | Why it still runs |
|---|---|---|
| 0 | List every number with its kind; add unit names and the adapter; record today's outputs | Adapter returns today's values; bytes identical |
| 1 | Kilometres, metres and years as units; separate streams | Conversion only, apart from the streams, which move worlds once |
| 2 | Rock, uplift and relief in metres; sea and lakes by balance | Same grid shape; adapter gives height 0 to 100 |
| 3 | Temperature, rain, runoff, discharge on the lattice | Averaged into regions |
| 4 | Soils, vegetation, yields; then deposits in tonnes | Adapter gives fertility and ore index |
| 5 | Transport costs by mode, in money and hours | `edgeCost` keeps its name; decay lengths become derived |
| 6 | New economy and population **in shadow**: computed, shown and checked, read by nobody | Old society still drives everything |
| 7 | Swap: population and markets, then wages and income, then works, mines and ports | One reader group at a time through the adapter; districts are sums |
| 8 | Drawing by real town size | Must land with the population swap, not after |
| 9 | Yearly step with investment: rail, road, line, skyway | Epoch snapshots become chosen years, so slider and series still work |
| 10 | Ownership, state reach, conflict; event triggers | Same event records |
| 11 | Culture, institutions, town plans | Same labels |
| 12 | Prose, findings, voices and lenses in real units; delete adapter, dead sliders and mirrored checks | Last readers leave |

Go down the chain, because each stage is tuned to the one above. Replacing the economy first would mean fitting it to a climate and ore about to vanish. Do step 6 early in small form, though: on steps 3 to 5 it is the best test of whether the inputs are good enough.

**The two riskiest points** (inferred). Step 7, because population reaches the drawing, every service and most prose together. And step 9, because roads, works and wages decide each other. Work each year from last year's network, so there is no circle to solve inside a year.

## 8. Limits of this audit

I read the prose, app and drawing files by searching for values, not line by line, so section 4 may miss readers. Counts come from 40 seeds at default knobs. I did not check whether the papers cited in the code say what it claims. The timings are from one machine and one simple path search.
