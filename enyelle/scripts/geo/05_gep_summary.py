# Resume des entrees OnSSET/GEP (GEP-Climate-2022, Congo 'cg') autour d'Enyelle
import pandas as pd, numpy as np, json
D="/home/user/Boujieka/enyelle/data/geo"; OUT="/home/user/Boujieka/enyelle/outputs/geo"
g=pd.read_csv(f"{D}/gep/cg-3-country-inputs.csv")
g["dist_enyelle_km"]=np.hypot((g.X_deg-18.01167)*111.32*np.cos(np.radians(2.8)),(g.Y_deg-2.8075)*110.6)
m=g[(g.X_deg.between(17.4,18.7))&(g.Y_deg.between(2.2,3.5))].copy()
cols=["id","X_deg","Y_deg","dist_enyelle_km","Pop2020","Pop2025","Pop2030","ElecPopCalib","ElecStart","FinalElecCode2020","NightLights","IsUrban","CurrentMVLineDist","CurrentHVLineDist","PlannedMVLineDist","SubstationDist","RoadDist","TravelHours","GHI","HydropowerDist","Hydropower"]
m.sort_values("Pop2020",ascending=False)[cols].round(3).to_csv(f"{OUT}/gep_onsset_cellules_zone_principale.csv",index=False)
res={"source":"https://gep-source-archive.s3.amazonaws.com/GEP-Climate-2022/cg/inputs/cg-3-country-inputs.csv","n_cells_country":len(g),"n_cells_main":len(m)}
for r in (5,20,50,1e9):
    s=m[m.dist_enyelle_km<r]; res[f"<{int(r) if r<1e9 else 'all'}km"]={"cells":len(s),"Pop2020":round(s.Pop2020.sum()),"Pop2025":round(s.Pop2025.sum()),"ElecPopCalib":round(s.ElecPopCalib.sum()),"cells_ElecStart":int(s.ElecStart.sum()),"cells_nightlights>0":int((s.NightLights>0).sum())}
res["nearest_cells_enyelle"]=g.sort_values("dist_enyelle_km").head(5)[cols].round(2).to_dict("records")
res["MV_dist_min_main_km"]=round(float(m.CurrentMVLineDist.min()),1)
json.dump(res,open(f"{OUT}/gep_resume.json","w"),indent=1,default=float)
print(json.dumps(res,indent=1,default=float))
