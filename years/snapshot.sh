set -eu
mkdir -p years/raw/$1
git archive HEAD src/world years/grow.mjs |tar -x -C years/raw/$1
cd years/raw/$1
git init -q
git add src years
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Metric distance locked batch'
git rev-parse HEAD
