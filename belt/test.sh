set -e
if [ -f belt/raw/remote-active ];then echo "Deferred while Fleet runs";exit 0;fi
p=../wheel-1206e17/.venv/bin/python
$p belt/clim.py
cmp travel/staples.csv belt/staples.csv
$p belt/ratio.py
