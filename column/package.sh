set -eu
dest=column/raw/controls
mkdir -p "$dest"/{src,trial,angle,column}
git archive 35eaa2c src/world trial/donors.json angle/ledger.json |tar -x -C "$dest"
cp column/controls.mjs "$dest"/column/
cd "$dest"
git init -q
git add src trial angle column
git commit -qm 'Unchanged generation with frozen arc controls'
git rev-parse HEAD
git ls-files|wc -l
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
