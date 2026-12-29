# 23. Climate from physics

[R] read in a source, [C] computed here from open data, [K] general knowledge, not checked, [I] my inference.

**In short:** draw one real stretch of coast with its recorded weather, then let physics carry that weather over our relief. Tested with no tuning per place, this reproduced India's Western Ghats very well and Oregon only partly.

## 1. The relationships

**A. Base climate: draw a place, not separate numbers.** Latitude, coast side, sea temperature, wind and season depend on each other. So draw a point on Earth's coasts, evenly by area, whose sea lies on the side step 1 gave us. Keep its whole record: wind, moisture, temperature and rain hour by hour, plus temperature against distance inland.

I dropped 4,000 sheets of 483 x 302 km on the globe, keeping those 10 to 90% land [C, 1]. Median and 10th to 90th percentile:

| Latitude, sea side | Sea-level mean, C | Warmest minus coldest month, C | Rain, mm |
|---|---|---|---|
| 0 to 10, west | 27 (26 to 28) | 2 (1 to 4) | 2,520 (1,030 to 3,190) |
| 20 to 30, west | 24 (22 to 27) | 10 (6 to 15) | 230 (43 to 1,280) |
| 20 to 30, east | 24 (21 to 28) | 11 (6 to 20) | 910 (75 to 1,630) |
| 30 to 40, west | 17 (14 to 21) | 14 (10 to 23) | 600 (230 to 1,710) |
| 40 to 50, west | 12 (8 to 15) | 13 (9 to 24) | 1,300 (820 to 2,170) |
| 40 to 50, east | 11 (3 to 15) | 23 (11 to 34) | 820 (180 to 1,310) |

Desert west coasts and harsh eastern winters appear without a rule for either.

**B. Temperature.** T(x, month) = T_sea-level(distance inland, month) - lapse(month) x height. The distance profile comes with the drawn place. Mean of 99 west-facing transects at 30 to 45 degrees [C, 1]:

| km inland | 10 | 50 | 125 | 250 | 350 |
|---|---|---|---|---|---|
| Warmest month, C | 20.2 | 21.8 | 23.7 | 25.6 | 26.5 |
| Coldest month, C | 10.5 | 10.0 | 9.5 | 9.4 | 9.3 |

The source grid smooths the shore. Oregon stations show more: July afternoons of 17.9 C at the shore, 27.9 C about 70 km inland [C, 2].

**C. Rain over mountains: Smith and Barstad's linear model** [R, 3, 4, 5]. For each wind, in Fourier space:

P(k,l) = C_w i s h(k,l) / [(1 - i m H_w)(1 + i s t_c)(1 + i s t_f)], then P(x,y) = max(P + P_sea, 0)

- h: relief, m. s = Uk + Vl, wind times wave number. m = sqrt((N^2 - s^2)/s^2 x (k^2 + l^2)).
- H_w = R_v T^2 / (L x lapse): depth of the moist layer, m.
- C_w = (column vapour / H_w) x (moist lapse / actual lapse).
- t_c, t_f: seconds for cloud to become drops, and drops to land.
- P_sea: rain already falling over the open sea, mm/h.

Rising air makes rain, wind carries it past the crest, sinking air dries it.

**D. Water budget** (after [4]; the exponential form is mine). Multiply rain by the vapour left: exp(-I/F), where I is mountain rain already dropped upwind and F = column vapour x wind. Without this the model can rain more than the air holds.

**E. From hours to months.** Sort the record's rainy hours (0.1 mm/h or more over the sea) by month, wind direction and intensity. Run C and D once per class, multiply by hours, add. Seasons follow by themselves.

**F. Potential evaporation:** ET0 = 0.0023 (T + 17.8) sqrt(Tmax - Tmin) Ra, with Ra from latitude and date [R, 6]. From station normals: Corvallis 1,050 mm against 1,090 of rain, Redmond 1,150 against 215 [C].

**G. Snow and frost.**
- Half of precipitation falls as snow at 1.0 C on average, -0.4 to 2.4 C across 95% of stations; higher inland, lower by the sea [R, 7].
- Glaciers begin where yearly precipitation = 645 + 296T + 9T^2 mm, T the free-air summer mean in C; standard error 200 mm, 70 glaciers [R, 8]. So wet mountains carry ice lower.
- Ground-frost nights by mean monthly minimum: -5 C, 78%; -1 C, 57%; 1 C, 43%; 5 C, 19%; 9 C, 5% [C, 1].

**H. Good and bad years.** From 6,974 rain stations, 1931 to 1990 [C, 9]:
- Variation (standard deviation over mean): ln Cv = 0.35 - 0.275 ln(P in mm), residual 0.28, explains 43%. Medians: 0.47 at 100 to 200 mm, 0.31 at 200 to 400, 0.20 above 800.
- One year hardly predicts the next: median correlation 0.05.
- Neighbours share a drought: correlation 0.77 at 80 km, 0.59 at 250, 0.48 at 450. My fit: 0.81 exp(-km/800). A bad year usually hits the whole sheet, so harvests fail together.
- With a gamma distribution, a year below three quarters of normal comes 4% of the time at Cv 0.15, 10% at 0.2, 21% at 0.3, 29% at 0.4.

**I. Fog and sea breeze.** The breeze typically reaches 10 to 100 km inland [R, 10]. Its effect on temperature is already in B. Fog: marine air stops where ground rises above its capping inversion [R, 11]. So flood the relief from the sea up to the inversion height in the record; ground between cloud base and inversion has fog when wind is onshore [I, untested]. Check: the foggiest Californian coast has over 14 hours of fog or low cloud a summer day, inland 2 or less [R, 12].

## 2. The constants

| Name | Value | Place, year | Source | Kind |
|---|---|---|---|---|
| Cloud delay, each of two | 1,000 s | standard example | 3 | measured, disputed |
| Same, total of both | 1,700 s Andes; 1,600 Olympics; over 1,200 Oregon | 2005 to 2007 | 4 | measured |
| Moist stability N | 0.005 /s (0.003 also used) | standard example; Oregon | 3, 5 | measured, weak |
| Lapse, yearly | 3.9 to 5.2 C/km | Cascades, wet side | 13 | measured |
| Lapse by month, Jan to Dec | 5.9 6.0 6.2 5.5 4.4 3.9 3.1 3.4 4.1 4.7 5.6 5.9 C/km | Oregon wet side, 1991 to 2020, 18 stations | 2 [C] | measured |
| Wind, vapour, sea rain, air lapse | hourly record | drawn place | 14 | drawn |
| Yearly rain variation | section H | world, 1931 to 1990 | 9 [C] | measured |
| Grid, wind sectors, intensity classes | 4 km, 8, 4 | - | tested | numerical |

No premise is needed.

## 3. Inputs and outputs

**From step 1:** height in metres on a grid of 4 km or finer, reaching at least 60 km beyond the sheet; which sides are sea.

**Drawn:** one place record (month x 8 directions x 4 intensities: hours, wind, vapour, rain, temperature, lapse), the inland temperature profile, and daily range.

**Passed on, 12 months, 4 km grid, then blended down:** mean, highest and lowest temperature (C); rain and snowfall (mm); potential evaporation (mm); frost nights; wind by direction (m/s); glacier line. For each year: rain factor, spatially correlated.

**Feedback:** rain wears mountains down, so step 1 should rerun this during erosion; one class per direction on a coarser grid is enough there [I]. Water returned to the air by lakes and forests is ignored.

## 4. What emerges

**Test 1, Western Ghats, India, 15 to 19 N** [C, 9, 14, 15]. 147 gauges; monsoon wind from the sea:

| Longitude | 72.75 | 73.25 | 73.5 | 73.75 | 74.0 | 74.25 | 75.0 | 76.5 |
|---|---|---|---|---|---|---|---|---|
| Measured, mm | 2,092 | 3,871 | 3,329 | 1,794 | 1,225 | 644 | 674 | 565 |
| Model, mm | 2,336 | 3,745 | 2,855 | 1,810 | 1,175 | 722 | 806 | 712 |

Correlation 0.91, bias +1%, mean error 379 mm. Guessing the average everywhere misses by 1,046.

**Test 2, Oregon, 44 to 45 N** [C, 2, 14, 15]. 87 stations:

| Longitude | -124.25 | -123.5 | -123.0 | -122.75 | -122.25 | -121.75 | -121.25 |
|---|---|---|---|---|---|---|---|
| Measured, mm | 1,817 | 1,303 | 1,255 | 1,589 | 2,174 | 672 | 254 |
| Model, mm | 1,621 | 476 | 1,520 | 2,184 | 1,377 | 214 | 311 |

Both wet ranges and the dry interior appear, but correlation is 0.66, bias -23%, and mean error (512 mm) is worse than guessing the average (444). The valley between the ranges is much too dry. Vapour lost is 34 to 43% depending on wind, against 43% from isotopes.

**The simple upslope rule fails.** Rain = vapour x wind x slope, with no delays, gave errors of 1,378 mm in both places and peaks of 70 m a year.

**Same mountains, other skies.** Oregon's relief on a sheet-sized window [C]:

| Sky | Mean on land, mm | Driest and wettest tenth | Under 500 mm | Wettest month over average |
|---|---|---|---|---|
| Oregon | 1,010 | 138, 2,218 | 39% | 2.3 |
| Indian monsoon | 2,110 | 311, 4,854 | 24% | 4.9 |
| New Zealand west | 2,000 | 521, 3,502 | 9% | 1.4 |

## 5. How to compute it

1. **Once, offline:** pack a few hundred coastal points into a file. Twelve numbers a class is about 4,600 values a place.
2. Seed picks a place matching the sea sides. Relief goes on a 256 x 256 grid at 4 km, which leaves a wide sea border because the Fourier method wraps round.
3. Transform relief once. For each of at most 384 classes: multiply, transform back, march the water budget downwind, add. A 256 x 256 transform took 2.5 ms in plain JavaScript here [C], so about 1 to 3 seconds in all [I].
4. Blend to the drawing grid; apply lapse rate at full resolution.

Results do not depend on the grid: 2 km against 4, 16 directions against 8, moved the mean error by under 5%. One intensity class instead of four worsened it by 5 to 6%.

## 6. What today's engine does

12-hover/src/engine/engine.mjs:
- **Line 875:** wind is a random angle, unrelated to sea, latitude or season.
- **Line 1551:** south to north changes 46 points for every world.
- **Lines 1557 to 1560:** rain starts at 92 or 50 by which edge the wind crosses, minus distance and shadow. No windward gain, months, units or bad years.
- **Line 1646:** fertility uses chosen weights on these scores.

## 7. Weak points

- **Stability N is the weakest constant.** Computing it from the measured air gave zero and poor results in India (error 1,205 mm), so I used the published 0.005. I tried 0 to 0.01 and delays of 600 to 1,200 s; 1,200 s fits both places slightly better.
- **Sheltered valleys come out too dry; isolated peaks too wet** (Oregon model peak 7,600 mm; I believe under 5,000 is real [K]). Summer thunderstorms inland are missing.
- **Third check is thin:** only three New Zealand gauges, bias +25%.
- Weather came from 2022 to 2025, scaled to 1991 to 2020 sea rain. India's gauges cover other years. The air of 1912 was slightly cooler [K].
- **Gaps:** monthly lapse rates outside Oregon; fog hours by distance; how yearly temperature varies with rain; multi-year cycles such as El Nino.
- **Decision for the owner:** 7% of drawn sheets have no month above 10 C, 13% get under 250 mm. These would be nearly empty worlds. Excluding them is a premise about the setting.
- Web search ran out midway. The full 2004 paper was not opened; equations come from the authors' own conference papers.

## 8. Sources

1. [CRU CL 2.0 climatology, New 2002](https://crudata.uea.ac.uk/cru/data/hrg/tmc/)
2. [NOAA monthly normals](https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/)
3. [Smith and Barstad, linear theory](https://ams.confex.com/ams/pdfpapers/62756.pdf)
4. [Smith and Evans, Andes](https://ams.confex.com/ams/pdfpapers/114647.pdf)
5. [Smith, Oregon](https://ams.confex.com/ams/pdfpapers/76934.pdf)
6. [FAO 56, equation 52](https://www.fao.org/3/x0490e/x0490e07.htm)
7. [Jennings 2018, abstract](https://www.nature.com/articles/s41467-018-03629-7)
8. [Ohmura 1992](https://www.cambridge.org/core/journals/journal-of-glaciology/article/climate-at-the-equilibrium-line-of-glaciers/8DCF1C24E32A6781CC365853535CD16F)
9. [GHCN monthly rain, v2](https://www.ncei.noaa.gov/pub/data/ghcn/v2/)
10. [Sea breeze](https://en.wikipedia.org/wiki/Sea_breeze)
11. [Coastal fog study](https://escholarship.org/content/qt2kc7x97f/qt2kc7x97f_noSplash_528662a3d9ac28feb0c542c2d733f1fb.pdf), search extract
12. [USGS fog maps](https://www.usgs.gov/news/state-news-release/new-california-fog-maps-reveal-pictures-planning), search extract
13. [Minder 2010, abstract](https://doi.org/10.1029/2009JD013493)
14. [Open-Meteo: ERA5 and 850 hPa archive](https://open-meteo.com/en/docs/historical-weather-api)
15. [Terrain tiles](https://registry.opendata.aws/terrain-tiles/)
