set -eu
dest=angle/raw/$1
mkdir -p "$dest"/{src,margin,trial,angle}
cp -R src/world "$dest"/src/
cp trial/{history.mjs,donors.json} "$dest"/trial/
cp margin/grow.mjs "$dest"/margin/
cp angle/"$1".mjs "$dest"/angle/
if [ "$1" = old ] || [ "$1" = pool ];then
 git archive 97e5eb7 src/world trial/history.mjs trial/donors.json margin/grow.mjs | tar -x -C "$dest"
fi
if [ "$1" = pool ];then
 git archive 5ffd036 src/world/{lem,pool,bottomsets}.mjs | tar -x -C "$dest"
 sed -i '' "s/lakeFloor:'sections'/lakeFloor:{shared:true}/g" "$dest"/src/world/land.mjs
fi
cd "$dest"
git init -q
git add src margin trial angle
git commit -qm "Isolated $1 for review/margin-angles"
git rev-parse HEAD
git ls-files|wc -l
if git grep -ilE 'password|secret|/Users/|private key|api[_-]?key';then exit 1;fi
