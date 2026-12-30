set -eu
dest=margin/raw/$1
mkdir -p "$dest"/{src,margin,trial,belt}
cp -R src/world "$dest"/src/
cp trial/{history.mjs,donors.json} "$dest"/trial/
if [ "$1" = control ]; then
 cp belt/grow.mjs "$dest"/belt/
 sed "s/\[\[16,'open'\].*\]\]/[[16,'capped']]/" belt/portable.mjs > "$dest"/belt/portable.mjs
else
 cp margin/grow.mjs "$dest"/margin/
fi
cd "$dest"
git init -q
git add src margin trial belt
git commit -qm "Isolated $1 from active-margin"
git rev-parse HEAD
git ls-files|wc -l
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
