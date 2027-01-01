set -eu
mkdir -p balance/raw/$1
git archive HEAD src/world balance/grow.mjs |tar -x -C balance/raw/$1
cd balance/raw/$1
git init -q
git add src balance
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Metric distance locked batch'
git rev-parse HEAD
