import json, subprocess, sys, time, os
OUT=sys.argv[1]; URL="https://maps.mail.ru/osm/tools/overpass/api/interpreter"
layers={
 "admin_boundaries":'[out:json][timeout:180];relation["boundary"="administrative"]["admin_level"~"^[4-8]$"](-4.60,15.40,-3.90,16.40);out geom;',
 "ports_aero":'[out:json][timeout:120];(nwr["landuse"="port"](-4.60,15.40,-3.90,16.40);nwr["harbour"](-4.60,15.40,-3.90,16.40);nwr["aeroway"="aerodrome"](-4.60,15.20,-3.90,16.40);nwr["landuse"="landfill"](-4.80,15.20,-3.90,16.40););out center tags;',
 "places":'[out:json][timeout:120];node["place"~"^(city|town|suburb|village|quarter|neighbourhood)$"]["name"~"Gombe|Maluku|Menkao|Mpasa|Kingakati|Mongata|Dumi|Nsele|N.sele|Kinkole|Masina|Limete|Kimbanseke|Ndjili|N.djili|Mbankana|Kinsasa|Kinshasa|Kingabwa|Mangengenge"](-4.70,15.20,-3.80,16.50);out tags;',
}
meta=json.load(open(os.path.join(OUT,"_extraction_meta.json")))
for name,q in layers.items():
    path=os.path.join(OUT,name+".raw.json")
    for a in range(4):
        r=subprocess.run(["curl","-sS","-m","240","-o",path,"-w","%{http_code}","--data-urlencode","data="+q,URL],capture_output=True,text=True)
        code=r.stdout.strip(); ok=False
        try:
            d=json.load(open(path)); ok=True
        except Exception: pass
        if ok: break
        time.sleep(20)
    meta[name]={"http":code,"ok":ok,"n":len(d["elements"]) if ok else None,"timestamp":d["osm3s"]["timestamp_osm_base"] if ok else None}
    print(name,meta[name],flush=True)
json.dump(meta,open(os.path.join(OUT,"_extraction_meta.json"),"w"),indent=1)
