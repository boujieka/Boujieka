# Infrastructures (GeoJSON) + cartes PNG. Lancer apres 04_analysis.py : python3 -I 06_infra_maps.py
import json, numpy as np, pandas as pd, geopandas as gpd, shapely
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from shapely.geometry import Point, Polygon, LineString

D = "/home/user/Boujieka/enyelle/data/geo"; OUT = "/home/user/Boujieka/enyelle/outputs/geo"
UTM = "EPSG:32633"; ENY = (18.01167, 2.8075); CTX = (17.2, 1.5, 18.9, 3.8); MAIN = (17.4, 2.2, 18.7, 3.5)
inb = lambda x, y, bb: bb[0] <= x <= bb[2] and bb[1] <= y <= bb[3]

rows = []
def add(cat, sub, name, geom, source, extra=""):
    rows.append({"categorie": cat, "type": sub, "nom": name, "source": source, "detail": extra, "geometry": geom})

# KEMRI/WHO public health facilities (HDX copy)
k = pd.read_excel(f"{D}/health/sub-saharan_health_facilities.xlsx")
k = k[k.Lat.between(CTX[1], CTX[3]) & k.Long.between(CTX[0], CTX[2])]
for _, r in k.iterrows():
    fix = lambda s: str(s).encode("cp437", "ignore").decode("utf-8", "ignore") if "├" in str(s) else str(s)
    add("sante", fix(r.Facility_t), fix(r.Facility_n), Point(r.Long, r.Lat), "WHO/KEMRI 2019 (HDX)", f"{r.Country}; LL_source={r.LL_source}")
# HOTOSM health & education (OSM exports)
for f, cat in ((f"{D}/health/hotosm_health/health_facilities.geojson", "sante"), (f"{D}/health/hotosm_edu/education_facilities.geojson", "education")):
    h = gpd.read_file(f)
    h = h[h.geometry.notna()]
    c = h.geometry.representative_point()
    h = h[(c.x.between(CTX[0], CTX[2])) & (c.y.between(CTX[1], CTX[3]))]
    for (_, r), p in zip(h.iterrows(), h.geometry.representative_point()):
        add(cat, r.get("amenity") or r.get("healthcare") or "", r.get("name"), p, "HOTOSM export (OSM)")
# OSM overpass: telecom, aeroway, landuse industrial, power
def cen(e):
    if e["type"] == "node": return Point(e["lon"], e["lat"])
    if "geometry" in e: return shapely.MultiPoint([(p["lon"], p["lat"]) for p in e["geometry"]]).centroid
    return None
for f, cat in (("telecom.json", "telecom"), ("aeroway.json", "aerodrome"), ("landuse.json", "industriel"), ("power.json", "electricite")):
    for e in json.load(open(f"{D}/osm/{f}"))["elements"]:
        t = e.get("tags", {}); p = cen(e)
        if p is None: continue
        if cat == "industriel" and t.get("landuse") == "residential": continue
        if cat == "aerodrome" and t.get("aeroway") not in ("aerodrome", "runway", "airstrip"): continue
        geom = p
        if e["type"] == "way" and len(e.get("geometry", [])) > 3 and cat == "industriel":
            geom = Polygon([(q["lon"], q["lat"]) for q in e["geometry"]])
        add(cat, t.get("man_made") or t.get("aeroway") or t.get("landuse") or t.get("power"), t.get("name"), geom, f"OSM Overpass {e['type']}/{e['id']}",
            "; ".join(f"{a}={b}" for a, b in t.items() if a in ("operator", "industrial", "tower:type")))
# Overture infrastructure (communication towers) + land_use developed/industrial
inf = pd.read_parquet(f"{D}/overture/infrastructure.parquet"); inf = gpd.GeoDataFrame(inf.drop(columns="wkb"), geometry=shapely.from_wkb(inf.wkb), crs=4326)
for _, r in inf[inf["class"].isin(["communication_tower", "power_line", "power_plant", "substation", "generator"])].iterrows():
    add("telecom" if r["class"] == "communication_tower" else "electricite", r["class"], r["name"], r.geometry.centroid, "Overture 2026-11-18.0 infrastructure")
lu = pd.read_parquet(f"{D}/overture/land_use.parquet"); lu = gpd.GeoDataFrame(lu.drop(columns="wkb"), geometry=shapely.from_wkb(lu.wkb), crs=4326)
for _, r in lu[lu["class"].isin(["industrial"])].iterrows():
    add("industriel", "landuse=industrial", r["name"], r.geometry, f"Overture 2026-11-18.0 land_use {r.id}")
# candidate CIB sawmill = Overture/OSM industrial polygon ~6.5 km NE of Enyelle + its large building
I = gpd.GeoDataFrame(rows, crs=4326)
I["lon"] = I.geometry.representative_point().x.round(5); I["lat"] = I.geometry.representative_point().y.round(5)
ip = I.to_crs(UTM).geometry.representative_point(); eny = gpd.GeoSeries([Point(ENY)], crs=4326).to_crs(UTM).iloc[0]
I["dist_enyelle_km"] = (ip.distance(eny) / 1000).round(2)
I["zone_principale"] = [inb(x, y, MAIN) for x, y in zip(I.lon, I.lat)]
I.to_file(f"{OUT}/infrastructures.geojson", driver="GeoJSON")
I.drop(columns="geometry").sort_values(["categorie", "dist_enyelle_km"]).to_csv(f"{OUT}/infrastructures.csv", index=False)
print(I.drop(columns="geometry")[I.zone_principale].groupby("categorie").size())
print(I.drop(columns="geometry")[I.dist_enyelle_km < 15].to_string())

# ------------------- maps
b = gpd.read_parquet(f"{OUT}/_bat_centroides_utm.parquet").to_crs(4326)
roads = gpd.read_parquet(f"{OUT}/_roads_utm.parquet").to_crs(4326)
rivers = gpd.read_parquet(f"{OUT}/_rivers_utm.parquet").to_crs(4326)
water = pd.read_parquet(f"{D}/overture/water.parquet"); water = gpd.GeoDataFrame(water.drop(columns="wkb"), geometry=shapely.from_wkb(water.wkb), crs=4326)
waterpoly = water[water.geometry.geom_type.isin(["Polygon", "MultiPolygon"])]
C = gpd.read_file(f"{OUT}/clusters_localites.geojson")
cc = C.copy(); cc["geometry"] = gpd.points_from_xy(C.lon, C.lat)
major = roads[roads.highway.isin(["trunk", "primary", "secondary", "tertiary"])]
minor = roads[~roads.highway.isin(["trunk", "primary", "secondary", "tertiary"])]

def base(ax, bb):
    waterpoly.plot(ax=ax, color="#a6cee3", lw=0)
    rivers.plot(ax=ax, color="#1f78b4", lw=0.8)
    minor.plot(ax=ax, color="#bbbbbb", lw=0.4)
    major.plot(ax=ax, color="#e31a1c", lw=1.0)
    ax.set_xlim(bb[0], bb[2]); ax.set_ylim(bb[1], bb[3]); ax.set_aspect("equal")
    ax.set_xlabel("Longitude"); ax.set_ylabel("Latitude")

def eny_mark(ax):
    ax.plot(*ENY, marker="*", color="k", ms=14, zorder=10)

# Map 1: main zone clusters
fig, ax = plt.subplots(figsize=(11, 11)); base(ax, MAIN)
bm = b[b.geometry.x.between(MAIN[0], MAIN[2]) & b.geometry.y.between(MAIN[1], MAIN[3])]
ax.scatter(bm.geometry.x, bm.geometry.y, s=0.2, c="#555555", lw=0, label="bâtiments (Overture)")
cm = cc[cc.lon.between(MAIN[0], MAIN[2]) & cc.lat.between(MAIN[1], MAIN[3])]
col = cm.pays.map({"COG": "#ff7f00"}).fillna("#6a3d9a")
sc = ax.scatter(cm.lon, cm.lat, s=np.clip(cm.n_bat / 4, 4, 1500), facecolors="none", edgecolors=col, lw=1)
for r in [5, 20, 50]:
    circ = gpd.GeoSeries([Point(ENY)], crs=4326).to_crs(UTM).buffer(r * 1000).to_crs(4326)
    circ.boundary.plot(ax=ax, color="k", lw=0.6, ls="--")
    ax.text(ENY[0], ENY[1] + r / 110.6, f"{r} km", fontsize=8, ha="center", va="bottom")
for _, r in cm[cm.n_bat >= 150].iterrows():
    lbl = (str(r.nom_osm).split(" / ")[0] if isinstance(r.nom_osm, str) else f"#{r.cluster_id}")
    ax.text(r.lon + 0.01, r.lat, f"{lbl} ({r.n_bat})", fontsize=7)
eny_mark(ax)
ax.set_title("Zone principale (2.2–3.5 N, 17.4–18.7 E) : bâtiments Overture 2026-11-18.0 et localités DBSCAN 120 m\n"
             "cercles orange = Congo, violet = hors Congo (RDC/RCA) ; taille ∝ nb bâtiments ; rouge = routes principales OSM", fontsize=9)
plt.savefig(f"{OUT}/carte1_zone_principale_clusters.png", dpi=150, bbox_inches="tight"); plt.close()

# Map 2: zoom Enyelle
Z = (17.985, 2.785, 18.065, 2.865)
fig, ax = plt.subplots(figsize=(11, 11)); base(ax, Z)
raw = pd.read_parquet(f"{D}/overture/buildings_ctx.parquet")
g = gpd.GeoDataFrame(raw.drop(columns="wkb"), geometry=shapely.from_wkb(raw.wkb), crs=4326).cx[Z[0]:Z[2], Z[1]:Z[3]]
cmap = {"Google Open Buildings": "#33a02c", "OpenStreetMap": "#ff7f00", "Microsoft ML Buildings": "#6a3d9a"}
for s_, cl in cmap.items(): g[g.src == s_].plot(ax=ax, color=cl, lw=0, label=f"{s_} ({(g.src == s_).sum()})")
C.cx[Z[0]:Z[2], Z[1]:Z[3]].boundary.plot(ax=ax, color="k", lw=0.6, ls=":")
ind = I[(I.categorie.isin(["industriel", "aerodrome", "sante", "telecom"])) & I.lon.between(Z[0], Z[2]) & I.lat.between(Z[1], Z[3])]
for _, r in ind.iterrows():
    if r.geometry.geom_type in ("Polygon", "MultiPolygon"): gpd.GeoSeries([r.geometry], crs=4326).boundary.plot(ax=ax, color="m", lw=1.5)
    ax.plot(r.lon, r.lat, "m^", ms=8); ax.text(r.lon + 0.001, r.lat, f"{r.categorie}: {r.nom if isinstance(r.nom, str) else r.type}", fontsize=7, color="m")
for _, r in rivers.cx[Z[0]:Z[2], Z[1]:Z[3]].drop_duplicates("name").iterrows():
    seg = r.geometry.intersection(shapely.box(*Z))
    if isinstance(r["name"], str) and not seg.is_empty:
        p = seg.representative_point(); ax.text(p.x + 0.001, p.y, r["name"], color="#1f78b4", fontsize=9, style="italic")
eny_mark(ax); ax.legend(loc="lower right", fontsize=8)
ax.set_title("Enyellé : empreintes de bâtiments (Overture), routes OSM, rivière Ibenga ; pointillés = enveloppes des clusters\n"
             "▲ magenta = zone industrielle (candidat scierie CIB), piste d'aviation, CSI (WHO/KEMRI)", fontsize=9)
plt.savefig(f"{OUT}/carte2_zoom_enyelle.png", dpi=150, bbox_inches="tight"); plt.close()

# Map 3: wider context
fig, ax = plt.subplots(figsize=(10, 13)); base(ax, CTX)
import rasterio
with rasterio.open(f"{D}/worldpop/pop_2023_CN_100m_R2025A_ctx.tif") as s_:
    a = s_.read(1); a = np.where(a > 0, a, 0); H, W = (a.shape[0] // 10) * 10, (a.shape[1] // 10) * 10
    a = a[:H, :W].reshape(H // 10, 10, W // 10, 10).sum(axis=(1, 3))  # agrégation 1 km
    a = np.where(a > 0, a, np.nan); t = s_.transform; ext = (t.c, t.c + W * t.a, t.f + H * t.e, t.f)
im = ax.imshow(np.log10(a), extent=ext, cmap="YlOrRd", vmin=0, vmax=3.5, zorder=0)
plt.colorbar(im, ax=ax, shrink=0.5, label="log10 hab./km² (WorldPop 2023 R2025A agrégé 1 km, Congo seul)")
cb = cc[cc.n_bat >= 50]
ax.scatter(cb.lon, cb.lat, s=np.clip(cb.n_bat / 5, 3, 1500), facecolors="none", edgecolors="k", lw=0.6)
for _, r in cc[cc.n_bat >= 1000].iterrows():
    lbl = (str(r.nom_osm).split(" / ")[0] if isinstance(r.nom_osm, str) else f"#{r.cluster_id}")
    ax.text(r.lon + 0.02, r.lat, f"{lbl} ({r.n_bat} bât.)", fontsize=7)
gpd.GeoSeries([shapely.box(*MAIN)], crs=4326).boundary.plot(ax=ax, color="b", lw=1, ls="--")
hs = I[I.categorie == "sante"]; ax.plot(hs.lon, hs.lat, "g+", ms=6, label="santé (WHO/KEMRI + OSM)")
eny_mark(ax); ax.legend(loc="lower left", fontsize=8)
ax.set_title("Contexte élargi (1.5–3.8 N, 17.2–18.9 E) : WorldPop 2023, localités ≥50 bâtiments, routes OSM\n(cadre bleu = zone principale)", fontsize=9)
plt.savefig(f"{OUT}/carte3_contexte_elargi.png", dpi=150, bbox_inches="tight"); plt.close()
print("maps ok")
