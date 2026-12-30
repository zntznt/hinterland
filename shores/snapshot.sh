set -eu
mkdir -p shores/raw/locked
git archive 5562fe0 src/world shores/grow.mjs trial/donors.json |tar -x -C shores/raw/locked
cd shores/raw/locked
python3 ../../group.py
git init -q
git add src shores trial batch.cjs
git commit -qm 'Dated finite shore run 2101 to 2118'
git rev-parse HEAD
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
