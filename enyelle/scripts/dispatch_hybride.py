"""Simulation horaire PV + batteries + diesel pour Enyellé, avec optimisation des tailles.

Usage : python3 -I dispatch_hybride.py <dossier data/solar> <dossier sortie> [prix_gasoil_FCFA_L ...]

Méthode (simplifiée, à valider ensuite avec HOMER / MicroGridsPy) :
- Irradiation : NASA POWER horaire 2015-2024 (UTC -> heure locale UTC+1).
- Production PV = kWc x GHI (kWh/m2) x 0,82. Le facteur 0,82 cale le productible
  NASA (4,84 kWh/m2/j) sur PVGIS-SARAH3 (3,97 kWh/kWc/j, 14 % de pertes), c.-à-d.
  incl. température, onduleur et câblage côté production.
- Batteries LFP : rendement 0,95 à la charge et 0,95 à la décharge, état de charge 20-100 %.
- Diesel : modules de taille fixe ; consommation = 0,246 L/kWh x P + 0,08415 L/h x P_nominale
  des modules en marche (courbe par défaut de HOMER), charge minimale 30 % par module.
- Réseau de distribution : 0,96 (pertes techniques) entre la centrale et les compteurs.
- Économie : 20 ans, 8 %, 600 FCFA/USD, batteries remplacées à 10 ans (60 % du coût initial),
  PV et réseau sur 20 ans, groupes remplacés à 10 ans (100 %).
"""
import sys, os, glob, json, itertools
import numpy as np, pandas as pd

SOLAR, OUT = sys.argv[1], sys.argv[2]
FUEL_PRICES = [float(x) for x in sys.argv[3:]] or [525, 750, 1000, 1250, 1500]
os.makedirs(OUT, exist_ok=True)
FX, R, N = 600.0, 0.08, 20
CRF = R*(1+R)**N/((1+R)**N-1)
PV_CAL, ETA_C, ETA_D, SOC_MIN, NET = 0.82, 0.95, 0.95, 0.20, 0.96

# ---------- irradiation (année type = moyenne de 10 années simulées) ----------
frames = []
for f in sorted(glob.glob(os.path.join(SOLAR, "nasa", "hourly_20*.csv"))):
    lines = open(f).read().splitlines()
    i = next(k for k, l in enumerate(lines) if l.startswith("-END HEADER-"))
    df = pd.read_csv(f, skiprows=i+1)
    frames.append(df)
irr = pd.concat(frames)
irr = irr[irr.ALLSKY_SFC_SW_DWN >= 0]
irr["t"] = pd.to_datetime(dict(year=irr.YEAR, month=irr.MO, day=irr.DY, hour=irr.HR)) + pd.Timedelta(hours=1)
irr = irr.set_index("t").sort_index()
irr = irr[~irr.index.duplicated()]
full = pd.date_range("2015-01-01 01:00", "2024-12-31 23:00", freq="h")
ghi = irr.ALLSKY_SFC_SW_DWN.reindex(full).fillna(0).values / 1000.0  # kWh/m2 par heure
hours = full.hour.values; dow = full.dayofweek.values; month = full.month.values
NY = len(full)/8760.0

# ---------- profils de charge (kW) ----------
def prof(shape24, daily_kwh):
    s = np.array(shape24, float); s = s/s.sum()
    return s[hours]*daily_kwh

RES = [2,1.5,1.5,1.5,1.5,2,4,4,3,2.5,2.5,2.5,3,2.5,2.5,2.5,3,4,8,10,10,9,6,3]       # pointe du soir
COM = [1,1,1,1,1,1,2,4,7,8,8,8,7,8,8,8,7,6,6,5,4,3,2,1]                           # journée + début de soirée
def cib(p_shift, p_base):  # deux équipes 06h-14h30 et 17h-01h30, 6 j/7 (EIES 2016)
    on = ((hours >= 6) & (hours < 15)) | (hours >= 17) | (hours < 2)
    work = dow < 6
    return np.where(on & work, p_shift, p_base)

def community(households, kwh_hh, other):
    return prof(RES, households*kwh_hh) + prof(COM, other)

H30 = 18050/4.1
LOADS = {
    "C1 Communauté, central 2030":        community(0.70*H30, 0.6, 700),
    "C2 Communauté, haut 2030":           community(0.80*H30, 0.9, 1000),
    "C3 Communauté centrale + CIB (hyp.)": community(0.70*H30, 0.6, 700) + cib(700, 120),
    "C4 CIB seule (hyp., sans réseau public)": cib(700, 120),
}

# ---------- coûts unitaires (USD) ----------
C_PV, C_BESS, C_INV, C_DG = 1000.0, 400.0, 200.0, 450.0          # /kWc, /kWh, /kWc, /kW
OM_PV, OM_BESS, OM_DG_H = 15.0, 8.0, 0.025                         # /kWc/an, /kWh/an, USD par kWnom.h de marche
FIXED_COMMUNITY = (0.9e6 + 0.70*H30*200 + 0.2e6 + 0.25e6)          # réseau, branchements, social, études

def simulate(load, pv_kwp, bess_kwh, dg_unit):
    pv = pv_kwp*ghi*PV_CAL
    need = load/NET
    soc = bess_kwh*0.6; emin = bess_kwh*SOC_MIN
    fuel = 0.0; dg_kwh = 0.0; dg_hours_nom = 0.0; curtail = 0.0; unmet = 0.0
    p_max_dis = bess_kwh*0.5  # C/2
    for t in range(len(need)):
        net = pv[t]-need[t]
        if net >= 0:
            ch = min(net, p_max_dis, (bess_kwh-soc)/ETA_C)
            soc += ch*ETA_C; curtail += net-ch
        else:
            d = -net
            dis = min(d, p_max_dis, (soc-emin)*ETA_D)
            soc -= dis/ETA_D; d -= dis
            if d > 1e-9:
                n = int(np.ceil(d/dg_unit))
                p = max(d, 0.3*dg_unit*n)
                extra = p-d  # surplus au-dessus du besoin, rechargé si possible
                ch = min(extra, (bess_kwh-soc)/ETA_C) if bess_kwh > 0 else 0
                soc += ch*ETA_C
                fuel += 0.246*p + 0.08415*dg_unit*n
                dg_kwh += p; dg_hours_nom += dg_unit*n
    return dict(fuel_l=fuel/NY, dg_kwh=dg_kwh/NY, dg_hn=dg_hours_nom/NY, curtail=curtail/NY,
                pv_kwh=pv.sum()/NY, served=load.sum()/NY)

def cost(load, pv_kwp, bess_kwh, dg_unit, fuel_fcfa, sim, fixed=FIXED_COMMUNITY):
    peak = load.max()/NET
    dg_kw = np.ceil(peak*1.1/dg_unit)*dg_unit
    capex = pv_kwp*(C_PV+C_INV) + bess_kwh*C_BESS + dg_kw*C_DG
    pv_rep_bess = bess_kwh*C_BESS*0.6/(1+R)**10 + dg_kw*C_DG/(1+R)**10
    capex_tot = (capex + fixed)*1.10
    om = pv_kwp*OM_PV + bess_kwh*OM_BESS + sim["dg_hn"]*OM_DG_H + 0.015*fixed
    fuel_usd = sim["fuel_l"]*fuel_fcfa/FX
    ann = capex_tot*CRF + pv_rep_bess*CRF + om + fuel_usd
    gen_ann = (capex*1.10 + pv_rep_bess)*CRF + pv_kwp*OM_PV + bess_kwh*OM_BESS + sim["dg_hn"]*OM_DG_H + fuel_usd
    e = sim["served"]
    return dict(capex_musd=capex_tot/1e6, lcoe=ann/e, lcoe_gen=gen_ann/e,
                recurrent=(om+fuel_usd)/e, ren=1-sim["dg_kwh"]*NET/e if e else 0,
                fuel_l=sim["fuel_l"], dg_kw=dg_kw)

rows = []
for name, load in LOADS.items():
    daily = load.sum()/NY/365
    dg_unit = 100.0 if "CIB" not in name else 250.0
    fixed = 0.0 if name.startswith("C4") else FIXED_COMMUNITY
    pv_grid = [0] + list(np.round(np.linspace(0.3, 2.2, 9)*daily/3.375/100)*100)
    bess_grid = [0] + list(np.round(np.linspace(0.2, 1.2, 6)*daily/1000)*1000)
    cache = {}
    for pv, b in itertools.product(sorted(set(pv_grid)), sorted(set(bess_grid))):
        cache[(pv, b)] = simulate(load, pv, b, dg_unit)
    for fp in FUEL_PRICES:
        best = None
        for (pv, b), sim in cache.items():
            c = cost(load, pv, b, dg_unit, fp, sim, fixed)
            if best is None or c["lcoe"] < best[2]["lcoe"]:
                best = (pv, b, c)
        base = cost(load, 0, 0, dg_unit, fp, cache[(0, 0)], fixed)
        pv, b, c = best
        rows.append(dict(scenario=name, demande_kwh_j=round(daily), gasoil_fcfa_l=fp,
                         diesel_seul_lcoe_usd=round(base["lcoe"], 3), diesel_seul_fcfa=round(base["lcoe"]*FX),
                         diesel_seul_litres_an=round(base["fuel_l"]),
                         opt_pv_kwc=pv, opt_bess_kwh=b, opt_dg_kw=c["dg_kw"], opt_capex_musd=round(c["capex_musd"], 2),
                         opt_lcoe_usd=round(c["lcoe"], 3), opt_lcoe_fcfa=round(c["lcoe"]*FX),
                         opt_cout_production_fcfa=round(c["lcoe_gen"]*FX),
                         opt_recurrent_fcfa=round(c["recurrent"]*FX), opt_part_ren=round(c["ren"], 2),
                         opt_litres_an=round(c["fuel_l"])))
        print(rows[-1])
pd.DataFrame(rows).to_csv(os.path.join(OUT, "resultats_dispatch.csv"), index=False)
