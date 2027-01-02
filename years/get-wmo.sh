set -eu
for k in PRCP TAVG TMIN TMAX;do
 curl -fsSL --max-time 50 --retry 1 "https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/4.4/data/0-data/data-composite-primary-parameters/wmo_normals_9120_$k.csv" -o years/raw/$k.csv
done
