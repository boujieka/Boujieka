#!/bin/bash
# Overpass (kumi mirror) extraction for context bbox 1.5,17.2,3.8,18.9
O=/home/user/Boujieka/enyelle/data/geo/osm; mkdir -p $O
EP=https://overpass.kumi.systems/api/interpreter
B="1.5,17.2,3.8,18.9"
q() { curl -sS -m 300 --retry 3 --data-urlencode "data=[out:json][timeout:240];($2);out geom;" $EP -o $O/$1.json -w "$1 %{http_code} %{size_download}\n"; }
q places "node[place]($B);way[place]($B);"
q roads "way[highway]($B);"
q water "way[waterway]($B);relation[waterway]($B);way[natural=water]($B);"
q power "node[power]($B);way[power]($B);"
q amenities "node[amenity]($B);way[amenity]($B);node[healthcare]($B);way[healthcare]($B);node[office]($B);node[shop]($B);"
q telecom "node[man_made~\"mast|tower\"]($B);way[man_made~\"mast|tower\"]($B);node[\"tower:type\"]($B);node[\"communication:mobile_phone\"]($B);"
q landuse "way[landuse~\"industrial|residential|commercial\"]($B);relation[landuse]($B);way[industrial]($B);node[industrial]($B);way[man_made=works]($B);node[man_made=works]($B);way[craft=sawmill]($B);node[craft=sawmill]($B);"
q aeroway "node[aeroway]($B);way[aeroway]($B);"
