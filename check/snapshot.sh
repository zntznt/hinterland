set -eu
mkdir -p check/raw/$1
git archive HEAD src/world check/grow.mjs |tar -x -C check/raw/$1
cd check/raw/$1
git init -q
git add src check
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Climate and fixed sample lock'
git rev-parse HEAD
