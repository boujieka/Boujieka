"""Plan de financement indicatif de l'hybridation de la centrale d'Enyellé (250 kVA, 260 ménages).

Usage : python3 -I plan_financement_250kva.py <csv hybridation_250kva.csv> <dossier sortie>

Croise les résultats de la simulation horaire (scripts/hybridation_centrale_250kva.py) avec :
- la valeur de la dotation CIB de 1 500 L/mois si elle était convertie en contribution financière ;
- les recettes possibles au tarif social E2C (≈ 47 FCFA/kWh, fourchette sourcée 44-49) et à un tarif
  « mini-réseau » de 150 FCFA/kWh [H] (le tarif moyen AMDA Afrique de l'Ouest et centrale ≈ 0,25 $/kWh = 150 F) ;
- les charges d'exploitation de l'hybride (O&M + gasoil résiduel + provision batteries).
Toutes les hypothèses sont [H] sauf mention ; 600 FCFA/USD ; 8 % ; 20 ans.
"""
import sys, os
import pandas as pd
CSV, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FX, R, N = 600.0, 0.08, 20
CRF = R*(1+R)**N/((1+R)**N-1)
COLLECTE = 0.85  # taux de recouvrement [H]
d = pd.read_csv(CSV)
rows = []
for _, r in d.iterrows():
    fp = r.gasoil_fcfa_l
    kwh_an = r.kwh_j*365
    pv, b = r.hyb_pv_kwc, r.hyb_batt_kwh
    om = (pv*15 + b*8 + r.hyb_heures_groupe_an*5)*FX/1e6           # M FCFA/an
    fuel = r.hyb_L_mois*12*fp/1e6
    prov_batt = b*450*0.6*FX/10/1e6                                  # provision linéaire sur 10 ans
    opex = om + fuel + prov_batt
    dotation = 1500*12*fp/1e6
    annuite = r.hyb_capex_MFCFA*CRF
    rec_e2c = kwh_an*47*COLLECTE/1e6
    rec_mr = kwh_an*150*COLLECTE/1e6
    rows.append(dict(scenario=r.scenario[:2], gasoil=fp, capex_MFCFA=r.hyb_capex_MFCFA,
        opex_MFCFA_an=round(opex, 1), dont_gasoil=round(fuel, 1), dont_provision_batt=round(prov_batt, 1),
        dotation_CIB_1500L_MFCFA_an=round(dotation, 1),
        annuite_capex_8pc_20a=round(annuite, 1),
        recettes_tarif_E2C_47F=round(rec_e2c, 1), recettes_tarif_150F=round(rec_mr, 1),
        solde_dotation_moins_opex=round(dotation-opex, 1),
        solde_dot_plus_E2C_moins_opex_annuite=round(dotation+rec_e2c-opex-annuite, 1),
        part_capex_couverte_par_dotation_E2C=round(max(0, dotation+rec_e2c-opex)/annuite, 2) if annuite else None))
o = pd.DataFrame(rows)
o.to_csv(os.path.join(OUT, "plan_financement_250kva.csv"), index=False)
pd.set_option("display.width", 250); pd.set_option("display.max_columns", 30)
print(o.to_string(index=False))
