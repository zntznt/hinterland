# 25. Soils, wild vegetation and possible yields

[R] read in the numbered source. [C] calculated here from sourced figures. [K] textbook knowledge, not opened: check before use. [I] my inference.

**In one line:** one monthly water account makes the soil, the wild plants and a crop's water ceiling. Nitrogen sets a second ceiling. The lower is the yield.

## 1. The relationships

**A. Water account**, per cell and month.
- Demand: `ET0 = 0.0023 (T + 17.8) sqrt(Tmax - Tmin) Ra`, mm/day; Ra from latitude and date [R1].
- Store: `S = S + P - ET`, capped at `W`; when P < ET0, `ET = P + S(1 - exp(-(ET0 - P)/W))` [K]. Overflow leaches.
- `W` = water held per metre (texture) x rooted soil depth.
- Annual check: `ET/P = (1 + wD)/(1 + wD + 1/D)`, D = ET0/P, w = 2.0 forest, 0.5 grass; r2 0.93 and 0.90 [R2]. Clearing forest therefore raises runoff.

**B. Soil.** Jenny's rule: soil = f(climate, life, slope, rock, time) [K]. Usable parts:
- **Depth:** `dh/dt = P0 exp(-kh) - E` [R3]. Steady depth `ln(P0/E)/k`. Where E > P0, bare rock.
- **Texture:** inherited from step 1's rock, or from loess, till and river mud [K].
- **Acidity:** switches at P = PET. Drier soils sit near pH 8.1 and keep lime; wetter ones near 5.0 to 5.1 and lose it (60,000 profiles) [R4]. Limestone delays this [K].
- **Humus and nitrogen:** `dN/dt = input from NPP - rN`, r rising with warmth and moisture [K].
- **Wet soils:** water table (step 3) within rooting depth. Cool: peat. Dry basin without outlet: salt [K].

**C. Wild plants.** Each type lives where winter cold and summer heat allow (section 2). Then:
- Growth, Miami model, g/m2/yr: the lower of `3000/(1 + exp(1.315 - 0.119T))` and `3000(1 - exp(-0.000664P))` [R5]. Said to run high in treeless land [R5].
- **Most tree cover possible**, %: `0.14P - 14.2`, from 101 to 650 +/- 134 mm (854 African sites). Above that, trees close unless fire or grazing stops them [R6]. Using it outside Africa is [I].
- Treeline: season mean about 6 C, counting days above 0.9 C, with at least 94 such days [R7].

**D. Water ceiling on a crop.** `Yw = HI x 10(ETseason - Es)/(TR x ET0season/ET0Akron)`, kg/ha dry; divide by 0.85 for grain as sold. TR: kg water per kg dry matter, Akron, Colorado, 1911 [R8], where ET0 averages 5.6 mm/day from May to July [C]. Scaling by dryness of the air is de Wit's rule [K]. Es: bare-soil evaporation. HI: share harvested. The season runs from the sowing temperature to the crop's heat sum; frost first, no crop.

**E. Nitrogen ceiling.** `Yn = Y0 + 11.7 N`, kg/ha. Broadbalk field, England, 1893 to 1912, with minerals supplied: 0, 48, 96, 144 kg N gave 1.03, 1.56, 2.21, 2.69 t/ha [R9; slope C]. **Pass on this line, not a yield**: price decides N later.

**Possible yield = min(Yw, Yn).** A simplification: real crops respond to both at once.

**F. Irrigation.** Replace ETseason by rain plus water supplied, up to demand. Returns fall fast (section 2).

**G. Wearing out.** Broadbalk wheat with no manure fell from 1.14 t/ha (1852-61) to 0.81 (1902-11) [R9]: 0.7% a year [C], partly weeds and weather. Erosion: ploughland loses median 1.5, mean 3.9 mm/yr; native cover 0.013 and 0.053; soil forms at 0.017 and 0.036 [R10]. One metre of ploughed soil lasts about 650 years at the median, 250 at the mean [C]. Spread over slopes by the RUSLE slope factor [K].

**H. Stock.** Head/ha = NPP x share eaten / intake.

**I. Timber.** Increment = NPP x share becoming stem wood / wood density.

## 2. The constants

All measured unless marked. 1 bushel/acre: wheat 67, maize 63, barley 54 kg/ha.

| Constant | Value | Source |
|---|---|---|
| Water held, sand; loam; silt loam; clay | 50-110; 130-180; 130-190; 120-200 mm/m | R1 |
| P0; k | 0.05-0.14 (SE Australia), 0.08-2.0 (N California) mm/yr; 2-4 per m | R3 |
| TR: wheat, maize, sorghum, millet | 507, 369, 306, 275 | R8 |
| TR: barley, oats, rye, potato, beet, lucerne | 539, 614, 724, 448, 377, 1,068 | R8 |
| HI, wheat | 0.42 starved, 0.34 well fed | R9, C |
| Es | 110 mm, South Australia 1984; later work 60 | R11 |
| Cattle intake | 12 kg dry matter/day per 454 kg cow | R12 |

**Plant limits** (LPJmL model, modern [R13]): coldest month C; heat sum above 5 C.

| Type | Coldest month | Heat sum |
|---|---|---|
| Tropical tree | over 15.5 | - |
| Temperate evergreen broadleaf | 3 to 20 | 1,200 |
| Temperate deciduous | -17 to 20 | 1,200 |
| Temperate conifer | -5 to 20 | 900 |
| Northern conifer | -32.5 to -5 | 600 |
| Larch | below -7.4, yearly range over 30 | 350 |

**Crop heat needs** [R13], sowing temperature / base / heat sum: spring cereal 5/0/1,000 to 2,650; winter cereal 12 falling/0/1,700 to 2,880; maize 14/5/1,600; rice 18/8/1,600 to 1,800; pulses 10/1/2,000; beet 8/3/2,700; cane 14/12/2,000 to 4,000.

**Farm averages around 1904 to 1913, t/ha** [R14, converted C]: checks, never inputs.

| | Wheat | Barley | Rye |
|---|---|---|---|
| United Kingdom | 2.21 | 1.89 | - |
| Germany | 2.06 | 1.98 | 1.72 |
| France | 1.35 | 1.29 | 1.06 |
| Austria | 1.34 | 1.43 | 1.32 |
| Hungary | 1.24 | 1.29 | 1.15 |
| United States | 0.96 | 1.35 | 1.00 |
| Russia | 0.67 | 0.82 | 0.74 |

| Others | Yield |
|---|---|
| Potatoes: Germany 1910-12; US 1904-13 | 12.9; 6.5 |
| Maize, US 1900-09 | 1.62 |
| Hay, US | 3.2 |
| Rough rice, US | 1.7 |
| Beet, US | about 22 |
| Cotton lint, US 1900-09 | 0.21 |
| Cane, best irrigated Hawaii | 112 to 200 [R15] |
| Milk, cow supplying London about 1900 | about 2,270 kg/yr [R15] |
| Cattle, XIT ranch, Texas, 1887 | 8.1 ha a head [R16] |
| Timber growth, 1948, m3/ha/yr | Europe 2.2, Denmark's conifers 7.3, US 2.3, USSR 2, Canada about 1 [R17] |

**Irrigation response, Utah, deep fertile soil, before 1914** [R18, converted C], t/ha fresh:

| Water, mm | 127 | 254 | 381 | 635 | 1,270 |
|---|---|---|---|---|---|
| Wheat | 2.5 | 2.9 | 3.1 | 3.1 | 3.3 |
| Maize | - | 5.6 | 5.9 | 6.2 | 6.1 (1,400 mm) |
| Beet | 31 | 42 | 44 | - | 55 |

**Where water is scarce and land is not, wide thin irrigation wins:** the same water over four times the land grows over three times the maize.

## 3. Inputs and outputs

**Needs.** Step 1: rock, slope, curvature, age of surface, loess and ash. Step 2: monthly rain, Tmax, Tmin, and year-to-year spread. Step 3: depth to water, flooding, water available. Step 7, fed back: nitrogen bought, manure, years ploughed.

**Gives**, per 1 km cell: soil depth (m), texture, W (mm), pH side of the switch, soil N, waterlogged or salty, plant types and tree cover (%), NPP (t/ha), timber (m3/ha), grazing (head/ha); for each crop Yw, Y0, the nitrogen slope, the irrigation curve and its yearly spread; erosion if ploughed (mm/yr).

**Yearly feedback.** Cover to runoff and silt (step 3); ploughing to depth and N; clearing to timber.

## 4. What emerges: tests against real regions

Scratch script: 150 mm store, HI 0.37 wheat, 0.40 maize [I], Es 110, heat sum 1,600 (wheat from first spring month above 5 C [I]), modern climate normals from Wikipedia. Nothing tuned.

**Test 1, Caucasus.** Two places 260 km apart: one sheet.

| | Batumi | Tbilisi |
|---|---|---|
| Rain / PET, mm | 2,519 / 972 | 512 / 1,059 |
| Leached water | 1,560 mm | 0 |
| Predicted soil | acid, poor | keeps lime, near pH 8 |
| Growth, t/ha/yr | 18.5 | 8.6 |
| Most tree cover | closed; evergreen and deciduous broadleaf both allowed | 57% |

This matches wet Colchic forest and dry steppe with open woodland [K].

**Test 2, Kansas and Mississippi** (measured: state averages, 1900-09 [R14]).

| | Rain | Wheat ceiling | Wheat measured | Maize ceiling | Maize measured |
|---|---|---|---|---|---|
| Topeka, east Kansas | 927 | 3.6 | Kansas 0.94 | 5.1 | Kansas 1.41 |
| Goodland, west Kansas | 485 | 1.8 | same | 2.4 | same |
| Jackson, Mississippi | 1,458 | 5.6 | 0.67 | 8.3 | 0.95 |

- Maize loses over half its ceiling going west. Britannica 1911 puts Kansas maize in the eastern third and calls the west too dry [R19].
- **The wettest place yields least.** Leached soil and lack of nitrogen set it, not rain [I].

Eastern Kansas has rain enough for closed forest, yet was tall prairie [K]. Climate only permits; fire decided.

**Test 3, Rothamsted and Utah.** Rothamsted wheat: ceiling 4.1, best-fed plot 2.7, exhausted plot 0.8, British average 2.2. Nitrogen explains the plots. A soil store of 50 or 300 mm moves the ceiling from 3.0 to 4.6: rock matters most where winter rain must last. Utah irrigated: ceiling 4.7 wheat, 7.3 maize; plots reached 3.3 and 6.2.

**So:** the ceiling is 18 to 52% above the best plots, and farms got a quarter to a half of it (Mississippi an eighth). Drought years, weeds, disease and thin labour fill that gap. Do not close it with a fitted number.

**Kinds of world [I].** Wet and old: timber, sour hungry soils, yields bought with lime and nitrogen. Dry with loess: rich, erratic grain land. Dry below snowy mountains: narrow irrigated belts yielding double the plains. Young volcanic or flooded ground: dense farming without fertiliser. Steep: forest, terraces or lost soil.

**Grazing check.** XIT: 12 kg x 365 / 8.1 ha = 0.54 t/ha eaten, about 7% of Miami growth at 450 mm (rain [K]). Denmark's 7.3 m3 is about 0.65 m3 per tonne of growth; Europe's average is roughly a third of that. Stocking and care explain the difference, not climate alone [I].

## 5. How to compute it

1. 1 km grid, 145,866 cells; 12 months, repeated about 6 times until the store settles. Timed in plain JavaScript: about 0.1 s for the water loop.
2. Closed forms: steady depth; pH side; `N(t) = Ns + (N0 - Ns)exp(-rt)`.
3. Filter plant types by limits; then growth and cover.
4. Per crop: season, Yw, Yn; well under a second [I].
5. Rerun Yw on step 2's yearly rain: this gives bad harvests.
6. If old code needs one fertility number, use wheat t/ha.

## 6. What today's engine does (12-hover/src/engine/engine.mjs)

- **1645-1648:** fertility = 0.48 rain + 0.26 warmth + 0.08 water + 0.12 habitability, minus 25 if high. Chosen weights, no units; Mississippi would beat Kansas.
- **1619-1627:** habitability typed per biome, then fed into fertility.
- **1629-1635:** biomes by thresholds on index numbers. No rock, soil, season, frost or fire.
- **1605-1608:** groundwater is a random field cut so a fifth of the map has it: a quota.
- No crops, timber, pasture, exhaustion or erosion as quantities.

## 7. Weak points and gaps

- **Farm average against ceiling:** no sourced rule. Best route: yearly weather, then N and labour from step 7.
- **Monthly rain hides dry spells:** at Topeka soil depth made no difference, which is wrong. Use daily rain.
- **Fire:** no sourced frequency law; it would need dry-season length and grass load.
- **Gaps:** soil N at the start and its decay by climate; crop loss from waterlogging, acid and salt; vines, olives, fruit, tobacco and fibre; share of good pasture eaten; 1912 crop heat sums; steepest ground ploughed. Phosphate is assumed supplied; many 1912 farms lacked it [K].
- The nitrogen slope rests on one English field; TR on one summer's pots.
- This ET0 ignores wind and runs high in damp climates [K].
- **Blight on crops:** no real figure exists; it needs a declared premise.
- Web search ran out and several standard papers were closed.

## 8. Sources

1. FAO 56: [ET0](https://www.fao.org/4/x0490e/x0490e07.htm), [soils](https://www.fao.org/4/x0490e/x0490e0c.htm)
2. Zhang 2001, given in [Donohue 2006](https://hess.copernicus.org/preprints/3/1517/2006/hessd-3-1517-2006.pdf)
3. [Soil production function](https://en.wikipedia.org/wiki/Soil_production_function)
4. [Slessarev 2016](https://escholarship.org/uc/item/30f631wk), abstract
5. Miami: parameters in [Adams 2004](https://bio-math10.biology.kyushu-u.ac.jp/~ben/adams_et_al_2004.pdf); bias, [Del Grosso 2008](https://www.ornl.gov/publications/global-potential-net-primary-production-predicted-from-vegetation-class-precipitation-and-temperature/), extract
6. [Sankaran 2005](https://researchspace.csir.co.za/bitstream/handle/10204/2072/sankaran_2005.pdf)
7. [Tree line](https://en.wikipedia.org/wiki/Tree_line)
8. [Briggs and Shantz 1913](https://archive.org/details/waterrequirement284unit)
9. Broadbalk 1852-1925: [table](https://vincentarelbundock.github.io/Rdatasets/csv/agridat/broadbalk.wheat.csv), [treatments](https://era.rothamsted.ac.uk/dataset/rbk1/02-OAWWYields)
10. [Montgomery 2007, table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC1948917/table/T1), extract
11. [French and Schultz 1984](https://publish.csiro.au/AR/AR9840743), extract
12. [Animal unit](https://en.wikipedia.org/wiki/Animal_unit)
13. [LPJmL parameters](https://github.com/PIK-LPJmL/LPJmL/blob/master/par/pft.cjson)
14. [USDA Yearbook 1913](https://archive.org/details/yearbookofagricu1913unit), pp. 371-438
15. Britannica 1911: [Sugar](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Sugar), [Dairy](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Dairy_and_Dairy-farming)
16. [XIT Ranch](https://en.wikipedia.org/wiki/XIT_Ranch)
17. [FAO, forest resources 1948](https://www.fao.org/4/x5345e/x5345e03.htm)
18. [Widtsoe 1914](https://archive.org/details/principlesofirri00widt)
19. [Kansas, 1911](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Kansas)
