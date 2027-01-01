# Station records stay offline. Requires the previous round's coast grids.
set -eu
mkdir -p year/raw
cd year/raw
base=https://www.nodc.noaa.gov/archive/arc0216/0253808/4.4/data/0-data
for station in Mito_47629 Nagano_47610 Veracruz_76692 Xalapa_76687;do
 case "$station" in
 Mito*|Nagano*) region=2;country=Japan;;
 *) region=4;country=Mexico;;
 esac
 curl -fsSL "$base/Region-$region-WMO-Normals-9120/$country/CSV/$station.csv" -o "$station.csv"
done
curl -fsSL 'https://waterservices.usgs.gov/nwis/stat/?format=rdb&sites=14306500&statReportType=monthly&statTypeCd=mean&parameterCd=00060&startDT=1991&endDT=2020' -o river
curl -fsSL 'https://www.data.jma.go.jp/stats/etrn/view/nml_sfc_ym.php?block_no=47610&day=&month=01&prec_no=48&view=a4s&year=2026' -o snow
