set -eu
mkdir -p shores/raw/locked
git archive HEAD src/world shores/grow.mjs trial/donors.json |tar -x -C shores/raw/locked
cd shores/raw/locked
git init -q
git add src shores trial
git commit -qm 'Dated finite shore run 2101 to 2118'
git rev-parse HEAD
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
