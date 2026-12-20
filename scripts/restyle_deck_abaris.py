"""Passe la présentation du point d'étape T1 aux couleurs Abaris et met le contenu à jour.

  - polices : Merriweather pour les titres et grands chiffres, Open Sans pour le texte ;
  - couleurs : bleu nuit 073763, turquoise 2A9D8F, or E9C46A, vert 6AA84F (palette des
    documents Abaris) à la place du bleu, du vert canard et de l'ambre du kit maison ;
  - logo Abaris en haut à droite (version claire sur les diapositives sombres) ;
  - contenu : CSSPEVK confirmé acheteur de l'énergie et contrepartie du PPA, versions
    V4.2, L0 V1.1, L1 v0.3 et L2 v0.3, date du 20 décembre 2026.

Usage : python3 scripts/restyle_deck_abaris.py <deck_v2.pptx> <logo.png> <sortie.pptx>
"""
import copy
import io
import re
import sys
import zipfile

from lxml import etree
from PIL import Image

SRC, LOGO, OUT = sys.argv[1:4]
NS = {
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}
GOLD = 'E9C46A'
BODY_SCALE = 0.92

COLORS = {
    '14344B': '073763', '143145': '062C52', '3C5C72': '3B5B7E',
    '007369': '2A9D8F', '00655C': '238A7E', '00544D': '1C7268',
    '9FC9C4': '9FD6CD', 'DCEFEC': 'DDF2EE', 'E9F2F2': 'EAF6F4', 'B5D8D4': 'B3E0D8',
    'C98A0E': GOLD, '8A5A00': '9C7A12', '6E4700': '7A5C00', 'FBEBCB': 'FBF1D3',
}

# Remplacements de contenu : (diapositive ou None pour toutes, ancien, nouveau, nombre attendu ou None)
TEXT = [
    (None, '17 décembre 2026 • Diffusion restreinte', '20 décembre 2026 • Diffusion restreinte', None),
    (None, 'CSSPEVK / VIPRO S.A • Point d’étape', 'Abaris Advisors pour VIPRO S.A • Point d’étape', None),
    (1, 'Point d’étape au 17 décembre 2026, avant le jalon G0', 'Point d’étape au 20 décembre 2026, avant le jalon G0', 1),
    (None, 'TdR V4.1', 'TdR V4.2', None),
    (None, 'L0 v0.2', 'L0 V1.1', None),
    (1, 'Document de travail, diffusion restreinte.', 'Établi par Abaris Advisors. Document de travail, diffusion restreinte.', 1),
    (2, 'TdR V4.2, rapport de démarrage L0', 'TdR V4.2, rapport de démarrage L0 V1.1', 1),
    (7, 'Le rôle du CSSPEVK ne suffit pas à établir une obligation d’achat',
        'CSSPEVK confirmé acheteur et contrepartie du PPA\u00a0; capacité juridique et garanties de paiement à établir', 1),
    (10, 'Payeur de la redevance, acheteur de l’électricité, budget',
         'Garanties de paiement du CSSPEVK, payeur de la redevance, budget', 1),
    (14, 'Détail des livrables L1 et L2, version 0.2', 'Détail des livrables L1 et L2, version 0.3', 1),
    (25, 'Le rôle du CSSPEVK ne suffit pas à établir une obligation d’achat\u00a0; vente réservée aux distributeurs et grands comptes',
         'CSSPEVK confirmé acheteur unique et contrepartie du PPA\u00a0; reste sa capacité juridique, la vente étant réservée aux distributeurs et grands comptes', 1),
    (25, 'Mandat, autorisation d’engagement, tarif, sûretés', 'Acte de désignation, mandat, tarif, garanties de paiement', 1),
    (33, 'et note de travaux n\u00b0\u00a01, décembre 2026', 'et note de travaux n\u00b0\u00a01, versions Abaris, décembre 2026', 1),
    (2, '<a:t>livrables en version de travail</a:t>', '<a:t>livrables produits</a:t>', 1),
    (4, 'Cinq livrables en version de travail, un gabarit commun', 'Cinq livrables produits, un gabarit commun', 1),
    # tableau des livrables
    (4, 'Word, 54 pages', 'Word, PAGES_TDR pages', 1),
    (4, 'Word, 7 pages', 'Word, PAGES_NOTE pages', 1),
    (4, 'Word, 16 pages\u00a0; classeur de 14 onglets', 'Word, PAGES_L0 pages\u00a0; classeur de ONGLETS_L0 onglets', 1),
    (4, 'Word, 11 pages\u00a0; modèle Excel', 'Word, 16 pages\u00a0; modèle Excel v0.2', 1),
    (4, 'Word, 11 pages\u00a0; registres de 19 onglets', 'Word, 20 pages\u00a0; registres v0.2 de 19 onglets', 1),
]
EXTRA = {}  # valeurs mesurées, passées en argument


def fix_text(xml, slide_no, counts):
    for sl, old, new, n in TEXT:
        if sl is not None and sl != slide_no:
            continue
        for k, v in EXTRA.items():
            new = new.replace(k, v)
        c = xml.count(old)
        if c:
            xml = xml.replace(old, new)
        counts[(sl, old)] = counts.get((sl, old), 0) + c
    # le rapport L1 et le protocole L2 passent en v0.3 ; le modèle L1 et les registres L2 restent en v0.2
    xml = re.sub(r'(?<!modèle )L1 v0\.2', 'L1 v0.3', xml)
    xml = re.sub(r'(?<!registres )L2 v0\.2', 'L2 v0.3', xml)
    return xml


def recolor(xml):
    # l'ambre utilisé comme couleur de texte devient un or foncé lisible ; en aplat, il devient l'or Abaris
    xml = re.sub(r'(<a:rPr\b(?:(?!</a:rPr>).)*?<a:srgbClr val=")C98A0E', r'\g<1>9C7A12', xml, flags=re.S)
    for a, b in COLORS.items():
        xml = xml.replace(f'val="{a}"', f'val="{b}"')
    return xml


def refont(root):
    for rpr in root.iter('{%s}rPr' % NS['a'], '{%s}defRPr' % NS['a'], '{%s}endParaRPr' % NS['a']):
        sz = int(rpr.get('sz', '0'))
        face = 'Merriweather' if sz >= 2200 else 'Open Sans'
        if 0 < sz < 2200:
            # Open Sans chasse environ 8 % plus large qu'Arial : on compense pour garder la mise en page
            rpr.set('sz', str(max(900, int(round(sz * BODY_SCALE / 50.0)) * 50)))
        for tag in ('latin', 'ea', 'cs'):
            el = rpr.find('a:%s' % tag, NS)
            if el is not None:
                el.set('typeface', face)
                for att in ('pitchFamily', 'charset', 'panose'):
                    el.attrib.pop(att, None)
        if sz >= 2200:
            rpr.attrib.pop('spc', None)


def gold_text_contrast(root):
    """Texte blanc sur aplat or : passe en bleu nuit pour rester lisible."""
    for sp in root.iter('{%s}sp' % NS['p']):
        fill = sp.find('p:spPr/a:solidFill/a:srgbClr', NS)
        if fill is None or fill.get('val') != GOLD:
            continue
        for c in sp.findall('.//p:txBody//a:srgbClr', NS):
            if c.get('val') == 'FFFFFF':
                c.set('val', '073763')


def logo_variants():
    im = Image.open(LOGO).convert('RGBA')
    light = im.copy()
    px = light.load()
    for y in range(light.height):
        for x in range(light.width):
            r, g, b, a = px[x, y]
            if a and not (g > r + 30 and g > b + 30):  # tout sauf le point vert
                px[x, y] = (255, 255, 255, a)
    out = []
    for v in (im, light):
        buf = io.BytesIO()
        v.save(buf, 'PNG')
        out.append(buf.getvalue())
    return out


PIC = '''<p:pic xmlns:p="{p}" xmlns:a="{a}" xmlns:r="{r}"><p:nvPicPr><p:cNvPr id="{id}" name="Logo Abaris" descr="Abaris Advisors"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr userDrawn="1"/></p:nvPicPr><p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'''
LOGO_W = int(1.05 * 914400)
LOGO_H = int(LOGO_W * 491 / 1280)
LOGO_X = int(13.333 * 914400) - int(0.72 * 914400) - LOGO_W
LOGO_Y = int(0.26 * 914400)


def add_pic(root, rid, top_level=True):
    tree = root.find('.//p:spTree', NS)
    ids = [int(e.get('id')) for e in root.iter('{%s}cNvPr' % NS['p']) if e.get('id', '').isdigit()]
    pic = etree.fromstring(PIC.format(id=max(ids + [1]) + 1, rid=rid, x=LOGO_X, y=LOGO_Y, cx=LOGO_W, cy=LOGO_H, **NS))
    tree.append(pic)


def add_rel(rels_xml, target):
    ids = [int(x) for x in re.findall(r'Id="rId(\d+)"', rels_xml)]
    rid = f'rId{max(ids + [0]) + 1}'
    rel = f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{target}"/>'
    return rels_xml.replace('</Relationships>', rel + '</Relationships>'), rid


def main():
    for kv in sys.argv[4:]:
        k, v = kv.split('=')
        EXTRA[k] = v
    zin = zipfile.ZipFile(SRC)
    files = {n: zin.read(n) for n in zin.namelist()}
    dark_logo, light_logo = logo_variants()
    files['ppt/media/abaris_logo.png'] = dark_logo
    files['ppt/media/abaris_logo_clair.png'] = light_logo
    ct = files['[Content_Types].xml'].decode()
    if 'Extension="png"' not in ct:
        ct = ct.replace('<Default ', '<Default Extension="png" ContentType="image/png"/><Default ', 1)
    files['[Content_Types].xml'] = ct.encode()

    # thème : polices
    th = files['ppt/theme/theme1.xml'].decode()
    th = re.sub(r'(<a:majorFont><a:latin typeface=")[^"]*', r'\1Merriweather', th)
    th = re.sub(r'(<a:minorFont><a:latin typeface=")[^"]*', r'\1Open Sans', th)
    files['ppt/theme/theme1.xml'] = recolor(th).encode()

    # gabarit des diapositives : logo foncé
    lay = 'ppt/slideLayouts/slideLayout2.xml'
    lrels = 'ppt/slideLayouts/_rels/slideLayout2.xml.rels'
    rels, rid = add_rel(files[lrels].decode(), '../media/abaris_logo.png')
    files[lrels] = rels.encode()
    root = etree.fromstring(files[lay])
    add_pic(root, rid)
    files[lay] = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)

    for n in [n for n in files if n.startswith('ppt/slideMasters/') and n.endswith('.xml')] + \
             [n for n in files if n.startswith('ppt/slideLayouts/') and n.endswith('.xml')]:
        root = etree.fromstring(recolor(files[n].decode()).encode())
        refont(root)
        files[n] = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)

    counts = {}
    dark = {1, 13, 14}
    for n in sorted(files):
        m = re.match(r'ppt/slides/slide(\d+)\.xml$', n)
        if not m:
            continue
        no = int(m.group(1))
        xml = fix_text(files[n].decode(), no, counts)
        root = etree.fromstring(recolor(xml).encode())
        refont(root)
        gold_text_contrast(root)
        if no in dark:
            rp = f'ppt/slides/_rels/slide{no}.xml.rels'
            rels, rid = add_rel(files[rp].decode(), '../media/abaris_logo_clair.png')
            files[rp] = rels.encode()
            add_pic(root, rid)
        files[n] = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)

    for n in [n for n in files if re.match(r'ppt/notesSlides/notesSlide\d+\.xml$', n)]:
        x = files[n].decode().replace('livrables L1 et L2, version 0.2', 'livrables L1 et L2, version 0.3')
        x = x.replace('Les nombres de pages sont ceux des fichiers Word de la version 0.2.',
                      'Fichiers Word au gabarit Abaris\u00a0; nombres de pages indicatifs, ils varient selon le logiciel.')
        x = x.replace('TdR V4.1', 'TdR V4.2').replace('L0 v0.2', 'L0 V1.1')
        x = re.sub(r'(?<!modèle )L1 v0\.2', 'L1 v0.3', x)
        x = re.sub(r'(?<!registres )L2 v0\.2', 'L2 v0.3', x)
        files[n] = recolor(x).encode()

    for (sl, old), c in counts.items():
        exp = [t[3] for t in TEXT if t[0] == sl and t[1] == old][0]
        if exp is not None and c != exp:
            raise SystemExit(f'remplacement inattendu ({c} au lieu de {exp}) diapositive {sl} : {old}')
        if c == 0 and exp is None:
            print('aucune occurrence :', old)

    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
        for n in zin.namelist() + [n for n in files if n not in zin.namelist()]:
            z.writestr(n, files[n])
    finish(OUT)
    print('écrit', OUT)


def set_cell(cell, text):
    runs = [r for para in cell.text_frame.paragraphs for r in para.runs]
    runs[0].text = text
    for r in runs[1:]:
        r.text = ''


def finish(path):
    """Retouches ciblées après le passage XML."""
    from pptx import Presentation
    from pptx.util import Inches
    prs = Presentation(path)
    s4 = prs.slides[3]
    tbl = [sh for sh in s4.shapes if sh.has_table][0].table
    done = set()
    for row in tbl.rows:
        first = row.cells[0].text
        if first == 'L0 V1.1':
            set_cell(row.cells[3], 'Soumis au visa G0')
            done.add('L0')
        if first == 'Gabarit':
            set_cell(row.cells[1], 'Gabarit Abaris Advisors, commun à tous les livrables')
            set_cell(row.cells[2], 'Modèle Word')
            set_cell(row.cells[3], 'Adopté')
            done.add('gabarit')
    assert done == {'L0', 'gabarit'}, done
    # diapositive 7 : la carte Acheteur prend deux lignes
    hit = 0
    for sh in prs.slides[6].shapes:
        if sh.has_text_frame and sh.text_frame.text.startswith('CSSPEVK confirmé acheteur'):
            sh.height = Inches(0.5)
            hit += 1
    assert hit == 1
    # diapositive 13 : versions du L1 et du L2
    hit = 0
    for sh in prs.slides[12].shapes:
        if sh.has_text_frame:
            for para in sh.text_frame.paragraphs:
                for r in para.runs:
                    if 'versions 0.2 du L1 et du L2' in r.text:
                        r.text = r.text.replace('versions 0.2 du L1 et du L2', 'versions 0.3 du L1 et du L2')
                        hit += 1
    assert hit == 1
    prs.save(path)


main()
