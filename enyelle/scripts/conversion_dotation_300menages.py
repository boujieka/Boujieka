"""Analyse : la CIB convertit sa dotation de 1 500 L/mois de gasoil en financement de l'hybridation solaire
du groupe de 250 kVA d'Enyellé, pour alimenter 300 ménages.

Usage : python3 -I conversion_dotation_300menages.py <csv simulation 300 ménages> <dossier sortie>

Hypothèses [H] (en plus de celles de la simulation) :
- 40 nouveaux branchements (260 -> 300) à 300 $ chacun (compteur prépayé, câble, pose) ; extension de réseau BT non chiffrée.
- O&M : PV 15 $/kWc/an, batteries 8 $/kWh/an, groupe 5 $/h ; provision batteries 60 % x 450 $/kWh sur 10 ans.
- Tarifs : E2C 47 F/kWh ; mini-réseau 150 F/kWh ; recouvrement 85 %.
- 600 FCFA/USD.
Schémas de financement analysés :
  S1 Préfinancement CIB : la CIB paie l'investissement à l'année 0, puis seulement l'exploitation de l'hybride.
  S2 Conversion en annuités : la valeur annuelle des 1 500 L est versée à un compte dédié qui rembourse un prêt
     (8 % ou 12 %) et paie l'exploitation ; on calcule l'investissement finançable et la durée de remboursement.
"""
import sys, os, math
import pandas as pd
CSV, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FX = 600.0
NEW_CONN, C_CONN = 40, 300.0
def crf(r, n): return r*(1+r)**n/((1+r)**n-1)
def pv(r, n, a): return a/crf(r, n)
def nper(r, a, p):
    if a <= p*r: return None
    return -math.log(1-p*r/a)/math.log(1+r)
d = pd.read_csv(CSV)
rows, flows = [], []
for _, x in d.iterrows():
    fp = x.gasoil_fcfa_l; sc = x.scenario[:2]
    kwh_an = x.kwh_j*365
    capex_h = x.hyb_capex_MFCFA
    conn = NEW_CONN*C_CONN*FX/1e6
    capex = capex_h + conn
    om = (x.hyb_pv_kwc*15 + x.hyb_batt_kwh*8 + x.hyb_heures_groupe_an*5)*FX/1e6
    fuel = x.hyb_L_mois*12*fp/1e6
    prov = x.hyb_batt_kwh*450*0.6*FX/10/1e6
    opex = om + fuel + prov
    dot = 1500*12*fp/1e6
    net = dot - opex
    rec_e2c = kwh_an*47*0.85/1e6
    rec_mr = kwh_an*150*0.85/1e6
    hours_now = 3*1500/x.diesel_seul_L_mois if sc == "H1" else None
    row = dict(scenario=sc, gasoil=fp, kwh_j=x.kwh_j, pv_kwc=x.hyb_pv_kwc, batt_kwh=x.hyb_batt_kwh,
               capex_hybride=capex_h, capex_branchements=round(conn, 1), capex_total=round(capex, 1),
               L_mois_diesel_seul=x.diesel_seul_L_mois, L_mois_hybride=x.hyb_L_mois,
               heures_service_actuelles_avec_1500L=round(hours_now, 1) if hours_now else None,
               dotation=round(dot, 1), opex_hybride=round(opex, 1), net_dot_moins_opex=round(net, 1),
               S1_retour_CIB_ans=round(capex/net, 1) if net > 0 else None,
               S1_VAN_CIB_8pc_20a=round(-capex + pv(0.08, 20, net), 1) if capex_h > 0 else 0.0,
               S2_capex_finançable_8pc_10a=round(pv(0.08, 10, max(net, 0)), 0),
               S2_capex_finançable_8pc_15a=round(pv(0.08, 15, max(net, 0)), 0),
               S2_capex_finançable_12pc_10a=round(pv(0.12, 10, max(net, 0)), 0),
               S2_duree_remb_8pc_ans=round(nper(0.08, net, capex), 1) if (capex_h > 0 and net > 0 and nper(0.08, net, capex)) else None,
               S2_duree_remb_8pc_avec_E2C=round(nper(0.08, net+rec_e2c, capex), 1) if (capex_h > 0 and nper(0.08, net+rec_e2c, capex)) else None,
               S2_duree_remb_8pc_avec_150F=round(nper(0.08, net+rec_mr, capex), 1) if (capex_h > 0 and nper(0.08, net+rec_mr, capex)) else None,
               don_pour_remb_15a_8pc_seul=round(max(0, capex - pv(0.08, 15, max(net, 0))), 0),
               don_pour_remb_15a_8pc_E2C=round(max(0, capex - pv(0.08, 15, max(net+rec_e2c, 0))), 0),
               don_pour_remb_15a_8pc_150F=round(max(0, capex - pv(0.08, 15, max(net+rec_mr, 0))), 0),
               recettes_E2C=round(rec_e2c, 1), recettes_150F=round(rec_mr, 1),
               facture_menage_E2C_FCFA_mois=round(rec_e2c*1e6/300/12), facture_menage_150F_FCFA_mois=round(rec_mr*1e6/300/12))
    rows.append(row)
    if fp == 850 and capex_h > 0:
        cum = -capex
        for y in range(0, 21):
            if y > 0:
                cum += net - (x.hyb_batt_kwh*450*0.6*FX/1e6 if y == 10 else 0) + prov  # S1 : provision remplacée par la dépense réelle à 10 ans
            flows.append(dict(scenario=sc, annee=y, S1_cumul_CIB_vs_statu_quo_MFCFA=round(cum, 1)))
o = pd.DataFrame(rows)
o.to_csv(os.path.join(OUT, "conversion_dotation_300menages.csv"), index=False)
pd.DataFrame(flows).to_csv(os.path.join(OUT, "conversion_dotation_300menages_flux_cumules.csv"), index=False)
pd.set_option("display.width", 300); pd.set_option("display.max_columns", 40)
print(o.T.to_string())
f = pd.DataFrame(flows).pivot(index="annee", columns="scenario", values="S1_cumul_CIB_vs_statu_quo_MFCFA")
print(f.iloc[[0, 5, 8, 10, 12, 15, 20]])
