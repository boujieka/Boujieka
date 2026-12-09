"""Rapport de corrections du tome IV (PDF). Usage : python3 rapport.py out/Rapport.pdf"""
import csv, glob, sys, re
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape

FD = '/usr/share/fonts/truetype/crosextra/'
for n, f in [('Cal', 'Regular'), ('CalB', 'Bold'), ('CalI', 'Italic'), ('CalBI', 'BoldItalic')]:
    pdfmetrics.registerFont(TTFont(n, FD + f'Caladea-{f}.ttf'))
pdfmetrics.registerFontFamily('Cal', normal='Cal', bold='CalB', italic='CalI', boldItalic='CalBI')
# police de secours pour les translittérations (ḥ, ḏ, ȝ)
pdfmetrics.registerFont(TTFont('DJ', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))

NAVY = colors.HexColor('#122240'); GOLD = colors.HexColor('#C99A2E')
H1 = ParagraphStyle('h1', fontName='CalB', fontSize=17, leading=21, textColor=NAVY, spaceBefore=10, spaceAfter=8)
H2 = ParagraphStyle('h2', fontName='CalB', fontSize=13, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=5)
P = ParagraphStyle('p', fontName='Cal', fontSize=10.5, leading=14, spaceAfter=5)
C = ParagraphStyle('c', fontName='Cal', fontSize=8.3, leading=10.2)
CB = ParagraphStyle('cb', parent=C, fontName='CalB', textColor=colors.white)

def safe(t, show=False):
    t = escape(t or '')
    if show:
        t = t.replace('—', ' [tiret long] ').replace('–', ' [tiret court] ')
    t = t.replace('—', ', ').replace('–', '-')
    # caractères absents de Caladea
    return re.sub(r'([ḥḏȝḫṯṯṱɗʿʾꜣꜥ])', r'<font name="DJ">\1</font>', t)

def table(rows, widths):
    data = [[Paragraph(safe(h), CB) for h in rows[0]]] + [[Paragraph(safe(c, rows[0][k] == 'Imprimé'), C) for k, c in enumerate(r)] for r in rows[1:]]
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), NAVY), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('GRID', (0, 0), (-1, -1), 0.3, colors.HexColor('#BBB3A0')),
                           ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F7EFDC')]),
                           ('LEFTPADDING', (0, 0), (-1, -1), 3), ('RIGHTPADDING', (0, 0), (-1, -1), 3)]))
    return t

def key(p):
    return (0, 0) if p == 'couverture' else ((1, 17) if p == 'S2' else (1, int(re.sub(r'\D', '', p) or 0)))

rev = []
for fn in sorted(glob.glob('rev*.tsv')):
    rev += list(csv.DictReader(open(fn, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
_pg = {l.split('\t')[0] for l in open('pages.tsv', encoding='utf-8') if l.strip()} | {'couverture'}
rev = [r for r in rev if r['page'] in _pg]
log = [l.rstrip('\n').split('\t') for l in open('patchlog.tsv', encoding='utf-8') if l.strip()]
applied = [l for l in log if l[1] != 'folio' and l[4].startswith('OK')]
applied_keys = {(l[0], l[2]) for l in applied}
excl = {tuple(l.rstrip('\n').split('\t')) for l in open('exclude.tsv', encoding='utf-8') if l.strip()}
textual = [r for r in rev if r['type'] != 'image' and r['texte_imprime'].strip() not in ('', '(image)')]
pending = [r for r in textual if (r['page'], r['texte_imprime']) not in applied_keys]
images = [r for r in rev if r['type'] == 'image' or r['texte_imprime'].strip() in ('', '(image)')]
nhead = sum(1 for l in applied if l[1] == 'en-tête de séquence')
nfol = sum(1 for l in log if l[1] == 'folio' and l[4] == 'OK')
pages = [l.split('\t')[0] for l in open('pages.tsv', encoding='utf-8') if l.strip()]
nums = sorted(int(p[1:]) for p in pages if p.startswith('P'))
missing = [n for n in range(1, 93) if n not in nums]

def reason(r):
    k = (r['page'], r['texte_imprime'])
    if k in excl:
        return 'retouche rejetée au contrôle visuel'
    st = [l[4] for l in log if l[0] == r['page'] and l[2] == r['texte_imprime']]
    s = st[-1] if st else ''
    if s.startswith('NON LOC'): return 'texte non localisé par l’OCR'
    if s.startswith('TROP'): return 'correction trop longue pour la place'
    if s.startswith(('DOUTE', 'INCOH', 'NON AL', 'SPAN')): return 'emplacement incertain'
    if s.startswith('IDENT'): return 'aucune différence de texte'
    return 'non appliquée'

doc = SimpleDocTemplate(sys.argv[1], pagesize=A4, leftMargin=1.6 * cm, rightMargin=1.6 * cm, topMargin=1.6 * cm, bottomMargin=1.6 * cm,
                        title='Tome IV, rapport de corrections des planches', author='Emma B.')
S = []
S.append(Paragraph('Les Maîtres de la Vie, tome IV', H1))
S.append(Paragraph('Rapport de corrections des planches et de mise aux normes KDP', H2))
S.append(Paragraph(f'Ce rapport accompagne les deux PDF d’impression (intérieur et couverture). Il recense les {len(rev)} erreurs relevées sur les '
                   f'{len(pages)} pages reçues en les comparant à la bible de scénario V1.5. {len(textual)} erreurs concernent le texte et {len(images)} l’image. '
                   f'{len(applied) - nhead} de ces corrections ont été retouchées directement dans les planches, auxquelles s’ajoutent {nhead} en-têtes « Reconnaître de serpent » rectifiés en « Reconnaître le serpent ». Chaque retouche a été contrôlée visuellement, avant et après. '
                   f'{len(pending)} restent à faire dans les fichiers sources, de même que les {len(images)} erreurs de dessin. Les {nfol} folios ont été refaits '
                   'pour suivre la pagination réelle du livre.', P))
S.append(Paragraph('Complétude', H2))
S.append(Paragraph((f'Il manque {len(missing)} planches sur les 92 de la bible : {", ".join(map(str, missing))}.' if missing else
                   'Les 92 planches de la bible ont été reçues et assemblées dans l’ordre du sommaire. ') +
                   'Les corrections listées en section 2 (texte non retouchable sans risque) et en section 3 (dessin) restent à faire dans les fichiers sources avant publication. '
                   'Note : les rapports précédents omettaient deux corrections appliquées sur la planche 17 ; elles sont de nouveau comptées ici.', P))
S.append(Paragraph('Doublons et versions écartées. Les planches 12, 17, 39, 40, 41, 42, 50, 57, 66, 67, 70, 71, 72, 73 et 80 ont été reçues deux fois, et les deux exemplaires sont identiques au pixel près. '
                   'Pour la planche 21, la version B a été retenue et la version A écartée. La planche 17 « Le témoin » a remplacé la page de format paysage « Séquence 2 » reçue auparavant, qui contredisait la bible ; les relevés de cette ancienne page ont été retirés du rapport.', P))
import glob as _g
from pypdf import PdfReader as _R
_n=len(_R(sorted(_g.glob('out/*interieur_KDP.pdf'))[0]).pages)
_w=_n*0.002347
_fr=lambda v,d: f'{v:.{d}f}'.replace('.',',')
SPINE=(f'Le livre compte {_n} pages, soit un dos de {_fr(_w,3)} pouce ({_fr(_w*25.4,1)} mm). KDP accepte un texte sur le dos à partir de 79 pages ; une fois retirées les marges de 0,0625 pouce de chaque côté, il reste {_fr(_w-0.125,3)} pouce ({_fr((_w-0.125)*25.4,1)} mm), trop peu pour un titre lisible : le dos reste sans texte. ')
S.append(Paragraph('Normes KDP appliquées', H2))
S.append(Paragraph('Format 8,5 x 11 pouces (21,59 x 27,94 cm), fond perdu de 0,125 pouce, intérieur couleur premium. '
                   'Marges de sécurité : 0,5 pouce côté reliure, 0,4 pouce ailleurs. Les planches ont été agrandies deux fois (réseau FSRCNN) pour dépasser 300 ppp à l’impression : '
                   'cet agrandissement lisse les contours mais ne crée pas de détail. La couverture est une maquette complète (quatrième, dos, première) '
                   'avec une zone libre pour le code-barres. ' + SPINE + ''
                   'Aucun ISBN n’a été ajouté : KDP en attribue un gratuitement, ou vous pouvez saisir le vôtre.', P))
S.append(PageBreak())
S.append(Paragraph(f'1. Corrections appliquées dans les planches ({len(applied)})', H1))
rows = [['Page', 'Zone', 'Imprimé', 'Corrigé']]
for l in sorted(applied, key=lambda l: key(l[0])):
    rows.append([l[0], l[1], l[2], l[3] or '(supprimé)'])
S.append(table(rows, [1.3 * cm, 3.6 * cm, 6.2 * cm, 6.7 * cm]))
S.append(PageBreak())
S.append(Paragraph(f'2. Corrections de texte à reprendre dans les fichiers sources ({len(pending)})', H1))
S.append(Paragraph('Elles n’ont pas été retouchées automatiquement : texte que la lecture automatique (OCR) n’a pas retrouvé, correction trop longue pour la place, '
                   'emplacement incertain ou retouche rejetée au contrôle visuel. Les corriger dans les fichiers de mise en page donnera un meilleur résultat qu’une retouche.', P))
rows = [['Page', 'Zone', 'Imprimé', 'Correction', 'Type', 'Motif']]
for r in sorted(pending, key=lambda r: key(r['page'])):
    rows.append([r['page'], r['zone'], r['texte_imprime'], r['correction'], r['type'], reason(r)])
S.append(table(rows, [1.2 * cm, 2.8 * cm, 4.4 * cm, 4.6 * cm, 1.6 * cm, 3.2 * cm]))
S.append(PageBreak())
S.append(Paragraph(f'3. Erreurs de dessin à faire refaire ({len(images)})', H1))
rows = [['Page', 'Zone', 'Correction demandée', 'Justification']]
for r in sorted(images, key=lambda r: key(r['page'])):
    rows.append([r['page'], r['zone'], r['correction'], r.get('justification', '')])
S.append(table(rows, [1.3 * cm, 3.4 * cm, 7.2 * cm, 5.9 * cm]))
S.append(Spacer(1, 10))
S.append(Paragraph('Méthode', H2))
S.append(Paragraph('Chaque page a été relue et comparée à la bible. Les retouches ont été localisées par OCR (Tesseract, français). Le texte fautif a été effacé '
                   'et le fond reconstitué par inpainting, puis la correction a été écrite en Caladea, avec un corps et une chasse calés sur le texte d’origine. '
                   'La police peut donc différer légèrement de celle de la planche. Toute retouche douteuse a été annulée plutôt que conservée.', P))
doc.build(S)
print('ok', len(applied), len(pending), len(images), missing)
