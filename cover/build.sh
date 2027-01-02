set -eu
cd cover/raw
export PATH="$PWD/fort/bin:$PATH"
export SDKROOT="$(xcrun --show-sdk-path)"
test "$(git -C biome rev-parse HEAD)" = 4ad9dff37eed339fce88c0fa5802757f86a3ef44
LC_ALL=C sed 's/call fire (wet,pft,maxlai,npp,firedays)/firedays=0.0/' biome/biome4.f > vegetation.f
grep -q '      firedays=0.0' vegetation.f
fort/bin/*gfortran -O2 -std=legacy -isysroot "$SDKROOT" -Wl,-rpath,"$PWD/fort/lib" ../run.f90 vegetation.f -o veg
