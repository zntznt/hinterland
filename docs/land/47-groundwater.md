# 47 Groundwater, aquifers and drinking water (28 December 2026)

Code: `13-land/src/world/groundwater.mjs`. Maps: `lands-7`. Check: `tools/world/ground.mjs`.

**Rule.** Rain that soaks in = runoff x the ground's share on that rock (note 24). It flows through the beds really present down to 500 m, and never stands above the ground. Where it meets the surface it feeds springs, rivers, lakes and the sea. Rivers over 10 m wide also give water back to dry ground. Small streams sink into their beds where water lies deep.

**Numbers.** log10 permeability, m2 (Gleeson and others 2011, table 1 of [de Graaf and others 2015](https://hess.copernicus.org/articles/19/823/2015/), which I read): carbonate -11.8, coarse sandstone -12.5, volcanic -12.5, mixed loose ground -13.0, fine loose ground -14.0, crystalline -14.1, shale -16.5. Rock closes with depth: log k = -14 - 3.2 log z (km), [Ingebritsen and Manning 1999](https://pubs.usgs.gov/publication/70020946). Carrying water: use hardly changes from 30 m to 1 km, [White, Bradley and White 1972, in Thompson](https://es.ircwash.org/sites/default/files/Thompson-2000-Waiting.pdf). Ploughing: slopes over 15 degrees unfit for crops, British land classes (search extract). Soil making: 2.5 mm a year in western New Zealand, [Larsen and others 2014](https://www.washington.edu/news/2014/01/16/soil-production-breaks-geologic-speed-record).

**Check.** A strip between two canals: 3,125 m modelled, 3,125 m by the textbook formula. Unsettled water on lands 11 and 13: 0.2% and 0.0%.

| Land | On foot within 1 km | Deep dug well | Drilled well with an engine |
|---|---|---|---|
| 11 | 62% | 11% | 26% |
| 12 | 96% | 1% | 2% |
| 13 | 89% | 5% | 6% |
| 14 | 99% | 1% | 1% |
| 15 | 87% | 4% | 8% |

**Doubts.** Not yet compared with real wells. Lowest river flow comes from US basins by rock only, so long dry summers are not counted: wet lands may look too easy. Pressure in buried aquifers (wells that flow by themselves) is not worked out, only where such beds lie. Water quality is only salt or not salt. Soil making between dry Australia and wet New Zealand is a guessed line.

**Correction to note 46, section 11.** The bare rock on lands 13 and 14 lies on dry steep ground (middle rain 604 and 999 mm), not on wet mountains; the new soil rule left it at 19% and 11%.
