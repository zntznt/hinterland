set -e
if [ -f belt/raw/remote-active ];then echo "Deferred while Fleet runs";exit 0;fi
for arg in '16 open' '13 open' '13 capped' '14 open' '14 capped' '16 capped';do
 set -- $arg
 if [ ! -f belt/raw/$1-$2.json ];then node belt/grow.mjs "$1" "$2";fi
done
