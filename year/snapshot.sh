set -eu
mkdir -p year/raw/$1
git archive HEAD src/world year/grow.mjs |tar -x -C year/raw/$1
cd year/raw/$1
git init -q
git add src year
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Metric distance locked batch'
git rev-parse HEAD
