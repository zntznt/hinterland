# 08. What depends on population in the code

Paths are in `12-hover`. E = `src/engine/engine.mjs`, A = `src/app.mjs`. "Weight" means today's `settlementPop`. **[R]** read, **[M]** measured, **[I]** inferred.

## 1. Where the numbers come from

- E2223-2249 [R]: each town starts at 60 to 180 and grows for 30 rounds by land quality, luck and road migration.
- **E2254 fixes the total: `target = 3800 * regions.length`.** 24 regions always give 91,200 townspeople at the founding, whatever the land. This is the only size control.
- E2226, 2259: region population = town x (1 + `rural`), where `rural` is 0.15 to 0.60. So about 27% of people live outside the towns [M], or about 123,000 to 128,000 in all.

| Seed, 24 regions, 10 epochs [M] | Founding | End | Largest town | Living towns |
|---|---|---|---|---|
| default | 127,651 | 102,567 | 9,564 | 19 |
| fix-2 | 122,354 | 77,380 | 15,200 | 17 |

About 0.5 to 0.9 people per km2. The shared "133,000" is close to a founding figure.

## 2. Absolute constants that misbehave under a multiplier K

In the simulation [R]:

| Line | Constant | Effect if only the people grow |
|---|---|---|
| E2256 | floor 25 | floor vanishes |
| E2435, 2447 | grid bar against population x wealth / cost | everyone is wired at once |
| E2489 | sacrifice zone must be under 1,200 | no town qualifies; fallback picks the smallest |
| E2534 | spoil weight, population / 1,200 | saturates at 1 |
| E3225, 3365, 3519, 3844, 4161, 4175 | floor 20 | floor vanishes |
| E3233 | square root of emigrants, capped at 1 | remittance nearly always 1 |
| E3260 | jobs per head, population / 900 | wages stop drawing migrants |
| E3369 | town dies at 22 or fewer | never dies of emptiness |
| E3413 | refounded town gets 40 + | a speck beside the rest |
| E3842 | plague needs 500 | small towns become eligible |
| E4722 | tavern needs 120 | every town has one |

In the prose: E9326 and E9899, `emig >= 100` turns the "elsewhere" topic on; nine `>= 1` gates (E9482-9680) nearly always pass; E9969, log10 of population adds a near-equal amount to every town, so ranking holds [I].

In the drawing: A502 (`p < 60`, `4 + 0.3 sqrt(p)`), A508 (`p < 60`, `p / 6000`), A795 (`> 2000`).

In checks and styles: `tools/stress.mjs:64` (20), `tools/test.mjs:4405` (30 emigrants, becomes too easy), the copied size formula in `tools/checks/01-roads`, `02-rails`, `03-lumen`, `05-cities`, and `docs/qgis/settlements.qml:22` (circles scaled 300 to 14,000).

**Test of the list [M].** On a scratch copy of the engine, three seeds, K = 30:
- Changing only E2254: founding grid 19, 20, 21 towns became 23, 24, 24; wealth differed in 2, 8 and 20 of 24 regions; tiers, deaths and events moved.
- Also scaling the 16 engine lines above: no change in wealth, tier or settlement; only rounding differences (one blight value, two predation values, two traffic values). So the engine list is effectively complete.

## 3. Already scale free [R]

- Tiers: ranks, 20% and 40% shares (E2278, 4268).
- Migration rates, percentage shocks, boom and decline ratios (E4240), snapshots.
- Traffic, market access, pilgrim and delver flows: divided by their maximum (E4415-4510).
- Owners' share (E2292), Gini, rank-size slope, primacy, wealth per head (E5958-6015, 6160).
- `burden`, though labelled "/1k", never divides by population. Density lens colours are relative (A221).

## 4. Every place that prints a count of people

- **Chronicle:** `pop_top` and `pop_med`, set at E7224, used in E6563-6583. They count the town only, and include towns later abandoned.
- **Voices:** `{num:pop}`, `{num:uncounted}` (E9567), `{num:emig}` (E9582), `{num:uncounted}` spoken (E9407).
- **World table:** population, uncounted (A1106, 1117).
- **Region panel:** "souls" and "emigration" sparklines (A1336, 1340), "gone to the metropole" (A1342), souls and founded (A1369), uncounted (A1372).
- **Attribute table:** A1427, 1428, 1478, 1481.
- **Map:** density lens values and legend (A220-223, 642, 966).
- Percentages only, safe: A306, A1130, E7098-7107, E8857-8864.

Existing faults found [R]:
- The panel's "souls" row is town plus country; its "souls" sparkline is the town alone.
- E9407 passes an absolute count to a ladder meant for percentages (E10507), so 97 or more uncounted reads "all but the sweepings".
- Density is per 100 x 100 units, which is about 912 km2, not per km2.
- E9492 says more have gone than remain when emigrants reach only 15% of the town.

## 5. Exports, schema, fixtures

- GeoJSON: `population`, `pop_density`, `emigrants_total`, `uncounted_population`, `population_t0` (E5078-5152), settlement `population` (E5471).
- Series: `population`, `emigration` (E5587, 5594, 5606). `epoch_region.csv`: `population` (E5786).
- `SCHEMA_VERSION` 62 (E11) should become 63, with a CHANGELOG entry.
- Fixtures: all 30 `world.geojson`, and all 30 `chronicle.md` (each quotes the two founding figures [M]). `events.csv` has no population column, so it moves only if the simulation moves.
- Identities to keep (`stress.mjs`): region at least town (66); tier order from exported population (76); rank-size refit (89-107); uncounted = population x gap x 0.3 (395); Gini and owners' share recomputed (992-1013). Also series frame 0 = `population_t0` (`test.mjs:3855`).
- Docs: README 219-295, `attribute-model.md` 164, notes at `src/index.html` 139-159, generated samples, rebuilt root `index.html`.

## 6. What drawing depends on it

- **Town reach** (A502): 1,000 people give 13.5 units (4.1 km radius); 10,600 give 35 units (10.5 km), before the capital's +6.
- `peak`, the largest reach ever, drives old town, domes, house types, building plots, rail approaches and yards (`relief.mjs` 453, 561, 688, 736; `rails.mjs` 69-105, 296; `cities.mjs` 28-45). `town` drives quays, bridges and lit buildings.
- **Fields** (A508): full tillage at 6,000 people.
- **Marks and labels** go by tier (`cities.mjs:13`, A905-975), **road class** by traffic rank: scale free. **Pylons** follow the grid, so E2435.
- Under K = 30 with A502 untouched, a town of 318,000 would reach 173 units (52 km).

## 7. Three routes

| | 1. Multiply in the engine | 2. Multiply where shown | 3. Weight, people derived once |
|---|---|---|---|
| Lines [I] | about 17 engine, 3 app, 4 checks, 3 suite or style values | about 27 scattered sites | one function and one block, then the same 27 readers renamed |
| World history | moves if one constant is missed; rounding shifts even if none is | unchanged | unchanged |
| Drawing | breaks unless A502, A508, A795 change together | unchanged | unchanged until changed on purpose |
| Main risk | silent drift | a missed site shows two scales | a reader left on the weight; a name search finds it |
| Later tuning | hard | 27 edits | one place |

**Recommend route 3.**

1. Leave `settlementPop`, `population` and every constant in section 2 alone, documented as weights.
2. After the last write to the regions, before the model is returned (E5044), derive one `people` record per region and epoch: town, region, founding, emigrants, uncounted, density per km2.
3. Round the town first, then derive region and uncounted from it, so the suite's identities hold.
4. Exports, chronicle, voices and panels read only `people`. So should rank-size and Gini, which the suite recomputes from exports.
5. Keep the voice gates (E9326, 9492, 9899, 9969) on weights, and export K, so voices stay recomputable from the file.
6. Bump the schema and regenerate fixtures; the diff should touch only the population columns and the chronicle's two figures, with `events.csv` identical.
7. Fix town reach separately, from `people` and a real density.

Limits: use one K per world; a K that differs by town can break tier order. Country people could be raised separately, but market and traffic (E4415, 4441) would still use the old rural weight.

## 8. Not verified

No suite, browser or page was run. Drawing effects were read, not rendered. K = 30 was only a test value.
