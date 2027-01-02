set -eu
for year in {1901..2021..10};do
 end=$((year+9))
 if [ "$year" = 2021 ]; then end=2024;fi
 for var in "$@";do
  if [ "$year" = 2011 ] || { [ "$var" = pre ] && { [ "$year" = 1991 ] || [ "$year" = 2001 ]; }; };then continue;fi
  path=years/raw/$year.$var.gz
  if [ -s "$path" ];then continue;fi
  curl -fLsS -C - --retry 2 --max-time 1800 'https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.09/cruts.2503051245.v4.09/'"$var/cru_ts4.09.$year.$end.$var.dat.nc.gz" -o "$path.part" && mv "$path.part" "$path" || echo failed $path
  echo "$year $var"
 done
done
