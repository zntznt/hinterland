set -eu
mkdir -p cover/raw/$1
git archive HEAD src/world/*.mjs src/world/*.json cover/grow.mjs |tar -x -C cover/raw/$1
cd cover/raw/$1
git init -q
git add src cover
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Metric distance locked batch'
git rev-parse HEAD
