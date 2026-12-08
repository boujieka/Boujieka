"""Hybridation solaire de la centrale thermique d'Enyellé (250 kVA, 260 ménages, 1 500 L/mois fournis par la CIB).

Usage : python3 -I hybridation_centrale_250kva.py <dossier data/solar> <dossier sortie> [nombre de ménages, défaut 260]

Les profils de charge sont mis à l'échelle proportionnellement au nombre de ménages (référence : 260).

Hypothèses (à remplacer par des mesures dès qu'elles existent) :
- Groupe existant 250 kVA = 200 kW (cos phi 0,8), conservé ; pas de CAPEX diesel.
- Consommation du groupe (L/h) = 6,4 + 0,24 x P(kW) : courbe linéaire typique d'un groupe de 200 kW
  (environ 18 L/h à 25 % de charge, 30 L/h à 50 %, 54 L/h à 100 %).
- Calage du service actuel : 1 500 L/mois, soit environ 50 L/j ; avec un service de 18 h à 21 h, cela correspond à une
  charge moyenne d'environ 43 kW, soit environ 130 kWh/j (environ 0,5 kWh par ménage et par jour).
- En mode hybride, le groupe ne démarre qu'en secours ; il tourne alors à au moins 30 % de sa puissance
  (60 kW) et le surplus recharge les batteries.
- PV : NASA POWER horaire 2015-2024 x 0,82 (calage sur PVGIS-SARAH3 : 3,97 kWh/kWc/j).
- Batteries LFP : rendement 0,95 / 0,95, état de charge 20-100 %, puissance maximale C/2.
- Coûts (USD) : PV 1 100 $/kWc posé, onduleurs PV et batteries 300 $/kWc, batteries 450 $/kWh, forfait de 60 000 $
  (EMS, protections, génie civil, transport) ; imprévus +10 % ; batteries remplacées à 10 ans (60 %).
  O&M : PV 15 $/kWc/an, batteries 8 $/kWh/an, groupe 5 $ par heure de marche.
- Économie : 8 %, 20 ans, 600 FCFA/USD.
"""
import sys, os, glob, itertools
import numpy as np, pandas as pd

SOLAR, OUT = sys.argv[1], sys.argv[2]
MEN = int(sys.argv[3]) if len(sys.argv) > 3 else 260
K = MEN/260.0
os.makedirs(OUT, exist_ok=True)
FX, R, N = 600.0, 0.08, 20
CRF = R*(1+R)**N/((1+R)**N-1)
DG_KW, MIN_LOAD = 200.0, 0.30

frames = []
for f in sorted(glob.glob(os.path.join(SOLAR, "nasa", "hourly_20*.csv"))):
    lines = open(f).read().splitlines()
    i = next(k for k, l in enumerate(lines) if l.startswith("-END HEADER-"))
    frames.append(pd.read_csv(f, skiprows=i+1))
irr = pd.concat(frames)
irr = irr[irr.ALLSKY_SFC_SW_DWN >= 0]
irr["t"] = pd.to_datetime(dict(year=irr.YEAR, month=irr.MO, day=irr.DY, hour=irr.HR)) + pd.Timedelta(hours=1)
irr = irr.set_index("t").sort_index(); irr = irr[~irr.index.duplicated()]
full = pd.date_range("2015-01-01 01:00", "2024-12-31 23:00", freq="h")
ghi = irr.ALLSKY_SFC_SW_DWN.reindex(full).fillna(0).values/1000.0
hrs = full.hour.values
NY = len(full)/8760.0

def profile(blocks):
    """blocks : liste de (heure_debut, heure_fin, kW)."""
    p = np.zeros(24)
    for a, b, kw in blocks:
        for h in range(a, b): p[h % 24] = kw*K
    return p[hrs]

SCEN = {
    "H1 Service actuel 18h-21h (calé sur 1 500 L/mois)": profile([(18, 21, 43)]),
    "H2 Service prolongé 18h-06h (hyp.)": profile([(18, 22, 43), (22, 30, 10)]),
    "H3 Service 24 h/24 (hyp.)": profile([(18, 22, 43), (22, 30, 10), (6, 18, 12)]),
}

def fuel_lph(p): return 6.4 + 0.24*p

def simulate(load, pv_kwp, bess):
    pv = pv_kwp*ghi*0.82
    soc = bess*0.6; emin = bess*0.2; pmax = bess*0.5
    fuel = dg_h = dg_kwh = 0.0
    for t in range(len(load)):
        net = pv[t]-load[t]
        if net >= 0:
            ch = min(net, pmax, (bess-soc)/0.95); soc += ch*0.95
        else:
            d = -net
            dis = min(d, pmax, (soc-emin)*0.95); soc -= dis/0.95; d -= dis
            if d > 1e-9:
                p = d if bess == 0 else max(d, MIN_LOAD*DG_KW)
                if bess > 0:
                    ch = min(p-d, pmax, (bess-soc)/0.95); soc += ch*0.95; p = d+ch
                fuel += fuel_lph(p); dg_h += 1; dg_kwh += p
    return fuel/NY, dg_h/NY, dg_kwh/NY

def economics(pv, bess, fuel_l, dg_h, fp):
    capex = 0.0 if pv == 0 and bess == 0 else (pv*(1100+300) + bess*450 + 60000)*1.10
    rep = bess*450*0.6/(1+R)**10
    om = pv*15 + bess*8 + dg_h*5
    fuel_usd = fuel_l*fp/FX
    return capex, capex*CRF + rep*CRF + om + fuel_usd, om, fuel_usd

PV_GRID = list(range(0, 260, 10))
B_GRID = list(range(0, 1300, 50))
rows = []
for name, load in SCEN.items():
    e = load.sum()/NY
    sims = {(pv, b): simulate(load, pv, b) for pv, b in itertools.product(PV_GRID, B_GRID)
            if not (pv == 0 and b > 0)}
    f0, h0, _ = sims[(0, 0)]
    for fp in [625, 850, 1000, 1200]:
        _, ann0, om0, fu0 = economics(0, 0, f0, h0, fp)
        best = min(((k, economics(k[0], k[1], *v[:2], fp)) for k, v in sims.items()), key=lambda x: x[1][1])
        (pv, b), (capex, ann, om, fu) = best
        fl, dh, dkwh = sims[(pv, b)]
        saving = ann0 - (om + fu)
        rows.append(dict(scenario=name, menages=MEN, kwh_j=round(e/365), gasoil_fcfa_l=fp,
            diesel_seul_L_mois=round(f0/12), diesel_seul_cout_FCFA_kwh=round(ann0/e*FX), diesel_seul_heures_groupe_an=round(h0),
            hyb_pv_kwc=pv, hyb_batt_kwh=b, hyb_capex_kusd=round(capex/1000), hyb_capex_MFCFA=round(capex*FX/1e6),
            hyb_L_mois=round(fl/12), hyb_heures_groupe_an=round(dh), hyb_part_solaire=round(1-dkwh/e, 2),
            hyb_cout_FCFA_kwh=round(ann/e*FX), economie_annuelle_MFCFA=round(saving*FX/1e6, 1),
            retour_simple_ans=round(capex/saving, 1) if saving > 0 else None))
        print(rows[-1])
pd.DataFrame(rows).to_csv(os.path.join(OUT, "hybridation_250kva.csv" if MEN == 260 else f"hybridation_250kva_{MEN}menages.csv"), index=False)
