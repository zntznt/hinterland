set -e
for i in 11 12 13 14 15 16;do node trial/run.mjs "$i" base width river both;done
