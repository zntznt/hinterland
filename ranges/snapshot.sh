set -eu
mkdir -p ranges/raw/locked
git archive HEAD src/world ranges/grow.mjs trial/donors.json |tar -x -C ranges/raw/locked
cd ranges/raw/locked
git init -q
git add src ranges trial
git commit -qm 'Two stages and 18 locked cases'
git rev-parse HEAD
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
