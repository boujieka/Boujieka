"""Modèle de préfaisabilité du livrable L1 (version 0.2), en euros, avec coûts d'élimination,
collecte, investissement proportionnel au tonnage, scénario A comparatif et sensibilités."""
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'docs' / 'Kia_Mona_II_L1_Modele_v0.2.xlsx'
SRC_V01 = Path(sys.argv[2]) if len(sys.argv) > 2 else None  # classeur v0.1, pour reprendre zones, sites et preuves

NAVY, TEAL = '14344B', '007369'
HEAD = Font(name='Calibri', size=10, bold=True, color='FFFFFF')
BODY = Font(name='Calibri', size=10)
BOLD = Font(name='Calibri', size=10, bold=True)
FILL = PatternFill('solid', fgColor=NAVY)
ROW1 = PatternFill('solid', fgColor='E9F2F2')
ROW2 = PatternFill('solid', fgColor='F6F8FA')
INPUT = PatternFill('solid', fgColor='FFF4CC')
WHITE = Side(style='thin', color='FFFFFF')
BOX = Border(left=WHITE, right=WHITE, top=WHITE, bottom=WHITE)
WRAP = Alignment(wrap_text=True, vertical='top')

wb = Workbook()
wb.remove(wb.active)
wb.properties.creator = 'VIPRO S.A'
wb.properties.lastModifiedBy = 'VIPRO S.A'
wb.properties.title = 'Kia Mona II, modèle de préfaisabilité L1, version 0.2'


def style(ws, widths, header_row=1):
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[L(i)].width = w
    for row in ws.iter_rows(min_row=1, max_row=ws.max_row, max_col=len(widths)):
        for c in row:
            c.border = BOX
            c.alignment = WRAP
            if c.row == header_row:
                c.font, c.fill = HEAD, FILL
            else:
                c.font = BOLD if c.column == 1 else BODY
                if c.fill is None or c.fill.fgColor.rgb in (None, '00000000'):
                    c.fill = ROW1 if c.row % 2 == 0 else ROW2
    ws.freeze_panes = ws.cell(header_row + 1, 2)
    ws.page_setup.orientation = 'landscape'
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.oddHeader.left.text = 'KIA MONA II  /  KINSHASA  •  RDC'
    ws.oddHeader.right.text = 'ÉTUDE DE FAISABILITÉ  /  L1'
    ws.oddFooter.left.text = 'CSSPEVK  /  VIPRO S.A.'
    ws.oddFooter.center.text = '&A'
    ws.oddFooter.right.text = 'Page &P / &N'


# ---------------------------------------------------------------- Lisez-moi
ws = wb.create_sheet('Lisez-moi')
for t, b in [
    ('Kia Mona II, modèle de préfaisabilité, version 0.2 du 17 décembre 2026', True),
    ('Associé au livrable L1 version 0.2. Toutes les valeurs d’entrée sont des hypothèses de niveau C, sans devis ni offre : le modèle sert à trouver les seuils et les leviers, pas à prévoir.', False),
    ('', False),
    ('Ce qui change par rapport à la version 0.1', True),
    ('1. Montants en euros (article 4 du protocole). Les valeurs de test de la version 0.1 sont converties au taux de l’onglet Entrées.', False),
    ('2. Élimination des refus et des cendres : la version 0.1 n’en comptait aucun coût, si bien qu’un déchet moins calorifique semblait plus rentable.', False),
    ('3. Investissement et exploitation proportionnels au tonnage reçu, en plus de la partie liée à la puissance.', False),
    ('4. Coût de collecte à la charge du projet : l’article 8 du protocole confie l’approvisionnement en déchets à VIPRO S.A.', False),
    ('5. Scénario A (sans électricité) calculé à tonnage égal, pour mesurer ce que la production d’électricité apporte au coût du service.', False),
    ('6. Onglet Sensibilités : chaque ligne recalcule entièrement le scénario B avec une seule hypothèse modifiée.', False),
    ('', False),
    ('Utilisation', True),
    ('Ne modifier que les cellules jaunes de l’onglet Entrées. Les résultats se lisent dans Calculs (scénarios) et Sensibilités (scénario B). Les zones, sites, fiches et preuves de la version 0.1 sont repris.', False),
    ('Non modélisé à ce stade : impôts, renouvellements majeurs, fonds de roulement, intérêts pendant la construction, inflation et change dans le temps, revenus carbone.', False),
]:
    ws.append([t])
    ws.cell(ws.max_row, 1).font = Font(name='Calibri', size=13 if b else 11, bold=b, color=NAVY if b else '1F2A30')
    ws.cell(ws.max_row, 1).alignment = Alignment(wrap_text=True)
ws.column_dimensions['A'].width = 140

# ---------------------------------------------------------------- Entrées
PARAMS = [  # clé, libellé, unité, A, B, C, D, statut
    ('P', 'Puissance nette', 'MW', 0, 16, 32, 48, 'A sans électricité ; B et C selon les TdR ; D test'),
    ('pci', 'PCI du résidu envoyé en conversion', 'MJ/kg', 7, 7, 7, 7, 'C ; à mesurer sur le résidu après tri (L2)'),
    ('eta', 'Rendement électrique net', 'fraction', 0.2, 0.2, 0.2, 0.2, 'C ; auxiliaires déduits'),
    ('av', 'Disponibilité', 'fraction', 0.85, 0.85, 0.85, 0.85, 'C ; sans limitation du réseau'),
    ('conv', 'Part du tonnage reçu envoyée en conversion', 't/t', 0.55, 0.55, 0.55, 0.55, 'C'),
    ('recy', 'Part du tonnage reçu vendue comme matière', 't/t', 0.05, 0.05, 0.05, 0.05, 'C ; étude de marché L8'),
    ('ash', 'Cendres et résidus de conversion', 't/t convertie', 0.22, 0.22, 0.22, 0.22, 'C ; à garantir par le fournisseur'),
    ('disp', 'Élimination des refus et des cendres', 'EUR/t', 10, 10, 10, 10, 'C ; sans devis ; tester 0 à 20'),
    ('coll', 'Collecte et approvisionnement à la charge du projet', 'EUR/t reçue', 0, 0, 0, 0, 'C ; article 8 du protocole ; tester 10'),
    ('km', 'Distance aller jusqu’au site', 'km', 60, 60, 60, 60, 'C ; 77 km depuis la Gombe (registre S-002)'),
    ('ckm', 'Coût de transport', 'EUR/km', 1.82, 1.82, 1.82, 1.82, 'C ; 2 USD/km de la version 0.1'),
    ('pay', 'Charge utile par rotation', 't', 20, 20, 20, 20, 'C'),
    ('ctri', 'Investissement de réception et de tri', 'EUR par t/an', 30, 30, 30, 30, 'C ; sans devis'),
    ('cmw', 'Investissement de conversion pour 16 MW', 'M EUR par MW', 4.6, 4.6, 4.6, 4.6, 'C ; sans devis'),
    ('expo', 'Exposant d’échelle de la conversion', 'sans unité', 0.85, 0.85, 0.85, 0.85, 'C ; 1 = aucun effet d’échelle'),
    ('fixp', 'Exploitation fixe', 'part de l’investissement par an', 0.03, 0.03, 0.03, 0.03, 'C'),
    ('varo', 'Exploitation variable', 'EUR/t reçue', 3, 3, 3, 3, 'C'),
    ('tar', 'Tarif de l’électricité encaissé', 'EUR/MWh', 109, 109, 109, 109, 'C ; aucun acheteur confirmé'),
    ('fee', 'Redevance de traitement encaissée', 'EUR/t reçue', 13.6, 13.6, 13.6, 13.6, 'C ; payeur à identifier'),
    ('pmat', 'Prix net des matières vendues', 'EUR/t', 0, 0, 0, 0, 'C ; étude de marché L8'),
    ('r', 'Taux d’actualisation réel', 'fraction', 0.1, 0.1, 0.1, 0.1, 'C ; avant impôts'),
    ('n', 'Durée d’exploitation', 'années', 25, 25, 25, 25, 'Depuis la mise en service'),
    ('lost', 'Années perdues sur la concession', 'années', 0, 0, 0, 0, 'Mettre 3 si les 25 ans courent dès le bouclage'),
    ('debt', 'Dette sur investissement', 'fraction', 0.6, 0.6, 0.6, 0.6, 'C ; aucun prêteur engagé'),
    ('rd', 'Taux réel de la dette', 'fraction', 0.08, 0.08, 0.08, 0.08, 'C ; annuités constantes'),
    ('nd', 'Durée de la dette', 'années', 15, 15, 15, 15, 'C ; sans différé'),
    ('dscr_t', 'DSCR cible', 'multiple', 1.3, 1.3, 1.3, 1.3, 'C ; à fixer avec les prêteurs'),
    ('inn_fix', 'Tonnage reçu imposé', 't/an', None, None, None, None, 'Vide : calculé ; A reprend le tonnage de B'),
    ('fx', 'Taux de change', 'USD pour 1 EUR', 1.10, 1.10, 1.10, 1.10, 'C ; à mettre à jour ; conversion des tests v0.1'),
]
ws = wb.create_sheet('Entrées')
ws.append(['Paramètre', 'Unité', 'A sans électricité', 'B 16 MW', 'C 32 MW', 'D 48 MW (test)', 'Statut et consignes'])
ROW = {}
for key, lab, unit, a, b, c, d, st in PARAMS:
    ws.append([lab, unit, a, b, c, d, st])
    ROW[key] = ws.max_row
style(ws, [42, 22, 16, 14, 14, 16, 52])
for key in ROW:
    for col in 'CDEF':
        ws[f'{col}{ROW[key]}'].fill = INPUT
SCOL = {'A': 'C', 'B': 'D', 'C': 'E', 'D': 'F'}


# ---------------------------------------------------------------- moteur de calcul commun
OUTS = [  # clé, libellé, unité, formule (les paramètres sont notés {p} et les résultats {o:clé})
    ('mwh', 'Production nette', 'MWh/an', '{P}*8760*{av}'),
    ('res', 'Résidu envoyé en conversion', 't/an', 'IF({P}>0,{o:mwh}*3.6/({pci}*{eta}),0)'),
    ('inn', 'Déchets reçus', 't/an', 'IF({inn_fix}<>"",{inn_fix},{o:res}/{conv})'),
    ('tpd', 'Moyenne calendaire reçue', 't/j', '{o:inn}/365'),
    ('rot', 'Rotations moyennes', 'par jour', 'ROUNDUP({o:tpd}/{pay},0)'),
    ('mat', 'Matières vendues', 't/an', '{o:inn}*{recy}'),
    ('dis', 'Refus et cendres à éliminer', 't/an', '{o:inn}-{o:res}-{o:mat}+{o:res}*{ash}'),
    ('trt', 'Transport', 'EUR/t reçue', '2*{km}*{ckm}/{pay}'),
    ('capex', 'Investissement total', 'M EUR', '({ctri}*{o:inn}+IF({P}>0,{cmw}*16*({P}/16)^{expo}*10^6,0))/10^6'),
    ('opex', 'Exploitation', 'EUR/an', '{fixp}*{o:capex}*10^6+{varo}*{o:inn}'),
    ('cost', 'Charges totales', 'EUR/an', '{o:opex}+{o:inn}*({o:trt}+{coll})+{o:dis}*{disp}'),
    ('reve', 'Recettes électricité', 'EUR/an', '{o:mwh}*{tar}'),
    ('revf', 'Recettes de traitement', 'EUR/an', '{o:inn}*{fee}'),
    ('revm', 'Recettes matières', 'EUR/an', '{o:mat}*{pmat}'),
    ('flow', 'Flux avant dette et impôts', 'EUR/an', '{o:reve}+{o:revf}+{o:revm}-{o:cost}'),
    ('af', 'Facteur d’annuité', 'années', '(1-(1+{r})^(-({n}-{lost})))/{r}'),
    ('van', 'VAN avant impôts', 'M EUR', '{o:flow}*{o:af}/10^6-{o:capex}'),
    ('ds', 'Service annuel de la dette', 'EUR/an', '{debt}*{o:capex}*10^6*{rd}/(1-(1+{rd})^(-{nd}))'),
    ('dscr', 'DSCR simplifié', 'multiple', 'IF({o:ds}>0,{o:flow}/{o:ds},"Sans dette")'),
    ('fee0', 'Redevance pour une VAN nulle', 'EUR/t reçue', '({o:capex}*10^6/{o:af}+{o:cost}-{o:reve}-{o:revm})/{o:inn}'),
    ('feed', 'Redevance pour le DSCR cible', 'EUR/t reçue', '({o:ds}*{dscr_t}+{o:cost}-{o:reve}-{o:revm})/{o:inn}'),
    ('tar0', 'Tarif pour une VAN nulle', 'EUR/MWh', 'IF({o:mwh}>0,({o:capex}*10^6/{o:af}+{o:cost}-{o:revf}-{o:revm})/{o:mwh},"Sans objet")'),
    ('capmax', 'Investissement maximal pour une VAN nulle', 'M EUR', '({o:reve}+{o:revf}+{o:revm}-{o:cost})*{o:af}/10^6'),
    ('vanusd', 'VAN avant impôts', 'M USD', '{o:van}*{fx}'),
]


def formula(expr, pcell, ocell):
    out = expr
    for key in sorted(ROW, key=len, reverse=True):
        out = out.replace('{' + key + '}', pcell(key))
    for key, *_ in OUTS:
        out = out.replace('{o:' + key + '}', ocell(key))
    return '=' + out


# ---------------------------------------------------------------- Calculs (scénarios en colonnes)
ws = wb.create_sheet('Calculs')
ws.append(['Résultat conditionnel', 'Unité', 'A sans électricité', 'B 16 MW', 'C 32 MW', 'D 48 MW (test)'])
OROW = {k: i + 2 for i, (k, *_) in enumerate(OUTS)}
for key, lab, unit, expr in OUTS:
    row = [lab, unit]
    for s, col in SCOL.items():
        row.append(formula(expr, lambda k, col=col: f"'Entrées'!{col}{ROW[k]}", lambda k, col=col: f'{col}{OROW[k]}'))
    ws.append(row)
style(ws, [40, 16, 18, 16, 16, 18])
wb['Entrées'][f'C{ROW["inn_fix"]}'] = f"=Calculs!D{OROW['inn']}"
fmt = {'mwh': '# ##0', 'res': '# ##0', 'inn': '# ##0', 'tpd': '# ##0', 'rot': '0', 'mat': '# ##0', 'dis': '# ##0', 'trt': '0.00',
       'capex': '0.0', 'opex': '# ##0', 'cost': '# ##0', 'reve': '# ##0', 'revf': '# ##0', 'revm': '# ##0', 'flow': '# ##0',
       'af': '0.00', 'van': '0.0', 'ds': '# ##0', 'dscr': '0.00', 'fee0': '0.00', 'feed': '0.00', 'tar0': '0.0', 'capmax': '0.0', 'vanusd': '0.0'}
for k, r in OROW.items():
    for col in 'CDEF':
        ws[f'{col}{r}'].number_format = fmt[k]

# ---------------------------------------------------------------- Sensibilités (scénario B, une hypothèse à la fois)
VAR = [
    ('Cas de base B', {}),
    ('PCI 5 MJ/kg', {'pci': 5}), ('PCI 6 MJ/kg', {'pci': 6}), ('PCI 9 MJ/kg', {'pci': 9}),
    ('Investissements +20 %', {'ctri': 36, 'cmw': 5.52}), ('Investissements -20 %', {'ctri': 24, 'cmw': 3.68}),
    ('Tarif 90 EUR/MWh', {'tar': 90}), ('Tarif 130 EUR/MWh', {'tar': 130}),
    ('Redevance nulle', {'fee': 0}), ('Redevance 20 EUR/t', {'fee': 20}),
    ('Distance 77 km', {'km': 77}), ('Disponibilité 75 %', {'av': 0.75}),
    ('Élimination gratuite', {'disp': 0}), ('Élimination 20 EUR/t', {'disp': 20}),
    ('Collecte à 10 EUR/t', {'coll': 10}), ('Concession dès le bouclage (3 ans perdus)', {'lost': 3}),
    ('Matières vendues 50 EUR/t', {'pmat': 50}),
    ('Combiné défavorable : PCI 6, investissements +20 %, 77 km, élimination 20 EUR/t', {'pci': 6, 'ctri': 36, 'cmw': 5.52, 'km': 77, 'disp': 20}),
]
ws = wb.create_sheet('Sensibilités')
pkeys = [k for k, *_ in PARAMS if k not in ('inn_fix',)]
show = ['inn', 'capex', 'van', 'dscr', 'fee0', 'tar0']
head = ['Variante'] + [dict((k, l) for k, l, *_ in OUTS)[k] for k in show] + [f'{k}' for k in pkeys] + [k for k, *_ in OUTS if k not in show]
ws.append(head)
PCOL = {k: L(2 + len(show) + i) for i, k in enumerate(pkeys)}
PCOL['inn_fix'] = None
rest = [k for k, *_ in OUTS if k not in show]
OCOL = {k: L(2 + i) for i, k in enumerate(show)}
OCOL.update({k: L(2 + len(show) + len(pkeys) + i) for i, k in enumerate(rest)})
for lab, over in VAR:
    r = ws.max_row + 1
    ws.append([lab])
    for k in pkeys:
        ws[f'{PCOL[k]}{r}'] = over[k] if k in over else f"='Entrées'!D{ROW[k]}"
    for key, _, _, expr in OUTS:
        ws[f'{OCOL[key]}{r}'] = formula(expr.replace('IF({inn_fix}<>"",{inn_fix},{o:res}/{conv})', '{o:res}/{conv}'),
                                        lambda k, r=r: f'{PCOL[k]}{r}', lambda k, r=r: f'{OCOL[k]}{r}')
style(ws, [46] + [14] * (len(head) - 1))
for k in show:
    for r in range(2, ws.max_row + 1):
        ws[f'{OCOL[k]}{r}'].number_format = fmt[k]
for k in pkeys:
    if any(k in o for _, o in VAR):
        for r in range(2, ws.max_row + 1):
            if not str(ws[f'{PCOL[k]}{r}'].value).startswith('='):
                ws[f'{PCOL[k]}{r}'].fill = INPUT
ws.cell(1, 1).value = 'Variante (scénario B, une hypothèse modifiée en jaune)'

# ---------------------------------------------------------------- Zones, sites, fiches et preuves repris de la version 0.1
if SRC_V01:
    src = load_workbook(SRC_V01)
    for name in ['Zones', 'Sites', 'Fiches', 'Preuves']:
        s = src[name]
        t = wb.create_sheet(name)
        for row in s.iter_rows():
            for c in row:
                v = c.value
                if isinstance(v, str):
                    v = v.replace('–', ' à ').replace('—', ', ')
                t.cell(c.row, c.column, v)
        style(t, [max(12, min(60, max(len(str(x.value or '')) for x in col) + 2)) for col in s.iter_cols()])

wb.save(OUT)
print('written', OUT)
