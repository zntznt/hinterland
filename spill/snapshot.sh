set -eu
mkdir -p spill/raw/locked
git archive HEAD src/world spill/grow.mjs trial/donors.json |tar -x -C spill/raw/locked
cd spill/raw/locked
git init -q
git add src spill trial
git commit -qm 'Four seed spill and rate factorial'
git rev-parse HEAD
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
