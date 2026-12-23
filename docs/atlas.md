# The Hinterland Atlas

A calibration sweep of **80 worlds** (default knobs, 24 regions, 10
epochs, schema v60) measured end-to-end, and the archetypal extremes it
found. Every world below is one click away. The seed and knobs live in
the URL hash. Every quotation is the world describing itself (the
chronicle is deterministic: you will find the same words). For HOW to
read these worlds, see the [field guide](field-guide.md).

## The calibration table

| metric | min | median | max |
|---|---|---|---|
| wealth gini (between places) | 0.21 | 0.41 | 0.61 |
| gini drift (close − founding) | -0.16 | -0.03 | 0.20 |
| within-place share of person inequality % | 25 | 43 | 68 |
| owners' rows' share of all coin % | 29.10 | 39.70 | 63.30 |
| rank-size alpha (whole-system fit) | 0.85 | 1.14 | 1.44 |
| rank-size alpha (upper-half fit, the pre-registered metric) | 0.28 | 0.63 | 1.06 |
| urban primacy (1st/2nd) | 1 | 1.30 | 3.40 |
| sky advantage behind the wall (mean) | 0 | 38.60 | 78.50 |
| off-grid share | 0 | 0.04 | 0.33 |
| mountain-shadow share | 0 | 0.33 | 0.83 |
| corr(blight, wealth) | -0.07 | 0.39 | 0.76 |
| events per run | 23 | 37 | 53 |
| seizures | 0 | 4 | 10 |
| max abandonment | 9 | 40 | 75 |
| max tariff burden | 10 | 42 | 95 |
| gate concentration | 0 | 0.60 | 1 |

Sanity anchors, measured on this sweep. The blight–wealth correlation over
inhabited ground is **negative** (the poison landing on the poor) in
6/80 worlds and **positive** (landing on
the rich) in 74/80, median
0.39. This engine does not find that spoil reliably seeks
poverty, and `docs/grounding.md` §8 records that pre-registered target as MISSED; a mountain shadow exists in
76/80; the event engine fired in
80/80; the empire more often BOUGHT than
landed: a foreign concession opened in
31/80 worlds and was wound up (attention leaving
with the ore) in 20/80, while the Dominion's fleet
took ground in only 26/80; a rising won somewhere in
52/80; and in the median world a region map
is blind to 43% of person-level inequality. The class
ledger lives inside the walls.

## The verdict space (§3.5)

The de-moralized verdict is two axes and a qualifier: did the **gap** (the spread of
fortunes) widen, hold, or close; did the **floor** (the poorest tenth's wealth) rise or
fall; and did the realm **grow, stagnate, or collapse**. No single templated story is
allowed to own the possibility space. Across the 80-world sweep, **11
distinct classes** appear and the most common holds only **26%**.
The §7.3 diversity floor (≥6 classes, none over 40%) is met.

| verdict class | worlds |
|---|---|
| shared rise · collapse | 21 |
| quiet decay · collapse | 21 |
| leveling down · collapse | 12 |
| extraction · collapse | 9 |
| quiet growth · collapse | 4 |
| quiet decay · boom | 3 |
| quiet growth · stagnant | 3 |
| extraction · stagnant | 3 |
| shared rise · stagnant | 2 |
| leveling down · stagnant | 1 |
| quiet decay · stagnant | 1 |

## The atlas

### The World That Closed Its Gap: the realm of Teadness

*the deepest gini fall of the sweep. Find its turning point.* In the reign of Rushdall: wealth gini 0.44, 13% off-grid, 1 war, 2 seizures, 4 succession crises, max abandonment 37.

> The gap across eighteen regions narrowed and the floor came up underneath it, which are two different achievements and this realm managed both; sixteen parts in the hundred separate the founding spread from the closing one. The poorest tenth reads better partly because six of the settlements that would have sat in it were abandoned, though the realm is poorer at the close than at the founding by twenty-seven parts in the hundred. That is what these eighteen regions did, and this record makes no claim about any other realm.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-35&regions=24&ep=10)

### The Entrenched World: the realm of There

*the steepest entrenchment. The loops ran and nothing pushed back.* In the reign of Wicklemoord: wealth gini 0.57, 17% off-grid, 1 war, 8 seizures, 2 succession crises, max abandonment 43.

> Both measures went the wrong way in There, which closes on a wider spread over a lower floor, so the spread ran twenty-six in the hundred at the founding and forty-six at the close. At the bottom tenth the reading is two, against ten at the founding, and there is thirty-six in the hundred less to divide than There began with. Nothing in the nineteen regions was arranged to produce this, which is the part worth sitting with.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-26&regions=24&ep=10)

### The Company Country: the realm of Nockmere

*the world a region map lies about most: its inequality lives INSIDE the walls.* In the reign of Tarnmere: wealth gini 0.37, 0% off-grid, 1 war, 9 seizures, 1 succession crisis, max abandonment 42.

> 24 regions were surveyed and Nockmere was chosen to count them, so the prevailing wind is southeast, and the rest was decided by the rock: where the aetherstone lies, and where a road can be cut.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-6&regions=24&ep=10)

### The Occupied Realm: the realm of Nordford

*the Dominion's deepest hold of the sweep.* In the reign of Cracklenby: wealth gini 0.48, 4% off-grid, 0 wars, 0 seizures, 2 succession crises, max abandonment 38.

> Nothing in the arrangement of these eighteen regions moved, and the bottom of it sank anyway, though the spread across eighteen regions sits at thirty in the hundred. The poorest tenth of Nordford stood at eleven at the founding and stands at four now. And there is thirty-two in the hundred less to divide than Nordford began with. This is a reading of eighteen regions and not a rule about realms.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-14&regions=24&ep=10)

### The Primate City: the realm of Welby

*one town swallowed the centuries.* In the reign of Comfre: wealth gini 0.34, 4% off-grid, 0 wars, 1 seizure, 4 succession crises, max abandonment 50.

> Welby did not become more equal and did become less poor at the bottom: the spread ran thirty-two in the hundred at the founding and twenty-eight at the close. The floor moved from nine to ten, counted on the poorest tenth of twenty-two regions. There is nineteen in the hundred less to divide than Welby began with. This is what Welby came to, argued from its own columns and from nothing outside them.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-4&regions=24&ep=10)

### The Ledger's Realm: the realm of Nordton

*the most oligarchic world: one power holds the gates.* In the reign of Pellowmere: wealth gini 0.51, 8% off-grid, 1 war, 4 seizures, 1 succession crisis, max abandonment 38.

> The realm divides 14 to the Crown, 4 to the Temple and 0 to the magnates. And 2 regions recognise no authority whatever, and 4 are claimed by more than one.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-11&regions=24&ep=10)

### The Unequal Country: the realm of Ottlefolt

*the widest wealth gap of the sweep.* In the reign of Iverbrack: wealth gini 0.61, 8% off-grid, 1 war, 10 seizures, 2 succession crises, max abandonment 35.

> The distance across these nineteen regions grew, and the poorest ground paid for the growing: the spread ran forty-three in the hundred at the founding and fifty-one at the close. The bottom tenth of Ottlefolt reads two where it read five; the realm is poorer at the close than at the founding by thirty-five parts in the hundred. None of Ottlefolt was steered, and all of it is chargeable to rules written down before the first settlement.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-74&regions=24&ep=10)

### The Level Country: the realm of Dunbrowmere

*the narrowest wealth gap. Note what it still fails to level.* In the reign of Tannord: wealth gini 0.21, 0% off-grid, 1 war, 1 seizure, 3 succession crises, max abandonment 39.

> Dunbrowmere ends the record less unequal and less poor at the bottom than it began, though seven parts in the hundred separate the founding spread from the closing one. The floor is counted on ground still standing, and one of the founding settlements is not, though the realm is poorer at the close than at the founding by twenty-four parts in the hundred. This is a reading of twenty-three regions and not a rule about realms.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-41&regions=24&ep=10)

### The Dark Realm: the realm of Peldby

*the most off-grid world: the ledgers said no, everywhere.* In the reign of Gorre: wealth gini 0.58, 33% off-grid, 1 war, 5 seizures, 2 succession crises, max abandonment 50.

> The years fall into periods rather than a single stretch: the Age of the Gates (1000–1100), when the distance shrank, the Emptying (1125–1200), when the top and the middle moved toward each other and the Still Years (1225–1250), when the gap held, and nothing named those 3 periods but the shape of the record: the pile-ups, the levies, and the towns that went dark.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-46&regions=24&ep=10)

### The Walled Realm: the realm of Nettenton

*the most mountain-shadowed world.* In the reign of Gorby: wealth gini 0.38, 13% off-grid, 1 war, 10 seizures, 1 succession crisis, max abandonment 41.

> The wall is Braddok Teeth, Vorrok Teeth and Brommolt Teeth, and everything that crosses it crosses at Strek Gap and Surn Gap: 20 regions are on the far side of it, further from Nettenton in cost than in distance.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-63&regions=24&ep=10)

### The Burning Years: the realm of Crackford

*the most violent history of the sweep.* In the reign of Miresdere: wealth gini 0.44, 8% off-grid, 1 war, 10 seizures, 4 succession crises, max abandonment 45.

> A realm of 24 regions, kept from Crackford; the south wind and the shape of the rock between them account for most of this record before anyone in it made a choice.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-72&regions=24&ep=10)

### The Quiet Years: the realm of Comfre

*the calmest history. The founding order simply compounded.* In the reign of Pelvenholt: wealth gini 0.29, 4% off-grid, 1 war, 0 seizures, 2 succession crises, max abandonment 42.

> Comfre kept its shape and lost its floor, the spread holding while the poorest ground gave way, though the spread across twenty-two regions sits at twenty-two in the hundred. The poorest tenth of Comfre stood at ten at the founding and stands at six now. The realm is poorer at the close than at the founding by thirty-one parts in the hundred. The arithmetic of Comfre is not in dispute, and the reading of it is offered as a reading.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-21&regions=24&ep=10)

### The Poisoned Mouth: the realm of Quillwick Strand

*the heaviest downstream blight.* In the reign of Rowmerby: wealth gini 0.48, 4% off-grid, 0 wars, 4 seizures, 1 succession crisis, max abandonment 75.

> The realm's crossings are Maldford Bridge and Dhorverk Fen Bridge. And everywhere but at those 2 crossings the banks are marsh and the water must be forded, and the fords are where the wagons drown.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-39&regions=24&ep=10)

### The Ghost Country: the realm of Quillwick Strand

*the deepest abandonment scar.* In the reign of Rowmerby: wealth gini 0.48, 4% off-grid, 0 wars, 4 seizures, 1 succession crisis, max abandonment 75.

> The aetherworks are at Quillwick Strand and Voldekton, and every trunk line in the realm runs from them to Quillwick Strand, and faith holds Vaine (by Murnordrok) and Rostrienne (by Vallorluk), sited on the aetherstone and out of the capital's easy reach.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-39&regions=24&ep=10)

### The Tariffed Road: the realm of Ottlefolt

*the most gate-taxed region of the sweep.* In the reign of Iverbrack: wealth gini 0.61, 8% off-grid, 1 war, 10 seizures, 2 succession crises, max abandonment 35.

> The distance across these nineteen regions grew, and the poorest ground paid for the growing: the spread ran forty-three in the hundred at the founding and fifty-one at the close. The bottom tenth of Ottlefolt reads two where it read five; the realm is poorer at the close than at the founding by thirty-five parts in the hundred. None of Ottlefolt was steered, and all of it is chargeable to rules written down before the first settlement.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-74&regions=24&ep=10)

### The Town That Freed Itself: the realm of Ocklemere

*a rising won on ground the Dominion had claimed.* In the reign of Caleigh: wealth gini 0.34, 13% off-grid, 0 wars, 0 seizures, 0 succession crises, max abandonment 32.

> Apostates keep Briarth Tower and Harton Tower, out where the constabulary line fails and the grid never came: the grid across 24 regions decided not to come, and something came instead.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-19&regions=24&ep=10)

### The Concession Coast: the realm of Yarrook Cove

*richer than the realm, and owned. A foreign power keeps half of what its ground yields.* In the reign of Astere: wealth gini 0.56, 8% off-grid, 1 war, 3 seizures, 1 succession crisis, max abandonment 39.

> The Gladehold Lane connects Lienne Delf, Skornath Delf and Yarrook Cove by air, over every obstacle the ground puts in the way. You pay at the aerie to board the Gladehold, so the sky belongs to whoever can afford the fare while the road belongs to everyone.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-71&regions=24&ep=10)

### The Abandoned Coast: the realm of Caldmere

*courted, developed, then let go when the lode ran thin. Ruin and freedom in one year.* In the reign of Theroor: wealth gini 0.57, 8% off-grid, 1 war, 9 seizures, 0 succession crises, max abandonment 35.

> 24 regions, one capital at Caldmere, and this account of both. The prevailing wind is southeast, and the rest was decided by the rock: where the aetherstone lies, and where a road can be cut.

[Open this world](https://zntznt.github.io/hinterland/#seed=atlas-12&regions=24&ep=10)

## Laboratory worlds

Knob extremes for the classroom. Each isolates one mechanism:

- **The physics baseline** ([db=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&db=0)): no dumping policy. The blight stays at the aetherworks and the centers eat their own waste. Compare its blight–wealth correlation against the default and the gap is the policy share of the injustice.
- **The connected realm** ([gt=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&gt=0)): the grid reaches everyone; darkness as a *choice* becomes visible by its absence.
- **The rationed realm** ([gt=90](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&gt=90)): the ledgers barely say yes to anyone.
- **The old diagram** ([wg=100, rest 0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&we=0&wf=0&wt=0&wg=100)): wealth as a pure capital-distance gradient. This is the explicit model the project began with, kept reachable as a control.
- **The emergent economy** ([wg=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&wg=0)): no authored gradient at all; everything wealth does, it learned from the ground.
- **The deaf capital** ([iq=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&iq=0)) vs **the listening capital** ([iq=100](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&iq=100)): the same wounds, answered with fists or with mercies. On matched seeds the listening capital runs a measurably lower gini, because the granary hangs on the capital's ear.
- **The sealed realm** ([openness=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&openness=0)): the quays closed by decree. No sea trade, no port tariffs, and no door for the Dominion. The price is smaller than the safety, and that asymmetry is a finding about what this economy is made of.
- **Both mercies** ([db=0&gt=0](https://zntznt.github.io/hinterland/#seed=atlas-0&regions=24&ep=10&db=0&gt=0)): no dumping and a universal grid at once. This is the nearest thing this engine has to a just policy regime, run on the same rock as everything above.

*Generated from the calibration sweep (schema v60); regenerate with the
suite's atlas script (node --max-old-space-size=8192 atlas.mjs).*
