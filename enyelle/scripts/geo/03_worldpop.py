# Clip WorldPop R2025A constrained 100m COG (COG country file, downloaded with curl) to context bbox
import rasterio, os
from rasterio.windows import from_bounds
os.environ.setdefault("CURL_CA_BUNDLE","/root/.ccr/ca-bundle.crt")
os.environ["GDAL_DISABLE_READDIR_ON_OPEN"]="EMPTY_DIR"
O="/home/user/Boujieka/enyelle/data/geo/worldpop"
for yr in (2020,2023,2025):
    url=f"https://data.worldpop.org/GIS/Population/Global_2015_2030/R2025A/{yr}/COG/v1/100m/constrained/cog_pop_{yr}_CN_100m_R2025A_v1.tif"
    with rasterio.open(f"{O}/"+url.split("/")[-1]) as src:
        bb=src.bounds
        # intersect bbox with raster extent (raster top=3.708N, right=18.651E) to avoid a shifted window transform
        w=from_bounds(max(17.2,bb.left),max(1.5,bb.bottom),min(18.9,bb.right),min(3.8,bb.top),src.transform).round_offsets().round_lengths()
        a=src.read(1,window=w); prof=src.profile.copy()
        prof.update(width=a.shape[1],height=a.shape[0],transform=src.window_transform(w),driver="GTiff",compress="deflate",tiled=True,blockxsize=256,blockysize=256)
        prof.pop("photometric",None)
        with rasterio.open(f"{O}/pop_{yr}_CN_100m_R2025A_ctx.tif","w",**prof) as dst: dst.write(a,1)
        nd=src.nodata; s=a[(a!=nd)&(a>0)].sum()
        print(yr, src.crs, src.res, a.shape, "nodata",nd, "sum ctx", round(float(s)))
