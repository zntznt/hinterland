# 38 Buildings: how they are built and look

US dollars of about 1902 to 1912, tonnes, metres. **M** = read in source [n]; **C** = calculated by me; **K** = general knowledge, unchecked; **I** = my inference.

**In short:** builders take the cheapest wall and roof that work. Carriage decides which materials compete, interest how long they last, land price the storeys, density whether wood is banned. Old houses stay, so towns are layers.

## 1. The relationships

**A. Wall and roof.** For every material that can be had, per m2:
`cost = goods at source + t x carriage (report 27) + days x wage`
`yearly cost = cost x r / (1 - (1 + r)^-life) + upkeep + heat lost`
r = the builder's interest rate. Poor builders choose by first cost, rich ones by yearly cost.

**B. How far a material travels.** `distance at which price doubles = price per tonne / cost per tonne-km` (C):

| | $ a tonne at source | Cart, km | Rail, km |
|---|---|---|---|
| Rubble stone | 1.3 | 10 | 240 |
| Brick | 2.7 | 20 | 510 |
| Cement | 7.6 | 58 | 1,460 |
| Sawn softwood, at a US mill; British port | 6; 19 | 47; 143 | 1,170; 3,570 |
| Slate | 17 | 130 | 3,260 |
| Steel girders | 39 | 300 | 7,400 |
| Galvanised sheet | 63 | 480 | 12,000 |

So before rail, walls are the local ground; rail brings brick, slate and sawn wood; rubble stays local.

**C. Roof pitch follows the covering, and rain picks the covering.** Lowest pitch: slate 25 degrees, safer 30; metal and asphalt almost flat (M [2]); thatch 50 (M [3]). Steeper costs more (`area = plan / cos(pitch)`), so builders stay near the minimum; exposed sites need more (M [2]).
Flat roofs among 577 societies with rectangular houses (C from [4]):

| Rain, mm | under 250 | 250-500 | 500-750 | 750-1,000 | 1,000-1,500 | 1,500-2,000 | over 2,000 |
|---|---|---|---|---|---|---|---|
| Flat, % | 45 | 52 | 44 | 25 | 14 | 2 | 1 |

79 of the 91 were earth. Use the row as a probability, not a cut-off.

**D. Thick walls.** The daily swing shrinks by `exp(-L/d)`, `d = sqrt(a x 86,400 / pi)`, a = conductivity / (density x heat capacity). Earth and brick: d = 0.11 m (C; properties K). So **0.32 m removes 95% of the swing**; delay 12 hours at 0.35 m (matching M [5]). Measured in a Nubian house with 0.5 m mud walls: the coolest room 28 to 32 C, elsewhere in the house up to 44.7 (M [6]).

**E. Windows and heat loss.** `loss = U x area x degree-days`; U = 1/(0.17 + L/k). Log 0.2 m: 0.6; lined frame 1.4; one brick 2.0; single board 3.0 W/m2K (C). Glass loses far more than a wall (K), so dear fuel shrinks windows. In mild winters a single board is enough.

**F. Courtyards.** Not mainly coolers: one measured Egyptian court was 0.3 K *hotter* than outside ([6], search extract). They light and air plots built wall to wall. 12% of societies under 250 mm of rain have them, 2% over 2,000 mm (C [4]). Rule: attached plot too deep for street windows gives a court. **Verandahs and posts:** floors on piles, none under 500 mm, 18% over 2,000 (C [4]).

**G. Storeys.** Cost per m2 of floor rises as `h^0.1` up to nine floors, faster above (M [7], modern data). Sharing land gives `h = (land price per m2 / (0.1 x c))^(1/1.1)` (C), c = one-storey cost. At c = $15: land at $9 gives 5 storeys, $19 gives 10. Then ceilings: **5 or 6 without lifts; about 10 in bearing masonry**, whose piers eat the ground floor; 18 or 19 with a metal frame (M [8]).

**H. Fire.** Wood spreads fire to neighbours, a cost the builder does not pay. So by-laws ban it where buildings touch and a town can enforce. Large British cities did (M [9]). US loss 1907: $2.51 a head, six European countries $0.33; 129,117 of 165,257 fires were in frame buildings (M [10]). Bans often follow a great fire: Alesund, 1904 (M [11]).

**I. Age layers.** Britain had 3.67 million inhabited houses in 1851 (M [12]) and 2.0 million dwellings from before 1850 in 1966 (M [13]): **0.53% lost a year, half gone in 131 years** (C). In a town growing at g, `share older than T = exp(-(g + 0.0053) T)`: past 50 years, 77% at g = 0, 28% at 2%. Losses come in bursts, from events and policy rather than age (M [14]).

**J. Custom.** Climate, society and neighbours together predict wall material for 55% of 1,000 societies (guessing the commonest, 38%), roof 67% (50%), floor level 85% (79%); language family matters too (M [15]). So when choices lie within the error of the prices, take the neighbours' form.

**K. Monuments.** Italian church floor built, 1328 to 1861: elasticity **1.7 to income a head, 1.5 to population** (standard errors 0.8, 0.3; M [16]); after 1861 the income trend turns negative. So surplus sets the amount, ownership (step 10) the patron. Rivals build more: Baku's oil barons competed in gifts (M [17]). Ornament is buyable: plain church $5.60 to 7.80 a m3, ornamental 7.80 to 13.80 (M [1]).

## 2. The constants

**Quantities per m2 of wall** (M [1], converted C)

| Wall | Tonnes | Goods | Work |
|---|---|---|---|
| Brick, 0.23 m | 0.32 | 129 bricks at $6.50 a thousand; 12 kg lime | mason lays 1,200 to 1,500 a day, with 1.25 helpers |
| Rubble, 0.46 m | 0.77 | 0.6 to 2 cubic yards quarried a man-day | mason and helper 2.3 m3 a day |
| Wood frame, lined | 0.07 | 0.11 m3 | 0.12 day |
| Earth, 0.40 m | 0.7 (K) | the plot | 1.1 days (100 pressed blocks a man-day [18]; hand moulding differs) |

**Roof coverings**

| | $ per m2 laid, US 1902 [1] | kg/m2 [2] | Life, years |
|---|---|---|---|
| Slate | 0.97 to 1.29 | 44 | 40 seen, not the limit [1] |
| Tile | 3.2 to 3.6 | plain 88, pantile 54 | gap |
| Wood shingle | 0.48 to 0.54 | gap | 15 usual, 28 seen [1] |
| Tar and gravel, flat | 0.43 to 0.54 | gap | 12 to 18 [1] |
| Corrugated iron, sheet only | 0.61 (C, [2] and report 28) | 9.8 | gap |
| Thatch | gap | 32 | straw over 50; ridge 12 to 15 [3] |

**Interest chooses the roof** (C): near a quarry, slate beats shingle below 5.6%; far away only below 1.6%, or where shingle is banned.

**Whole buildings, $ per m3** (M [1], US 1902, converted): plain frame house 1.8 to 2.1, brick 2.5 to 2.8; brick tenement 3.5 to 4.2; large mansion 11 to 14. Timber-floored mill 2.4, fireproof 4.9 (averages): **fireproof concrete doubles cost**, so it pays only where fire or land is dear.
**One small wooden house:** 36 m2, American north-west, 1907: 17 m3 of wood, 12.5 t, 25 days' work, $227 [1].

**Colour from above.** Computed (C) from measured laboratory spectra [19], daylight, sRGB; Y = share of visible light reflected.

| Material | Colour | Y |
|---|---|---|
| Granites | #72736D to #9D8E84 | .17-.28 |
| Basalts | #3B3A37 to #6E6D6A | .04-.15 |
| Limestone: pale; common; dark | #D3C4A8; #A79881; #646563 | .56; .32; .13 |
| Sandstone: buff; red; dark red | #B19E82; #A46A4D; #6C4A3A | .35; .19; .08 |
| White marble, weathered | #EBE5D6 | .79 |
| Slates; weathered roof slate | #525352 to #777B77; #77736F | .09-.19; .17 |
| Dry-land soils (mud walls and roofs) | #957245, #A1855C, #BAA37E | .19-.38 |
| Red brick | #7D4832 to #826659 | .09-.15 |
| Weathered terracotta tile | #6B5D52 | .12 |
| Copper: slightly weathered; ten years; old | #756D61; #A76D43; #94AB9A | .16; .20; .38 |
| Galvanised, weathered; rusted | #919694; #553528 | .30; .05 |
| Bare pine; concrete | #E0B87F; #978976 | .52; .26 |

Blend by area in **linear light**. Old tile and brick are far duller than the orange usually drawn.

## 3. Inputs and outputs

**Needs:** rock, clay (1); temperature, rain, wind (2); floods (3); timber, reed, straw (4); carriage (6); wages, prices (7, 8); interest (9); patrons, law, custom (10); land price, plots (11).
**Gives,** per quarter and decade: wall, covering, pitch, storeys, court, cost, surviving share, colour; great buildings with patron and volume.
**Feedback:** fires reset quarters; higher blocks change density.

## 4. What emerges: six places tested

Wall cost, $ per m2, by A. Wages from report 28 or K; distances K; prices American or British.

| Place | First cost, cheapest first | Really built | Verdict |
|---|---|---|---|
| Shibam, Yemen, about 1900 | mud 0.24; stone 1.70; single board 6.87; brick 45 | mud, to 11 storeys [20] | right |
| Alesund, before 1904 | brick 1.40, stone 1.43, lined frame 1.49: a tie | wood [11] | right only when heat is counted |
| Alesund, after the ban | brick 1.40, stone 1.43 | stone, brick, plaster [11] | right |
| London, 1900 | brick 1.39, lined frame 1.66, stone 2.84; wood banned | brick, slate (K) | right |
| West Kansas, 100 km from rail | lined frame 2.39, earth 2.43 | sod common [21] | tie; own labour tips it |
| The same, railway near | frame 1.55, earth 2.43 | frame (K) | right |
| Brisbane, 1900 | single board 1.08, brick 1.64, lined frame 1.74 | single-skin wood, iron roof [22] | right |
| Baku, 1900 | mud 0.81, brick 0.99, stone 1.39 | sawn limestone [17] | **wrong** |

- **A caution:** a single board is the cheapest wall wherever wood is sold (Alesund 0.92, London 1.02, Kansas 0.96 to 1.45). I left it out there because heat loss, valued by E, makes it the dearest or nearly so. The right answers for cold places rest on that term.
- **Baku fails** because I priced stone as hard rubble. Its soft limestone was cut into blocks (K): less work, thinner walls. Stone needs a hardness from step 1.
- **Baku's layers:** 13,000 to 215,000 people in 50 years (report 18) is g = 5.6%: 5% of houses are older.

**Lumen: no new premise.** At about 0.94 cents a kWh (report 30) lumen heat costs $2.60 a GJ; coal costs 0.10, or 0.56 after 100 km by cart (C). **So lumen does not fire bricks, burn lime or make cement.** It pays where little energy does much: lifts, light, stone saws. So taller, deeper blocks and more cut stone on the grid, five storeys off it. A stronger lumen-worked material would be a real premise; I advise none.

## 5. How to compute it

1. Per town and decade, price every wall and roof: plain arithmetic, a few ms (I, not timed).
2. Remove what cannot be had and what law bans.
3. Roof: draw flat or pitched from C; take the cheapest covering its pitch allows.
4. Storeys from G by land price.
5. Add each decade's houses, multiply older ones by 0.9947 a year, apply fires.
6. Great buildings from K; then blend colours.

## 6. What today's engine does

- `12-hover/src/engine/engine.mjs` 4711 to 4724: temple, keep and market appear by typed thresholds. No material, cost or date.
- `12-hover/src/relief.mjs` 585, 593 and 663: roof set drawn at random; 649: every old town gets set 0.

## 7. Weak points

- **Gaps:** thatch, tile and earth costs in 1912; soft-stone cutting; plate glass prices; iron roof life; snow against pitch; limewash, thatch, lead and zinc spectra; soot and lichen; insurance rates by wall type.
- **Heat** (E) assumes the whole house is warmed; real families heated one room. In full it favours logs everywhere, even London, so the table ranks by first cost.
- **Olgyay and Givoni not opened;** the 1,000-society study and physics stand in.
- **Earthquakes:** Messina had to rebuild to resist them after 1908 (M [23]); cost not found. Apply as a law after a shock, like fire.
- Half-life is British, comparing houses with dwellings; churches are Italian; storey cost is modern. Single-board timber (0.07 m3 a m2) is my estimate.
- How much of brick's price is labour is unknown; I assumed 60%. At 30 to 90% London, Brisbane, Shibam and Kansas keep their winner; Alesund's tie reorders, and at 90% brick ties mud in Baku.

## 8. Sources

1 [Gillette, Cost Data, 1910](https://archive.org/details/handbookofcostda00gillrich), sections V, X; 2 [EB Roofs](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Roofs); 3 [Thatching](https://en.wikipedia.org/wiki/Thatching); 4 [Ethnographic Atlas with climate, D-PLACE](https://github.com/D-PLACE/dplace-data); 5 [Rammed earth](https://en.wikipedia.org/wiki/Rammed_earth); 6 [Two houses in Upper Egypt, 2025](https://www.mdpi.com/2075-5309/15/24/4450); 7 [Ahlfeldt and Barr, 2020](https://cep.lse.ac.uk/pubs/download/dp1704.pdf); 8 [EB Steel Construction](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Steel_Construction); 9 [EB Building](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Building); 10 [USGS Bulletin 418](https://pubs.usgs.gov/bul/0418/report.pdf); 11 [Alesund](https://en.wikipedia.org/wiki/%C3%85lesund), [fire law](https://www.lifeinnorway.net/alesund-city-fire/) (search extract); 12 [Census 1851](https://www.visionofbritain.org.uk/census/table/GB1851POP1_M2) (search extract); 13 [Hansard, 1966](https://api.parliament.uk/historic-hansard/written-answers/1966/oct/18/dwellings-stock); 14 [Trondheim study, 2025](https://ideas.repec.org/a/bla/inecol/v29y2025i1p34-46.html), abstract; 15 [Dunn 2024](https://doi.org/10.1017/ehs.2024.5); 16 [Salvo and Weisdorf, 2026](https://warwick.ac.uk/fac/soc/economics/research/centres/cage/manage/publications/wp803.2026.pdf), table 3; 17 [Architecture of Baku](https://en.wikipedia.org/wiki/Architecture_of_Baku), [Absheron limestone](https://marhi.ru/eng/AMIT/2020/2kvart20/15_aliyev/index.php) (search extract); 18 [Homes of Earth](https://files.peacecorps.gov/documents/R0034_Handbook-for-Building-Homes-of-Earth.pdf); 19 [ECOSTRESS spectral library](https://speclib.jpl.nasa.gov/library); 20 [Shibam](https://en.wikipedia.org/wiki/Shibam_Hadramawt); 21 [Sod house](https://en.wikipedia.org/wiki/Sod_house); 22 [Queenslander](https://en.wikipedia.org/wiki/Queenslander_(architecture)); 23 [Messina, 1908](https://en.wikipedia.org/wiki/1908_Messina_earthquake). EB = Britannica, 1911.
