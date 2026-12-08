import duckdb, os
REL="2026-11-18.0"; O="/home/user/Boujieka/enyelle/data/geo/overture"
con=duckdb.connect(); con.sql("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
con.sql(f"SET http_proxy='{os.environ['HTTPS_PROXY'].replace('http://','')}'"); con.sql("SET s3_region='us-west-2'")
W="bbox.xmin BETWEEN 17.2 AND 18.9 AND bbox.ymin BETWEEN 1.5 AND 3.8"
base=f"s3://overturemaps-us-west-2/release/{REL}"
jobs={
 "segments": f"SELECT id, subtype, class, names.primary AS name, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=transportation/type=segment/*',hive_partitioning=1) WHERE {W}",
 "water": f"SELECT id, subtype, class, names.primary AS name, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=base/type=water/*',hive_partitioning=1) WHERE {W}",
 "places": f"SELECT id, names.primary AS name, basic_category AS cat, taxonomy.primary AS tax, confidence, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=places/type=place/*',hive_partitioning=1) WHERE {W}",
 "infrastructure": f"SELECT id, subtype, class, names.primary AS name, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=base/type=infrastructure/*',hive_partitioning=1) WHERE {W}",
 "land_use": f"SELECT id, subtype, class, names.primary AS name, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=base/type=land_use/*',hive_partitioning=1) WHERE {W}",
 "localities": f"SELECT id, subtype, class, names.primary AS name, population, ST_AsWKB(geometry) wkb FROM read_parquet('{base}/theme=divisions/type=division/*',hive_partitioning=1) WHERE {W}",
}
for k,q in jobs.items():
    try:
        con.sql(f"COPY ({q}) TO '{O}/{k}.parquet' (FORMAT PARQUET)")
        print(k, con.sql(f"select count(*) from '{O}/{k}.parquet'").fetchall())
    except Exception as e: print(k,"FAILED",str(e)[:200])
