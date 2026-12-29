# Hinterland: plan for a world that grows from causes

Version 2, 27 December 2026. It replaces PLAN-v1.md, which set outcomes as targets. It rests on reports 22 to 44 beside this file; their rules are in 21-emergence-brief.md. Nothing here is built.

## 1. The idea

A world is a chain of causes. We say where the region lies on an Earth-like planet, who settled it and when, and how the magic works. Everything else follows: height, rain, farms, mines, towns, railways, wealth, injustice, buildings and names.

**The rule.** No outcome is typed in. Every number is measured, derived, drawn from a real spread, a named premise of the magic, or purely technical. A technical number must not change the result.

**The setting.** A fantasy 1912 with every resource such a world needs, coal and oil included, and aetherstone beside them. The sheet stays 100 leagues across, 483 x 302 km.

**The region is open.** Prices, interest, outside wages and migrants come from the world beyond.

**Injustice is a result.** It comes from ordinary decisions such as a line that does not pay, a rent that follows the owner, or a debt after a bad harvest. Deliberate acts (seizure, forced labour, unequal law) come only from a decision by those in power in that world. Today one of the engine's three waste policies sends pollution to the poor by formula (engine.mjs 2527 to 2538). That goes.

**Safety.** No biohazards: nothing on germs, poisons, doses or how they spread, and nothing on making weapons. Disease appears only as recorded death rates.

## 2. The chain, and how far to trust each link

| Step | What decides it | Tested against real places | Trust | Reports |
|---|---|---|---|---|
| 1. Rock and height | Crust type, uplift, rock strength, running water, time | Black Forest: tops 1,234 to 1,505 m, real 1,493. Taiwan: 1.35 to 1.9 times too high | Fair | 22 |
| 2. Climate | A real stretch of coast's weather, pushed over our mountains | Western Ghats: 1% off. Oregon: 23% too dry, worst in its valley | Fair | 23 |
| 3. Water | Rain less evaporation; measured river shapes | 52 US rivers | Good | 24 |
| 4. Soils and yields | Water, nitrogen, growing season | Caucasus, Kansas, Mississippi | Fair | 25, 32 |
| 5. Ores, coal, oil | Rock type, real sizes and grades, clustering | Tin right; oil in 31 of 46 basins; tungsten about 4 times too high | Fair | 26, 33 |
| 6. Cost of moving things | Slope, surface, engine, wages | US farm haul 17 cents, real 19. Uganda railway within 4% | Good | 27, 42 |
| 7a. Farms | Each hectare goes to what leaves the most rent | Farm workers in Iowa and Kansas within 14%, partly circular | Fair | 32 |
| 7b. Mines | Price less cost against interest | Four districts believable | Fair | 33 |
| 7c. Factories | Materials, fuel, wages, buyers, early start | Local trades fairly right. Steel and free trades wrong | **Weak** | 34 |
| 8a. Population | Jobs, births, deaths, migrants following kin | Iowa: 2.16 to 2.39 million, real 2.22 | Good, but only young American states | 29, 35 |
| 8b. Towns | Customers in reach, minimum shop sizes, history | Number right. Too many middling, biggest too small | Fair | 29 |
| 9a. Railways | Receipts against interest, by who builds | Iowa: length within about a quarter. Places barely better than chance | **Weak** | 36 |
| 9b. Lumen lines | Saving against yearly charge | One county | Fair | 30 |
| 10a. State and owners | Travel time, exports, cheapest money | Capitals of 44 US states; revenue of 52 countries. Civil war fits poorly | Mixed | 39 |
| 10b. Inequality | Household accounts, credit, votes, inheritance | One Georgia county: 44 to 61% of families in debt, real 58% | Fair, loose | 44 |
| 10c. Peoples | People copy those they can reach | One Swiss border right, one weak | Fair | 40 |
| 11a. Town shape | Rent, wages, travel to work, dated lots | Tournai 17% too dense, York 38% | Fair; **untested under 30,000 people** | 37 |
| 11b. Buildings | Cheapest wall and roof that work there | Most of six places right, Baku wrong | Fair | 38 |
| 12. Damaged land | Size of works, valley, river | Two smelters only | **Weak** | 41 |
| Outside world | 1912 prices, interest, wages by income | Wages of 23 countries | Good | 28, 43 |

**Read this table as it stands.** Single links work. The whole chain has never been run together, and errors may add up. Most tests are American, which could make every world feel American.

## 3. The magic: what only we can decide

Science cannot say how strong magic is. These are premises, and everything after them is computed.

| Premise | Proposed | Status |
|---|---|---|
| Where aetherstone lies | Like real vein ores around old, odd volcanic rock (26) | Settled; some worlds have none |
| **How much energy a tonne holds** | Open | **Needs your eye** |
| How much becomes lumen, and what lines lose | 10 to 22%, and losses like electric lines (30) | Settled unless the trial says otherwise |
| How well lumen is stored | Canisters like lead batteries; cheap storage at the works (30) | Same |
| **How lift works** | Open | **Needs your eye** |
| What only lumen can do (healing, wards) | Kept from the game; who pays is a gap | To define |
| How much land refining spoils | As much per worker as a real smelter (41) | Settled |

**The problem.** With the first guesses, the magic almost disappears. Aetherstone never pays as plain fuel (33). An airship lifted by lumen costs $0.87 a km against $0.99 for hydrogen, because crews on the ground and wrecks cost most (42). Most worlds would get few aeries or none, and high mountains would stop them.

**The answer** is a trial, not a guess: grow the same world with weak, middling and strong aetherstone, and with a lift cell that only floats or one that also holds a ship steady. You choose the world that feels right. That fixes the premise for every world.

**Dropped:** the idea that aetherstone is charged by radioactive decay. It made the magic weak and is not needed. Its rule that old rock is rich and young rock poor goes with it.

## 4. Where the reports disagree, and what I use

- **River widths.** v1 said main rivers were about right. They are 1.4 to 3 times too wide at the mouth (24).
- **Wages.** Report 43's rule, not 28's, which put poor countries about 44% too low.
- **Labour's share of a harvest.** 29 types 0.6, while 32 measures about 0.53. Compute it from crop and method.
- **Fares.** American fares are five times India's. Use the kind of country drawn (43).
- **Capital city.** Not automatically the largest: only 13 of 44 US state capitals stood in the largest county (39).
- **Aetherworks.** No longer kept near the centre by design. Costs decide: by the customers or by the mine (34).
- **Returns against growth.** Never coded as a formula. Household accounts must produce the spread of wealth (44).
- **Number of peoples.** Not set. It follows from arrivals, time and terrain (40).
- **"Both outcomes" rule** (attribute-model.md, section 8). It forced variety. New wording: *across many worlds, a mechanism may go either way where real evidence says it can; no single world is pushed.*

## 5. What must be solved first

In order of danger:

1. **Results change with the size of the grid.** Heights move 17 to 26%, railway length about a quarter. The model is wrong until they agree at two or more grid sizes.
2. **Railways land in the wrong places.** Spreading track by population matched Iowa's counties better than our model. Likely causes: no yearly limit on money and labour, coal left out, and no measure of what landowners could pay. Test next on state-built Victoria.
3. **Factories.** Start in 1850, carry old works forward, and import what the region would not make.
4. **An old, settled country.** Nothing has been tested on one, and many worlds will be one.
5. **Small towns.** No measured built area under 30,000 people. Measure some from old survey maps.
6. **Where rich and poor live.** Rent alone puts the rich in the centre. Test old houses passing down.
7. Smaller ones: Oregon's dry valley, tungsten, soft building stone, more smelters.

**A gap stays marked as a gap.** It is never filled with a number that merely looks right.

## 6. Order of work

Everything is local. You see each stage before the next begins. The live game is untouched until stage 5.

**Stage 1. The land.** Rock, height, climate, rivers, soils and ores, in a new module beside the game. Problem 1 is solved here.
*You see:* three very different lands as shaded maps.
*Done when:* heights and rivers agree at two grid sizes, the real tests above still pass, and you like the land.

**Stage 2. Time (rewritten 28 Dec 2026 at the owner's request: a long history, not 62 years).** One world, four clocks, each only as fine as what it follows:

| Clock | Span | Step | What happens |
|---|---|---|---|
| Rock | millions of years | about 10,000 years and up | crust, rivers, volcanoes (stage 1, running) |
| Ice and sea | last 120,000 years | hundreds of years | sea falls and returns, valleys drown, river plains and soils form |
| Peoples | first farmers to 1850 | about 10 years | farming spreads, languages part, woods are cleared, soils thin, first towns, roads, faiths, states, lords and tenants |
| Industry | 1850 to 1912 | 1 year | everything already planned: works, rail, ports, lumen, owners, unions, laws |

*Why it matters:* it solves problem 4 (an old settled country) at the root, since old towns, crooked roads, estates and grudges would be left over from something. Unequal starts are inherited, not drawn.
*Events come from causes, on measured odds:* eruptions, earthquakes, floods, droughts and hard winters strike by their real frequencies in that crust and climate. Harvest failure, hunger, flight, revolt, war and new crops then follow from prices, stores, roads and power. Nothing is scheduled. Sickness enters only as a yearly death rate that varies with hunger and crowding, as measured; how it spreads is not modelled (safety rule).
*To research first, one agent each:* spread of farming and clearing; towns and roads before railways; land ownership and lordship over centuries; states and war; natural hazards by setting; prices, wages and hunger before 1850; craft and technology; how magic was used before industry.
*You see:* the same three lands at a dozen dates, and a chronicle in which every line names its cause.
*Done when:* one old European region and Iowa both come out believable from the same rules, one with a long history and one with a short one, and Victoria's railways fall in the right places. Nothing adjusted for any of them. Money, goods and people must add up.

**Stage 3. The magic trial.** One land, several strengths. *You choose.*

**Stage 4. One sample stretch, drawn properly.** About 120 x 80 km at true size, in atlas quality: a river city, a mining valley, a farm country, a port and wild land. Towns with dated rings, buildings from local materials, thin lines, names in their peoples' languages. Problems 5 and 6 are solved here.
*Done when:* you say it looks right.

**Stage 5. Into the game.** In the order of report 31: units and one translating layer first, then land, climate, soils, costs, the new economy beside the old, the swap together with the new towns, then years, politics, culture and prose. Released all at once.

**Stage 6. Seeing why.** Click a place and see where each dollar goes, which line was refused and why, the price of borrowing, who may vote, and a day's wage against the doctor's fare. Each gap is marked *byproduct* or *by law*. No single injustice score.

## 7. What changes in the game

- **Every world changes, once.** Old links open a different world.
- **Sliders that set outcomes go** (income weights, bias, number of regions and the like). In their place you choose causes: the kind of coast and crust, who settled and when, and the laws.
- **The economy runs on squares of about 3 km.** The 24 to 50 regions stay as political districts.
- **Time runs from the making of the land to 1912,** on four clocks (stage 2), instead of steps of 25 years. The slider can go back to the first farmers.
- **Growing a world may take about a minute.** Adding the separate timings gives 37 to 62 seconds; they have not been measured together. It would run in the background once and then be saved.
- **Checks.** Those that assert a quota go. New ones: nothing appears from nowhere, grid size does not matter, and results are believable against real regions.
- **What stays:** drainage, least-cost paths, territory by travel cost, traffic, migration, seeds, events and the writing.
- **Kept from v1:** true sizes, thin lines, the list of what is wrong with today's map, zoom 16, and the parked hover on railways.

## 8. How we will know it is good

1. **No typed outcomes.** Every number carries its kind and source, and a check refuses any without.
2. **Real regions come out** from the same rules, including ones we did not use while building.
3. **Twenty worlds in a row are easy to tell apart,** without anything forcing them to be.
4. **Every town, line and gap can say why it is there.**
5. **You like looking at it.**
