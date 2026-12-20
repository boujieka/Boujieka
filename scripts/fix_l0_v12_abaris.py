"""Version 1.2 du L0 au gabarit Abaris : corrections ciblées sur les fichiers V1.1 de Baldwin.

Rapport :
  - retire la mention « Rédaction assistée par IA » du dernier paragraphe ;
  - version 1.2 ; nom du classeur associé aligné sur le fichier réel.
Classeur :
  - feuille Variables, lignes 15, 16 et 18 : le texte de la colonne Source avait été
    coupé au point-virgule et le reste de la ligne décalé ; les colonnes sont remises
    en place et le texte recollé ;
  - feuille Lisez-moi : version 1.2.
Le classeur est modifié au niveau XML pour conserver le logo, les styles et les validations.

Usage : python3 scripts/fix_l0_v12_abaris.py <rapport_V1.1.docx> <registres_V1.1.xlsx> <rapport_V1.2.docx> <registres_V1.2.xlsx>
"""
import re
import sys
import zipfile
from xml.sax.saxutils import escape

import docx

RAP_IN, REG_IN, RAP_OUT, REG_OUT = sys.argv[1:5]
REG_NAME = REG_OUT.replace('\\', '/').split('/')[-1]


def replace_in_runs(paragraph, old, new):
    for r in paragraph.runs:
        if old in r.text:
            r.text = r.text.replace(old, new)
            return 1
    return 0


# ------------------------------------------------------------------ rapport
d = docx.Document(RAP_IN)
n = 0
for p in d.paragraphs:
    n += replace_in_runs(p, 'Rédaction assistée par IA, revue indépendante', 'Revue indépendante')
assert n == 1, n
meta = d.tables[0]
assert replace_in_runs(meta.rows[3].cells[1].paragraphs[0], '1.1 du 20 décembre 2026', '1.2 du 20 décembre 2026') == 1
assert replace_in_runs(meta.rows[6].cells[1].paragraphs[0], 'Kia_Mona_II_L0_Registres_V1.xlsx', REG_NAME) == 1
d.save(RAP_OUT)

# ------------------------------------------------------------------ classeur
zin = zipfile.ZipFile(REG_IN)
files = {name: zin.read(name) for name in zin.namelist()}
sst_xml = files['xl/sharedStrings.xml'].decode()
strings = []
for si in re.findall(r'<si>(.*?)</si>', sst_xml, re.S):
    strings.append(''.join(re.findall(r'<t[^>]*>(.*?)</t>', si, re.S)))


def row_values(sheet_xml, r):
    row = re.search(r'<row r="%d"[^>]*>(.*?)</row>' % r, sheet_xml, re.S).group(1)
    vals = {}
    for col, attrs, body in re.findall(r'<c r="([A-Z]+)%d"([^>]*?)(?:/>|>(.*?)</c>)' % r, row, re.S):
        v = re.search(r'<v>(.*?)</v>', body or '')
        if v is None:
            vals[col] = None
        elif 't="s"' in attrs:
            vals[col] = strings[int(v.group(1))]
        else:
            vals[col] = v.group(1)
    return vals


def unescape(s):
    return s.replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"').replace('&apos;', "'").replace('&amp;', '&')


def join(a, b):
    return f'{unescape(a).strip()}\u00a0; {unescape(b).strip()}'


COLS = 'ABCDEFGHIJKLMNO'


def rebuild_row(sheet_xml, r, values):
    """values : liste de 13 valeurs (A à M) ; N et O restent vides."""
    head = re.search(r'<row r="%d"[^>]*>' % r, sheet_xml).group(0)
    cells = []
    for i, col in enumerate(COLS):
        style = '9' if col == 'A' else ('10' if i < 13 else '11')
        v = values[i] if i < 13 else None
        if v is None or v == '':
            cells.append(f'<c r="{col}{r}" s="{style}"/>')
        else:
            cells.append(f'<c r="{col}{r}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>')
    new = head + ''.join(cells) + '</row>'
    return re.sub(r'<row r="%d"[^>]*>.*?</row>' % r, lambda m: new, sheet_xml, count=1, flags=re.S)


sheet = files['xl/worksheets/sheet10.xml'].decode()
fixed = {}
for r in (15, 16):
    v = row_values(sheet, r)
    vals = [v.get(c) for c in COLS]
    # A..G corrects ; H et I : source coupée en deux ; J..N décalés d'une colonne
    vals = [unescape(x) if isinstance(x, str) else x for x in vals]
    new = vals[:7] + [join(v['H'], v['I'])] + vals[9:14]
    fixed[r] = new
v = row_values(sheet, 18)
vals = [unescape(v[c]) if isinstance(v.get(c), str) else v.get(c) for c in COLS]
# E et F : plage coupée ; G vide (date) ; H géographie ; I et J : source coupée ; K..O décalés de deux colonnes
fixed[18] = vals[:4] + [join(v['E'], v['F']), None, vals[7], join(v['I'], v['J'])] + vals[10:15]
for r, new in fixed.items():
    assert len(new) == 13, (r, len(new))
    assert new[12] == '1' and new[11] and new[10] in ('A', 'B', 'C'), (r, new)
    sheet = rebuild_row(sheet, r, new)
files['xl/worksheets/sheet10.xml'] = sheet.encode()

# Lisez-moi : version 1.2
old = 'Version 1.1 du 20 décembre 2026 • Rapport de démarrage L0 v1.1 et TdR V4.2 • Dossier pour visa G0.'
new = 'Version 1.2 du 20 décembre 2026 • Rapport de démarrage L0 v1.2 et TdR V4.2 • Dossier pour visa G0.'
assert sst_xml.count(old) == 1
files['xl/sharedStrings.xml'] = sst_xml.replace(old, new).encode()

with zipfile.ZipFile(REG_OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for name in zin.namelist():
        z.writestr(zin.getinfo(name), files[name])

for r, new in fixed.items():
    print(r, new)
print('écrit', RAP_OUT, REG_OUT)
