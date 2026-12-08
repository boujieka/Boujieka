import duckdb, sys, os
REL = "2026-11-18.0"
out = "/home/user/Boujieka/enyelle/data/geo/overture/buildings_ctx.parquet"
con = duckdb.connect()
con.sql("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
p = os.environ.get("HTTPS_PROXY","").replace("http://","")
con.sql(f"SET http_proxy='{p}'")
con.sql("SET s3_region='us-west-2'")
con.sql("SET ca_cert_file='/root/.ccr/ca-bundle.crt'") if False else None
q = f"""
COPY (
SELECT id, sources[1].dataset AS src, subtype, class, height, num_floors,
       ST_AsWKB(geometry) AS wkb
FROM read_parquet('s3://overturemaps-us-west-2/release/{REL}/theme=buildings/type=building/*', hive_partitioning=1)
WHERE bbox.xmin BETWEEN 17.2 AND 18.9 AND bbox.ymin BETWEEN 1.5 AND 3.8
) TO '{out}' (FORMAT PARQUET)"""
con.sql(q)
print(con.sql(f"select src, count(*) from '{out}' group by 1").fetchall())
