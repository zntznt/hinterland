set -eu
dest=records/raw/locked
mkdir -p "$dest"
git archive HEAD src/world margin/grow.mjs trial/donors.json |tar -x -C "$dest"
cd "$dest"
git init -q
git add src margin trial
git commit -qm 'Six histories with signed coastal records and capped restoration'
git rev-parse HEAD
git ls-files|wc -l
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
