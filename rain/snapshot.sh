set -eu
mkdir -p rain/raw/$1
git archive HEAD src/world rain/grow.mjs |tar -x -C rain/raw/$1
cd rain/raw/$1
git init -q
git add src rain
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
git commit -qm 'Climate and fixed sample lock'
git rev-parse HEAD
