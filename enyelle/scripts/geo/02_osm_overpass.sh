#!/bin/bash
# Overpass extraction for context bbox (S,W,N,E) 1.5,17.2,3.8,18.9 ; retries across mirrors until valid JSON
O=/home/user/Boujieka/enyelle/data/geo/osm; mkdir -p $O
EPS="https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter https://overpass-api.de/api/interpreter https://maps.mail.ru/osm/tools/overpass/api/interpreter"
B="1.5,17.2,3.8,18.9"
q() { [ -s $O/$1.json ] && head -c 20 $O/$1.json | grep -q '{' && { echo "$1 already"; return; }
  for i in 1 2 3 4; do for EP in $EPS; do
    curl -sS -m 300 --data-urlencode "data=[out:json][timeout:240];($2);out geom;" $EP -o $O/$1.json 2>/dev/null
    if head -c 20 $O/$1.json | grep -q '{' && grep -q '"elements"' $O/$1.json && ! grep -q '"remark": "runtime error' $O/$1.json; then echo "$1 OK $EP $(stat -c %s $O/$1.json)"; return; fi
    sleep 3; done; done; echo "$1 FAILED"; }
q places "node[place]($B);way[place]($B);"
q roads "way[highway]($B);"
q water "way[waterway]($B);relation[waterway]($B);way[natural=water]($B);"
q power "node[power]($B);way[power]($B);"
q amenities "node[amenity]($B);way[amenity]($B);node[healthcare]($B);way[healthcare]($B);node[office]($B);node[shop]($B);"
q telecom "node[man_made~\"mast|tower\"]($B);way[man_made~\"mast|tower\"]($B);node[\"tower:type\"]($B);node[\"communication:mobile_phone\"]($B);"
q landuse "way[landuse~\"industrial|residential|commercial\"]($B);way[industrial]($B);node[industrial]($B);way[man_made=works]($B);node[man_made=works]($B);way[craft=sawmill]($B);node[craft=sawmill]($B);"
q aeroway "node[aeroway]($B);way[aeroway]($B);"
