# Isolated replay only. Preserve the active solver and avoid a third lake design.
set -eu
dest=belt/raw/replay
mkdir -p "$dest"/{belt,trial,src}
cp -R src/world "$dest"/src/
cp trial/{history.mjs,donors.json} "$dest"/trial/
git archive e122883 src/world/{bottomsets,lake-sections,lem}.mjs | tar -x -C "$dest"
sed -e "s/trace, forwardOnly = false/trace, lakeFloor, forwardOnly = false/" -e 's/inflow: into, forwardOnly/inflow: into, lakeFloor, forwardOnly/' -e 's/record, marineLimit/record, lakeFloor, marineLimit/' -e 's/inflow: into, movingSills/inflow: into, lakeFloor, movingSills/' src/world/land.mjs > "$dest"/src/world/land.mjs
sed -e "s/scenario(seed,mode)/scenario(seed,'capped')/" -e "s/{log:console.log/{lakeFloor:'sections',log:console.log/g" belt/grow.mjs > "$dest"/belt/grow.mjs
sed -e "s/\[\[16,'open'\].*\]\]/{REPLACE}/" -e "s/{REPLACE}/[[16,'fixed'],[13,'fixed']]/" belt/portable.mjs > "$dest"/belt/portable.mjs
