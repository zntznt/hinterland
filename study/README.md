# Can a second mountain-building event divide Hinterland?

**Occasionally it changes a route. It did not reliably divide the land.** The best paired counterexample is 13. Adding extension lowers overland reach from 35.0% to 34.3%, but opens enough access by sea that total reach rises from 60.3% to 61.5%. Across the six pairs, changes with all transport range from −2.70 to +1.29 percentage points. Five of six are within 1.3 points. A second episode is available for experiments. There is no evidence here to make it a default.

[Claude's full-resolution sheet](lands.png) · [Methods, sources and reproduction](METHOD.md) · [Local copy of all 12 elevations](raw/twelve-lands.zip)

## Where seed 14 lost its rough ground

This is the older volcanic 14. [Full ledger](regression.csv) includes every one-at-a-time test and counts on common land.

| Matched history | Rugged blocks / land blocks | Share |
|---|---:|---:|
| Earlier engine, current setting and corrected clock | 760 / 3,927 | 19.35% |
| 69ffc51 updated boundary and sea history | 750 / 3,943 | 19.02% |
| **829208b outside rivers and marine solver** | **592 / 4,979** | **11.89%** |
| 80728d6 sediment accounting with clocks already aligned | 584 / 4,979 | 11.73% |
| 698e09e returning drainage excluded | 551 / 4,978 | 11.07% |
| ece0cae connected marine routing and regression | 456 / 4,972 | 9.17% |
| 773a729 local lake deposits and burial, identical to switches off | 527 / 4,806 | 10.97% |
| Moving sills alone | 462 / 4,807 | 9.61% |
| Moving sills plus projected wet cells | 415 / 4,828 | 8.60% |
| All five corrections | 414 / 4,834 | 8.56% |

**Imported sediment is the largest demonstrated cause.** At 829208b, zeroing only that load restored 703 / 4,169 blocks (16.86%). Removing the incoming rivers altogether gave 663 / 4,161 (15.93%). The latter keeps new boundaries and marine transport. These effects interact, so the residual cannot be assigned to one line of code. The change added 24,368 km² of land compared with 69ffc51. Even on shared land, 405 blocks dropped below 600 m of relief and 213 rose above it. Meanwhile the peak rose from 3,988 to 4,635 m.

Seven incoming rivers supply roughly 226 million m³ of rock a year at the parent edge. The largest drains 1,800,252 km² and supplies 180 million m³/year alone. Applying the existing load formula to an unchanging donor for 140 million years is an enormous geological assumption. Much can leave the map. These are inputs, not retained deposits. The discharge and mass units check out, and the fixed donor is explicit in the code. No demonstrated regression bug to fix. The separate river, marine limit and rim switches gave 10.98%, 11.09% and 10.97% respectively. Reverting the accepted corrections would recover little of the missing relief.

## What the same journey costs

Potential rainfed wheat defines good ground. Count all connected patches, then discount specks with an effective count based on their production shares. Two equal producers give 2. The centre of the largest producer is the origin. Costs are one-way dollars per tonne to other patch centres, weighted by production among reachable destinations. A newly connected island can raise this mean. See [every destination](centres.csv) for matched costs and disconnections. The reach percentages instead count every productive cell within $40.60 per tonne, the entire 1912 import value of wheat. This is a generous freight ceiling. [All results](access.csv) include the much shorter 28 km equivalent, impossible journeys and the second-largest centre.

| Land | Rugged % | Good km² | Patches | Effective | Best % | Cost land / all | Reach land % | + rivers % | + sea % | Both % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 11-one | 6.9 | 105,997 | 602 | 1.02 | 98.9 | 56.5 / 57.5 | 27.3 | 27.3 | 27.3 | 27.3 |
| 11-seq | 7.3 | 111,202 | 682 | 1.02 | 99.2 | 60.4 / 67.4 | 27.4 | 27.4 | 27.4 | 27.4 |
| 12-one | 7.9 | 58,439 | 458 | 1.15 | 93.4 | 46.1 / 12.2 | 31.1 | 31.1 | 84.5 | 84.5 |
| 12-seq | 9.2 | 59,410 | 387 | 1.17 | 92.5 | 40.9 / 12.2 | 31.9 | 31.9 | 84.5 | 84.5 |
| 13-one | 6.5 | 74,414 | 920 | 1.09 | 95.7 | 59.1 / 23.0 | 35.0 | 35.0 | 60.3 | 60.3 |
| 13-seq | 6.8 | 73,189 | 957 | 1.12 | 94.3 | 62.9 / 21.6 | 34.3 | 34.3 | 61.5 | 61.5 |
| 14-one | 16.6 | 72,509 | 1376 | 1.13 | 94.3 | 91.8 / 66.7 | 38.2 | 38.2 | 38.2 | 38.2 |
| 14-seq | 16.8 | 69,581 | 1348 | 1.13 | 94.1 | 90.8 / 65.7 | 37.1 | 37.1 | 37.1 | 37.1 |
| 15-one | 30.7 | 36,059 | 879 | 2.38 | 60.4 | 53.0 / 15.5 | 36.1 | 36.1 | 99.2 | 99.2 |
| 15-seq | 30.4 | 36,383 | 974 | 2.12 | 59.7 | 52.8 / 14.0 | 35.8 | 35.8 | 99.6 | 99.6 |
| 16-one | 1.9 | 104,480 | 364 | 1.05 | 97.6 | 63.4 / 49.9 | 34.7 | 36.9 | 34.7 | 37.2 |
| 16-seq | 2.4 | 104,058 | 591 | 1.05 | 97.4 | 57.4 / 50.8 | 34.4 | 34.5 | 34.4 | 34.5 |
| mexico | 18.8 | 103,810 | 1281 | 1.03 | 98.3 | 58.2 / 58.2 | 36.8 | 36.8 | 36.8 | 36.8 |
| afghanistan | 47.2 | 71,672 | 7549 | 10.05 | 26.1 | 97.9 / 97.9 | 28.9 | 28.9 | 28.9 | 28.9 |
| japan | 29.0 | 75,834 | 2521 | 1.10 | 95.3 | 48.6 / 46.8 | 27.1 | 27.1 | 27.1 | 27.1 |
| poland | 0.1 | 129,611 | 255 | 1.01 | 99.7 | 97.3 / 97.3 | 32.1 | 32.1 | 32.1 | 32.1 |

“+ rivers” and “+ sea” each include walking and give the resulting reach, not the increment.

**The farm layout matters.** In five sequence lands the largest continuous patch holds 92–99% of production. Central Afghanistan has 10.05 effective patches with 26% in the largest. Its second centre costs $133/t to reach. Even under one [common climate](common.csv) Afghanistan has 3.49 effective areas versus 1.01 in Poland and at most 2.43 among generated lands. Mexico and Japan also become more divided under that check. The baseline tends to join productive valleys through narrow necks. Poland's tiny remote patches make its inter-patch cost high even though 99.7% of output is in one place. This is why the mean cost alone cannot rank countries.

**The sea changes the verdict.** Seed 15 has two large areas that cannot reach one another overland. In the sequence the second costs just $12.64/t once ships can sail. Sea access also adds 52.6 points on 12 and 27.2 on 13. Even when the chosen budget shows no gain, ships can lower costs. In the Japanese window the second centre falls from $80.63 to $68.19, still outside the ceiling.

**The river evidence is weak.** Seed 16 is the only pair with a measurable river gain at this budget. The six-foot channel network shrinks from 403 to 305 km. With a [nine-foot channel requirement](nine-foot.csv) its 2.70-point loss of total reach shrinks to 0.29 points. Catchments are clipped for fairness, so the calculation cannot recover the huge upstream loads used during growth. Shallow craft, measured channels, local rainfall and imported flows could change these results. The comparison cannot establish that real rivers were unimportant.

**What the sheet shows.** Seed 11's crosswise volcanic row is still conspicuous. Seed 15 packs its steep country into one corner. Seed 16 stays subdued. Central Afghanistan has repeated belts across almost the entire frame. A second dated driver alone did not reproduce that pattern. Large areas of viable land remain contiguous, or ships reconnect them. No countries were used as targets.

**The climb itself.** [Waiving the ascent charge](climb.csv) with exactly the same hubs, obstacles and farms shows that climbing takes 13.06 percentage points of reach away in Japan, 6.86 in Mexico, 6.47 in Afghanistan and 0.91 in Poland. The sequence lands lose 3.85–9.82 points. For seed 12 the 9.82-point climbing penalty is more than offset by 52.59 points of sea access. The strongest land barrier and the strongest obstacle to distributing grain are different questions.
