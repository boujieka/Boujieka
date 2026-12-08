# Analyse localites autour d'Enyelle : clustering batiments Overture, population WorldPop,
# distances OSM, statistiques marche electrification.  Lancer avec: python3 -I 04_analysis.py
import json, numpy as np, pandas as pd, geopandas as gpd, shapely, rasterio
from shapely.geometry import Point, LineString, Polygon, MultiPolygon
from sklearn.cluster import DBSCAN
from scipy.spatial import cKDTree, Delaunay
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import minimum_spanning_tree

D = "/home/user/Boujieka/enyelle/data/geo"
OUT = "/home/user/Boujieka/enyelle/outputs/geo"
UTM = "EPSG:32633"
ENY = (18.01167, 2.8075)
MAIN = (17.4, 2.2, 18.7, 3.5)
EPS = 120  # m
import os; os.makedirs(OUT, exist_ok=True)

# ---------------- buildings
b = pd.read_parquet(f"{D}/overture/buildings_ctx.parquet")
b = gpd.GeoDataFrame(b.drop(columns="wkb"), geometry=shapely.from_wkb(b.wkb), crs=4326).to_crs(UTM)
b["area_m2"] = b.area
b["geometry"] = b.centroid
b = b[b.area_m2 > 4].reset_index(drop=True)
xy = np.c_[b.geometry.x, b.geometry.y]
eny = gpd.GeoSeries([Point(ENY)], crs=4326).to_crs(UTM).iloc[0]
ll = b.to_crs(4326); b["lon"], b["lat"] = ll.geometry.x, ll.geometry.y
b["in_main"] = b.lon.between(MAIN[0], MAIN[2]) & b.lat.between(MAIN[1], MAIN[3])

# country flag (point in COG polygon)
# country flag: a building is in COG if the WorldPop COG raster (100 m) has data (not nodata) at its location
# (geoBoundaries ADM0/ADM2 too coarse along the Ubangi and ADM2 names wrong -> not used)
with rasterio.open(f"{D}/worldpop/pop_2023_CN_100m_R2025A_ctx.tif") as s_:
    vals = np.array([v[0] for v in s_.sample(zip(b.lon, b.lat))])
    inb = (b.lon >= s_.bounds.left) & (b.lon <= s_.bounds.right) & (b.lat <= s_.bounds.top) & (b.lat >= s_.bounds.bottom)
b["is_cog"] = inb.values & (vals != -99999.0)

lab = {}
for eps in (100, 120, 150):
    lab[eps] = DBSCAN(eps=eps, min_samples=1).fit_predict(xy)
b["cl"] = lab[EPS]

# ---------------- WorldPop: assign populated pixels to nearest building cluster (<=300 m)
tree = cKDTree(xy)
def pop_assign(path):
    with rasterio.open(path) as s:
        a = s.read(1); t = s.transform
    r, c = np.where(a > 0)
    v = a[r, c]
    lon, lat = rasterio.transform.xy(t, r, c)
    pts = gpd.GeoSeries(gpd.points_from_xy(lon, lat), crs=4326).to_crs(UTM)
    pxy = np.c_[pts.x, pts.y]
    d, i = tree.query(pxy)
    ok = d <= 300
    s = pd.Series(v[ok]).groupby(b.cl.values[i[ok]]).sum()
    return s, float(v.sum()), float(v[~ok].sum()), pxy, v
wp = {}
for yr in (2020, 2023, 2025):
    wp[yr] = pop_assign(f"{D}/worldpop/pop_{yr}_CN_100m_R2025A_ctx.tif")

# ---------------- cluster table
g = b.groupby("cl")
C = pd.DataFrame({"n_bat": g.size(), "surf_bat_m2": g.area_m2.sum(), "x": g.geometry.apply(lambda s: s.x.mean()),
                  "y": g.geometry.apply(lambda s: s.y.mean()), "in_main": g.in_main.max(),
                  "src_google": g.src.apply(lambda s: (s == "Google Open Buildings").sum()),
                  "src_osm": g.src.apply(lambda s: (s == "OpenStreetMap").sum()),
                  "src_ms": g.src.apply(lambda s: (s == "Microsoft ML Buildings").sum())})
for yr in wp: C[f"pop_wp{yr}"] = wp[yr][0].reindex(C.index).fillna(0).round(0)
# hull polygons
def hull(s):
    pts = shapely.MultiPoint(list(zip(s.x, s.y)))
    return pts.convex_hull.buffer(30)
C["geometry"] = g.geometry.apply(hull)
C = gpd.GeoDataFrame(C, geometry="geometry", crs=UTM)
C["hull_km2"] = C.area / 1e6
cen = gpd.GeoSeries(gpd.points_from_xy(C.x, C.y), crs=UTM, index=C.index)
C["dist_enyelle_km"] = cen.distance(eny) / 1000
cll = cen.to_crs(4326); C["lon"], C["lat"] = cll.x.round(5), cll.y.round(5)
C["pays"] = np.where(g.is_cog.mean() >= 0.5, "COG", "hors COG (RDC/RCA)")

# ---------------- OSM layers
def osm_lines(fn, keyf):
    rows = []
    for e in json.load(open(f"{D}/osm/{fn}"))["elements"]:
        if e["type"] == "way" and "geometry" in e and len(e["geometry"]) > 1:
            t = e.get("tags", {})
            if keyf(t): rows.append({**{k: t.get(k) for k in ("highway", "waterway", "name", "surface", "natural")}, "osm_id": e["id"],
                                     "geometry": LineString([(p["lon"], p["lat"]) for p in e["geometry"]])})
        if e["type"] == "relation" and keyf(e.get("tags", {})):
            for m in e.get("members", []):
                if m.get("geometry") and len(m["geometry"]) > 1:
                    t = e["tags"]; rows.append({"waterway": t.get("waterway"), "name": t.get("name"), "osm_id": e["id"],
                                                "geometry": LineString([(p["lon"], p["lat"]) for p in m["geometry"]])})
    return gpd.GeoDataFrame(rows, crs=4326).to_crs(UTM)
MOTOR = {"trunk", "primary", "secondary", "tertiary", "unclassified", "track", "residential", "service", "road"}
roads = osm_lines("roads.json", lambda t: t.get("highway") in MOTOR)
major = roads[roads.highway.isin(["trunk", "primary", "secondary", "tertiary"])]
rivers = osm_lines("water.json", lambda t: t.get("waterway") in ("river",))
rivers_named = rivers[rivers.name.notna()]

def nearest(gdf, pts, col=None):
    idx = gdf.sindex.nearest(pts, return_all=False, return_distance=True)
    (pi, gi), dist = idx
    out = pd.Series(np.nan, index=range(len(pts))); out.iloc[pi] = dist
    nm = None
    if col: nm = pd.Series(None, index=range(len(pts)), dtype=object); nm.iloc[pi] = gdf[col].values[gi]
    return out.values, (nm.values if col is not None else None)
cpts = cen.values
C["dist_route_km"] = nearest(roads, cpts)[0] / 1000
d, n = nearest(major, cpts, "highway"); C["dist_route_principale_km"] = d / 1000
d, n = nearest(rivers_named, cpts, "name"); C["dist_riviere_km"] = d / 1000; C["riviere_proche"] = n

# OSM place names
pl = [e for e in json.load(open(f"{D}/osm/places.json"))["elements"] if e["type"] == "node" and e["tags"].get("name")]
P = gpd.GeoDataFrame({"name": [e["tags"]["name"] for e in pl], "place": [e["tags"].get("place") for e in pl]},
                     geometry=gpd.points_from_xy([e["lon"] for e in pl], [e["lat"] for e in pl]), crs=4326).to_crs(UTM)
P = P[~P.place.isin(["state", "region", "county"])]
d, n = nearest(P, cpts, "name"); _, ptype = nearest(P, cpts, "place")
# name only if place point is inside hull or within 1.5 km of centroid
inside = gpd.sjoin(P, C[["geometry"]].rename_axis("cid").reset_index(), predicate="within")
names_in = inside.groupby("cid").name.apply(lambda s: " / ".join(sorted(set(s)))[:120])
C["nom_osm"] = names_in.reindex(C.index)
m = C.nom_osm.isna() & (d <= 1500)
C.loc[m, "nom_osm"] = pd.Series(n, index=C.index)[m] + " (~" + (pd.Series(d, index=C.index)[m] / 1000).round(1).astype(str) + " km)"
C["dist_lieu_osm_km"] = d / 1000

# Persons per building ratio (COG clusters, main zone, >=10 bldg) to estimate pop outside COG raster
ref = C[(C.pays == "COG") & C.in_main & (C.n_bat >= 10)]
ratio = ref.pop_wp2023.sum() / ref.n_bat.sum()
C["pop_est_ratio_bat"] = (C.n_bat * ratio).round(0)
C["pop_retenue_2023"] = np.where(C.pays == "COG", C.pop_wp2023, C.pop_est_ratio_bat)

def cls(n): return "<50" if n < 50 else "50-250" if n < 250 else "250-1000" if n <= 1000 else ">1000"
C["classe_taille"] = C.n_bat.apply(cls)
def dcl(x): return "<5 km" if x < 5 else "5-20 km" if x < 20 else "20-50 km" if x < 50 else ">50 km"
C["classe_dist"] = C.dist_enyelle_km.apply(dcl)
C["densite_bat_km2"] = C.n_bat / C.hull_km2

# ---------------- Enyelle cluster
ecl = b.cl.iloc[tree.query([eny.x, eny.y])[1]]
E = b[b.cl == ecl]
exy = np.c_[E.geometry.x, E.geometry.y]
tri = Delaunay(exy)
ed = set()
for s in tri.simplices:
    for a_, b_ in ((0, 1), (1, 2), (0, 2)):
        ed.add(tuple(sorted((s[a_], s[b_]))))
ed = np.array(list(ed)); w = np.linalg.norm(exy[ed[:, 0]] - exy[ed[:, 1]], axis=1)
mst = minimum_spanning_tree(coo_matrix((w, (ed[:, 0], ed[:, 1])), shape=(len(exy),) * 2))
mst_km = mst.sum() / 1000
ehull = C.loc[ecl, "geometry"]
built = gpd.GeoSeries(E.geometry.buffer(50)).union_all()
roads_in = roads.clip(ehull)
enystats = {
    "cluster_id": int(ecl), "n_batiments": int(len(E)), "surface_bati_m2": round(float(E.area_m2.sum())),
    "surface_mediane_bat_m2": round(float(E.area_m2.median()), 1),
    "enveloppe_convexe_km2": round(float(ehull.area / 1e6), 2), "zone_batie_tampon50m_km2": round(float(built.area / 1e6), 2),
    "densite_bat_par_km2_enveloppe": round(len(E) / (ehull.area / 1e6)), "densite_bat_par_km2_tampon50m": round(len(E) / (built.area / 1e6)),
    "pop_wp2020": float(C.loc[ecl, "pop_wp2020"]), "pop_wp2023": float(C.loc[ecl, "pop_wp2023"]), "pop_wp2025": float(C.loc[ecl, "pop_wp2025"]),
    "pers_par_batiment_wp2023": round(float(C.loc[ecl, "pop_wp2023"] / len(E)), 2),
    "rgph5_2023_communaute_urbaine": 14674, "rgph5_2023_district": 51188,
    "mst_centroides_km": round(float(mst_km), 1),
    "longueur_routes_osm_dans_enveloppe_km": round(float(roads_in.length.sum() / 1000), 1),
    "bat_sup_500m2": int((E.area_m2 > 500).sum()), "bat_sup_1000m2": int((E.area_m2 > 1000).sum()),
}
# WorldPop within radii of Enyelle center (all pixels)
for yr in wp:
    pxy, v = wp[yr][3], wp[yr][4]
    dd = np.hypot(pxy[:, 0] - eny.x, pxy[:, 1] - eny.y)
    for R in (3, 5, 10, 20): enystats[f"wp{yr}_rayon_{R}km"] = round(float(v[dd <= R * 1000].sum()))
# buildings (all, COG side) within radii
bd = np.hypot(xy[:, 0] - eny.x, xy[:, 1] - eny.y)
for R in (3, 5, 10, 20, 30, 50):
    enystats[f"bat_COG_rayon_{R}km"] = int(((bd <= R * 1000) & b.is_cog.values).sum())
# WorldPop pixel rings within main bbox (Congo side only, raster covers COG only)
ring = {}
for yr in wp:
    pxy, v = wp[yr][3], wp[yr][4]
    pl_ = gpd.GeoSeries(gpd.points_from_xy(pxy[:, 0], pxy[:, 1]), crs=UTM).to_crs(4326)
    mm = (pl_.x.between(MAIN[0], MAIN[2]) & pl_.y.between(MAIN[1], MAIN[3])).values
    dd = np.hypot(pxy[:, 0] - eny.x, pxy[:, 1] - eny.y) / 1000
    ring[yr] = {"<5 km": round(float(v[mm & (dd < 5)].sum())), "5-20 km": round(float(v[mm & (dd >= 5) & (dd < 20)].sum())),
                "20-50 km": round(float(v[mm & (dd >= 20) & (dd < 50)].sum())), ">50 km": round(float(v[mm & (dd >= 50)].sum())),
                "total_main": round(float(v[mm].sum()))}
# sensitivity eps
for eps in lab:
    l = pd.Series(lab[eps])[b.in_main.values]; vc = l.value_counts()
    enystats[f"sens_eps{eps}_nclusters_main_ge10bat"] = int((vc >= 10).sum())
    enystats[f"sens_eps{eps}_enyelle_nbat"] = int((pd.Series(lab[eps]) == lab[eps][tree.query([eny.x, eny.y])[1]]).sum())

# big buildings near Enyelle (scierie / centrale candidates)
big = b[(b.area_m2 > 400) & (np.hypot(b.geometry.x - eny.x, b.geometry.y - eny.y) < 6000)].copy()
big["dist_centre_km"] = np.hypot(big.geometry.x - eny.x, big.geometry.y - eny.y) / 1000
big = big.sort_values("area_m2", ascending=False)
big[["id", "src", "area_m2", "lat", "lon", "dist_centre_km", "class"]].round(5).to_csv(f"{OUT}/grands_batiments_enyelle.csv", index=False)

# ---------------- outputs
C.index.name = "cluster_id"
cols = ["nom_osm", "lat", "lon", "pays", "n_bat", "surf_bat_m2", "hull_km2", "densite_bat_km2",
        "pop_wp2020", "pop_wp2023", "pop_wp2025", "pop_est_ratio_bat", "pop_retenue_2023", "dist_enyelle_km", "dist_route_km",
        "dist_route_principale_km", "riviere_proche", "dist_riviere_km", "dist_lieu_osm_km", "classe_taille", "classe_dist",
        "src_google", "src_ms", "src_osm", "in_main"]
T = C[cols].copy()
for c in ["surf_bat_m2"]: T[c] = T[c].round(0)
for c in ["hull_km2", "dist_enyelle_km", "dist_route_km", "dist_route_principale_km", "dist_riviere_km", "dist_lieu_osm_km"]: T[c] = T[c].round(2)
T["densite_bat_km2"] = T.densite_bat_km2.round(0)
Tm = T[T.in_main & (T.n_bat >= 10)].sort_values("n_bat", ascending=False)
Tm.to_csv(f"{OUT}/localites_zone_principale.csv")
T[T.n_bat >= 10].sort_values("n_bat", ascending=False).to_csv(f"{OUT}/localites_zone_contexte.csv")
Cg = C[C.n_bat >= 10].copy(); Cg = Cg[cols + ["geometry"]].to_crs(4326)
Cg.reset_index().to_file(f"{OUT}/clusters_localites.geojson", driver="GeoJSON")

# stats
M = T[T.in_main]
st = {"buildings_ctx": int(len(b)), "buildings_main": int(b.in_main.sum()),
      "buildings_main_by_source": b[b.in_main].src.value_counts().to_dict(),
      "clusters_main_all": int(len(M)), "clusters_main_ge10": int((M.n_bat >= 10).sum()),
      "ratio_pers_par_bat_wp2023_COG_main": round(float(ratio), 2),
      "classes_taille_main": M.groupby("classe_taille").agg(n=("n_bat", "size"), bat=("n_bat", "sum"), pop_wp2023=("pop_wp2023", "sum"), pop_retenue=("pop_retenue_2023", "sum")).to_dict("index"),
      "classes_dist_main": M.groupby("classe_dist").agg(n=("n_bat", "size"), bat=("n_bat", "sum"), pop_wp2023=("pop_wp2023", "sum"), pop_retenue=("pop_retenue_2023", "sum")).to_dict("index"),
      "classes_dist_main_COG": M[M.pays == "COG"].groupby("classe_dist").agg(n=("n_bat", "size"), bat=("n_bat", "sum"), pop_wp2023=("pop_wp2023", "sum")).to_dict("index"),
      "wp_pixel_rings_main_COG": ring, "buildings_main_COG": int((b.in_main & b.is_cog).sum()),
      "wp_total_ctx": {yr: round(wp[yr][1]) for yr in wp}, "wp_unassigned_ctx": {yr: round(wp[yr][2]) for yr in wp},
      "enyelle": enystats}
json.dump(st, open(f"{OUT}/statistiques.json", "w"), indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))

# save intermediates for maps
b[["cl", "area_m2", "src", "in_main", "is_cog", "geometry"]].to_parquet(f"{OUT}/_bat_centroides_utm.parquet")
roads.to_parquet(f"{OUT}/_roads_utm.parquet"); rivers.to_parquet(f"{OUT}/_rivers_utm.parquet")
print(json.dumps(st, indent=1, ensure_ascii=False, default=str))
print(Tm.head(40).drop(columns=["in_main"]).to_string())
