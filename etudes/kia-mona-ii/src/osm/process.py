import json, os, sys, subprocess
from collections import defaultdict
from shapely.geometry import LineString, Point, Polygon, MultiLineString, mapping, shape
from shapely.ops import polygonize, unary_union, linemerge
from pyproj import Geod
G = Geod(ellps="WGS84")
D = sys.argv[1]
def L(f): return json.load(open(os.path.join(D, f+".raw.json")))
def glen(geom):
    if geom.is_empty: return 0.0
    if geom.geom_type == "LineString": return G.geometry_length(geom)
    if geom.geom_type == "Point": return 0.0
    return sum(G.geometry_length(g) for g in geom.geoms if g.geom_type=="LineString")
def way_line(e): return LineString([(p["lon"],p["lat"]) for p in e["geometry"]])
def rel_poly(e):
    lines=[LineString([(p["lon"],p["lat"]) for p in m["geometry"]]) for m in e.get("members",[]) if m.get("type")=="way" and m.get("geometry") and m.get("role") in ("outer","")]
    polys=list(polygonize(unary_union(lines)))
    return unary_union(polys) if polys else MultiLineString(lines)
def way_geom(e):
    ln=way_line(e)
    if len(ln.coords)>=4 and ln.coords[0]==ln.coords[-1]: return Polygon(ln.coords)
    return ln
def feat(e):
    if e["type"]=="node": g=Point(e["lon"],e["lat"])
    elif e["type"]=="way": g=way_geom(e)
    else: g=rel_poly(e)
    return g
def save(name, elems, geoms):
    fc={"type":"FeatureCollection","features":[{"type":"Feature","properties":dict(osm_type=e["type"],osm_id=e["id"],**e.get("tags",{})),"geometry":mapping(g)} for e,g in zip(elems,geoms)]}
    json.dump(fc,open(os.path.join(D,name+".geojson"),"w"))
layers=["power_lines","power_substations","power_plants","roads_main","waterways","water_areas","protected_areas","landfill_industrial","admin_boundaries","ports_aero","places"]
data={}
for n in layers:
    d=L(n); els=[e for e in d["elements"]]
    gs=[]
    for e in els:
        if "center" in e and "geometry" not in e and "members" not in e: gs.append(Point(e["center"]["lon"],e["center"]["lat"]))
        elif e["type"]=="relation" and not e.get("members"): gs.append(Point(0,0))
        elif e["type"]=="way" and n in ("power_lines","roads_main","waterways"): gs.append(way_line(e))
        else: gs.append(feat(e))
    save(n,els,gs); data[n]=(els,gs,d["osm3s"]["timestamp_osm_base"])
# Maluku polygon
adm=data["admin_boundaries"]
mal=[g for e,g in zip(adm[0],adm[1]) if e.get("tags",{}).get("name")=="Maluku" and e["tags"].get("admin_level")=="7"][0]
nsele=[g for e,g in zip(adm[0],adm[1]) if e.get("tags",{}).get("name")=="Nsele"][0]
out=[]
P=lambda *a: out.append(" ".join(str(x) for x in a))
P("Maluku polygon type:",mal.geom_type,"area km2:",round(abs(G.geometry_area_perimeter(mal)[0])/1e6,1))
P("Dates:",{n:data[n][2] for n in layers})
# substations
P("\n## Postes")
for e,g in zip(*data["power_substations"][:2]):
    t=e.get("tags",{}); c=g.centroid
    P(e["type"],e["id"],"|",t.get("name","(sans nom)"),"|",t.get("voltage","?"),"|",t.get("operator",""),"|",t.get("substation",""),"| %.5f, %.5f"%(c.y,c.x),"| in Maluku:",mal.contains(c),"| in Nsele:",nsele.contains(c))
# lines
P("\n## Lignes")
byv=defaultdict(float); byv_mal=defaultdict(float); names=defaultdict(set)
for e,g in zip(*data["power_lines"][:2]):
    t=e.get("tags",{}); v=t.get("voltage","non renseignée")+" / "+t.get("power")
    byv[v]+=glen(g)
    byv_mal[v]+=glen(g.intersection(mal))
    names[v].add(t.get("name","(sans nom)"))
for v in sorted(byv): P(v,"| total km %.1f | dans Maluku km %.1f |"%(byv[v]/1000,byv_mal[v]/1000),"; ".join(sorted(names[v])))
P("\n## Centrales/générateurs")
cnt=defaultdict(int)
for e,g in zip(*data["power_plants"][:2]):
    t=e.get("tags",{}); k=(e["type"],t.get("power"),t.get("plant:source") or t.get("generator:source"),t.get("name"),t.get("operator"),t.get("plant:output:electricity"))
    cnt[k]+=1
for k,v in sorted(cnt.items(),key=lambda x:-x[1]): P(v,"x",k, )
for e,g in zip(*data["power_plants"][:2]):
    t=e.get("tags",{})
    if t.get("power")=="plant" or t.get("name") not in (None,"generator"):
        c=g.centroid; P("  detail",e["type"],e["id"],t," %.5f,%.5f"%(c.y,c.x),"in Maluku:",mal.contains(c))
P("\n## Routes")
byh=defaultdict(float); byh_mal=defaultdict(float); refs=defaultdict(set)
for e,g in zip(*data["roads_main"][:2]):
    t=e.get("tags",{}); h=t.get("highway")
    byh[h]+=glen(g); byh_mal[h]+=glen(g.intersection(mal))
    if t.get("ref"): refs[h].add(t["ref"])
    if t.get("name") and h in("trunk","primary"): refs[h].add("nom:"+t["name"])
for h in sorted(byh): P(h,"| total km %.1f | dans Maluku km %.1f |"%(byh[h]/1000,byh_mal[h]/1000),"; ".join(sorted(refs[h]))[:400])
surf=defaultdict(float)
for e,g in zip(*data["roads_main"][:2]):
    t=e.get("tags",{}); surf[(t.get("highway"),t.get("surface","non renseigné"))]+=glen(g.intersection(mal))
P("surface dans Maluku:",{k:round(v/1000,1) for k,v in surf.items() if v>0})
P("\n## Aires protégées")
for e,g in zip(*data["protected_areas"][:2]):
    t=e.get("tags",{}); a=abs(G.geometry_area_perimeter(g)[0])/1e4 if g.geom_type in("Polygon","MultiPolygon") else None
    inter=g.intersection(mal) if g.geom_type in("Polygon","MultiPolygon") else None
    P(e["type"],e["id"],t.get("name"),t.get("boundary") or t.get("leisure"),"protect_class",t.get("protect_class"),"| geom",g.geom_type,"| ha",round(a) if a else None,"| ha dans Maluku",round(abs(G.geometry_area_perimeter(inter)[0])/1e4) if inter is not None and not inter.is_empty else 0)
P("\n## Eau")
wl=defaultdict(float); wn=defaultdict(set)
for e,g in zip(*data["waterways"][:2]):
    t=e.get("tags",{}); wl[t.get("waterway")]+=glen(g.intersection(mal))
    if t.get("name") and t.get("waterway")=="river": wn["river"].add(t["name"])
for k,v in wl.items(): P(k,"km dans Maluku %.1f"%(v/1000))
P("rivières nommées:", "; ".join(sorted(wn["river"])))
P("\n## Industriel / ports / aéro")
for n in ["landfill_industrial","ports_aero"]:
    for e,g in zip(*data[n][:2]):
        t=e.get("tags",{}); c=g.centroid
        if t.get("name") or t.get("landuse") in ("landfill","port") or t.get("aeroway") or mal.contains(c):
            P(n,e["type"],e["id"],t.get("name") or t.get("name:fr"),t.get("landuse") or t.get("aeroway"),"%.5f,%.5f"%(c.y,c.x),"in Maluku:",mal.contains(c))
P("\n## Lieux")
for e,g in zip(*data["places"][:2]):
    t=e["tags"]; P(t["name"],t.get("place"),"%.5f,%.5f"%(g.y,g.x),"Maluku:",mal.contains(g),"Nsele:",nsele.contains(g))
# distance from Maluku substation to Menkao etc
sub=[g for e,g in zip(*data["power_substations"][:2]) if e.get("tags",{}).get("name")=="Poste 220kV de Maluku"]
if sub:
    s=sub[0].centroid
    P("\n## Distances à vol d'oiseau depuis le poste 220 kV de Maluku (km)")
    for e,g in zip(*data["places"][:2]):
        P(e["tags"]["name"], round(G.inv(s.x,s.y,g.x,g.y)[2]/1000,1))
open(os.path.join(D,"osm_summary.txt"),"w").write("\n".join(out))
print("\n".join(out))
# ---- complements
from shapely.geometry import box
kin=[g for e,g in zip(adm[0],adm[1]) if e.get("tags",{}).get("name")=="Kinshasa" and e["tags"].get("admin_level")=="4"][0]
BBX=box(15.30,-5.05,16.55,-3.90)
out2=[]
Q=lambda *a: out2.append(" ".join(str(x) for x in a))
Q("Kinshasa province area km2:", round(abs(G.geometry_area_perimeter(kin)[0])/1e6,1))
Q("\n## Lignes par nom: km dans emprise / dans Maluku")
dn=defaultdict(lambda:[0,0])
for e,g in zip(*data["power_lines"][:2]):
    t=e.get("tags",{}); k=(t.get("voltage","?"),t.get("name","(sans nom)"),t.get("operator",""),t.get("power"))
    dn[k][0]+=glen(g.intersection(BBX)); dn[k][1]+=glen(g.intersection(mal))
for k,v in sorted(dn.items()): Q(k,"%.1f / %.1f"%(v[0]/1000,v[1]/1000))
Q("\n## Routes par catégorie: km dans emprise / dans Maluku")
dr=defaultdict(lambda:[0,0])
for e,g in zip(*data["roads_main"][:2]):
    t=e.get("tags",{}); dr[t.get("highway")][0]+=glen(g.intersection(BBX)); dr[t.get("highway")][1]+=glen(g.intersection(mal))
for k,v in sorted(dr.items()): Q(k,"%.1f / %.1f"%(v[0]/1000,v[1]/1000))
Q("\n## Routes par ref dans Maluku")
rr=defaultdict(float)
for e,g in zip(*data["roads_main"][:2]):
    t=e.get("tags",{}); rr[(t.get("highway"),t.get("ref","(sans ref)"),t.get("surface","?"))]+=glen(g.intersection(mal))
for k,v in sorted(rr.items()):
    if v>100: Q(k,"%.1f"%(v/1000))
Q("\n## Postes: dans province Kinshasa ?")
for e,g in zip(*data["power_substations"][:2]):
    Q(e["id"], e.get("tags",{}).get("name"), kin.contains(g.centroid))
Q("\n## Générateurs solaires: dans Maluku ?")
sol=[g for e,g in zip(*data["power_plants"][:2]) if e.get("tags",{}).get("generator:source")=="solar"]
Q(len(sol), sum(mal.contains(g.centroid) for g in sol), "bounds", unary_union([g.centroid for g in sol]).bounds)
open(os.path.join(D,"osm_summary.txt"),"a").write("\n\n"+"\n".join(out2))
print("\n".join(out2))
