"""Classeur Excel des modèles d'affaires d'Enyellé.

Usage : python3 -I build_excel_modeles_affaires.py <dossier enyelle> <fichier xlsx>

Lit les résultats de simulation (outputs/centrale_250kva/hybridation_250kva.csv, outputs/dispatch/resultats_dispatch.csv)
et écrit un classeur avec hypothèses modifiables (texte bleu, fond jaune) et calculs en formules.
"""
import sys, os
import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter

BASE, OUT = sys.argv[1], sys.argv[2]
hyb = pd.read_csv(os.path.join(BASE, "outputs/centrale_250kva/hybridation_250kva.csv"))
h850 = hyb[hyb.gasoil_fcfa_l == 850].reset_index(drop=True)
disp = pd.read_csv(os.path.join(BASE, "outputs/dispatch/resultats_dispatch.csv"))
c4 = disp[disp.scenario.str.startswith("C4")].reset_index(drop=True)

F = "Arial"
BLUE = Font(name=F, color="0000FF")
BLACK = Font(name=F)
BOLD = Font(name=F, bold=True)
GREEN = Font(name=F, color="008000")
HEAD = Font(name=F, bold=True, color="FFFFFF")
TITLE = Font(name=F, bold=True, size=14)
YELLOW = PatternFill("solid", fgColor="FFFF00")
HFILL = PatternFill("solid", fgColor="1F4E78")
SFILL = PatternFill("solid", fgColor="DDEBF7")
KFILL = PatternFill("solid", fgColor="E2EFDA")
thin = Side(style="thin", color="BFBFBF")
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical="top")
N1 = '#,##0.0;(#,##0.0);"-"'
N0 = '#,##0;(#,##0);"-"'
PCT = '0%;(0%);"-"'

wb = Workbook()

def header(ws, row, values, col=1):
    for i, v in enumerate(values):
        c = ws.cell(row=row, column=col+i, value=v)
        c.font = HEAD; c.fill = HFILL; c.alignment = Alignment(wrap_text=True, vertical="center"); c.border = BOX

def widths(ws, w):
    for i, x in enumerate(w, 1):
        ws.column_dimensions[get_column_letter(i)].width = x

# ---------------------------------------------------------------- Lisez-moi
ws = wb.active; ws.title = "Lisez-moi"
widths(ws, [28, 110])
ws["A1"] = "Modèles d'affaires – électrification d'Enyellé (centrale 250 kVA, sites CIB)"; ws["A1"].font = TITLE
rows = [
    ("Version", "Décembre 2026 – pré-dimensionnement, sans devis"),
    ("Projet", "Hybridation solaire de la centrale thermique communale d'Enyellé (250 kVA, 260 ménages, 1 500 L/mois de gasoil fournis par la CIB)"),
    ("Onglets", "Hypothèses → Centrale_A (modèles A, calculs) → Sites_CIB_B (modèles B) → Catalogue (12 modèles) → Matrice (décision) → Sources"),
    ("Mode d'emploi", "Modifier uniquement les cellules en texte BLEU sur fond JAUNE (onglet Hypothèses). Tout le reste se recalcule."),
    ("Code couleur", "Bleu = valeur saisie / résultat de simulation importé · Noir = formule · Vert = lien vers un autre onglet"),
    ("Statuts", "[S] sourcée (recherches web des agents, voir Sources) · [C] calculée · [H] hypothèse · [I] inférence · [D] donnée du projet"),
    ("Limite importante", "Les dimensionnements (kWc, kWh, investissement, gasoil résiduel) sont des résultats de simulation horaire optimisés pour un gasoil à 850 F/L. Changer le prix du gasoil dans Hypothèses recalcule les flux financiers mais PAS le dimensionnement optimal (relancer scripts/hybridation_centrale_250kva.py)."),
    ("Limite importante", "Les chiffres des sites CIB (onglet Sites_CIB_B) reposent sur un profil de charge HYPOTHÉTIQUE (≈ 700 kW en équipes, 120 kW hors équipes). L'existence d'une production autonome CIB à Enyellé n'est pas vérifiée."),
    ("Scripts", "scripts/hybridation_centrale_250kva.py, scripts/dispatch_hybride.py, scripts/plan_financement_250kva.py, scripts/modeles_affaires_calculs.py, scripts/build_excel_modeles_affaires.py"),
    ("Notes", "modeles_affaires_enyelle_2026-12.md ; modeles_financiers_electrification_2026-12.md ; projet_hybridation_centrale_250kVA.md"),
]
for i, (a, b) in enumerate(rows, 3):
    ws.cell(row=i, column=1, value=a).font = BOLD
    c = ws.cell(row=i, column=2, value=b); c.font = BLACK; c.alignment = WRAP
ws["A15"] = "Exemple"; ws["A15"].font = BOLD
ws["B15"] = "Saisie"; ws["B15"].font = BLUE; ws["B15"].fill = YELLOW
ws["B16"] = "Formule"; ws["B16"].font = BLACK

# ---------------------------------------------------------------- Hypothèses
hp = wb.create_sheet("Hypothèses")
widths(hp, [52, 14, 16, 70])
hp["A1"] = "Hypothèses (modifiables)"; hp["A1"].font = TITLE
header(hp, 3, ["Paramètre", "Valeur", "Unité", "Statut / source"])
H = {}
params = [
    ("gasoil", "Prix du gasoil livré à Enyellé", 850, "FCFA/L", "[H] scénario central ; prix officiel 625 F/L ; fourchette testée 625–1 200"),
    ("litres", "Dotation CIB (convention)", 1500, "L/mois", "[D] donnée du projet ; aussi au cahier des charges UFA Mimbeli-Ibenga 2016 [S]"),
    ("menages", "Ménages alimentés", 260, "ménages", "[D] donnée du projet"),
    ("fx", "Taux de change", 600, "FCFA/USD", "[H]"),
    ("r_pub", "Taux d'actualisation CIB / public", 0.08, "%", "[H]"),
    ("n_pub", "Durée d'analyse CIB / public", 20, "ans", "[H]"),
    ("r_priv", "Taux exigé par un investisseur privé (ESCO, PPA)", 0.12, "%", "[H]"),
    ("n_esco_1", "Durée contrat ESCO – option courte", 10, "ans", "[H]"),
    ("n_esco_2", "Durée contrat ESCO / PPA – option longue", 15, "ans", "[H]"),
    ("t_e2c", "Tarif social E2C", 47, "FCFA/kWh", "[S] fourchette 44–49 F/kWh (grille E2C relevée par les agents)"),
    ("t_mr", "Tarif type mini-réseau", 150, "FCFA/kWh", "[S] ≈ 0,25 $/kWh, tarif moyen Afrique de l'Ouest et du Centre (AMDA 2024)"),
    ("recouv", "Taux de recouvrement des factures", 0.85, "%", "[H]"),
    ("om_pv", "O&M PV", 15, "USD/kWc/an", "[H]"),
    ("om_b", "O&M batteries", 8, "USD/kWh/an", "[H]"),
    ("om_h", "O&M groupe par heure de marche", 5, "USD/h", "[H]"),
    ("c_batt", "Coût batteries LFP", 450, "USD/kWh", "[H] sans devis"),
    ("remp", "Part du coût batteries à remplacer", 0.6, "%", "[H] remplacement à 10 ans"),
    ("vie_b", "Durée de vie batteries (provision)", 10, "ans", "[H]"),
    ("fe", "Facteur d'émission gasoil", 2.688, "kgCO2e/L", "[S] DEFRA/BEIS"),
    ("p_co2_b", "Prix carbone bas", 3.5, "USD/tCO2", "[S] indice MSCI 2025, moyenne"),
    ("p_co2_h", "Prix carbone haut", 6.8, "USD/tCO2", "[S] MSCI 2025, crédits notés BBB+"),
]
for i, (k, lab, v, u, s) in enumerate(params, 4):
    hp.cell(row=i, column=1, value=lab).font = BLACK
    c = hp.cell(row=i, column=2, value=v); c.font = BLUE; c.fill = YELLOW; c.border = BOX
    c.number_format = "0%" if u == "%" else ("#,##0.000" if k == "fe" else "#,##0.0#" if isinstance(v, float) else "#,##0")
    hp.cell(row=i, column=3, value=u).font = BLACK
    d = hp.cell(row=i, column=4, value=s); d.font = BLACK; d.alignment = WRAP
    H[k] = f"Hypothèses!$B${i}"

# ---------------------------------------------------------------- Centrale_A
ca = wb.create_sheet("Centrale_A")
widths(ca, [62, 16, 16, 16, 44])
ca["A1"] = "Famille A – Hybridation solaire de la centrale communale (250 kVA, 260 ménages)"; ca["A1"].font = TITLE
ca["A2"] = "Dimensionnement : simulation horaire NASA POWER 2015–2024 calée PVGIS, optimisée à 850 F/L (valeurs bleues importées)."; ca["A2"].font = Font(name=F, italic=True)
header(ca, 4, ["Indicateur", "H1 Service actuel 18h–21h", "H2 Service 18h–06h", "H3 Service 24 h/24", "Statut / commentaire"])
cols = "BCD"
r = 5
ROW = {}

def section(title):
    global r
    c = ca.cell(row=r, column=1, value=title); c.font = BOLD
    for j in range(1, 6): ca.cell(row=r, column=j).fill = SFILL
    r += 1

def line(key, label, vals=None, formula=None, fmt=N1, note="", key_row=False):
    """vals : liste de 3 valeurs (saisies) ; formula : fonction(col) -> str."""
    global r
    ca.cell(row=r, column=1, value=label).font = BOLD if key_row else BLACK
    for j, col in enumerate(cols):
        c = ca[f"{col}{r}"]
        if vals is not None:
            c.value = vals[j]; c.font = BLUE
        else:
            c.value = formula(col); c.font = Font(name=F, bold=key_row)
        c.number_format = fmt; c.border = BOX
        if key_row: c.fill = KFILL
    n = ca.cell(row=r, column=5, value=note); n.font = BLACK; n.alignment = WRAP
    ROW[key] = r; r += 1

def R(key, col): return f"{col}{ROW[key]}"

section("1. Résultats de simulation (importés)")
line("kwh_j", "Énergie servie (kWh/jour)", list(h850.kwh_j), fmt=N0, note="[C] profils H1–H3 ; H2/H3 = hypothèses de demande")
line("pv", "PV (kWc)", list(h850.hyb_pv_kwc), fmt=N0, note="[C] optimum à 850 F/L")
line("batt", "Batteries (kWh)", list(h850.hyb_batt_kwh), fmt=N0, note="[C]")
line("capex", "Investissement (M FCFA)", list(h850.hyb_capex_MFCFA), fmt=N0, note="[C] PV 1 100 $/kWc, électronique 300 $/kWc, batteries 450 $/kWh, forfait 60 k$, +10 % ; sans devis")
line("l_hyb", "Gasoil après hybridation (L/mois)", list(h850.hyb_L_mois), fmt=N0, note="[C]")
line("h_dg", "Heures de marche du groupe (h/an)", list(h850.hyb_heures_groupe_an), fmt=N0, note="[C]")
line("l_ds", "Gasoil en tout-diesel pour le même service (L/mois)", list(h850.diesel_seul_L_mois), fmt=N0, note="[C] H2/H3 : service diesel équivalent qui n'existe pas aujourd'hui")

section("2. Flux annuels d'exploitation (M FCFA/an)")
line("kwh_an", "Énergie annuelle (kWh/an)", formula=lambda c: f"={R('kwh_j',c)}*365", fmt=N0)
line("dot", "Valeur de la dotation CIB (1 500 L)", formula=lambda c: f"={H['litres']}*12*{H['gasoil']}/1000000", note="Ce que la CIB dépense aujourd'hui en gasoil", key_row=True)
line("om", "O&M (PV, batteries, groupe)", formula=lambda c: f"=({R('pv',c)}*{H['om_pv']}+{R('batt',c)}*{H['om_b']}+{R('h_dg',c)}*{H['om_h']})*{H['fx']}/1000000")
line("fuel", "Gasoil résiduel", formula=lambda c: f"={R('l_hyb',c)}*12*{H['gasoil']}/1000000")
line("prov", "Provision pour remplacement des batteries", formula=lambda c: f"={R('batt',c)}*{H['c_batt']}*{H['remp']}*{H['fx']}/{H['vie_b']}/1000000", note="Provision linéaire")
line("opex", "Exploitation totale de l'hybride", formula=lambda c: f"={R('om',c)}+{R('fuel',c)}+{R('prov',c)}", key_row=True)
line("solde", "Solde : dotation − exploitation", formula=lambda c: f"={R('dot',c)}-{R('opex',c)}", note="Positif = la dotation suffit à payer l'exploitation", key_row=True)

section("3. Recettes tarifaires (M FCFA/an)")
line("rec_e2c", "Recettes au tarif social E2C", formula=lambda c: f"={R('kwh_an',c)}*{H['t_e2c']}*{H['recouv']}/1000000")
line("rec_mr", "Recettes au tarif mini-réseau", formula=lambda c: f"={R('kwh_an',c)}*{H['t_mr']}*{H['recouv']}/1000000")
line("men_e2c", "Facture moyenne par ménage – tarif E2C (FCFA/mois)", formula=lambda c: f"={R('rec_e2c',c)}*1000000/{H['menages']}/12", fmt=N0, note="Si toute l'énergie est vendue aux 260 ménages")
line("men_mr", "Facture moyenne par ménage – tarif mini-réseau (FCFA/mois)", formula=lambda c: f"={R('rec_mr',c)}*1000000/{H['menages']}/12", fmt=N0, note="Capacité de payer NON vérifiée")

section("4. Modèles A1 / A2 / A5 – financement de l'investissement")
line("annuite", "Annuité de l'investissement (taux et durée CIB/public)", formula=lambda c: f"=PMT({H['r_pub']},{H['n_pub']},-{R('capex',c)})")
line("cov_e2c", "Part de l'annuité couverte : dotation + tarif E2C", formula=lambda c: f"=IF({R('annuite',c)}>0,MAX(0,{R('dot',c)}+{R('rec_e2c',c)}-{R('opex',c)})/{R('annuite',c)},0)", fmt=PCT)
line("cov_mr", "Part de l'annuité couverte : dotation + tarif mini-réseau", formula=lambda c: f"=IF({R('annuite',c)}>0,MAX(0,{R('dot',c)}+{R('rec_mr',c)}-{R('opex',c)})/{R('annuite',c)},0)", fmt=PCT)
line("don_e2c", "Don nécessaire pour équilibrer – tarif E2C (M FCFA)", formula=lambda c: f"=MAX(0,{R('annuite',c)}-({R('dot',c)}+{R('rec_e2c',c)}-{R('opex',c)}))/PMT({H['r_pub']},{H['n_pub']},-1)", fmt=N0, note="Modèle A5 (PEZor / bailleur)", key_row=True)
line("don_e2c_p", "  en % de l'investissement", formula=lambda c: f"=IF({R('capex',c)}>0,{R('don_e2c',c)}/{R('capex',c)},0)", fmt=PCT)
line("don_mr", "Don nécessaire pour équilibrer – tarif mini-réseau (M FCFA)", formula=lambda c: f"=MAX(0,{R('annuite',c)}-({R('dot',c)}+{R('rec_mr',c)}-{R('opex',c)}))/PMT({H['r_pub']},{H['n_pub']},-1)", fmt=N0, key_row=True)
line("don_mr_p", "  en % de l'investissement", formula=lambda c: f"=IF({R('capex',c)}>0,{R('don_mr',c)}/{R('capex',c)},0)", fmt=PCT)
line("eco_cib", "Modèle A1 : économie de gasoil pour la CIB (M FCFA/an)", formula=lambda c: f"=({H['litres']}-{R('l_hyb',c)})*12*{H['gasoil']}/1000000")
line("rsi_cib", "Modèle A1 : retour simple pour la CIB (ans), hors O&M", formula=lambda c: f"=IF({R('eco_cib',c)}>0,{R('capex',c)}/{R('eco_cib',c)},0)", note="La simulation, O&M inclus, donne ≈ 8,4 / 4,3 / 2,8 ans (H2/H3 vs diesel équivalent)")

section("5. Modèle A3 – ESCO / location (redevance exigée par un investisseur privé)")
line("esco1", "Redevance – contrat court (M FCFA/an)", formula=lambda c: f"=PMT({H['r_priv']},{H['n_esco_1']},-{R('capex',c)})+{R('opex',c)}")
line("esco2", "Redevance – contrat long (M FCFA/an)", formula=lambda c: f"=PMT({H['r_priv']},{H['n_esco_2']},-{R('capex',c)})+{R('opex',c)}")
line("esco_x", "Redevance longue ÷ valeur de la dotation", formula=lambda c: f"=IF({R('dot',c)}>0,{R('esco2',c)}/{R('dot',c)},0)", fmt='0.0"x"', note=">1 : l'ESCO coûte plus cher à la CIB que le gasoil actuel", key_row=True)
line("esco_gap", "Écart à combler (contrat long, M FCFA/an)", formula=lambda c: f"={R('esco2',c)}-{R('dot',c)}")

section("6. Carbone (ordre de grandeur)")
line("l_evit", "Gasoil évité vs dotation actuelle (L/an)", formula=lambda c: f"=MAX(0,{H['litres']}-{R('l_hyb',c)})*12", fmt=N0)
line("co2", "CO2 évité (t/an)", formula=lambda c: f"={R('l_evit',c)}*{H['fe']}/1000", fmt=N1)
line("co2_b", "Valeur carbone – prix bas (USD/an)", formula=lambda c: f"={R('co2',c)}*{H['p_co2_b']}", fmt=N0)
line("co2_h", "Valeur carbone – prix haut (USD/an)", formula=lambda c: f"={R('co2',c)}*{H['p_co2_h']}", fmt=N0, note="Négligeable : < coûts de validation/vérification")
ca.freeze_panes = "B5"

# ---------------------------------------------------------------- Sites_CIB_B
sb = wb.create_sheet("Sites_CIB_B")
widths(sb, [14, 13, 13, 13, 13, 11, 11, 15, 15, 15, 15, 15, 15, 15])
sb["A1"] = "Famille B – Solarisation des sites industriels CIB (profil HYPOTHÉTIQUE, scénario C4)"; sb["A1"].font = TITLE
sb["A2"] = "Valeurs bleues : simulation horaire (scripts/dispatch_hybride.py), optimisation par prix de gasoil, taux 8 %/20 ans. Profil : ≈ 700 kW en équipes, 120 kW hors équipes."; sb["A2"].font = Font(name=F, italic=True)
cols_b = ["Gasoil (F/L)", "Demande (kWh/j)", "Coût tout-diesel (F/kWh)", "Coût hybride, invest. CIB à 8 % (F/kWh)",
          "Investissement (M USD)", "PV (kWc)", "Batteries (kWh)", "Gasoil tout-diesel (L/an)", "Gasoil hybride (L/an)",
          "B1 Économie autoproduction (M FCFA/an)", "B1 Économie (%)", "Surcoût capital privé (F/kWh)", "B2 Prix PPA indicatif (F/kWh)", "B2 Économie vs diesel (%)"]
header(sb, 4, cols_b)
sb.row_dimensions[4].height = 60
for i, x in c4.iterrows():
    rr = 5 + i
    vals = [x.gasoil_fcfa_l, x.demande_kwh_j, x.diesel_seul_fcfa, x.opt_lcoe_fcfa, x.opt_capex_musd, x.opt_pv_kwc, x.opt_bess_kwh, x.diesel_seul_litres_an, x.opt_litres_an]
    for j, v in enumerate(vals, 1):
        c = sb.cell(row=rr, column=j, value=float(v)); c.font = BLUE; c.border = BOX
        c.number_format = "#,##0.00" if j == 5 else N0
    f = {
        10: f"=(C{rr}-D{rr})*B{rr}*365/1000000",
        11: f"=IF(C{rr}>0,1-D{rr}/C{rr},0)",
        12: f"=E{rr}*1000000*(PMT({H['r_priv']},{H['n_esco_2']},-1)-PMT({H['r_pub']},{H['n_pub']},-1))/(B{rr}*365)*{H['fx']}",
        13: f"=D{rr}+L{rr}",
        14: f"=IF(C{rr}>0,1-M{rr}/C{rr},0)",
    }
    for j, fm in f.items():
        c = sb.cell(row=rr, column=j, value=fm); c.font = BLACK; c.border = BOX
        c.number_format = PCT if j in (11, 14) else N0
nb = 5 + len(c4) + 1
notes_b = [
    "Lecture : B1 (autoproduction) = coût le plus bas mais ≈ 5,4 Md FCFA à immobiliser à 850 F/L ; B2 (PPA) = pas d'investissement, économie de 8 % (625 F/L) à 47 % (1 500 F/L).",
    "Le prix PPA est une estimation (coût hybride + surcoût d'un capital à 12 % sur 15 ans), PAS une offre. Précédent : Olam Agri – Husk Power, PPA 10 ans, 1,3 MWc (Nigeria) [S].",
    "Les investissements C4 incluent un parc de groupes de 1 000 kW (450 $/kW) présent aussi en tout-diesel. B3 (location) et B4 (biomasse) ne sont pas chiffrés.",
]
for k, t in enumerate(notes_b):
    c = sb.cell(row=nb+k, column=1, value=t); c.font = BLACK
sb.freeze_panes = "B5"

# ---------------------------------------------------------------- Catalogue
cat = wb.create_sheet("Catalogue")
widths(cat, [10, 18, 34, 22, 22, 38, 38, 40, 34])
cat["A1"] = "Catalogue des 12 modèles d'affaires"; cat["A1"].font = TITLE
header(cat, 3, ["Code", "Famille", "Modèle", "Qui investit", "Qui exploite", "Qui paie quoi", "Chiffres Enyellé [C]", "Précédents [S]", "Verdict [I]"])
cat.row_dimensions[3].height = 30
A = "A. Centrale communale"; B = "B. Sites industriels CIB"; Cc = "C. Intégrés CIB + ville"
catalogue = [
    ("A1", A, "Investissement CIB puis don des équipements à la commune / E2C", "CIB", "E2C / commune", "CIB : investissement ; ménages : tarif actuel ; CIB livre 110–280 L/mois au lieu de 1 500",
     "Invest. 136–269 M FCFA ; économie de gasoil 12–14 M FCFA/an ; batteries à remplacer à 10 ans ≈ 32–65 M FCFA", "CIB Pokola (électricité gratuite) ; obstacles ATIBT/FFEM : maintenance",
     "Risque d'abandon : à n'utiliser qu'avec contrat d'exploitation + fonds de renouvellement (= A2)"),
    ("A2", A, "Conversion de la dotation 1 500 L + opérateur sous contrat de performance", "CIB (± bailleur)", "ANER ou délégataire (décrets 2017-247, 2017-250)", "CIB : versement plafonné à la valeur des 1 500 L, indexé ; ménages : tarif prépayé validé ARSEL ; compte séquestre",
     "Dotation 15,3 M FCFA/an > exploitation 5,9 / 10,6 / 12,8 (H1/H2/H3) ; H1 : ≈ 80 % de l'annuité couverte avec tarif E2C", "Code forestier 2020 art. 132-137 (cahier des charges) ; arrêté ANER 17544/2024",
     "RECOMMANDÉ (court terme, en H1)"),
    ("A3", A, "ESCO / location (énergie en service)", "Investisseur privé", "ESCO", "CIB : redevance mensuelle 10–15 ans à la place du gasoil",
     "Redevance 26–60 M FCFA/an = 1,7 à 4 fois la valeur de la dotation", "Escotel, AktivCo (télécoms) ; HCR Green Financing Facility ; Aggreko",
     "Trop cher seul ; viable seulement avec don ≥ 40–60 % ou regroupement de sites (C3)"),
    ("A4", A, "Concession / délégation de service public", "Délégataire + subvention", "Délégataire", "Ménages : tarif ; CIB et bailleur : subvention d'équilibre",
     "Tarif ≈ 150 F/kWh → ≈ 5 900 F/ménage/mois en H3 (capacité de payer non vérifiée)", "SHER (Mali) ; GES/Axian–JIRAMA (Madagascar) ; RBF Nigeria 350–592 $/branchement",
     "Possible pour H3 et extension du réseau, si opérateur intéressé et tarif payable"),
    ("A5", A, "Programme public PEZor (PNUD/État) + cofinancement CIB", "PNUD / État + CIB", "ANER", "Bailleur : investissement ; CIB : part RSE / dotation convertie ; ménages : tarif",
     "Don pour équilibrer : ≈ 55–65 M FCFA (≈ 25 %) à 150 F/kWh ; 135–190 M FCFA au tarif E2C (H2/H3)", "PEZor : 211 Md FCFA dont 257 mini-centrales solaires (Ecomatin 9/2025) ; Likouala non citée",
     "Voie pour passer de H1 à H2/H3, combinée à A2"),
    ("B1", B, "Autoproduction (investissement propre CIB)", "CIB", "CIB ou mainteneur", "—",
     "À 850 F/L : 202 vs 328 F/kWh (−38 %) ; ≈ 9,1 M$ ; ≈ 540 M FCFA/an d'économie (profil hypothétique)", "Fekola (38 M$) ; Bonus Harvest (scierie, Gabon, 2026) ; Pokola (≈ 15 M€)",
     "Le moins cher par kWh si la CIB a le capital"),
    ("B2", B, "Contrat d'achat d'électricité sur site (PPA, BOO)", "Développeur", "Développeur", "CIB : prix du kWh fixe/indexé 10–15 ans",
     "PPA indicatif ≈ 259 F/kWh à 850 F/L (−21 %) ; −8 % à 625 F/L", "Olam Agri–Husk Power (10 ans, 1,3 MWc) ; Essakane (15 ans, 15 MWc) ; Rosh Pinah",
     "Pertinent si la charge réelle ≥ ~1 MW ; garantie maison mère"),
    ("B3", B, "Location d'une centrale hybride", "Loueur", "Loueur", "CIB : loyer fixe 3–7 ans",
     "Non chiffré", "Aggreko (Granny Smith, Syama) ; CDC → SEEG (8 hybrides, 2,2 MW, Gabon)", "Transition / test, peu d'engagement"),
    ("B4", B, "Biomasse (résidus de scierie) + solaire", "CIB", "CIB", "—",
     "Non chiffré", "Pokola ≈ 3,1 MWel ; chaudière phase II prévue à Enyellé (EIES 2016)", "À évaluer selon volume de résidus"),
    ("C1", Cc, "Mini-réseau « ancre » : CIB + communauté", "Développeur ou CIB", "Opérateur", "CIB : PPA ; ménages : tarif social",
     "Non chiffré (nécessite courbes de charge réelles)", "Modèle ABC (Bboxx–Orange, RDC) ; Rosh Pinah (PPA mine étendu à la ville)",
     "Coût le plus bas pour tous, mais complexe ; dépend de l'activité CIB"),
    ("C2", Cc, "Excédent solaire CIB vendu à la centrale communale", "CIB", "CIB + E2C/ANER", "E2C/ANER : achat des kWh (validation ARSEL)",
     "Non chiffré", "Loi 14-2003 (producteur indépendant)", "Seulement si sites proches et CIB solarisée"),
    ("C3", Cc, "Portefeuille multi-sites CIB", "Développeur", "Développeur", "CIB : PPA cadre",
     "Taille cumulée de plusieurs MW", "Pas de PPA documenté < 5 MWc (recherche agents)", "Seule voie pour rendre A3 viable sans gros don"),
]
for i, rowv in enumerate(catalogue, 4):
    for j, v in enumerate(rowv, 1):
        c = cat.cell(row=i, column=j, value=v); c.font = BOLD if j == 1 else BLACK; c.alignment = WRAP; c.border = BOX
        if rowv[0] == "A2": c.fill = KFILL
    cat.row_dimensions[i].height = 75
cat.freeze_panes = "C4"

# ---------------------------------------------------------------- Matrice
mx = wb.create_sheet("Matrice")
widths(mx, [40, 20, 20, 20, 20, 20, 20])
mx["A1"] = "Matrice de décision"; mx["A1"].font = TITLE
header(mx, 3, ["Critère", "A2 Conversion dotation", "A3 ESCO seule", "A5 PEZor + CIB", "B1 Autoproduction CIB", "B2 PPA CIB", "C1 Mini-réseau ancre"])
mrows = [
    ("Investissement initial CIB", "Moyen (136–269 M FCFA)", "Nul", "Faible", "Élevé (≈ 5,4 Md FCFA)", "Nul", "Nul à élevé"),
    ("Coût annuel CIB vs aujourd'hui", "Égal ou inférieur", "+70 à +300 %", "−", "−38 % (850 F/L)", "−8 à −38 %", "−"),
    ("Sécurité d'approvisionnement", "+++", "+++", "+++", "+++", "+++", "+++"),
    ("Complexité juridique", "Moyenne (avenant)", "Moyenne", "Élevée (programme)", "Faible", "Moyenne", "Élevée"),
    ("Délai indicatif [H]", "6–12 mois", "12–18 mois", "18–36 mois", "9–15 mois", "12–24 mois", "≥ 24 mois"),
    ("Donnée manquante clé", "Clause des 1 500 L", "Intérêt d'un opérateur", "Éligibilité PEZor", "Courbes de charge CIB", "Courbes de charge, garantie", "Les deux"),
]
for i, rowv in enumerate(mrows, 4):
    for j, v in enumerate(rowv, 1):
        c = mx.cell(row=i, column=j, value=v); c.font = BOLD if j == 1 else BLACK; c.alignment = WRAP; c.border = BOX
    mx.row_dimensions[i].height = 32
mx["A11"] = "Liens vers les calculs (onglet Centrale_A, scénario H1)"; mx["A11"].font = BOLD
links = [("Valeur de la dotation (M FCFA/an)", f"=Centrale_A!B{ROW['dot']}", N1),
         ("Exploitation de l'hybride H1 (M FCFA/an)", f"=Centrale_A!B{ROW['opex']}", N1),
         ("Redevance ESCO H1 ÷ dotation", f"=Centrale_A!B{ROW['esco_x']}", '0.0"x"'),
         ("Don nécessaire H3 – tarif mini-réseau (M FCFA)", f"=Centrale_A!D{ROW['don_mr']}", N0)]
for k, (lab, fm, fmt) in enumerate(links, 12):
    mx.cell(row=k, column=1, value=lab).font = BLACK
    c = mx.cell(row=k, column=2, value=fm); c.font = GREEN; c.number_format = fmt
mx["A17"] = "Recommandation [I]"; mx["A17"].font = BOLD
reco = ["1. Court terme : A2 en H1 (service actuel) ; la dotation couvre l'exploitation et ≈ la moitié de l'investissement, le reste par avance CIB sans intérêts (≈ 14 ans), tarif ou don.",
        "2. Moyen terme : passer à H2/H3 avec A5 (don ≈ 25 % de l'investissement à ≈ 150 F/kWh).",
        "3. En parallèle : diagnostic énergétique des sites CIB (formulaire) ; si charge ≥ ~1 MW → consultation PPA (B2) ; sinon B1.",
        "4. Si la CIB se solarise : étudier C1/C2 et regrouper les sites (C3)."]
for k, t in enumerate(reco, 18):
    mx.cell(row=k, column=1, value=t).font = BLACK

# ---------------------------------------------------------------- Sources
so = wb.create_sheet("Sources")
widths(so, [60, 95])
so["A1"] = "Sources citées (recherches web des agents, non revérifiées ligne à ligne)"; so["A1"].font = TITLE
header(so, 3, ["Élément", "Source"])
srcs = [
    ("Benchmarks mini-réseaux (6 807 $/kWc ; 3,16 $/mois ; 0,25 $/kWh)", "AMDA, rapport benchmarking 2024"),
    ("PEZor : 87,13 Md FCFA (pilote), 211 Md FCFA, 257 mini-centrales solaires", "ecomatin.net, 9 septembre 2025"),
    ("Africa Minigrids Program : Congo-Brazzaville non couvert", "undp.org/energy/our-flagship-initiatives/africa-minigrids-program"),
    ("Pacte énergétique national Mission 300 (accès rural 1,01 %, 606 M$ mini-réseaux)", "thedocs.worldbank.org – Congo-National-Energy-Compact-Mission-300.pdf (23/09/2025)"),
    ("ANER autorisée à produire/distribuer/vendre en zone rurale", "Arrêté n° 17544 du 9 août 2024 (liziba.cg)"),
    ("Code forestier, loi 33-2020, art. 115-116 et 132-137", "ATIBT/UE, Comparaison_Codes_Forestiers_Congo_VF.pdf (2020)"),
    ("Cogénération Pokola ≈ 3,1 MWel ; ≈ 2 MW fournis à la ville", "ATIBT 2017 ; CTCN 2020"),
    ("Olam Agri – Husk Power, PPA 10 ans, 1,3 MWc", "Recherche agent « mines et sites industriels »"),
    ("Facteur d'émission gasoil 2,688 kgCO2e/L", "DEFRA/BEIS (via Climatiq)"),
    ("Prix carbone 3,50 $/t (moyenne) ; 6,80 $/t (BBB+)", "Indice MSCI 2025 (source secondaire carboncredits.com)"),
    ("Tarif social E2C 44–49 F/kWh ; gasoil officiel 625 F/L", "Recherches agents (tarifs et réglementation), décembre 2026"),
    ("Dotation 1 500 L/mois ; horaire 18h–21h (2016)", "Donnée du projet ; cahier des charges UFA Mimbeli-Ibenga / EIES CIB 2016"),
]
for i, (a, b) in enumerate(srcs, 4):
    for j, v in enumerate((a, b), 1):
        c = so.cell(row=i, column=j, value=v); c.font = BLACK; c.alignment = WRAP; c.border = BOX

wb.save(OUT)
print("écrit", OUT)
