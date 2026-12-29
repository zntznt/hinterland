# 02 Landforms, rivers, lakes and coasts

[M] measured, sources in section 6. [I] my inference. [G] read or counted in the game (24 test worlds, default settings).

## 1. What is true

**Land [M]**
- Ranges: Pyrenees 491 x up to 130 km, 3,404 m; Southern Alps 500 km, 3,724 m.
- Old massifs: Black Forest 160 x 50 km, 1,493 m.
- Plateau: Causses, 700 to 1,200 m high; Tarn gorge 53 km long, 400 to 600 m deep, 1 to 1.5 km wide.
- Scarps: Mogollon Rim 320 km, about 1,000 m drop [I]; Swabian Jura edge 400 m.
- Plains: Po 46,000 km2; Upper Rhine about 310 x 35 to 50 km; Fens 3,900 km2.
- Deltas: Ebro 320 km2; Danube 4,152 km2.
- Dune fields: Algodones 72 x 10 km; Erg Chebbi 28 x 5 to 7 km, 150 m high; White Sands 712 km2, 18 m high. Here dunes are patches.

**Rivers [M]**
- Severn 354 km, 11,420 km2, 61 m3/s
- Thames 346 km, 12,935 km2, 66
- Garonne 529 km, 56,000 km2, 650
- Po 652 km, 74,000 km2, 1,540
- Ebro 930 km, 80,093 km2, 426

Length is 0.75 to 1.3 x basin^0.6 (my arithmetic, Hack's law). The middle Ebro channel is 110 m wide, the corrected Rhine 200 to 250 m; width grows as about the square root of basin area. Braided gravel beds reach 1.5 km (Tagliamento). Bends repeat every 7 to 12 widths. The middle Ebro flood plain averages 3.2 km and reaches 6 km. Rivers leave a range at regular spacing: half its width divided by about 2.1.

**Line or surface?** My rule [I]: width in m = 0.55 x root of upstream km2. That is 11 m at 410 km2, 39 m at 5,000, 110 m at 40,000. At 28 m a pixel only trunks above about 25,000 km2 reach 3 pixels. **Other single-channel rivers are lines even at zoom 16.** Braided beds, flood plains and estuaries are surfaces.

**Lakes and coast [M]**
- World lakes: 1,220 of 100 to 1,000 km2; 13,400 of 10 to 100; 165,100 of 1 to 10. An even spread gives this sheet about 1, 12 and 150 [I], but they cluster: 7.7% of Sweden, 0.4% of Brazil.
- Garda 52 x 17 km; Balaton 600 km2, 3.3 m deep.
- San Francisco Bay 5 to 19 km wide; Sognefjord under 5; Vistula Lagoon 91 x 13.

## 2. Types: forms that really lie together

1. **Folded range, foothills, dry basin, delta.** Collision. Pyrenees, Ebro.
2. **High range, long lakes, wet plain, lagoons.** Ice dug lakes, rivers filled the plain. Alps, Garda, Po.
3. **Fault basins.** Stretched crust: parallel blocks, salt floors, dunes. Death Valley (-86 m) is 136 km from Mount Whitney (4,421 m).
4. **Rift plain between twin massifs, then a scarp.** Vosges, Rhine plain, Black Forest, Swabian Jura.
5. **Tableland with gorges.** Flat strata raised and cut. Causses, beside the volcanic Massif Central.
6. **Great escarpment.** Raised continental edge. Drakensberg.
7. **Worn hills, scarps, fen, estuaries.** Drowned coast. Pennines, Cotswolds, Fens, Severn.
8. **Range, gravel plain, braided rivers, fjords behind.** Fast uplift, heavy rain. Southern Alps, Canterbury.

## 3. Rules (values are proposals [I])

Heights assume **full scale = 3,400 m**; the engine has no metres.

1. If a world is made, then use one or two of the eight types, each with its own range length (60 to 480 km), width (25 to 130 km) and summit (900 to 3,400 m).
2. If land is within 20 to 40 km of a range over 2,000 m, then foothills of 500 to 1,200 m parallel to it: tone at zoom 1, ridges at zoom 4.
3. If plateau, then near-level ground 40 to 150 km across, with a 300 to 1,000 m scarp falling over 2 to 5 km, and gorges 1 to 1.5 km wide: 2 to 3 pixels at zoom 1, 35 to 55 at zoom 16.
4. If a river has upstream area A, then width = 0.55 x root A metres, or a line of 1 to 2.5 pixels, whichever is larger.
5. If A is over 1,000 km2 on flat ground, then a flat flood plain 30 to 50 widths across (0.5 to 6 km), with bends every 7 to 12 widths at zoom 16. **At zoom 1 the largest valley floors show; the river is only a line.**
6. If a steep high basin meets a plain, then a braided bed 0.5 to 1.5 km wide: 18 to 55 pixels at zoom 16.
7. If a range is W wide, then a valley leaves it every W / 4.2 (15 to 30 km).
8. If high, cold and beside a range, then lakes 10 to 50 x 1 to 15 km at valley mouths. If a closed dry basin, then one shallow salt lake. Size classes 1 : 12 : 150, more where ice lay, fewer where dry.
9. If a trunk over 20,000 km2 meets a sheltered shallow coast, then a delta of 100 to 1,000 km2 with 2 to 5 arms. If the coast is drowned, then an estuary 2 to 15 km wide, 30 to 100 km long.
10. If dry, with sand upwind, then one to three dune fields of 50 to 700 km2, crests 300 to 1,000 m apart: 11 to 36 pixels at zoom 16, 3 to 9 at zoom 4, tone at zoom 1.

## 4. What the game does now [G]

**About right:** main ranges 212 to 330 km long, 67 km wide at half height (engine.mjs 941, 1072); main rivers 173 to 691 km on basins of 14,000 to 85,000 km2; big lakes 123 to 882 km2; largest islands 14 to 662 km2.

**Wrong**
- **One recipe.** Every world is a tilt from the sea plus one or two ranges, all of one width (895, 1063, 1072). No plateau, scarp, rift, volcano, delta, flood plain or dune field.
- **Large rivers are called brooks.** At most 3 are named (1451). The largest "brook" drained 8,700 to 26,400 km2.
- **Small rivers are missing.** A stream needs 410 km2 (1293), so none is shorter than about 40 km. The 60-course cap (1317) was always reached.
- **Rivers are 3 to 5 times too wide close up:** mouths about 375 m, at most 507 m; brooks 56 to 137 m (app.mjs 342, 343, 378).
- **Bends are 6, 14 and 32 km long** (carto.mjs 94); about 1 km is right.
- **Lakes:** at most two, none under about 125 km2 (1191 to 1193). Half the worlds had none.
- **Coast:** 3 km cells (1101) cannot hold an inlet under about 6 km. Islands below 38 km2 are dropped (relief.mjs 317).

## 5. Uncertain

- The 0.55 factor rests on the Ebro alone, assuming half its basin lies upstream.
- Flood plain width also rests on the Ebro; rock changes it strongly.
- No source found for foothill width, or Po and Rhone delta areas.

## 6. Sources

- Sizes: [Pyrenees](https://en.wikipedia.org/wiki/Pyrenees), [Southern Alps](https://en.wikipedia.org/wiki/Southern_Alps), [Black Forest](https://en.wikipedia.org/wiki/Black_Forest), [Causses](https://en.wikipedia.org/wiki/Causses), [Tarn Gorge](https://en.wikipedia.org/wiki/Tarn_Gorge), [Mogollon Rim](https://en.wikipedia.org/wiki/Mogollon_Rim), [Swabian Jura](https://en.wikipedia.org/wiki/Swabian_Jura), [Po Valley](https://en.wikipedia.org/wiki/Po_Valley), [Upper Rhine Plain](https://en.wikipedia.org/wiki/Upper_Rhine_Plain), [Fens](https://en.wikipedia.org/wiki/The_Fens), [Danube Delta](https://en.wikipedia.org/wiki/Danube_Delta), [Ebro Delta](https://en.wikipedia.org/wiki/Ebro_Delta), [Death Valley](https://en.wikipedia.org/wiki/Death_Valley)
- Dunes: [Algodones](https://en.wikipedia.org/wiki/Algodones_Dunes), [Erg Chebbi](https://en.wikipedia.org/wiki/Erg_Chebbi), [White Sands](https://en.wikipedia.org/wiki/White_Sands_National_Park), [Great Sand Dunes](https://en.wikipedia.org/wiki/Great_Sand_Dunes_National_Park_and_Preserve); [linear dune spacing](https://core.ac.uk/download/189218765.pdf)
- Rivers: [Severn](https://en.wikipedia.org/wiki/River_Severn), [Thames](https://en.wikipedia.org/wiki/River_Thames), [Garonne](https://en.wikipedia.org/wiki/Garonne), [Po](https://en.wikipedia.org/wiki/Po_(river)), [Ebro](https://en.wikipedia.org/wiki/Ebro), [Hack's law](https://en.wikipedia.org/wiki/Hack%27s_law)
- Lakes and coast: [Garda](https://en.wikipedia.org/wiki/Lake_Garda), [Balaton](https://en.wikipedia.org/wiki/Lake_Balaton), [San Francisco Bay](https://en.wikipedia.org/wiki/San_Francisco_Bay), [Sognefjord](https://en.wikipedia.org/wiki/Sognefjord), [Vistula Lagoon](https://en.wikipedia.org/wiki/Vistula_Lagoon)
- [Ebro channel, Cabezas 2009](https://hess.copernicus.org/preprints/5/2759/2008/hessd-5-2759-2008.pdf); [Ebro flood plain, UNESCO](https://unesdoc.unesco.org/ark:/48223/pf0000382806)
- [Tulla and the Rhine](https://en.wikipedia.org/wiki/Johann_Gottfried_Tulla)
- [Tagliamento](https://link.springer.com/doi/10.1007/s10021-002-0170-0)
- [Bends, Leopold 1957](https://dx.doi.org/10.3133/pp282B)
- [Width scaling, Turowski 2024](https://esurf.copernicus.org/articles/12/493/2024/)
- [River spacing, Hovius 1996](https://data.zhenzhi.com/details/1/866756123)
- [Lake counts, Messager 2016](https://doi.org/10.1038/ncomms13603)
