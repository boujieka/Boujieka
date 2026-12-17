"""Registres de la campagne pilote L2 (version 0.2) : saisie terrain, contrôles, laboratoire,
calcul des effectifs par strate et à l'échelle de la ville, synthèse et comparaison avec le L1.

Usage : python3 build_kia_mona_ii_L2_registres.py [sortie.xlsx]
Le classeur produit ne contient aucune mesure. Les cellules jaunes sont les seules à saisir.
"""
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side, Protection
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.workbook.defined_name import DefinedName

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'docs' / 'Kia_Mona_II_L2_Registres_v0.2.xlsx'

NAVY, TEAL = '14344B', '007369'
HEAD = Font(name='Calibri', size=10, bold=True, color='FFFFFF')
BODY = Font(name='Calibri', size=10)
BOLD = Font(name='Calibri', size=10, bold=True)
TITLE = Font(name='Calibri', size=14, bold=True, color=NAVY)
SUB = Font(name='Calibri', size=11, bold=True, color=TEAL)
FILL = PatternFill('solid', fgColor=NAVY)
ROW1 = PatternFill('solid', fgColor='E9F2F2')
ROW2 = PatternFill('solid', fgColor='F6F8FA')
INPUT = PatternFill('solid', fgColor='FFF4CC')
FIXED = PatternFill('solid', fgColor='D5E6E6')
WHITE = Side(style='thin', color='FFFFFF')
BOX = Border(left=WHITE, right=WHITE, top=WHITE, bottom=WHITE)
WRAP = Alignment(wrap_text=True, vertical='top')

STRATES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']
PRIM = [f'P{i:02d}' for i in range(1, 22)]          # 21 créneaux primaires, 3 par strate
REMP = [f'R{i:02d}' for i in range(1, 7)]           # 6 créneaux de remplacement
CTRL = ['D01', 'D02', 'D03']                        # 3 contrôles (lot scindé)
SLOTS = PRIM + REMP + CTRL                          # lignes 2 à 31
R0, RP, RR, RN = 2, 22, 28, 31                      # première ligne, fin primaires, fin remplacements, fin
NFLUX = 150                                         # lignes 2 à 151
NBAL = 60                                           # lignes 2 à 61
INDIC = [('Organique', 'D', 'T'), ('Plastiques', 'E', 'U'), ('Fines', 'F', 'V'), ('Inertes', 'G', 'W'), ('PCI', 'H', 'X')]

wb = Workbook()
wb.remove(wb.active)
wb.properties.creator = 'VIPRO S.A'
wb.properties.lastModifiedBy = 'VIPRO S.A'
wb.properties.title = 'Kia Mona II, registres de la campagne pilote L2, version 0.2'

INPUTS = {}   # feuille -> liste de plages saisissables


def name(n, ref):
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def inp(ws, rng):
    INPUTS.setdefault(ws.title, []).append(rng)


def dv(ws, rng, kind='list', f1=None, f2=None, op=None, msg=None):
    d = DataValidation(type=kind, formula1=f1, formula2=f2, operator=op, allow_blank=True)
    if msg:
        d.error, d.errorTitle, d.showErrorMessage = msg, 'Saisie refusée', True
    ws.add_data_validation(d)
    for part in rng.split():
        d.add(part)


def table(title, headers, widths, nrows, first=1):
    ws = wb.create_sheet(title)
    ws.append(headers)
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[L(i)].width = w
    ws.row_dimensions[1].height = 32
    for c in ws[1]:
        c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical='center'), BOX
    for r in range(2, nrows + 2):
        for col in range(1, len(headers) + 1):
            c = ws.cell(r, col)
            c.font = BOLD if col == first else BODY
            c.fill = ROW1 if r % 2 == 0 else ROW2
            c.border, c.alignment = BOX, WRAP
    ws.freeze_panes = 'B2'
    return ws


def setf(ws, col, rows, fn):
    for r in rows:
        ws[f'{col}{r}'] = fn(r)


def page(ws, code='L2'):
    ws.page_setup.orientation = 'landscape'
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.print_title_rows = '1:1' if ws.title not in ('Lisez-moi', 'Synthèse', 'Paramètres', 'Pondération') else None
    ws.oddHeader.left.text = 'KIA MONA II  /  KINSHASA  •  RDC'
    ws.oddHeader.right.text = f'ÉTUDE DE FAISABILITÉ  /  {code}'
    ws.oddFooter.left.text = 'CSSPEVK  /  VIPRO S.A.'
    ws.oddFooter.center.text = '&A'
    ws.oddFooter.right.text = 'Page &P / &N'


# =========================================================== Lisez-moi
ws = wb.create_sheet('Lisez-moi')
texte = [
    ('Kia Mona II  •  Registres de la campagne pilote L2  •  Version 0.2 du 17 décembre 2026', 'T'),
    ('Associé au protocole de terrain L2 v0.2. Aucune mesure n’est enregistrée : le classeur est prêt pour la saisie. '
     'Ne jamais y reporter une valeur estimée comme si elle était mesurée (TdR V4.1, § 9.5).', ''),
    ('', ''),
    ('Code couleur', 'S'),
    ('Jaune : cellule à saisir. Vert clair ou gris : formule ou valeur fixée, protégée (feuilles protégées sans mot de passe). '
     'Les listes déroulantes refusent les valeurs hors liste.', ''),
    ('', ''),
    ('Ordre de travail', 'S'),
    ('1. Paramètres : faire valider les tolérances marquées « à valider » par le statisticien et le laboratoire avant la sortie.', ''),
    ('2. Accès et Balances : chaque site doit être « Prêt » ; chaque balance est contrôlée sur étalon le jour même.', ''),
    ('3. Lots : un créneau = un lot. P01 à P21 sont les lots primaires (trois par strate), R01 à R06 les remplacements, '
     'D01 à D03 les contrôles tirés au sort. Pour un remplacement, indiquer le créneau remplacé : il sort alors des calculs.', ''),
    ('4. Tri puis Bilan : masses en kg ; zéro seulement si l’absence est constatée ; les refus sont pesés, jamais calculés par différence.', ''),
    ('5. Garde puis Labo : la chaîne de garde doit être complète et conforme ; saisir l’humidité mesurée au prélèvement '
     'pour ramener le PCI à l’état du déchet collecté.', ''),
    ('6. Flux puis Disponibilité : les tonnages se lisent dans Flux à partir du ticket ; seuls les tickets libres, uniques et documentés sont admissibles.', ''),
    ('7. Analyse, Doublons, Effectifs, Pondération, Plan et Synthèse sont calculés. Le statisticien choisit l’approche dans Plan et vise.', ''),
    ('8. Réserves : toute anomalie y est numérotée, avec son incidence, la correction et la preuve de levée.', ''),
    ('', ''),
    ('Ce qui change par rapport à la version 0.1', 'S'),
    ('1. Effectifs : la version 0.1 utilisait la valeur de Student à deux degrés de liberté (2,92 pour trois lots), ce qui multiplie '
     'le besoin par environ 3,2. La valeur prudente reste affichée ; l’effectif proposé utilise la valeur de Student associée à l’effectif cherché (calcul itératif).', ''),
    ('2. Nouvelle feuille Pondération : précision à l’échelle de la ville par moyenne stratifiée et répartition de Neyman. '
     'Les TdR fixent ±10 % sur les fractions et le PCI sans exiger cette précision strate par strate.', ''),
    ('3. Nouvelle feuille Doublons : comparaison des contrôles avec leur lot parent (écarts en points et PCI relatif).', ''),
    ('4. Contrôle des balances relié aux lots (même balance, même date) et date de validité du certificat.', ''),
    ('5. Laboratoire : contrôle de cohérence entre PCI brut, PCI sec et humidité, et PCI ramené à l’humidité de collecte.', ''),
    ('6. Garde : masse du contenant scellé à l’envoi et à la réception, pour mesurer la perte d’eau en transit. Disponibilité reliée à Flux par le ticket (plus de double saisie des tonnages), coût de trajet calculé aller-retour.', ''),
    ('7. Calculs par strate fondés sur la colonne Strate et non sur la position des lignes ; créneaux de remplacement prévus.', ''),
    ('8. Nouvelle feuille Synthèse : avancement, contrôles qualité, fraction résiduelle et PCI pondéré par la masse de résidu, comparés au L1.', ''),
    ('9. Correction de consigne : les refus sont une catégorie pesée, pas un solde (la version 0.1 disait l’inverse du protocole).', ''),
    ('10. Listes de saisie, contrôles de coordonnées et de durée de stockage, mise en page d’impression, feuilles protégées.', ''),
    ('', ''),
    ('Confidentialité', 'S'),
    ('Document soumis aux articles 12 et 16 du protocole et au NCNDA. Aucune donnée personnelle : les producteurs sont codés, '
     'les photographies ne montrent ni visage ni numéro de porte.', ''),
]
for t, s in texte:
    ws.append([t])
    c = ws.cell(ws.max_row, 1)
    c.font = TITLE if s == 'T' else SUB if s == 'S' else Font(name='Calibri', size=10.5, color='1F2A30')
    c.alignment = Alignment(wrap_text=True, vertical='top')
ws.column_dimensions['A'].width = 150
page(ws)

# =========================================================== Paramètres
ws = table('Paramètres', ['Code', 'Paramètre', 'Valeur', 'Unité', 'Origine et statut'], [16, 52, 12, 14, 62], 22)
PARAMS = [
    ('TOL_BILAN', 'Écart admis entre somme des fractions et masse nette', 0.02, 'fraction', 'Protocole v0.1 ; à valider par le statisticien'),
    ('PREC', 'Précision relative visée', 0.10, 'fraction', 'TdR V4.1, § 9.3'),
    ('ALPHA', 'Risque bilatéral (confiance 90 %)', 0.10, 'fraction', 'TdR V4.1, § 9.3'),
    ('MASSE_MIN', 'Masse nette minimale d’un lot trié', 100, 'kg', 'TdR V4.1, § 9.3'),
    ('MIN_TRI', 'Minimum de tris par strate et par saison', 10, 'lots', 'TdR V4.1, § 9.3'),
    ('MIN_COMP', 'Minimum de composites par strate et par saison', 3, 'composites', 'TdR V4.1, § 9.3'),
    ('TOL_PCI', 'Écart admis entre PCI brut mesuré et PCI recalculé', 0.5, 'MJ/kg', 'Proposition ; à valider par le laboratoire'),
    ('TOL_DUP_PT', 'Écart admis entre doublon et parent, par fraction', 0.03, 'fraction (3 points)', 'Proposition ; à valider par le statisticien'),
    ('TOL_DUP_PCI', 'Écart relatif admis entre doublon et parent, PCI', 0.10, 'fraction', 'Proposition ; à valider par le laboratoire'),
    ('STOCK_MAX', 'Durée maximale de stockage avant tri', 24, 'h', 'Proposition ; à valider (dégradation et perte d’eau)'),
    ('LAT_MIN', 'Latitude minimale admise', -5.2, 'degré', 'Contrôle grossier de saisie, province de Kinshasa'),
    ('LAT_MAX', 'Latitude maximale admise', -3.3, 'degré', 'Contrôle grossier de saisie'),
    ('LON_MIN', 'Longitude minimale admise', 15.0, 'degré', 'Contrôle grossier de saisie'),
    ('LON_MAX', 'Longitude maximale admise', 16.6, 'degré', 'Contrôle grossier de saisie'),
    ('CKM', 'Coût de transport', 1.82, 'EUR/km', 'Modèle L1 v0.2, Entrées!D12 ; niveau C'),
    ('PAY', 'Charge utile par rotation', 20, 't', 'Modèle L1 v0.2, Entrées!D13 ; niveau C'),
    ('P_MW', 'Puissance nette de référence', 16, 'MW', 'Modèle L1 v0.2, Entrées!D2'),
    ('ETA', 'Rendement électrique net', 0.20, 'fraction', 'Modèle L1 v0.2, Entrées!D4 ; niveau C'),
    ('DISPO', 'Disponibilité', 0.85, 'fraction', 'Modèle L1 v0.2, Entrées!D5 ; niveau C'),
    ('PCI_L1', 'PCI du résidu retenu dans le L1', 7, 'MJ/kg', 'Modèle L1 v0.2, Entrées!D3 ; niveau C'),
    ('CONV_L1', 'Part du tonnage reçu envoyée en conversion dans le L1', 0.55, 't/t', 'Modèle L1 v0.2, Entrées!D6 ; niveau C'),
    ('LHV_EAU', 'Chaleur de vaporisation par point d’humidité', 0.02443, 'MJ/kg par %', 'Relation usuelle des normes sur les combustibles solides'),
]
for i, (code, lab, val, unit, src) in enumerate(PARAMS, start=2):
    for j, v in enumerate((code, lab, val, unit, src), start=1):
        ws.cell(i, j, v)
    ws.cell(i, 3).fill = INPUT
    name(code, f"'Paramètres'!$C${i}")
    inp(ws, f'C{i}')
for r in range(2, 24):
    ws.cell(r, 3).number_format = '0.00###'
page(ws)

# =========================================================== Accès
ws = table('Accès', ['Commune ou site', 'Strates', 'Base de sondage', 'Autorisation (référence et date)', 'Assurance', 'Responsable HSE',
                     'Secours et repli', 'Accès confirmé', 'Visa', 'Statut'], [18, 12, 30, 28, 11, 20, 26, 12, 14, 12], 11)
for i, c in enumerate(['Maluku', 'Masina', 'Kimbanseke', 'N’djili', 'Limete', 'Gombe', 'Mont-Ngafula'], start=2):
    ws.cell(i, 1, c)
for r in range(2, 13):
    ws[f'J{r}'] = f'=IF(A{r}="","",IF(AND(D{r}<>"",E{r}="Oui",F{r}<>"",G{r}<>"",H{r}="Oui",I{r}<>""),"Prêt","Bloquant"))'
inp(ws, 'A9:A12'); inp(ws, 'B2:I12')
dv(ws, 'E2:E12 H2:H12', f1='"Oui,Non"')
page(ws)

# =========================================================== Balances
ws = table('Balances', ['Date', 'Balance n°', 'Référence étalon', 'Masse étalon kg', 'Lecture kg', 'Écart kg', 'Tolérance kg',
                        'Contrôle', 'Certificat valide jusqu’au', 'Opérateur', 'Visa'], [12, 12, 18, 12, 11, 10, 11, 14, 14, 16, 12], NBAL)
for r in range(2, NBAL + 2):
    ws[f'F{r}'] = f'=IF(COUNT(D{r}:E{r})=2,E{r}-D{r},"")'
    ws[f'H{r}'] = (f'=IF(COUNT(F{r}:G{r})<2,"Attente",IF(AND(ISNUMBER(I{r}),ISNUMBER(A{r}),I{r}<A{r}),"Certificat échu",'
                   f'IF(ABS(F{r})<=G{r},"OK","Isoler")))')
    for col in 'AI':
        ws[f'{col}{r}'].number_format = 'dd/mm/yyyy'
inp(ws, f'A2:E{NBAL+1}'); inp(ws, f'G2:G{NBAL+1}'); inp(ws, f'I2:K{NBAL+1}')
dv(ws, f'A2:A{NBAL+1} I2:I{NBAL+1}', kind='date', f1='46023', f2='47483', op='between', msg='Date attendue entre 2026 et 2029')
dv(ws, f'D2:E{NBAL+1} G2:G{NBAL+1}', kind='decimal', f1='0', f2='10000', op='between', msg='Masse en kg, positive')
page(ws)

# =========================================================== Lots
ws = table('Lots', ['Créneau', 'Type', 'Strate', 'Code terrain unique', 'Parent (contrôle) ou créneau remplacé', 'Commune', 'Date', 'Heure',
                    'Latitude', 'Longitude', 'Adresse et photo', 'Origine codée', 'Mode de collecte', 'Contributeurs (nombre)', 'Météo J',
                    'Météo J-1', 'Stockage avant tri h', 'Balance n°', 'Trieur', 'Superviseur', 'Ticket ou flux', 'Contrôle balance', 'Clé contrôlée'],
           [9, 13, 8, 22, 16, 15, 11, 8, 10, 10, 22, 14, 14, 12, 11, 11, 11, 11, 14, 14, 16, 14, 14], len(SLOTS))
for i, s in enumerate(SLOTS):
    r = R0 + i
    ws[f'A{r}'] = s
    if i < 21:
        ws[f'B{r}'], ws[f'C{r}'] = 'Primaire', STRATES[i // 3]
    elif s.startswith('R'):
        ws[f'B{r}'] = 'Remplacement'
    else:
        ws[f'B{r}'] = 'Contrôle'
        ws[f'C{r}'] = f'=IF(E{r}="","",IFERROR(INDEX(C${R0}:C${RR},MATCH(E{r},A${R0}:A${RR},0)),""))'
    ws[f'V{r}'] = (f'=IF(OR(R{r}="",NOT(ISNUMBER(G{r}))),"Attente",IF(COUNTIFS(Balances!B$2:B${NBAL+1},R{r},Balances!A$2:A${NBAL+1},G{r},'
                   f'Balances!H$2:H${NBAL+1},"Isoler")+COUNTIFS(Balances!B$2:B${NBAL+1},R{r},Balances!A$2:A${NBAL+1},G{r},Balances!H$2:H${NBAL+1},"Certificat échu")>0,"Dérive",'
                   f'IF(COUNTIFS(Balances!B$2:B${NBAL+1},R{r},Balances!A$2:A${NBAL+1},G{r},Balances!H$2:H${NBAL+1},"OK")>0,"OK","Non contrôlée")))')
    ws[f'W{r}'] = (f'=IF(D{r}="","Attente",IF(COUNTIF(D${R0}:D${RN},D{r})>1,"Doublon ID",IF(AND(B{r}<>"Primaire",E{r}=""),"Lien manquant",'
                   f'IF(C{r}="","Strate",IF(OR(NOT(ISNUMBER(G{r})),NOT(ISNUMBER(I{r})),NOT(ISNUMBER(J{r}))),"Incomplet",'
                   f'IF(OR(I{r}<LAT_MIN,I{r}>LAT_MAX,J{r}<LON_MIN,J{r}>LON_MAX),"Coordonnées",'
                   f'IF(AND(ISNUMBER(Q{r}),Q{r}>STOCK_MAX),"Stockage",IF(V{r}<>"OK","Balance","OK"))))))))')
    ws[f'G{r}'].number_format = 'dd/mm/yyyy'
    ws[f'H{r}'].number_format = 'hh:mm'
    for col in 'IJ':
        ws[f'{col}{r}'].number_format = '0.00000'
    for col in 'AB':
        ws[f'{col}{r}'].fill = FIXED
inp(ws, f'C{RP+1}:C{RR}'); inp(ws, f'D{R0}:D{RN}'); inp(ws, f'E{RP+1}:E{RN}'); inp(ws, f'F{R0}:U{RN}')
dv(ws, f'C{RP+1}:C{RR}', f1='"' + ','.join(STRATES) + '"')
dv(ws, f'E{RR+1}:E{RN}', f1='"' + ','.join(PRIM + REMP) + '"')
dv(ws, f'E{RP+1}:E{RR}', f1='"' + ','.join(PRIM) + '"')
dv(ws, f'F{R0}:F{RN}', f1="='Accès'!$A$2:$A$12")
dv(ws, f'G{R0}:G{RN}', kind='date', f1='46023', f2='47483', op='between', msg='Date attendue entre 2026 et 2029')
dv(ws, f'I{R0}:J{RN}', kind='decimal', f1='-90', f2='180', op='between', msg='Degrés décimaux WGS84 (latitude négative au sud)')
dv(ws, f'N{R0}:N{RN} Q{R0}:Q{RN}', kind='decimal', f1='0', f2='10000', op='between', msg='Nombre positif')
page(ws)

# =========================================================== Tri
FR = ['Organiques', 'Papier carton', 'Films', 'Rigides', 'Textiles', 'Bois', 'Verre', 'Métaux', 'Inertes', 'Fines', 'Dangereux', 'Refus pesés']
ws = table('Tri', ['Créneau', 'Strate', 'Brut kg', 'Tare kg', 'Net kg'] + FR +
           ['Somme kg', 'Écart relatif', 'Contrôle', 'Visa', 'Résidu préparé kg', 'Part résiduelle', 'Règle de préparation appliquée'],
           [9, 8, 9, 9, 9] + [10] * 12 + [10, 10, 10, 10, 11, 10, 28], len(SLOTS))
for i, s in enumerate(SLOTS):
    r = R0 + i
    ws[f'A{r}'] = f'=Lots!A{r}'
    ws[f'B{r}'] = f'=IF(Lots!C{r}="","",Lots!C{r})'
    ws[f'E{r}'] = f'=IF(COUNT(C{r}:D{r})=2,C{r}-D{r},"")'
    ws[f'R{r}'] = f'=IF(COUNT(F{r}:Q{r})=12,SUM(F{r}:Q{r}),"")'
    ws[f'S{r}'] = f'=IF(AND(ISNUMBER(R{r}),ISNUMBER(E{r})),IF(E{r}>0,ABS(R{r}-E{r})/E{r},""),"")'
    ws[f'T{r}'] = (f'=IF(COUNT(E{r},R{r},S{r})<3,"Attente",IF(OR(D{r}<0,C{r}<D{r},E{r}<MASSE_MIN,MIN(F{r}:Q{r})<0,S{r}>TOL_BILAN),"Réserve","OK"))')
    ws[f'W{r}'] = f'=IF(AND(T{r}="OK",U{r}="Validé",ISNUMBER(V{r})),IF(AND(V{r}>=0,V{r}<=E{r}),V{r}/E{r},""),"")'
    ws[f'S{r}'].number_format = ws[f'W{r}'].number_format = '0.0%'
    for col in 'AB':
        ws[f'{col}{r}'].fill = FIXED
inp(ws, f'C{R0}:D{RN}'); inp(ws, f'F{R0}:Q{RN}'); inp(ws, f'U{R0}:V{RN}'); inp(ws, f'X{R0}:X{RN}')
dv(ws, f'U{R0}:U{RN}', f1='"Validé,Rejeté"')
dv(ws, f'C{R0}:D{RN} F{R0}:Q{RN} V{R0}:V{RN}', kind='decimal', f1='0', f2='5000', op='between', msg='Masse en kg, positive')
page(ws)

# =========================================================== Bilan
ws = table('Bilan', ['Créneau', 'Entrée kg', 'Conversion kg', 'Matières récupérées kg', 'Refus vers exutoire kg', 'Autres flux kg', 'Écart kg',
                     'Contrôle', 'Justification autres flux', 'Matière vendue kg', 'Preuve de vente', 'Contrôle vente', 'Visa'],
           [9, 10, 11, 13, 13, 11, 9, 11, 26, 11, 20, 11, 10], len(SLOTS))
for i in range(len(SLOTS)):
    r = R0 + i
    ws[f'A{r}'] = f'=Lots!A{r}'
    ws[f'B{r}'] = f'=IF(Tri!T{r}="OK",Tri!E{r},"")'
    ws[f'C{r}'] = f'=IF(ISNUMBER(Tri!V{r}),Tri!V{r},"")'
    ws[f'G{r}'] = f'=IF(COUNT(B{r}:F{r})=5,B{r}-SUM(C{r}:F{r}),"")'
    ws[f'H{r}'] = (f'=IF(NOT(ISNUMBER(G{r})),"Attente",IF(OR(MIN(C{r}:F{r})<0,ABS(G{r})>B{r}*TOL_BILAN,AND(F{r}>0,I{r}="")),"Réserve",'
                   f'IF(M{r}="Validé","OK","À viser")))')
    ws[f'L{r}'] = f'=IF(J{r}="","",IF(OR(NOT(ISNUMBER(D{r})),J{r}>D{r},K{r}=""),"Réserve","OK"))'
inp(ws, f'D{R0}:F{RN}'); inp(ws, f'I{R0}:K{RN}'); inp(ws, f'M{R0}:M{RN}')
dv(ws, f'M{R0}:M{RN}', f1='"Validé,Rejeté"')
page(ws)

# =========================================================== Garde
ws = table('Garde', ['Créneau', 'Échantillon', 'Masse kg', 'Contenant', 'Scellé', 'Prélèvement date et heure', 'Remise date et heure', 'Cédant et visa',
                     'Transporteur', 'Réception date et heure', 'Réceptionnaire et visa', 'État à réception', 'Délai h', 'Réserve', 'Référence pièce',
                     'Contrôle garde', 'Masse à réception kg', 'Perte en transit'], [9, 14, 9, 12, 12, 16, 16, 15, 14, 16, 16, 13, 8, 18, 15, 12, 11, 10], len(SLOTS))
for i in range(len(SLOTS)):
    r = R0 + i
    ws[f'A{r}'] = f'=Lots!A{r}'
    ws[f'M{r}'] = f'=IF(AND(ISNUMBER(F{r}),ISNUMBER(J{r})),ROUND((J{r}-F{r})*24,1),"")'
    ws[f'P{r}'] = (f'=IF(B{r}="","Attente",IF(OR(E{r}="",H{r}="",K{r}="",NOT(ISNUMBER(F{r})),NOT(ISNUMBER(J{r}))),"Incomplet",'
                   f'IF(J{r}<F{r},"Chronologie",IF(L{r}="Conforme","OK",IF(L{r}="","Attente","Réserve")))))')
    ws[f'R{r}'] = f'=IF(AND(ISNUMBER(C{r}),ISNUMBER(Q{r})),IF(C{r}>0,(C{r}-Q{r})/C{r},""),"")'
    ws[f'R{r}'].number_format = '0.0%'
    for col in 'FGJ':
        ws[f'{col}{r}'].number_format = 'dd/mm/yyyy hh:mm'
inp(ws, f'B{R0}:L{RN}'); inp(ws, f'N{R0}:O{RN}'); inp(ws, f'Q{R0}:Q{RN}')
dv(ws, f'L{R0}:L{RN}', f1='"Conforme,Réserve,Non conforme"')
page(ws)

# =========================================================== Labo
ws = table('Labo', ['Créneau', 'Bulletin', 'PCI brut mesuré MJ/kg', 'PCI sec MJ/kg', 'Humidité labo % (brut)', 'Humidité au prélèvement %',
                    'Cendres % sec', 'PCS sec MJ/kg', 'Méthodes', 'Portée 17025 vérifiée', 'Visa', 'PCI brut recalculé', 'Écart de cohérence',
                    'PCI à l’humidité de collecte', 'PCI retenu', 'Base du PCI retenu', 'Contrôle labo', 'Autres analyses et unités'],
           [9, 14, 11, 10, 11, 12, 10, 10, 18, 11, 10, 11, 11, 12, 10, 18, 12, 26], len(SLOTS))
for i in range(len(SLOTS)):
    r = R0 + i
    ws[f'A{r}'] = f'=Lots!A{r}'
    ws[f'L{r}'] = f'=IF(AND(ISNUMBER(D{r}),ISNUMBER(E{r})),D{r}*(1-E{r}/100)-LHV_EAU*E{r},"")'
    ws[f'M{r}'] = f'=IF(AND(ISNUMBER(C{r}),ISNUMBER(L{r})),C{r}-L{r},"")'
    ws[f'N{r}'] = f'=IF(AND(ISNUMBER(D{r}),ISNUMBER(F{r})),D{r}*(1-F{r}/100)-LHV_EAU*F{r},"")'
    ws[f'Q{r}'] = (f'=IF(OR(B{r}="",NOT(ISNUMBER(D{r}))),"Attente",IF(OR(J{r}<>"Oui",K{r}<>"Validé"),"À viser",'
                   f'IF(AND(ISNUMBER(M{r}),ABS(N(M{r}))>TOL_PCI),"Incohérence","OK")))')
    ws[f'O{r}'] = f'=IF(Q{r}<>"OK","",IF(ISNUMBER(N{r}),N{r},IF(ISNUMBER(C{r}),C{r},"")))'
    ws[f'P{r}'] = f'=IF(O{r}="","",IF(ISNUMBER(N{r}),"Humidité de collecte","Humidité labo, réserve"))'
    for col in 'LMNO':
        ws[f'{col}{r}'].number_format = '0.00'
inp(ws, f'B{R0}:K{RN}'); inp(ws, f'R{R0}:R{RN}')
dv(ws, f'J{R0}:J{RN}', f1='"Oui,Non"')
dv(ws, f'K{R0}:K{RN}', f1='"Validé,Rejeté"')
dv(ws, f'C{R0}:D{RN} H{R0}:H{RN}', kind='decimal', f1='-5', f2='45', op='between', msg='MJ/kg entre -5 et 45')
dv(ws, f'E{R0}:G{RN}', kind='decimal', f1='0', f2='100', op='between', msg='Pourcentage entre 0 et 100')
page(ws)

# =========================================================== Analyse (primaires et remplacements)
NA = RR  # dernière ligne d'analyse
ws = table('Analyse', ['Créneau', 'Strate', 'Admissibilité', 'Organique', 'Plastiques', 'Fines', 'Inertes', 'PCI retenu MJ/kg',
                       'Net kg (lots avec résidu)', 'Résidu kg', 'Part résiduelle', 'PCI × résidu', 'Résidu avec PCI kg', 'Note',
                       '', '', '', '', '', 'Organique²', 'Plastiques²', 'Fines²', 'Inertes²', 'PCI²'],
           [9, 8, 13, 10, 10, 10, 10, 11, 12, 10, 10, 11, 12, 30, 2, 2, 2, 2, 2, 10, 10, 10, 10, 10], NA - 1)
for r in range(R0, NA + 1):
    ws[f'A{r}'] = f'=Lots!A{r}'
    ws[f'B{r}'] = f'=IF(Lots!C{r}="","",Lots!C{r})'
    ws[f'C{r}'] = (f'=IF(COUNTIF(Lots!E${RP+1}:E${RR},A{r})>0,"Remplacé",IF(Lots!D{r}="","Attente",'
                   f'IF(AND(Lots!W{r}="OK",Tri!T{r}="OK",Tri!U{r}="Validé"),"OK","Exclu")))')
    ws[f'D{r}'] = f'=IF(C{r}="OK",Tri!F{r}/Tri!E{r},"")'
    ws[f'E{r}'] = f'=IF(C{r}="OK",(Tri!H{r}+Tri!I{r})/Tri!E{r},"")'
    ws[f'F{r}'] = f'=IF(C{r}="OK",Tri!O{r}/Tri!E{r},"")'
    ws[f'G{r}'] = f'=IF(C{r}="OK",Tri!N{r}/Tri!E{r},"")'
    ws[f'H{r}'] = f'=IF(AND(C{r}="OK",Garde!P{r}="OK",ISNUMBER(Labo!O{r})),Labo!O{r},"")'
    ws[f'J{r}'] = f'=IF(AND(C{r}="OK",ISNUMBER(Tri!W{r})),Tri!V{r},"")'
    ws[f'I{r}'] = f'=IF(ISNUMBER(J{r}),Tri!E{r},"")'
    ws[f'K{r}'] = f'=IF(ISNUMBER(J{r}),J{r}/I{r},"")'
    ws[f'L{r}'] = f'=IF(AND(ISNUMBER(H{r}),ISNUMBER(J{r})),H{r}*J{r},"")'
    ws[f'M{r}'] = f'=IF(AND(ISNUMBER(H{r}),ISNUMBER(J{r})),J{r},"")'
    for _, c, sq in INDIC:
        ws[f'{sq}{r}'] = f'=IF(ISNUMBER({c}{r}),{c}{r}^2,"")'
    for col in 'DEFGK':
        ws[f'{col}{r}'].number_format = '0.0%'
    for col in 'HL':
        ws[f'{col}{r}'].number_format = '0.00'
inp(ws, f'N{R0}:N{NA}')
for col in 'OPQRS':
    ws.column_dimensions[col].hidden = True
page(ws)

# =========================================================== Doublons
ws = table('Doublons', ['Contrôle', 'Parent', 'Parent admis', 'Écart organique (points)', 'Écart plastiques', 'Écart fines', 'Écart inertes',
                        'PCI contrôle', 'PCI parent', 'Écart PCI relatif', 'Contrôle', 'Commentaire du statisticien'],
           [10, 9, 11, 13, 11, 10, 10, 10, 10, 11, 14, 34], 3)
AR = f'Analyse!$A${R0}:$A${NA}'
for k, r in enumerate((2, 3, 4)):
    lr = RR + 1 + k  # ligne du contrôle dans Lots, Tri, Labo
    ws[f'A{r}'] = f'=Lots!A{lr}'
    ws[f'B{r}'] = f'=IF(Lots!E{lr}="","",Lots!E{lr})'
    ws[f'C{r}'] = f'=IF(B{r}="","",IFERROR(INDEX(Analyse!$C${R0}:$C${NA},MATCH(B{r},{AR},0)),""))'
    ok = f'AND(C{r}="OK",Tri!T{lr}="OK",Tri!U{lr}="Validé")'
    for col, num, acol in (('D', f'Tri!F{lr}', 'D'), ('E', f'(Tri!H{lr}+Tri!I{lr})', 'E'), ('F', f'Tri!O{lr}', 'F'), ('G', f'Tri!N{lr}', 'G')):
        ws[f'{col}{r}'] = f'=IF({ok},{num}/Tri!E{lr}-INDEX(Analyse!${acol}${R0}:${acol}${NA},MATCH(B{r},{AR},0)),"")'
        ws[f'{col}{r}'].number_format = '+0.0%;-0.0%'
    ws[f'H{r}'] = f'=IF(AND(Garde!P{lr}="OK",ISNUMBER(Labo!O{lr})),Labo!O{lr},"")'
    ws[f'I{r}'] = f'=IF(B{r}="","",IFERROR(INDEX(Analyse!$H${R0}:$H${NA},MATCH(B{r},{AR},0)),""))'
    ws[f'J{r}'] = f'=IF(AND(ISNUMBER(H{r}),ISNUMBER(I{r})),IF(I{r}<>0,(H{r}-I{r})/I{r},""),"")'
    ws[f'J{r}'].number_format = '+0.0%;-0.0%'
    ws[f'K{r}'] = (f'=IF(COUNT(D{r}:G{r})<4,"Attente",IF(OR(MAX(ABS(D{r}),ABS(E{r}),ABS(F{r}),ABS(G{r}))>TOL_DUP_PT,'
                   f'AND(ISNUMBER(J{r}),ABS(N(J{r}))>TOL_DUP_PCI)),"Hors tolérance",IF(ISNUMBER(J{r}),"OK","OK tri, PCI attendu")))')
inp(ws, 'L2:L4')
page(ws)

# =========================================================== Effectifs
ws = table('Effectifs', ['Strate', 'Indicateur', 'n valide', 'Moyenne', 'Écart type', 'Coefficient de variation', 't (ddl du pilote)',
                         'n prudent (ddl du pilote)', 'n0 (loi normale)', 'n1', 'n2', 'n itératif', 'Minimum V4.1 par saison', 'n proposé', 'Statut'],
           [8, 12, 9, 10, 10, 12, 11, 13, 11, 8, 8, 11, 13, 11, 12], 35)
SA, row = f'Analyse!$B${R0}:$B${NA}', 2
EFF = {}
for s in STRATES:
    for lab, c, sq in INDIC:
        r = row
        EFF[(s, lab)] = r
        rng, rsq = f'Analyse!${c}${R0}:${c}${NA}', f'Analyse!${sq}${R0}:${sq}${NA}'
        ws[f'A{r}'], ws[f'B{r}'] = s, lab
        ws[f'C{r}'] = f'=COUNTIFS({SA},A{r},{rng},">-1E+300")'
        ws[f'D{r}'] = f'=IF(C{r}<3,"",SUMIFS({rng},{SA},A{r})/C{r})'
        ws[f'E{r}'] = f'=IF(C{r}<3,"",SQRT(MAX(0,(SUMIFS({rsq},{SA},A{r})-C{r}*D{r}^2)/(C{r}-1))))'
        ws[f'F{r}'] = f'=IF(OR(C{r}<3,N(D{r})<=0),"",E{r}/D{r})'
        ws[f'G{r}'] = f'=IF(C{r}<3,"",TINV(ALPHA,C{r}-1))'
        ok = f'AND(ISNUMBER(F{r}),N(F{r})>0)'
        ws[f'H{r}'] = f'=IF({ok},ROUNDUP((G{r}*F{r}/PREC)^2,0),"")'
        ws[f'I{r}'] = f'=IF({ok},ROUNDUP((NORMSINV(1-ALPHA/2)*F{r}/PREC)^2,0),"")'
        ws[f'J{r}'] = f'=IF({ok},ROUNDUP((TINV(ALPHA,MAX(I{r}-1,1))*F{r}/PREC)^2,0),"")'
        ws[f'K{r}'] = f'=IF({ok},ROUNDUP((TINV(ALPHA,MAX(J{r}-1,1))*F{r}/PREC)^2,0),"")'
        ws[f'L{r}'] = f'=IF({ok},ROUNDUP((TINV(ALPHA,MAX(K{r}-1,1))*F{r}/PREC)^2,0),"")'
        ws[f'M{r}'] = '=MIN_COMP' if lab == 'PCI' else '=MIN_TRI'
        ws[f'N{r}'] = f'=IF(ISNUMBER(L{r}),MAX(M{r},L{r}),"En attente")'
        ws[f'O{r}'] = f'=IF(C{r}<3,"Moins de 3 lots",IF({ok},"Calculé","À revoir"))'
        for col in 'DE':
            ws[f'{col}{r}'].number_format = '0.00' if lab == 'PCI' else '0.0%'
        ws[f'F{r}'].number_format = '0.00'
        ws[f'G{r}'].number_format = '0.000'
        row += 1
page(ws)

# =========================================================== Pondération
ws = wb.create_sheet('Pondération')
ws['A1'] = 'Précision à l’échelle de la ville (moyenne stratifiée) et répartition de Neyman'
ws['A1'].font = TITLE
ws['A2'] = ('Poids : part de chaque strate dans le tonnage qui serait livré au site, et non dans la population. S6 (flux déjà collectés) '
            'recoupe S1 à S5 : son poids est nul par défaut et la strate sert de contrôle croisé. Les poids doivent totaliser 1 et être sourcés.')
ws['A2'].alignment = Alignment(wrap_text=True)
ws.merge_cells('A2:R2')
ws.row_dimensions[2].height = 30
hdr = ['Strate', 'Poids', 'Source du poids'] + [f'Moyenne {l}' for l, _, _ in INDIC] + [f'Écart type {l}' for l, _, _ in INDIC] + [f'n {l}' for l, _, _ in INDIC]
for j, h in enumerate(hdr, start=1):
    c = ws.cell(4, j, h)
    c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical='center'), BOX
W_ROWS = list(range(5, 12))
for k, s in enumerate(STRATES):
    r = W_ROWS[k]
    ws[f'A{r}'] = s
    ws[f'B{r}'] = 0 if s == 'S6' else None
    for j, (lab, _, _) in enumerate(INDIC):
        er = EFF[(s, lab)]
        ws.cell(r, 4 + j, f'=N(Effectifs!D{er})')
        ws.cell(r, 9 + j, f'=N(Effectifs!E{er})')
        ws.cell(r, 14 + j, f'=Effectifs!C{er}')
    for col in range(1, 19):
        c = ws.cell(r, col)
        c.border, c.font = BOX, BOLD if col == 1 else BODY
        c.fill = INPUT if col in (2, 3) else (ROW1 if r % 2 else ROW2)
inp(ws, 'B5:C11')
ws['A12'], ws['B12'] = 'Total', '=SUM(B5:B11)'
ws['C12'] = '=IF(ABS(B12-1)<0.0005,"Poids complets","Poids à compléter (total ≠ 1)")'
for c in ws[12][:3]:
    c.font, c.fill, c.border = BOLD, FIXED, BOX
hdr2 = ['Indicateur', 'Prêt', 'Moyenne ville', 'Erreur type', 'Précision relative obtenue (90 %)', 'Somme W × s', 'n total Neyman par saison',
        'Statut']
for j, h in enumerate(hdr2, start=1):
    c = ws.cell(14, j, h)
    c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical='center'), BOX
RES = {}
for j, (lab, _, _) in enumerate(INDIC):
    r = 15 + j
    RES[lab] = r
    mc, sc, nc = L(4 + j), L(9 + j), L(14 + j)
    W5, M5, S5, N5 = '$B$5:$B$11', f'${mc}$5:${mc}$11', f'${sc}$5:${sc}$11', f'${nc}$5:${nc}$11'
    ws[f'A{r}'] = lab
    ws[f'B{r}'] = f'=IF(AND(ABS($B$12-1)<0.0005,SUMPRODUCT(({W5}>0)*({N5}<3))=0),"Oui","Non")'
    ws[f'C{r}'] = f'=IF(B{r}="Oui",SUMPRODUCT({W5},{M5}),"")'
    ws[f'D{r}'] = f'=IF(B{r}="Oui",SQRT(SUMPRODUCT({W5}^2,{S5}^2/(({N5}<3)+{N5}))),"")'
    ws[f'E{r}'] = f'=IF(AND(B{r}="Oui",N(C{r})>0),NORMSINV(1-ALPHA/2)*D{r}/C{r},"")'
    ws[f'F{r}'] = f'=IF(B{r}="Oui",SUMPRODUCT({W5},{S5}),"")'
    ws[f'G{r}'] = f'=IF(AND(B{r}="Oui",N(C{r})>0),ROUNDUP((NORMSINV(1-ALPHA/2)*F{r}/(PREC*C{r}))^2,0),"")'
    ws[f'H{r}'] = f'=IF(B{r}<>"Oui","En attente des poids ou des lots",IF(E{r}<=PREC,"Précision atteinte","Effectif à augmenter"))'
    for col in 'CDF':
        ws[f'{col}{r}'].number_format = '0.00' if lab == 'PCI' else '0.0%'
    ws[f'E{r}'].number_format = '0.0%'
    for col in range(1, 9):
        c = ws.cell(r, col)
        c.border, c.font = BOX, BOLD if col == 1 else BODY
        c.fill = ROW1 if r % 2 else ROW2
hdr3 = ['Strate', 'Organique', 'Plastiques', 'Fines', 'Inertes', 'Composites (PCI)', 'Tris proposés (approche ville)', 'Composites proposés']
for j, h in enumerate(hdr3, start=1):
    c = ws.cell(22, j, h)
    c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical='center'), BOX
ALLOC = {}
for k, s in enumerate(STRATES):
    r, wr = 23 + k, W_ROWS[k]
    ALLOC[s] = r
    ws[f'A{r}'] = s
    for j, (lab, _, _) in enumerate(INDIC):
        rr, sc = RES[lab], L(9 + j)
        ws.cell(r, 2 + j, f'=IF(AND(ISNUMBER($G${rr}),N($F${rr})>0),ROUNDUP($G${rr}*$B${wr}*{sc}{wr}/$F${rr},0),"")')
    ws[f'G{r}'] = f'=IF(COUNT(B{r}:E{r})=4,IF($B${wr}>0,MAX(MIN_TRI,B{r},C{r},D{r},E{r}),MIN_TRI),"En attente")'
    ws[f'H{r}'] = f'=IF(ISNUMBER(F{r}),IF($B${wr}>0,MAX(MIN_COMP,F{r}),MIN_COMP),"En attente")'
    for col in range(1, 9):
        c = ws.cell(r, col)
        c.border, c.font = BOX, BOLD if col == 1 else BODY
        c.fill = ROW1 if r % 2 else ROW2
ws['A31'] = ('Lecture : la répartition de Neyman place plus de lots là où la strate pèse lourd et varie beaucoup. '
             'Une strate de poids nul garde le minimum des TdR. Le résultat suppose des lots indépendants et des poids exacts ; le statisticien vérifie l’effet de grappe.')
ws['A31'].alignment = Alignment(wrap_text=True)
ws.merge_cells('A31:R31')
ws.row_dimensions[31].height = 30
for col, w in zip('ABCDEFGHIJKLMNOPQR', [12, 10, 26, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 8, 8, 8, 8, 8]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = 'B5'
page(ws)

# =========================================================== Plan
ws = table('Plan', ['Strate', 'Tris par saison, approche strate', 'Composites, approche strate', 'Tris par saison, approche ville',
                    'Composites, approche ville', 'Minimum V4.1 (tris / composites)', 'Approche retenue', 'Tris retenus par saison',
                    'Composites retenus par saison', 'Justification et visa du statisticien'], [8, 15, 14, 15, 14, 15, 16, 14, 14, 40], 8)
for k, s in enumerate(STRATES):
    r = 2 + k
    rows = [EFF[(s, l)] for l, _, _ in INDIC[:4]]
    ws[f'A{r}'] = s
    ws[f'B{r}'] = '=IF(COUNT(' + ','.join(f'Effectifs!N{x}' for x in rows) + ')=4,MAX(' + ','.join(f'Effectifs!N{x}' for x in rows) + '),"En attente")'
    ws[f'C{r}'] = f'=Effectifs!N{EFF[(s, "PCI")]}'
    ws[f'D{r}'] = f"='Pondération'!G{ALLOC[s]}"
    ws[f'E{r}'] = f"='Pondération'!H{ALLOC[s]}"
    ws[f'F{r}'] = '=MIN_TRI&" / "&MIN_COMP'
ws['A9'] = 'Total'
for col in 'BCDEHI':
    ws[f'{col}9'] = f'=IF(COUNT({col}2:{col}8)=7,SUM({col}2:{col}8),"En attente")'
for c in ws[9]:
    c.fill, c.font = FIXED, BOLD
inp(ws, 'G2:J8')
dv(ws, 'G2:G8', f1='"Approche strate,Approche ville,Autre"')
page(ws)

# =========================================================== Flux
ws = table('Flux', ['Code mouvement', 'Date et heure', 'Origine', 'Producteur codé', 'Strate', 'Circuit', 'Site', 'Brut kg', 'Tare kg', 'Net kg',
                    'Ticket', 'Mouvement amont', 'Destination', 'Distance aller km', 'Durée min', 'Observations', 'Contrôle'],
           [14, 15, 14, 13, 8, 12, 12, 9, 9, 9, 12, 14, 14, 10, 9, 22, 13], NFLUX)
for r in range(2, NFLUX + 2):
    ws[f'J{r}'] = f'=IF(COUNT(H{r}:I{r})<2,"",IF(OR(H{r}<I{r},I{r}<0),"Erreur",H{r}-I{r}))'
    ws[f'Q{r}'] = (f'=IF(A{r}="","",IF(COUNTIF(A$2:A${NFLUX+1},A{r})>1,"Doublon code",IF(NOT(ISNUMBER(J{r})),"Pesée",'
                   f'IF(K{r}="","Sans ticket",IF(COUNTIF(K$2:K${NFLUX+1},K{r})>1,"Ticket répété","OK")))))')
    ws[f'B{r}'].number_format = 'dd/mm/yyyy hh:mm'
inp(ws, f'A2:I{NFLUX+1}'); inp(ws, f'K2:P{NFLUX+1}')
dv(ws, f'E2:E{NFLUX+1}', f1='"' + ','.join(STRATES) + '"')
dv(ws, f'H2:I{NFLUX+1} N2:O{NFLUX+1}', kind='decimal', f1='0', f2='100000', op='between', msg='Valeur positive')
page(ws)

# =========================================================== Disponibilité
ws = table('Disponibilité', ['Ticket', 'Origine (Flux)', 'Masse nette t (Flux)', 'Déjà compté ailleurs ?', 'Engagement envers un tiers',
                             'Droit documenté ?', 'Pièce', 'Admissible t', 'Coût de collecte EUR', 'Distance aller km (Flux)',
                             'Coût du trajet aller-retour EUR', 'Coût du trajet EUR/t', 'Payeur'],
           [13, 15, 11, 12, 15, 11, 18, 11, 12, 12, 13, 11, 18], NFLUX)
FK, FJ = f'Flux!$K$2:$K${NFLUX+1}', f'Flux!$J$2:$J${NFLUX+1}'
for r in range(2, NFLUX + 2):
    m = f'MATCH(A{r},{FK},0)'
    ws[f'B{r}'] = f'=IF(A{r}="","",IFERROR(INDEX(Flux!$C$2:$C${NFLUX+1},{m})&"",""))'
    ws[f'C{r}'] = f'=IF(A{r}="","",IFERROR(IF(ISNUMBER(INDEX({FJ},{m})),INDEX({FJ},{m})/1000,""),""))'
    ws[f'H{r}'] = (f'=IF(AND(ISNUMBER(C{r}),D{r}="Non",E{r}="Libre",F{r}="Oui",G{r}<>"",COUNTIF(A$2:A${NFLUX+1},A{r})=1,'
                   f'IFERROR(INDEX(Flux!$Q$2:$Q${NFLUX+1},{m}),"")="OK"),C{r},"")')
    ws[f'J{r}'] = f'=IF(A{r}="","",IFERROR(IF(ISNUMBER(INDEX(Flux!$N$2:$N${NFLUX+1},{m})),INDEX(Flux!$N$2:$N${NFLUX+1},{m}),""),""))'
    ws[f'K{r}'] = f'=IF(ISNUMBER(J{r}),2*J{r}*CKM,"")'
    ws[f'L{r}'] = f'=IF(AND(ISNUMBER(K{r}),ISNUMBER(C{r})),IF(C{r}>0,K{r}/C{r},""),"")'
    for col in 'CH':
        ws[f'{col}{r}'].number_format = '0.000'
    for col in 'KL':
        ws[f'{col}{r}'].number_format = '0.00'
inp(ws, f'A2:A{NFLUX+1}'); inp(ws, f'D2:G{NFLUX+1}'); inp(ws, f'I2:I{NFLUX+1}'); inp(ws, f'M2:M{NFLUX+1}')
dv(ws, f'D2:D{NFLUX+1} F2:F{NFLUX+1}', f1='"Oui,Non"')
dv(ws, f'E2:E{NFLUX+1}', f1='"Libre,Kin la Belle,Autre,Inconnu"')
page(ws)

# =========================================================== Réserves
ws = table('Réserves', ['N°', 'Date', 'Lot ou pièce', 'Écart constaté', 'Incidence sur les résultats', 'Sensibilité à produire', 'Correction',
                        'Pilote', 'Échéance', 'Statut', 'Preuve de levée', 'Visa'], [8, 11, 14, 28, 24, 20, 24, 14, 11, 10, 20, 10], 40)
for r in range(2, 42):
    ws[f'A{r}'] = f'R-{r-1:02d}'
    for col in 'BI':
        ws[f'{col}{r}'].number_format = 'dd/mm/yyyy'
inp(ws, 'B2:L41')
dv(ws, 'J2:J41', f1='"Ouverte,Levée,Sans objet"')
page(ws)

# =========================================================== Synthèse
ws = wb.create_sheet('Synthèse', 1)
ws['A1'] = 'Synthèse de la campagne pilote'
ws['A1'].font = TITLE
ws['A2'] = ('Valeurs calculées à partir des seules saisies visées. Tant que le statisticien n’a pas visé le plan, aucune valeur de cette feuille '
            'ne remplace une hypothèse du L1.')
ws['A2'].alignment = Alignment(wrap_text=True)
ws.merge_cells('A2:I2')
ws.row_dimensions[2].height = 30


def head(r, cols):
    for j, h in enumerate(cols, start=1):
        c = ws.cell(r, j, h)
        c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical='center'), BOX


def body(r, n):
    for j in range(1, n + 1):
        c = ws.cell(r, j)
        c.border, c.font = BOX, BOLD if j == 1 else BODY
        c.fill = ROW1 if r % 2 else ROW2
        c.alignment = WRAP


ws['A4'] = 'Avancement et résultats par strate'
ws['A4'].font = SUB
head(5, ['Strate', 'Lots prévus', 'Lots saisis', 'Tris admis', 'PCI validés', 'Part résiduelle (somme des résidus / somme des entrées)',
         'PCI pondéré par le résidu MJ/kg', 'Organique moyen', 'Remplacements'])
LA = f'Analyse!$B${R0}:$B${NA}'
for k, s in enumerate(STRATES):
    r = 6 + k
    ws[f'A{r}'] = s
    ws[f'B{r}'] = f'=COUNTIFS(Lots!$C${R0}:$C${RP},A{r})'
    ws[f'C{r}'] = f'=COUNTIFS(Lots!$C${R0}:$C${RR},A{r},Lots!$D${R0}:$D${RR},"<>")'
    ws[f'D{r}'] = f'=COUNTIFS({LA},A{r},Analyse!$C${R0}:$C${NA},"OK")'
    ws[f'E{r}'] = f'=COUNTIFS({LA},A{r},Analyse!$H${R0}:$H${NA},">-1E+300")'
    ws[f'F{r}'] = f'=IF(SUMIFS(Analyse!$I${R0}:$I${NA},{LA},A{r})>0,SUMIFS(Analyse!$J${R0}:$J${NA},{LA},A{r})/SUMIFS(Analyse!$I${R0}:$I${NA},{LA},A{r}),"")'
    ws[f'G{r}'] = f'=IF(SUMIFS(Analyse!$M${R0}:$M${NA},{LA},A{r})>0,SUMIFS(Analyse!$L${R0}:$L${NA},{LA},A{r})/SUMIFS(Analyse!$M${R0}:$M${NA},{LA},A{r}),"")'
    ws[f'H{r}'] = f'=IF(Effectifs!D{EFF[(s, "Organique")]}="","",Effectifs!D{EFF[(s, "Organique")]})'
    ws[f'I{r}'] = f'=COUNTIFS(Lots!$C${RP+1}:$C${RR},A{r},Lots!$D${RP+1}:$D${RR},"<>")'
    body(r, 9)
    ws[f'F{r}'].number_format = ws[f'H{r}'].number_format = '0.0%'
    ws[f'G{r}'].number_format = '0.00'
r = 13
ws[f'A{r}'] = 'Ensemble'
for col in 'BCDEI':
    ws[f'{col}{r}'] = f'=SUM({col}6:{col}12)'
ws[f'F{r}'] = f'=IF(SUM(Analyse!$I${R0}:$I${NA})>0,SUM(Analyse!$J${R0}:$J${NA})/SUM(Analyse!$I${R0}:$I${NA}),"")'
ws[f'G{r}'] = f'=IF(SUM(Analyse!$M${R0}:$M${NA})>0,SUM(Analyse!$L${R0}:$L${NA})/SUM(Analyse!$M${R0}:$M${NA}),"")'
body(r, 9)
for c in ws[r][:9]:
    c.fill, c.font = FIXED, BOLD
ws[f'F{r}'].number_format = '0.0%'
ws[f'G{r}'].number_format = '0.00'

ws['A15'] = 'Contrôles qualité'
ws['A15'].font = SUB
head(16, ['Contrôle', 'Nombre', 'Lecture'])
QC = [
    ('Balances à isoler ou certificats échus', f'=COUNTIF(Balances!H2:H{NBAL+1},"Isoler")+COUNTIF(Balances!H2:H{NBAL+1},"Certificat échu")', 'Isoler les pesées depuis le dernier contrôle valide'),
    ('Lots dont la clé n’est pas OK (hors attente)', f'=COUNTA(Lots!D{R0}:D{RN})-COUNTIF(Lots!W{R0}:W{RN},"OK")', 'Voir la colonne Clé contrôlée'),
    ('Tris en réserve', f'=COUNTIF(Tri!T{R0}:T{RN},"Réserve")', 'Bilan massique, masse minimale ou valeur négative'),
    ('Bilans de destination en réserve', f'=COUNTIF(Bilan!H{R0}:H{RN},"Réserve")+COUNTIF(Bilan!L{R0}:L{RN},"Réserve")', 'Écart, autres flux non justifiés ou vente sans preuve'),
    ('Chaînes de garde incomplètes ou non conformes', f'=COUNTIF(Garde!P{R0}:P{RN},"Incomplet")+COUNTIF(Garde!P{R0}:P{RN},"Réserve")+COUNTIF(Garde!P{R0}:P{RN},"Chronologie")', 'Le résultat d’analyse ne peut pas être utilisé'),
    ('Bulletins incohérents (PCI brut, sec et humidité)', f'=COUNTIF(Labo!Q{R0}:Q{RN},"Incohérence")', 'Interroger le laboratoire'),
    ('Contrôles hors tolérance', '=COUNTIF(Doublons!K2:K4,"Hors tolérance")', 'Revoir la méthode de tri ou d’analyse'),
    ('PCI retenus sans humidité de collecte', f'=COUNTIF(Labo!P{R0}:P{RN},"Humidité labo, réserve")', 'Perte d’eau possible avant l’analyse'),
    ('Tickets admissibles / tickets saisis', f'=COUNT(\'Disponibilité\'!H2:H{NFLUX+1})&" / "&COUNTA(\'Disponibilité\'!A2:A{NFLUX+1})', 'Seuls les tickets libres, uniques et documentés comptent'),
    ('Réserves ouvertes', '=COUNTIF(\'Réserves\'!J2:J41,"Ouverte")', 'À lever ou à reporter dans le rapport'),
]
for k, (a, f, note) in enumerate(QC):
    r = 17 + k
    ws[f'A{r}'], ws[f'B{r}'], ws[f'C{r}'] = a, f, note
    body(r, 3)

ws['A28'] = 'Comparaison avec les hypothèses du L1 (indication, sans extrapolation)'
ws['A28'].font = SUB
head(29, ['Indicateur', 'Hypothèse L1', 'Pilote, lots admis', 'Pilote, moyenne ville pondérée', 'Lecture'])
rows = [
    ('PCI du résidu MJ/kg', '=PCI_L1', '=G13', f"=IF(ISNUMBER('Pondération'!C{RES['PCI']}),'Pondération'!C{RES['PCI']},\"\")",
     'Le L1 suppose 7 MJ/kg ; sous 6 MJ/kg le scénario B devient fortement déficitaire'),
    ('Part du tonnage reçu envoyée en conversion', '=CONV_L1', '=F13', '',
     'Le pilote mesure une fraction résiduelle selon une règle de préparation déclarée ; la part réellement convertible dépend du procédé'),
    ('Tonnage à recevoir pour 16 MW, t/an', '=ROUND(P_MW*8760*DISPO*3.6/(PCI_L1*ETA*CONV_L1),-3)',
     '=IF(AND(ISNUMBER(F13),ISNUMBER(G13)),IF(F13*G13>0,ROUND(P_MW*8760*DISPO*3.6/(G13*ETA*F13),-3),""),"")', '',
     'Recalcul avec les seules valeurs du pilote, rendement et disponibilité du L1 inchangés ; non représentatif avant visa'),
    ('Tickets admissibles, t (échantillon)', '', f"=SUM('Disponibilité'!H2:H{NFLUX+1})", '',
     'Tonnage d’un échantillon de tickets : ce n’est pas un tonnage annuel disponible'),
    ('Coût moyen du trajet, EUR/t', '=ROUND(2*60*CKM/PAY,2)',
     f"=IF(SUMPRODUCT(ISNUMBER('Disponibilité'!K2:K{NFLUX+1})*ISNUMBER('Disponibilité'!C2:C{NFLUX+1}))=0,\"\",SUMIFS('Disponibilité'!K2:K{NFLUX+1},'Disponibilité'!C2:C{NFLUX+1},\">0\")/SUMIFS('Disponibilité'!C2:C{NFLUX+1},'Disponibilité'!K2:K{NFLUX+1},\">-1E+300\"))", '',
     'Le L1 suppose 60 km aller, 1,82 EUR/km et 20 t par rotation'),
]
for k, vals in enumerate(rows):
    r = 30 + k
    for j, v in enumerate(vals, start=1):
        ws.cell(r, j, v)
    body(r, 5)
ws['B30'].number_format = ws['C30'].number_format = ws['D30'].number_format = '0.00'
ws['B31'].number_format = ws['C31'].number_format = '0.0%'
ws['B32'].number_format = ws['C32'].number_format = '#,##0'
ws['C33'].number_format = '#,##0.0'
ws['B34'].number_format = ws['C34'].number_format = '0.00'
for col, w in zip('ABCDEFGHI', [40, 13, 16, 16, 18, 22, 16, 13, 14]):
    ws.column_dimensions[col].width = w
ws.column_dimensions['C'].width = 16
ws.column_dimensions['E'].width = 60
page(ws)

# =========================================================== Versions
ws = table('Versions', ['Version', 'Date', 'Objet', 'Auteur', 'Visa'], [10, 14, 90, 16, 12], 3)
ws['A2'], ws['B2'], ws['C2'] = '0.1', '17/12/2026', 'Première version des registres du pilote'
ws['A3'], ws['B3'], ws['C3'] = '0.2', '17/12/2026', ('Revue : effectifs itératifs et approche ville, doublons, contrôle des balances, cohérence du PCI, '
                                                       'liens Flux-Disponibilité, synthèse et comparaison au L1, listes, protection')
ws['D2'] = ws['D3'] = 'VIPRO S.A'
inp(ws, 'A4:E4'); inp(ws, 'E2:E3')
page(ws)

# =========================================================== Saisie : couleur et protection
for title, ranges in INPUTS.items():
    ws = wb[title]
    for rng in ranges:
        cells = ws[rng]
        if not isinstance(cells, tuple):
            cells = ((cells,),)
        elif cells and not isinstance(cells[0], tuple):
            cells = (cells,)
        for row in cells:
            for c in row:
                c.fill = INPUT
                c.protection = Protection(locked=False)
for ws in wb.worksheets:
    if ws.title != 'Lisez-moi':
        ws.protection.sheet = True
        ws.protection.formatColumns = False
        ws.protection.formatRows = False
        ws.protection.autoFilter = False
        ws.protection.sort = True

order = ['Lisez-moi', 'Synthèse', 'Paramètres', 'Accès', 'Balances', 'Lots', 'Tri', 'Bilan', 'Garde', 'Labo', 'Flux', 'Disponibilité',
         'Analyse', 'Doublons', 'Effectifs', 'Pondération', 'Plan', 'Réserves', 'Versions']
wb._sheets = [wb[t] for t in order]
for t in ('Analyse', 'Doublons', 'Effectifs', 'Pondération', 'Plan', 'Synthèse'):
    wb[t].sheet_properties.tabColor = TEAL
for t in ('Accès', 'Balances', 'Lots', 'Tri', 'Bilan', 'Garde', 'Labo', 'Flux', 'Disponibilité', 'Réserves'):
    wb[t].sheet_properties.tabColor = 'E0B000'
wb.active = 0
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print('écrit', OUT)
