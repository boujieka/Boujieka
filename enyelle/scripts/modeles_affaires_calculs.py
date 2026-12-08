"""Calculs d'appui au catalogue des modèles d'affaires (Enyellé).

Usage : python3 -I modeles_affaires_calculs.py <outputs dir>
Lit outputs/centrale_250kva/hybridation_250kva.csv, outputs/modeles_financiers/plan_financement_250kva.csv
et outputs/dispatch/resultats_dispatch.csv ; écrit outputs/modeles_financiers/modeles_affaires_calculs.csv.

1) Centrale communale : redevance annuelle qu'exigerait un tiers investisseur (ESCO / loueur) pour récupérer
   l'investissement à 12 % sur 10 ou 15 ans [H] + exploitation, comparée à la valeur de la dotation 1 500 L.
2) Sites CIB (scénario C4, profil hypothétique) : prix de PPA indicatif = coût hybride à 8 % + surcoût du
   capital d'un développeur (12 % sur 15 ans) [H], comparé au coût du tout-diesel.
"""
import sys, os
import pandas as pd
O = sys.argv[1]
FX = 600.0
def crf(r, n): return r*(1+r)**n/((1+r)**n-1)
rows = []
p = pd.read_csv(os.path.join(O, "modeles_financiers", "plan_financement_250kva.csv"))
for _, r in p[p.gasoil == 850].iterrows():
    for n in (10, 15):
        fee = r.capex_MFCFA*crf(0.12, n) + r.opex_MFCFA_an
        rows.append(dict(bloc="centrale_250kVA_ESCO", scenario=r.scenario, gasoil=850, duree=n,
                         redevance_MFCFA_an=round(fee, 1), dotation_MFCFA_an=r.dotation_CIB_1500L_MFCFA_an,
                         ecart_MFCFA_an=round(fee-r.dotation_CIB_1500L_MFCFA_an, 1)))
d = pd.read_csv(os.path.join(O, "dispatch", "resultats_dispatch.csv"))
for _, r in d[d.scenario.str.startswith("C4")].iterrows():
    kwh = r.demande_kwh_j*365
    extra = r.opt_capex_musd*1e6*(crf(0.12, 15)-crf(0.08, 20))/kwh*FX
    ppa = r.opt_lcoe_fcfa + extra
    rows.append(dict(bloc="sites_CIB_PPA", scenario="C4", gasoil=r.gasoil_fcfa_l,
                     diesel_FCFA_kwh=r.diesel_seul_fcfa, hybride_8pc_FCFA_kwh=r.opt_lcoe_fcfa,
                     ppa_indicatif_FCFA_kwh=round(ppa), economie_vs_diesel_pct=round(1-ppa/r.diesel_seul_fcfa, 2),
                     capex_MUSD=r.opt_capex_musd, pv_kwc=r.opt_pv_kwc, batt_kwh=r.opt_bess_kwh,
                     litres_an_diesel=r.diesel_seul_litres_an, litres_an_hybride=r.opt_litres_an,
                     economie_autoprod_MFCFA_an=round((r.diesel_seul_fcfa-r.opt_lcoe_fcfa)*kwh/1e6)))
out = pd.DataFrame(rows)
out.to_csv(os.path.join(O, "modeles_financiers", "modeles_affaires_calculs.csv"), index=False)
pd.set_option("display.width", 250); pd.set_option("display.max_columns", 30)
print(out.to_string(index=False))
