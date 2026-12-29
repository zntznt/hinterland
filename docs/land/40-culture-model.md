# 40 Peoples, languages, faiths and custom

**R** = read in the source; **A** = abstract or summary only; **M** = memory, not reopened; **C** = my calculation or script; **I** = my inference.

## 1. The relationships

**People copy those they meet, and copies drift.** Do not place "peoples"; run copying over the years and see where speech breaks.

**A. Arrival.** Farming fronts move at `v = 2 sqrt(aD) / (1 + aT/2)` (Fort; form M). a: growth per year; T: generation; `D = m/4T`, m: mean squared move per generation. This gives 0.6 to 1.0 km a year (C); Europe's real front made 0.6 to 1.3 (R [1]). Crossing the sheet takes 500 to 800 years, so several peoples can enter by different sides before one fills it.

**B. Drift.** Each community replaces basic words at a steady rate. Two that parted t thousand years ago share `r^(2t)`: 74% after 1,000 years, 55% after 2,000, 30% after 4,000 (C, from r = 0.86).

**C. Contact.** Otherwise a word is copied from a place met, with chance `density x exp(-d^2 / 2 sigma^2)`. d is travel **time** turned into level km. B and C together give Séguy's law: difference rises quickly with distance, then flattens. Distance explains 16 to 37% of dialect difference in six areas. In Norway, old travel times beat straight lines (r 0.54 against 0.41) (R [2]).

**D. Choosing between whole languages.** Share x of language X among the people one meets:
`next x = s x^a / (s x^a + (1-s)(1-x)^a)`
s: status, meaning what the language opens to its speaker; a = 1.31, fitted to 42 regions (R [3]; this generation-step form is mine). With s = 0.5 it is Burridge's dialect model (R [4]). It implies:
- mixed zones sharpen into lines, about `1.8 sigma / sqrt(a - 1)` wide (R [4]);
- lines shorten, catch on coast indentations and thinly peopled ground, and are pushed away from towns (R [4]).

**E. Farming and season.** For tropical countries, `ln(languages) = 0.53 ln(km2) + 0.24 x growing months - 4.77`, r = 0.65, 55 countries (R [5]). Worldwide, climate counts for much more than relief or rivers (A [6]). Still, two standard deviations more variety of land quality adds 24% more languages, and of height 20% (R [7]).

**F. States.** Political complexity predicts language area, and accounts for much of its link with latitude (A [8]). In D, a state raises s wherever court, school, army and contracts reach.

**G. Faith** uses C and D with town-to-town travel (gravity) instead of village contact. Early Christianity followed gravity on the Roman transport network for two centuries, then sped up (R [9]). Closeness to pre-600 trade routes predicts Muslim share (A [10]). Rulers can convert whole territories (M). So faith follows roads, ports and states, speech follows marriage and markets, and their borders differ unaided (I).

**H. Custom.** Among 172 North American societies, cultural history usually explained more than environment, and lasted for millennia (A [11]). Treat each custom as a word in B and C, but let only choices that work on that ground compete.

## 2. The constants

| Name | Value | Place, year | Source | Kind |
|---|---|---|---|---|
| Growth a; m; T | 0.029 to 0.035 a year; 900 to 2,200 km2; 29 to 35 years | pre-industrial farmers | R [1] | measured |
| Retention r, 100 words, per 1,000 years | 0.86; range 0.80 to 0.96 | known histories | R [12] | measured, disputed |
| Half of couples born within | 10 km before 1750; 8 in 1800; 19 in 1850; 100 for those born 1950 | Western genealogy sites | R [13] | measured |
| sigma = that / 1.18 | 6.8 km (1800); 16 km (1850) | | C, assuming a bell curve | derived |
| Exponent a | 1.31 ± 0.25; dialects about 1.1 | Britain, Ireland, Andes, Alsace; England | R [3, 4] | measured |
| Status s of losing languages | 0.26 to 0.46 | Quechua, Gaelic, Welsh | R [3] | check only |
| Consonants per language | mean 22.7, range 6 to 122 | 563 languages | R [14] | drawn |
| Vowel qualities | 2 to 4: 93 languages; 5 to 6: 287; 7 to 14: 184 | 564 | R [14] | drawn |
| Syllables simple / middling / complex | 61 / 274 / 151; mean consonants 19, 22, 26 | 486 | R [14] | drawn |
| Languages having m, k, p, s, b, f, z, x | 96, 90, 85, 67, 62, 43, 29, 16% | 2,177 | C from [15] | drawn |
| Having i, u, a, e, o | 93, 89, 88, 62, 61% | same | C from [15] | drawn |
| Borrowed score (0 to 1) | water 0.09; hill 0.17; field 0.19; river 0.22; village 0.29; bridge 0.42; town 0.47; temple 0.62 | world sample | R [16] | measured |

Better: derive sigma from step 6, as accepted trip time times speed; railways then widen it.

## 3. Inputs and outputs

**Needs:** travel time by decade (6); people per cell and settlement dates (8); yields, crops, building materials (4, 5); trade flows (7); state reach, schools, land grants (10); migrants by origin (8).

**Passes on,** per 6 to 12 km cell: shares of each speech and faith; word variants; customs; date and speech of each founding.

**Feedback:** shared speech eases trade and migration (7, 8); states change s; railways change sigma.

**Drawn starts:** where and when each people enters. **Gap:** no measured distribution of entries per area. Better: run steps 4 to 8 coarsely on the surrounding world, so entries are derived.

## 4. What emerges

**Word drift on our sheet** (script, 12 km cells, sigma 8 km; C):

| Case | Words shared at 48, 97, 194 km |
|---|---|
| one people, 1,000 years | 0.76, 0.74, 0.74 |
| one people, 4,000 years | 0.41, 0.34, 0.30 |
| same, 5% of words from a capital each generation | 0.66, 0.65, 0.65 |
| two peoples, 1,000 years, no barrier | 0.65, 0.55, 0.27 |

So a land settled once, a thousand years ago, holds **one** language with accents. Several need several arrivals, several thousand years, or both.

**Language against language** (script, D; C):
- Equal status: border 23 km wide (10 to 90%) at sigma 6.8 km; 52 km at sigma 16.
- Status 0.55: the border advances about 1 km a generation.
- A 36 km belt costing four times as much to cross **stops** it for all 80 generations tried. So does one with a tenth of the people (stopped inside the belt).

**Real test: Switzerland** (41,000 km2; C). 2,127 communes with one official language [17]; walking time by Naismith over real heights [18]; 126,226 pairs within 100 km from 150 random communes. Score: chance that travel time ranks a same-language pair nearer than a different-language pair **at similar km** (0.5 = useless).

| Border | Pairs 20 to 40 km apart | Median detour (time against level walk) |
|---|---|---|
| German and Italian (Alpine crest) | **0.97** (0.92 to 0.99) | 2.76, against 1.58 within one language |
| German and French (mostly open plateau) | **0.66** (0.62 to 0.71) | 1.76 |

The second needs arrival history (Burgundian west, Alemannic east). **Terrain says where a border can rest; history says which one exists.** Limits: modern official languages, only 72 German-Italian pairs in that band, Romansh too few to judge.

**The season law fails outside its range.** For our area it gives 10, 20, 40 and 82 languages for 3, 6, 9 and 12 months (C). Report 20 expects 3 to 6 large peoples. Use it as a check on stateless worlds only.

**Different worlds** (I): old, rugged and stateless gives many small tongues; one plain under one state, one speech with faint accents; steppe opened by rail, a patchwork that levels quickly; a trading coast, a strip of port faith and loanwords.

## 5. Names

**Make a language.** Draw vowel count, syllable type, then consonant count given that type. Fill it with sounds in proportion to how common they are worldwide. Build roots for river, hill, ford, village and so on. Never load a real word list, or tie harsh or soft sounds to terrain or status.

**Let it change.** When speech splits, each branch gets its own regular sound changes, applied to every word at once, names included. Replace words at rate r. Borrow by the scores above: temple and town words travel, water words stay.

**Layers.**
1. A place is named when founded (step 8), in the speech of that cell then. Village endings thus date and map settlement, as in England (R [19]).
2. A later people keeps a name if it hears it from those who use it. If share x of the older people remains, and a river passes k communities, `P(kept) = 1 - (1 - x)^k` (I; an upper bound). With x = 0.1: one-village brook 10%, thirty-village river 96%.
3. Kept names pass through the newcomers' sounds; those no longer understood gain a fresh word ("river River").
4. A state adds official forms; both survive while both speeches do.

**Evidence.** Jackson's river map of Britain has the same shape: in the early, densely settled east only large rivers kept older names; in the west even small streams did (A [20]). I found no percentages, so rule 2 matches the pattern but is not calibrated. **Gap.**

## 6. What shows on the ground

| Trait | Environment sets | Culture sets | Evidence |
|---|---|---|---|
| Village form | water, relief, danger | plan carried by settlers or their promoters | settlers' planned villages replaced clusters of 4 to 8 farms in the medieval German east (R [21]) |
| Fields | slope, soil, plough | inheritance, tenure | three-field farming came with them (R [21]) |
| House | stone, timber, clay, snow | room plan, gable, ornament | the Low German hall house nearly matches a speech area along 1,000 km, yet shrinks toward hills (R [22]) |
| Holy place | springs, summits, stone | faith, plan, feast days | **Gap** |
| Food | what yields | preference, taboo | **Gap** |
| Institutions | | old state borders | trust in courts still differs across the old Habsburg border (A [23]) |

**Rule:** at each founding, list the forms that work there (cost from steps 4 to 7), then copy the settlers' own if it is on the list, otherwise their neighbours'. Where costs differ greatly, environment wins; where little, custom shows.

No group gets a trait for wealth, skill or temper; status s belongs to office, school and trade.

## 7. How to compute it

1. Integer word variants per cell in typed arrays: 100 words, 25-year steps, precomputed neighbour lists from step 6.
2. Arrival fronts by Dijkstra; then B, C, D, G each generation.
3. Label speeches only for the key map: group cells whose shared words are high. Cut-offs (about 70 to 80%) are conventions (M).
4. Seed random streams by cell and year.

Measured in JavaScript, 4,000 years: 0.75 s with 12 km cells, 6.3 s with 6 km.

## 8. What today's engine does

`12-hover/src/engine/engine.mjs`:
- 554: name style from ore of 50 or ruggedness of 60. 4770 and 4775: ridges always harsh, rivers always soft. 540 to 550: English endings everywhere.
- 4629, 4670: founding age and `culturalDistance` from chosen weights and noise.

## 9. Weak points

- **Cell size matters in B and C.** After 4,000 years, places 48 km apart share 0.41 with 12 km cells, 0.34 with 6 km; at 1,000 years, 0.76 and 0.75. Use real communities (villages) as the copying unit.
- Status s has no independent measure; it was fitted. Deriving it from the wage gain of a language is untested. **Gap.**
- Rate of sound change, and rate of faith conversion per contact: **gaps.**
- Gavin's model gave Australia 406 languages, real 407 (A [24]), but needs a typed-in maximum group size: a cap, so not used.
- Web search ran out; several journals refused access, hence the abstracts.

## 10. Sources

1. [Pinhasi, Fort, Ammerman 2005](https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.0030410)
2. [Nerbonne, diffusion](http://www.let.rug.nl/nerbonne/papers/diffusion-jn-2008.pdf)
3. [Abrams and Strogatz 2003](https://pdodds.w3.uvm.edu/files/papers/others/2003/abrams2003a.pdf)
4. [Burridge 2017](https://arxiv.org/abs/1703.00533)
5. [Nettle 1998](https://danielnettle.org.uk/wp-content/uploads/2024/06/009.pdf)
6. [Hua and others 2019](https://doi.org/10.1038/s41467-019-09842-2)
7. [Michalopoulos, working paper](https://mpra.ub.uni-muenchen.de/11531/1/MPRA_paper_11531.pdf)
8. [Currie and Mace 2009](https://doi.org/10.1073/pnas.0804698106)
9. [Fousek and others 2018](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0208744)
10. [Michalopoulos, Naghavi, Prarolo](https://doi.org/10.1111/ecoj.12557)
11. [Mathew and Perreault 2015](https://doi.org/10.1098/rspb.2015.0061)
12. [Glottochronology](https://en.wikipedia.org/wiki/Glottochronology)
13. [Kaplanis and others, preprint](https://www.biorxiv.org/content/10.1101/106427v2.full)
14. WALS chapters [1](https://wals.info/chapter/1), [2](https://wals.info/chapter/2), [12](https://wals.info/chapter/12)
15. [PHOIBLE data](https://github.com/cldf-datasets/phoible)
16. [World Loanword Database](https://wold.clld.org/meaning/1-36)
17. [Wikidata](https://query.wikidata.org/)
18. [Terrain tiles](https://registry.opendata.aws/terrain-tiles/) (link M)
19. [Toponymy of England](https://en.wikipedia.org/wiki/Toponymy_of_England)
20. [Hydronym](https://en.wikipedia.org/wiki/Hydronym)
21. [East Colonisation](https://en.wikipedia.org/wiki/East_Colonisation)
22. [Low German house](https://en.wikipedia.org/wiki/Low_German_house)
23. [Becker and others](https://doi.org/10.1111/ecoj.12220)
24. [Gavin and others 2017](https://doi.org/10.1111/geb.12563)
