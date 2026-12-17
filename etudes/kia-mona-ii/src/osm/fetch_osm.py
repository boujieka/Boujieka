import json, subprocess, sys, time, os
OUT = sys.argv[1]
URL = "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
BB = "(-5.05,15.30,-3.90,16.55)"
layers = {
 "power_lines": 'way["power"~"^(line|minor_line|cable)$"]%s;' % BB,
 "power_substations": 'nwr["power"="substation"]%s;' % BB,
 "power_plants": 'nwr["power"~"^(plant|generator)$"]%s;' % BB,
 "roads_main": 'way["highway"~"^(motorway|trunk|primary|secondary|trunk_link|primary_link)$"]%s;' % BB,
 "waterways": 'way["waterway"~"^(river|canal|stream)$"]%s;' % BB,
 "water_areas": 'nwr["natural"="water"]%s;' % BB,
 "protected_areas": 'nwr["boundary"~"^(protected_area|national_park)$"]%s;nwr["leisure"="nature_reserve"]%s;' % (BB, BB),

 "landfill_industrial": 'nwr["landuse"~"^(landfill|industrial)$"]%s;' % BB,

}
meta = {}
for name, q in layers.items():
    query = "[out:json][timeout:120];(%s);out geom;" % q
    path = os.path.join(OUT, name + ".raw.json")
    for attempt in range(3):
        r = subprocess.run(["curl","-sS","-m","180","-o",path,"-w","%{http_code}","--data-urlencode","data="+query,URL],capture_output=True,text=True)
        code = r.stdout.strip()
        ok = False
        if code == "200":
            try:
                d = json.load(open(path)); ok = True
            except Exception: pass
        if ok: break
        time.sleep(10)
    meta[name] = {"http": code, "ok": ok, "n": len(d["elements"]) if ok else None,
                  "timestamp": d["osm3s"]["timestamp_osm_base"] if ok else None, "err": r.stderr[-200:]}
    print(name, meta[name], flush=True); time.sleep(3)
json.dump(meta, open(os.path.join(OUT,"_extraction_meta_v2.json"),"w"), indent=1)
