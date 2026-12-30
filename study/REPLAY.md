# Local replay

All work ran under the native shared lock with one heavy process at a time on the Mac. Native slot PIDs were 72195 (fresh worlds), 75912 (coast), 77466 (first lake controls), 94643 (shared), 98202 (storage), 2646 (sections), 7125 (river and marine), 13242 (final lake verification). No remote Fleet jobs. Node v26.15.1. The paired checkpoints and archived real arrays are local. Keep them out of git. Local sibling folders used are five-evidence, research and wheel-1206e17. The latter provides the Python environment. Replays require the original coarse311.bin in /private/tmp/hinter-geo-14, the five-evidence/review/raw baselines and wheel-1206e17/output/frames.npz.

From this worktree, use a fresh ignored study/raw folder. Run the following sequentially with the shared slot. Existing summary files suppress repeat growth, so never mix raw files from different revisions.

```sh
mkdir -p study/raw/trials
git archive 251b391 src/world | tar -x -C study/raw
git archive 5ffd036 src/world study/sections.mjs | tar -x -C study/raw/trials
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
P=../wheel-1206e17/.venv/bin/python
node tools/world/basins.mjs
node study/floor-check.mjs
node study/history.mjs
node study/experiment-check.mjs
node study/grow.mjs normal 13
node study/grow.mjs equal 13
node study/grow.mjs normal 11 12 14 15
node study/shore.mjs
node study/wet-only.mjs
node study/shore.mjs --pair
node study/lakes.mjs
node study/shared.mjs
node study/shared.mjs --storage
node study/shared.mjs --sections
node study/verify.mjs
$P study/contrast.py
$P study/scales.py
$P study/metrics.py metrics rock coast lakes
$P study/rockdetail.py
$P study/validate.py
$P study/closed.py
$P study/plates.py
$P study/final-lakes.py
```

The four rejected placement and capacity variants are archived in the 5ffd036 experiment snapshot. The remaining candidate takes lakeFloor set to 'sections' on both growLand and finish. It is inactive when omitted. The five corrected world runs and shore runs read 251b391 with no new lake option. Original fixture solvers are read from 773a729 and its parent. The visual scripts are Claude's. No drainage timing experiment, rock changes or tuning to a reference score.

For the final headland check, also materialize f6f9ccf with git archive into study/raw/full (src/world only). The historical verify.mjs targets that snapshot. The current connected version is run by node study/arms.mjs. Then run the same Python environment on study/arms-check.py to repeat the measurements with the new inputs and render the same Claude layout.
