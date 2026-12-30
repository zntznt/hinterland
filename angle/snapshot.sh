set -eu
dest=angle/raw/$1
mkdir -p "$dest"/{src,margin,trial,angle}
cp -R src/world "$dest"/src/
cp trial/{history.mjs,donors.json} "$dest"/trial/
cp margin/grow.mjs "$dest"/margin/
cp angle/"$1".mjs "$dest"/angle/
cd "$dest"
git init -q
git add src margin trial angle
git commit -qm "Isolated $1 for review/margin-angles"
git rev-parse HEAD
git ls-files|wc -l
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
