# How the land is made: research notes

Notes behind `src/world/`, the new land generator. The game does not use it yet. Start with [PLAN.md](PLAN.md).

- Every number the land uses is listed in `src/world/numbers.mjs` with its source and whether it is measured, derived or still a gap.
- `scripts/` holds the one-off scripts that made the measurements. They are kept as a record. `ATLAS/` and `SCRATCH/` in them stand for folders on the machine they ran on, and the downloaded data they read is not in the repository.
