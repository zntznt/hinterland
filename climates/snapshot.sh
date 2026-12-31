set -eu
mkdir -p climates/raw/locked
git archive HEAD src/world climates/grow.mjs |tar -x -C climates/raw/locked
cd climates/raw/locked
git init -q
git add src climates
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Climate and fixed sample lock'
git rev-parse HEAD
