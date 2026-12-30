# Relief attribution and replay

The question is how much visibly broken mountain country survives. Keep the map, display sampling and relief metric fixed. There was no height fitting, clipping or added rock variety. No edits to the world code in this branch. The lake work is shelved at ../16-lakes (status c602595). This study starts on 251b391 and does not read any lake trial outputs.

## Frames and controls

- Read all five archived endpoints from ../five-evidence/review/raw. The earlier replay at 02cca93 matched the archived maps exactly. Read all five corrected endpoints from ../16-lakes/study/raw, freshly grown at 251b391. All runs use this Mac and Node 26.15.1. The long-run simulations use the native shared slot sequentially. Real frames come from ../wheel-1206e17/output/frames.npz. Actual frame measurements use ../research/scripts/real/measure.py.
- Each map covers 483.2 × 302 km. Average the heights of each 3 × 3 group of display pixels to a 604 m cell. Use disjoint 8 × 8 blocks from the upper left. Keep blocks with more than 60% positive cells. Count the fraction whose positive heights span at least 600 m. This matches the two highest bins of measure.py. Frame percentages give one vote per eligible block. A changing denominator matters when a coast moves.
- [Footprint](footprint.csv) follows the original rugged blocks across each change. The column became_water_dominated means failed the >60% land mask, including mixed shoreline blocks. [Matched](matched.csv) remeasures both relief spans over only the same positive cells inside qualifying common blocks and includes cellwise height statistics. The same mask supports the rock pair.
- The five seeds are a small fixed panel. Report 46 explicitly says the 12 real windows were selected for variety, often in active terrain. Their range describes these windows only. Its global comparison of mean height and the highest 18 km square asked a different question. A place can have appropriate mean height and very little local relief.

## Cumulative sequence

Each row below keeps preceding changes. The main effects depend on this order. The original and final settings agree in age, place and seed. Midpoints are diagnostic hybrids. Their numerical values are conditional comparisons, not a reconstruction of the historical order of commits.

|Stage|What changes|
|---|---|
|old|Archived 02cca93. 800 coarse steps plus 5% again and 111,500 years of sea stages. The amount run twice was part of the history. Total elapsed time was about 105% of declared age.|
|clock|Use 760 coarse steps, then the last 5% including those same old sea stages. Evaluate time-dependent movements on their actual fine intervals, carry eruptions forward, and use the beginning of the four-step interval for eruption timing. This controls timing as a group. Old coordinates, sea schedule, surface, settings and river physics remain. The archived log string reports the denominator 800 even when the loop stops at 760. The code asserts elapsed time.|
|surface|Only swap the initial surface function. Its knock-on effects on drainage, forcing feedback and exposure remain free.|
|renewal|Replace the subsequent event history with current settings while replaying the old activity draw and old load response. Includes shifting broad swells, sea-level trend and finite thrust sequences. Same coast class, crustal thickness draw and lithology rules. Class and elastic thickness equality are asserted.|
|history|Apply the current range-support response and each belt's own draw. The old force law reached zero at a broad height of 5,145 m. The new relation decreases linearly to each belt's own zero point. These are feedback on uplift, not height caps.|
|regime|Apply the new mapping of the same activity draw. Keep elastic thickness fixed. This changes tectonic setting, including the associated events and volcanism where applicable. It is a change in which mountains are generated, not a perturbation of one fixed mountain.|
|stiffness|Use the current setting's elastic thickness draw. It can change with the random stream after switching settings. On 12 and 14 the activity classification is unchanged. The identical regime and stiffness stages reuse the previous outputs there.|
|mechanics|Move to the actual 251b391 engine with all five regional switches off. Explicit residual for the additional changes between revisions including regional inflows, open boundaries, sea record and sediment routing. This bundled residual is not attributed to any one of them.|
|fixed|Enable the five accepted regional corrections together. The coarse history remains identical. This uses the already regrown 251b391 endpoints. No further coast investigations.|

The counterfactuals in [bridge.mjs](bridge.mjs) use locally archived source. Each intermediate runs independently from genesis. The bridge does not erase interactions or fix the footprint. [draws.mjs](draws.mjs) records draws before feedback. The volcanic column is the input to the arc profile before its factor of two. A blank for a quiet coast means no active belt term. Other motions still occur.

## Seed 11 control and rates

Reused the measured seed 11 normal run. Replace both bedrock lookups from the first coarse tick with its area-time mean erodibility index, 0.673005818. Loose ground keeps its own coefficient. The diff in [equal.mjs](equal.mjs) is in an ignored copy. The starting arrays match exactly, equal bedrock has constant initial resistance, and the realised tectonic displacement on shared land is unchanged. Seed 11 uses the loose coefficient for 27.37% of above-zero area-time. The exposure fraction for seed 13 in the previous study was 61.59%.

[Long-run rates](rates.csv) divide time-integrated motion and basement stripped by the actual elapsed years. [Fine rates](fine-rates.csv) compare the final 5% on the accepted branch. The initial fine-grid stripping field is observed before the switches can have an effect. The script requires its companion heights to match the archived handoff byte for byte. Uplift is the signed tectonic forcing including the model's broad relative-sea-level contribution and elevation feedback, excluding subsequent bending. Basement stripping excludes removal of loose cover and lava. Neither is total sediment export. Net height change is measured independently. Compare magnitudes with care. These are spatial means over surviving land cells or the rugged subset of those cells. The exposed area, timescale, geological setting and measured quantity differ across field studies.

## Replay

The sibling evidence folders listed above and the earlier Claude rendering helpers must be present. Use a fresh ignored raw directory and the same shared lock. The main batch, equal control and follow-up uplift comparison ran under native slot PIDs 44580, 44247 and 47943 respectively. The seed 11 handoff observer used slot 45389. No Fleet remote job or transfer.

```sh
mkdir -p study/raw/old
git archive 02cca93 src/world | tar -x -C study/raw/old
git archive 251b391 src/world | tar -x -C study/raw
cp ../16-lakes/study/raw/11.summary study/raw/
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
P=../wheel-1206e17/.venv/bin/python
node study/equal.mjs equal 11
for seed in 11 13 12 14 15; do
  node study/bridge.mjs clock-$seed surface-$seed renewal-$seed history-$seed regime-$seed stiffness-$seed mechanics-$seed
done
node study/handoff.mjs
node study/draws.mjs
$P study/measurements.py allmaps rates rocks
$P study/footprint.py
$P study/ratecheck.py
$P study/plates.py
```
