import json, os, sys
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from shapely.geometry import shape
D=sys.argv[1]
def fc(n): return json.load(open(os.path.join(D,n+".geojson")))["features"]
fig,ax=plt.subplots(figsize=(13,11),dpi=130)
def draw(g,**kw):
    t=g.geom_type
    if t in("Polygon",):
        x,y=g.exterior.xy; ax.fill(x,y,**kw)
    elif t=="MultiPolygon":
        for p in g.geoms: draw(p,**kw)
    elif t=="LineString":
        x,y=g.xy; kw2={k:v for k,v in kw.items() if k not in("alpha_fill","edgecolor","facecolor")}; ax.plot(x,y,**kw2)
    elif t=="MultiLineString":
        for l in g.geoms: draw(l,**kw)
# protected areas
pa_col={"Domaine de Bombo-Lumene":"#9ccc65","Réserve de Bombo-Lumene":"#558b2f","Réserve forestière de Mai-Mpili":"#aed581","Parc de la Vallée de la N’sele":"#c5e1a5"}
for f in fc("protected_areas"):
    g=shape(f["geometry"]); n=f["properties"].get("name")
    if g.geom_type in("Polygon","MultiPolygon"): draw(g,facecolor=pa_col.get(n,"#c5e1a5"),edgecolor="#33691e",alpha=0.45,linewidth=0.6)
# water areas (large only)
for f in fc("water_areas"):
    g=shape(f["geometry"])
    if g.geom_type in("Polygon","MultiPolygon") and g.area>1e-5: draw(g,facecolor="#90caf9",edgecolor="none",alpha=0.9)
for f in fc("waterways"):
    if f["properties"].get("waterway")=="river": draw(shape(f["geometry"]),color="#64b5f6",linewidth=0.6)
# admin
for f in fc("admin_boundaries"):
    p=f["properties"]; g=shape(f["geometry"])
    if p.get("name")=="Maluku": draw(g.boundary if hasattr(g,"boundary") else g,color="#6a1b9a",linewidth=2.0,linestyle="--")
    elif p.get("name") in ("Nsele",): draw(g.boundary,color="#8e24aa",linewidth=0.9,linestyle=":")
    elif p.get("name")=="Kinshasa" and p.get("admin_level")=="4": draw(g.boundary,color="#4a148c",linewidth=1.0,linestyle="-.")
# roads
rs={"trunk":("#ff8f00",2.2),"trunk_link":("#ff8f00",1.0),"primary":("#c0ca33",1.3),"primary_link":("#c0ca33",0.8),"secondary":("#8d6e63",1.0)}
for f in fc("roads_main"):
    h=f["properties"].get("highway"); c,w=rs.get(h,("#999",0.5)); draw(shape(f["geometry"]),color=c,linewidth=w)
# power
for f in fc("power_lines"):
    v=f["properties"].get("voltage"); 
    if v=="500000": c,w,ls="#000000",1.6,"-."
    elif v=="220000": c,w,ls="#d50000",1.6,"-"
    elif v=="30000": c,w,ls="#ad1457",1.0,"-"
    else: c,w,ls="#757575",0.7,":"
    draw(shape(f["geometry"]),color=c,linewidth=w,linestyle=ls)
for f in fc("power_substations"):
    p=f["properties"]; g=shape(f["geometry"]).centroid
    if p.get("voltage")=="220000":
        ax.plot(g.x,g.y,marker="s",color="#b71c1c",markersize=8,markeredgecolor="white",zorder=5)
        if p.get("name"): ax.annotate(p["name"].replace("Poste 220kV de ","Poste 220 kV "),(g.x,g.y),xytext=(5,5),textcoords="offset points",fontsize=8,color="#b71c1c",weight="bold")
for f in fc("landfill_industrial"):
    p=f["properties"]; n=p.get("name") or p.get("short_name")
    if n in("Zone Economique Spéciale de Maluku",) or p.get("short_name")=="ZES Kin-Malebo":
        g=shape(f["geometry"]).centroid; ax.plot(g.x,g.y,marker="D",color="#4527a0",markersize=6,zorder=5)
        ax.annotate("ZES Maluku" if "Maluku" in (n or "") else "ZES Kin-Malebo",(g.x,g.y),xytext=(5,-10),textcoords="offset points",fontsize=7,color="#4527a0")
for f in fc("places"):
    p=f["properties"]; g=shape(f["geometry"])
    ax.plot(g.x,g.y,"o",color="#212121",markersize=3,zorder=6); ax.annotate(p["name"],(g.x,g.y),xytext=(3,3),textcoords="offset points",fontsize=7)
ax.set_xlim(15.25,16.58); ax.set_ylim(-5.07,-3.88); ax.set_aspect(1/abs(__import__("math").cos(__import__("math").radians(4.4))))
ax.set_xlabel("Longitude (°E)"); ax.set_ylabel("Latitude (°)")
ax.set_title("Commune de Maluku et abords : réseau électrique, routes principales, eau et aires protégées\n(extraction OpenStreetMap du 17 décembre 2026, données possiblement incomplètes)",fontsize=10)
from matplotlib.lines import Line2D; from matplotlib.patches import Patch
H=[Line2D([],[],color="#000",lw=1.6,ls="-.",label="Ligne CCHT 500 kV Inga-Kolwezi"),Line2D([],[],color="#d50000",lw=1.6,label="Ligne 220 kV"),Line2D([],[],color="#ad1457",lw=1,label="Ligne 30 kV"),Line2D([],[],color="#757575",lw=0.7,ls=":",label="Ligne, tension non renseignée"),
   Line2D([],[],marker="s",color="#b71c1c",ls="",label="Poste 220 kV"),Line2D([],[],color="#ff8f00",lw=2.2,label="Route principale (trunk : RN1)"),Line2D([],[],color="#c0ca33",lw=1.3,label="Route primaire (RN17)"),Line2D([],[],color="#8d6e63",lw=1,label="Route secondaire (RN43)"),
   Line2D([],[],color="#64b5f6",lw=0.8,label="Cours d'eau"),Patch(facecolor="#90caf9",label="Plan d'eau / fleuve"),Patch(facecolor="#9ccc65",alpha=0.5,label="Aire protégée (OSM)"),
   Line2D([],[],color="#6a1b9a",lw=2,ls="--",label="Limite commune de Maluku (OSM)"),Line2D([],[],color="#8e24aa",lw=0.9,ls=":",label="Limite commune de N'sele (OSM)"),Line2D([],[],color="#4a148c",lw=1,ls="-.",label="Limite ville-province de Kinshasa"),Line2D([],[],marker="D",color="#4527a0",ls="",label="Zone économique spéciale")]
ax.legend(handles=H,loc="lower left",fontsize=7,framealpha=0.9)
ax.text(0.995,0.005,"© contributeurs OpenStreetMap, ODbL",transform=ax.transAxes,ha="right",va="bottom",fontsize=8,bbox=dict(facecolor="white",alpha=0.8,edgecolor="none"))
ax.grid(alpha=0.2)
plt.tight_layout(); plt.savefig(os.path.join(D,"carte_maluku_osm.png")); print("ok")
