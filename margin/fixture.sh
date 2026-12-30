set -eu
mkdir -p margin/raw
git show e122883:src/world/lake-sections.mjs | sed "s|./bottomsets.mjs|../../src/world/bottomsets.mjs|" >margin/raw/d8.mjs
node margin/ring.mjs --new
