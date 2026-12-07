#!/usr/bin/env python3
"""Montage KDP de l'album BANA ! Les Lettres aux Ancêtres.

Format : broché KDP 8,25 x 6 pouces (paysage, listé par KDP), sans fond perdu.
Intérieur couleur premium. Les planches sources (1448 x 1086) sont recadrées sur
la zone des cases ; l'ancien bandeau raster (logos + titre) est remplacé par un
entête vectoriel identique sur toutes les pages.

Usage : python3 bd/kdp/build_kdp.py
Sorties : BANA_KDP_Interieur_*.pdf, BANA_KDP_Couverture_*.pdf à la racine.
"""
import io, json, os, re, sys
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(HERE, 'src')
CACHE = os.path.join(HERE, 'cache')
os.makedirs(CACHE, exist_ok=True)
VERSION = 'V0_3'

IN = 72.0
W, H = 8.25 * IN, 6.0 * IN
M_IN, M_OUT, M_TOP, M_BOT = 0.42 * IN, 0.32 * IN, 0.30 * IN, 0.30 * IN
DPI = int(os.environ.get('BANA_DPI', '300'))
SUFFIX = '' if DPI >= 300 else f'_apercu{DPI}dpi'

NAVY = HexColor('#0E2A5C'); GOLD = HexColor('#E9B526'); RED = HexColor('#7A1A14')
INK = HexColor('#1E1E1E'); GREY = HexColor('#6B6B6B'); RULE = HexColor('#C9A24A')
PAPER = HexColor('#F6EFE1')

F = os.path.join(HERE, 'fonts')
for n, f in [('MWB', 'MW-Bold'), ('MWBI', 'MW-BoldItalic'), ('MWI', 'MW-Italic'),
             ('MW', 'MW-Regular'), ('OSB', 'Oswald-SemiBold'), ('OS', 'Oswald-Regular'),
             ('CZ', 'Cinzel-Bold')]:
    pdfmetrics.registerFont(TTFont(n, os.path.join(F, f + '.ttf')))

PL = json.load(open(os.path.join(ROOT, 'bd', 'planches.json')))
CH_ORDER = ['P', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'E']


def chap_label(c):
    return {'P': 'PROLOGUE', 'E': 'ÉPILOGUE'}.get(c, 'CHAPITRE ' + c)


# ---------------------------------------------------------------- images
def panel_box(im):
    """Zone des cases : sous la ligne « PLANCHE xxx », jusqu'au dernier cadre."""
    g = im.convert('L')
    w, h = g.size
    px = g.load()
    def dark_frac_row(y):
        return sum(1 for x in range(0, w, 3) if px[x, y] < 110) / (w / 3)
    rgb = im.convert('RGB').load()
    def navy(y):
        return sum(1 for x in range(20, 230, 3)
                   if rgb[x, y][2] > rgb[x, y][0] + 45 and rgb[x, y][2] > 70 and rgb[x, y][0] < 90)
    badge = None; run = 0
    for y in range(int(h * 0.08), int(h * 0.24)):
        if navy(y) > 25:
            run += 1
        else:
            if run >= 18:
                badge = y; break
            run = 0
    top = badge if badge else int(h * 0.16)
    def inkfrac(y):
        return sum(1 for x in range(0, w, 2) if px[x, y] < 225) / (w / 2)
    # finir la ligne de titre, puis la bande blanche, jusqu'aux cadres
    lim = top + 45
    while top < lim and inkfrac(top) > 0.004:
        top += 1
    while top < h * 0.3 and inkfrac(top) < 0.25:
        top += 1
    bot = h - 1
    for y in range(h - 1, int(h * 0.8), -1):
        if dark_frac_row(y) > 0.45:
            bot = y; break
    # colonnes extrêmes non blanches
    def col_ink(x):
        return sum(1 for y in range(top, bot, 4) if px[x, y] < 235) / ((bot - top) / 4)
    l = 0
    while l < w // 10 and col_ink(l) < 0.5:
        l += 1
    r = w - 1
    while r > w - w // 10 and col_ink(r) < 0.5:
        r -= 1
    return (max(0, l - 2), max(0, top - 2), min(w, r + 3), min(h, bot + 3))


def prep_image(path, box_w_pt, box_h_pt, crop=None, key=None):
    """Recadre, agrandit en Lanczos vers 300 dpi, accentue, renvoie (jpeg, w, h px)."""
    im = Image.open(path).convert('RGB')
    if crop:
        im = im.crop(crop)
    ar = im.width / im.height
    if box_w_pt / box_h_pt > ar:
        dh = box_h_pt; dw = dh * ar
    else:
        dw = box_w_pt; dh = dw / ar
    tw = int(round(dw / IN * DPI)); th = int(round(dh / IN * DPI))
    ck = os.path.join(CACHE, (key or os.path.basename(path)) + f'_{tw}x{th}_{DPI}.jpg')
    if not os.path.exists(ck):
        big = im.resize((tw, th), Image.LANCZOS)
        if tw > im.width:
            big = big.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
        big.save(ck, 'JPEG', quality=84, subsampling=0, dpi=(DPI, DPI))
    return ck, dw, dh


# ---------------------------------------------------------------- dessin
def tw_(t, f, s):
    return pdfmetrics.stringWidth(t, f, s)


def fit(t, f, s, maxw):
    while tw_(t, f, s) > maxw and s > 6:
        s -= 0.25
    return s


def margins(pno):
    """Page impaire = recto (petit fond à gauche)."""
    recto = pno % 2 == 1
    left = M_IN if recto else M_OUT
    right = M_OUT if recto else M_IN
    return recto, left, W - right


def folio(c, pno):
    recto, x0, x1 = margins(pno)
    c.setFont('OSB', 8.5); c.setFillColor(NAVY)
    s = str(pno)
    y = M_BOT - 0.02 * IN
    if recto:
        c.drawRightString(x1, y, s)
        c.setFont('MWI', 6.3); c.setFillColor(GREY)
        c.drawString(x0, y + 0.5, 'BANA ! Les Pisteurs du Temps · Les Lettres aux Ancêtres')
    else:
        c.drawString(x0, y, s)
        c.setFont('MWI', 6.3); c.setFillColor(GREY)
        c.drawRightString(x1, y + 0.5, 'Courant Continental')


def header(c, pno, pid, titre, chap, chap_titre):
    recto, x0, x1 = margins(pno)
    ytop = H - M_TOP
    bh = 19
    yb = ytop - bh
    # badge PLANCHE
    lab = 'PLANCHE'
    num = pid
    w1 = tw_(lab, 'OSB', 9.5); w2 = tw_(num, 'OSB', 14)
    bw = w1 + w2 + 22
    c.setFillColor(NAVY); c.roundRect(x0, yb, bw, bh, 5, stroke=0, fill=1)
    c.setFillColor(white); c.setFont('OSB', 9.5); c.drawString(x0 + 8, yb + 5.6, lab)
    c.setFillColor(GOLD); c.setFont('OSB', 14); c.drawString(x0 + 8 + w1 + 6, yb + 4.2, num)
    # séparateur + titre
    xs = x0 + bw + 9
    c.setStrokeColor(RULE); c.setLineWidth(0.9); c.line(xs, yb + 2, xs, yb + bh - 2)
    right_w = 175
    ts = fit(titre, 'MWBI', 13.5, (x1 - right_w) - (xs + 9) - 6)
    c.setFillColor(RED); c.setFont('MWBI', ts); c.drawString(xs + 9, yb + 5.3, titre)
    # chapitre à droite
    c.setFillColor(NAVY); c.setFont('OSB', 7.6)
    cl = chap_label(chap)
    c.drawRightString(x1, yb + 11.2, ' '.join(cl) if False else cl)
    if chap not in ('P', 'E'):
        st = fit(chap_titre, 'MWI', 7.6, right_w)
        c.setFillColor(GREY); c.setFont('MWI', st); c.drawRightString(x1, yb + 2.2, chap_titre)
    else:
        c.setFillColor(GREY); c.setFont('MWI', 7.6)
        c.drawRightString(x1, yb + 2.2, 'Les Lettres aux Ancêtres')
    # filet
    c.setStrokeColor(RULE); c.setLineWidth(0.6)
    c.line(x0, yb - 4.5, x1, yb - 4.5)
    return yb - 4.5


def page_planche(c, pno, p, path):
    yrule = header(c, pno, p['id'], p['titre'], p['chapitre'], p['chapitre_titre'])
    recto, x0, x1 = margins(pno)
    im = Image.open(path)
    box = panel_box(im)
    top = yrule - 5; bottom = M_BOT + 9
    jpg, dw, dh = prep_image(path, x1 - x0, top - bottom, crop=box, key='pl_' + p['id'])
    x = x0 + ((x1 - x0) - dw) / 2
    y = top - dh
    c.drawImage(jpg, x, y, dw, dh)
    folio(c, pno)


def page_opener(c, pno, chap, titre, ids, art):
    recto, x0, x1 = margins(pno)
    c.setFillColor(PAPER); c.rect(0, 0, W, H, stroke=0, fill=1)
    cx = (x0 + x1) / 2
    lab = chap_label(chap)
    c.setFillColor(NAVY); c.setFont('CZ', 15)
    c.drawCentredString(cx, H - 0.95 * IN, lab)
    c.setStrokeColor(RULE); c.setLineWidth(0.8)
    c.line(cx - 60, H - 1.08 * IN, cx + 60, H - 1.08 * IN)
    t = titre if chap not in ('P', 'E') else {'P': 'Qaou, 1924', 'E': 'Ce qui suit'}[chap]
    s = fit(t, 'MWBI', 24, x1 - x0 - 40)
    c.setFillColor(RED); c.setFont('MWBI', s); c.drawCentredString(cx, H - 1.52 * IN, t)
    c.setFillColor(GREY); c.setFont('OS', 9)
    rng = f'Planches {ids[0]} à {ids[-1]}' if len(ids) > 1 else f'Planche {ids[0]}'
    c.drawCentredString(cx, H - 1.80 * IN, rng)
    if art:
        path, crop, key = art
        jpg, dw, dh = prep_image(path, 4.6 * IN, 2.75 * IN, crop=crop, key=key)
        x = cx - dw / 2; y = M_BOT + 0.38 * IN
        c.setFillColor(white); c.rect(x - 4, y - 4, dw + 8, dh + 8, stroke=0, fill=1)
        c.drawImage(jpg, x, y, dw, dh)
        c.setStrokeColor(NAVY); c.setLineWidth(0.8); c.rect(x - 4, y - 4, dw + 8, dh + 8, stroke=1, fill=0)


def page_title(c, logos):
    c.setFillColor(PAPER); c.rect(0, 0, W, H, stroke=0, fill=1)
    cx = W / 2
    bana, cc = logos
    jpg, dw, dh = prep_image(bana[0], 3.6 * IN, 0.95 * IN, crop=bana[1], key='logo_bana')
    c.drawImage(jpg, cx - dw / 2, H - 0.45 * IN - dh, dw, dh)
    c.setFillColor(RED); c.setFont('CZ', 30)
    c.drawCentredString(cx, H - 2.05 * IN, 'LES LETTRES')
    c.drawCentredString(cx, H - 2.55 * IN, 'AUX ANCÊTRES')
    c.setStrokeColor(RULE); c.setLineWidth(0.8); c.line(cx - 90, H - 2.75 * IN, cx + 90, H - 2.75 * IN)
    c.setFillColor(INK); c.setFont('MWI', 13)
    c.drawCentredString(cx, H - 3.05 * IN, 'Quand les vivants écrivaient aux morts')
    c.setFillColor(NAVY); c.setFont('OSB', 11)
    c.drawCentredString(cx, H - 3.55 * IN, 'Emma B.')
    jpg, dw, dh = prep_image(cc[0], 2.4 * IN, 0.7 * IN, crop=cc[1], key='logo_cc')
    c.drawImage(jpg, cx - dw / 2, M_BOT + 0.15 * IN, dw, dh)


def page_mentions(c, pno):
    recto, x0, x1 = margins(pno)
    lines = [
        ('MWB', 9, 'BANA ! Les Pisteurs du Temps'),
        ('MWI', 9, 'Les Lettres aux Ancêtres. Quand les vivants écrivaient aux morts'),
        ('MW', 8, ''),
        ('MW', 8, 'Emma B.'),
        ('MW', 8, 'Collection Courant Continental'),
        ('MW', 8, ''),
        ('MW', 8, '© [ANNÉE] [TITULAIRE DES DROITS]. Tous droits réservés.'),
        ('MW', 8, 'ISBN : [à compléter, ou ISBN KDP gratuit]'),
        ('MW', 8, 'Dépôt légal : [à compléter]'),
        ('MW', 8, ''),
        ('MWI', 7.5, 'Les cartouches DOCUMENT, HYPOTHÈSE / RESTITUTION et FICTION, ainsi que les'),
        ('MWI', 7.5, 'badges [D], [H] et [F], indiquent le statut de chaque information.'),
        ('MWI', 7.5, 'Les références entre crochets renvoient à la page « Sources » en fin de volume.'),
        ('MWI', 7.5, 'Les noms, visages et paroles des personnages contemporains sont fictifs.'),
    ]
    y = M_BOT + 0.25 * IN + 14 * len(lines)
    for f, s, t in lines:
        c.setFont(f, s); c.setFillColor(INK); c.drawString(x0, y, t); y -= 14


def dots(c, xa, xb, y):
    c.setFillColor(HexColor('#B9B1A0'))
    x = xa
    while x < xb:
        c.circle(x, y + 2, 0.45, stroke=0, fill=1); x += 3.2


def sommaire_pages(entries, start_pno, draw=None):
    """entries: (kind, label, title, pno). Renvoie nb de pages ; dessine si draw=canvas."""
    lh_ch, lh_pl = 15, 10.2
    colgap = 22
    pages = 0
    i = 0
    while i < len(entries) or pages == 0:
        pno = start_pno + pages
        recto, x0, x1 = margins(pno)
        top = H - M_TOP - (0.55 * IN if pages == 0 else 0.15 * IN)
        colw = (x1 - x0 - colgap) / 2
        if draw:
            if pages == 0:
                draw.setFillColor(NAVY); draw.setFont('CZ', 18)
                draw.drawString(x0, H - M_TOP - 0.32 * IN, 'SOMMAIRE')
                draw.setStrokeColor(RULE); draw.setLineWidth(0.8)
                draw.line(x0, H - M_TOP - 0.42 * IN, x1, H - M_TOP - 0.42 * IN)
            folio(draw, pno)
        for col in range(2):
            y = top - 6
            cx0 = x0 + col * (colw + colgap); cx1 = cx0 + colw
            while i < len(entries):
                kind, lab, title, p = entries[i]
                need = lh_ch + 3 if kind == 'ch' else lh_pl
                if kind == 'ch' and i + 1 < len(entries):
                    need += lh_pl  # pas de titre de chapitre orphelin
                if y - need < M_BOT + 12:
                    break
                if draw:
                    if kind == 'ch':
                        y -= 4
                        draw.setFont('OSB', 8.6); draw.setFillColor(NAVY)
                        t = lab + (f'  ·  {title}' if title else '')
                        draw.drawString(cx0, y, t)
                        draw.setFont('OSB', 8.6); draw.drawRightString(cx1, y, str(p))
                    else:
                        draw.setFont('OSB', 7.6); draw.setFillColor(RED); draw.drawString(cx0 + 4, y, lab)
                        draw.setFont('MW', 7.6); draw.setFillColor(INK)
                        ts = fit(title, 'MW', 7.6, colw - 58)
                        draw.setFont('MW', ts); draw.drawString(cx0 + 26, y, title)
                        tend = cx0 + 26 + tw_(title, 'MW', ts) + 4
                        draw.setFont('OS', 7.6); draw.drawRightString(cx1, y, str(p))
                        dots(draw, tend, cx1 - tw_(str(p), 'OS', 7.6) - 4, y)
                y -= (lh_ch + (4 if kind == 'ch' else 0)) if kind == 'ch' else lh_pl
                i += 1
        pages += 1
        if draw:
            draw.showPage()
        if i >= len(entries):
            break
    return pages


SOURCES = [
    ('Brunton 1927', 'Brunton, G., 1927. Qau and Badari I. Londres, BSAE.'),
    ('Gardiner & Sethe 1928', 'Gardiner, A. H. et K. Sethe, 1928. Egyptian Letters to the Dead, Mainly from the Old and Middle Kingdoms. Londres, Egypt Exploration Society.'),
    ('Gardiner 1930', 'Gardiner, A. H., 1930. « A New Letter to the Dead ». JEA 16, 19-22.'),
    ('Schott 1930', 'Schott, S., 1930. « Die Bitte um ein Kind auf einer Grabfigur des frühen Mittleren Reiches ». JEA 16, 23.'),
    ('Piankoff et Clère 1934', 'Piankoff, A. et J. J. Clère, 1934. « A Letter to the Dead on a Bowl in the Louvre ». JEA 20, 157-169.'),
    ('Desroches-Noblecourt 1953', 'Desroches-Noblecourt, Ch., 1953. « "Concubines du mort" et mères de famille au Moyen Empire ». BIFAO 53, 7-47.'),
    ('Jasnow et Vittmann 1992-1993', 'Jasnow, R. et G. Vittmann, 1992-1993. « An Abnormal Hieratic Letter to the Dead (P. Brooklyn 37.1799 E) ». Enchoria 19/20, 23-43.'),
    ('Donnat 2014', 'Donnat Beauquier, S., 2014. Écrire à ses morts. Grenoble, Jérôme Millon (coll. Horos).'),
    ('Miniaci 2016', 'Miniaci, G., 2016. « Reuniting Philology and Archaeology: The “emic” and “etic” in the Letter of the Dead Qau Bowl UC16163 and its Context ». ZÄS 143, 88-105.'),
    ('Troche 2018', 'Troche, J., 2018. « Letters to the Dead ». UCLA Encyclopedia of Egyptology. DOI 10.5070/G9.3890.'),
    ('Nyord 2021', 'Nyord, R., 2021. « The Letter to Nebetitef on Her First Intermediate Period Stela in the Michael C. Carlos Museum ». JEA 107, 3-19.'),
    ('Horn 2024', 'Horn, M., 2024. « Writing Archaeological Labour at Qau, Egypt, in the 1920s ». Bulletin of the History of Archaeology 34 (1), 9.'),
    ('Schiavo 2024', 'Schiavo, R., 2024. Only the Dead can Tell Us. Thèse de doctorat, Université de Leyde.'),
    ('Wente 1990', 'Wente, E. F., 1990. Letters from Ancient Egypt. Atlanta, Scholars Press, 210-220.'),
    ('UCL', 'UCL, Digital Egypt for Universities : pages « Letters to the Dead », tombe 7695 de Qaou et lettre de Hou (ucl.ac.uk/museums-static/digitalegypt).'),
    ('ARCE', 'ARCE, « The Social Contract of the Afterlife: Ancient Egyptian Letters to the Dead » (arce.org).'),
    ('notice du musée', 'Notices en ligne des musées détenteurs (Michael C. Carlos Museum, Emory ; musée du Louvre ; autres institutions citées dans les cartouches).'),
]


def page_sources(c, pno, first):
    recto, x0, x1 = margins(pno)
    y = H - M_TOP - 0.3 * IN
    c.setFillColor(NAVY); c.setFont('CZ', 16); c.drawString(x0, y, 'SOURCES')
    c.setStrokeColor(RULE); c.setLineWidth(0.8); c.line(x0, y - 7, x1, y - 7)
    c.setFont('MWI', 7.2); c.setFillColor(GREY)
    c.drawString(x0, y - 18, 'Références abrégées dans les planches [entre crochets], et leur forme complète.')
    y -= 34
    from reportlab.lib.utils import simpleSplit
    for k, ref in SOURCES:
        c.setFont('OSB', 7.6); c.setFillColor(RED); c.drawString(x0, y, k)
        lines = simpleSplit(ref, 'MW', 7.2, x1 - x0 - 128)
        c.setFont('MW', 7.2); c.setFillColor(INK)
        for ln in lines:
            c.drawString(x0 + 128, y, ln); y -= 9.2
        y -= 3.2
    folio(c, pno)


def page_fin(c, pno):
    c.setFillColor(PAPER); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(RED); c.setFont('MWBI', 22)
    c.drawCentredString(W / 2, H / 2, '« À nous de garder les noms. »')


# ---------------------------------------------------------------- assemblage
def build():
    avail = {os.path.splitext(f)[0] for f in os.listdir(SRC) if f.endswith('.png')}
    planches = [p for p in PL if p['id'] in avail]
    missing = [p['id'] for p in PL if p['id'] not in avail]
    seq = []  # (type, data)
    seq.append(('title', None)); seq.append(('mentions', None))
    # chapitres présents
    chapters = []
    for ch in CH_ORDER:
        ps = [p for p in planches if p['chapitre'] == ch]
        if ps:
            chapters.append((ch, ps[0]['chapitre_titre'], ps))
    # sommaire : nombre de pages (2 passes)
    body = []
    for ch, t, ps in chapters:
        body.append(('opener', (ch, t, ps)))
        for p in ps:
            body.append(('planche', p))
    back = [('sources', None), ('fin', None)]

    def entries_for(start_body):
        e = []; pno = start_body
        for kind, d in body:
            if kind == 'opener':
                ch, t, ps = d
                e.append(('ch', chap_label(ch), t if ch not in ('P', 'E') else '', pno))
            else:
                e.append(('pl', d['id'], d['titre'], pno))
            pno += 1
        e.append(('ch', 'SOURCES', '', pno))
        return e
    n_som = 1
    for _ in range(3):
        n_som2 = sommaire_pages(entries_for(3 + n_som), 3)
        if n_som2 == n_som:
            break
        n_som = n_som2
    start_body = 3 + n_som
    entries = entries_for(start_body)

    out = os.path.join(ROOT, f'BANA_KDP_Interieur_8.25x6_{VERSION}{SUFFIX}.pdf')
    c = canvas.Canvas(out, pagesize=(W, H), initialFontName='MW', initialFontSize=10)
    c.setTitle('BANA ! Les Lettres aux Ancêtres'); c.setAuthor('Emma B.')
    s001 = os.path.join(SRC, '001.png')
    page_title(c, ((s001, (352, 4, 806, 108)), (s001, (12, 4, 322, 108)))); c.showPage()
    page_mentions(c, 2); c.showPage()
    sommaire_pages(entries, 3, draw=c)
    pno = start_body
    for kind, d in body:
        if kind == 'opener':
            ch, t, ps = d
            first = os.path.join(SRC, ps[0]['id'] + '.png')
            im = Image.open(first); b = panel_box(im)
            bw, bh = b[2] - b[0], b[3] - b[1]
            crop = (b[0] + 6, b[1] + int(bh * 0.09), b[0] + bw // 2 - 6, b[1] + bh // 2 - 6)
            page_opener(c, pno, ch, t, [p['id'] for p in ps], (first, crop, 'op_' + ch))
        else:
            page_planche(c, pno, d, os.path.join(SRC, d['id'] + '.png'))
        c.showPage(); pno += 1
    page_sources(c, pno, True); c.showPage(); pno += 1
    page_fin(c, pno); c.showPage()
    c.save()
    print('intérieur :', out, 'pages :', pno, '| planches :', len(planches), '| manquantes :', len(missing))
    print('manquantes :', ' '.join(missing))
    return out, pno


SPINE_PER_PAGE = 0.002347  # pouce par page, papier couleur KDP (à vérifier dans le calculateur KDP)


def build_cover(npages):
    from reportlab.lib.utils import simpleSplit
    bleed = 0.125 * IN
    spine = max(npages, 24) * SPINE_PER_PAGE * IN
    CW = 2 * bleed + 2 * W + spine
    CH = 2 * bleed + H
    out = os.path.join(ROOT, f'BANA_KDP_Couverture_8.25x6_{npages}p_{VERSION}.pdf')
    c = canvas.Canvas(out, pagesize=(CW, CH), initialFontName='MW', initialFontSize=10)
    # dos et 4e de couverture : fond bleu nuit
    c.setFillColor(NAVY); c.rect(0, 0, bleed + W + spine, CH, stroke=0, fill=1)
    # 1re de couverture : illustration, cadrage pour remplir zone + fond perdu
    fx = bleed + W + spine
    path = os.path.join(SRC, 'couverture.png')
    im = Image.open(path).convert('RGB')
    zw, zh = W + bleed, H + 2 * bleed
    ar = zw / zh
    if im.width / im.height > ar:
        nw = int(im.height * ar); x = (im.width - nw) // 2; crop = (x, 0, x + nw, im.height)
    else:
        nh = int(im.width / ar); y = (im.height - nh) // 2; crop = (0, y, im.width, y + nh)
    jpg, dw, dh = prep_image(path, zw, zh, crop=crop, key='cover_front')
    c.drawImage(jpg, fx, 0, zw, zh)
    # 4e de couverture
    x0 = bleed + 0.55 * IN; x1 = bleed + W - 0.55 * IN
    y = CH - bleed - 0.75 * IN
    c.setFillColor(GOLD); c.setFont('CZ', 18); c.drawString(x0, y, 'LES LETTRES AUX ANCÊTRES')
    y -= 18; c.setFillColor(white); c.setFont('MWI', 10.5)
    c.drawString(x0, y, 'Quand les vivants écrivaient aux morts')
    y -= 26
    txt = ('Qaou, Haute-Égypte, 1924. Dans une tombe sans éclat, des ouvriers dégagent un bol de terre '
           'rouge couvert d’écriture. Quatre mille ans plus tôt, quelqu’un a écrit à un mort.'
           '|Amani, Néo et Mariam remontent la piste de ces « lettres aux morts » : sur un bol, une bande '
           'de lin, un papyrus, une stèle. Des vivants y demandent justice, protection, une naissance.'
           '|Une bande dessinée documentaire qui distingue, case par case, ce que l’on sait, ce que l’on '
           'suppose et ce que l’on invente.')
    c.setFont('MW', 9.2)
    for para in txt.split('|'):
        for ln in simpleSplit(para, 'MW', 9.2, x1 - x0):
            c.drawString(x0, y, ln); y -= 12.6
        y -= 6
    c.setFillColor(GOLD); c.setFont('MWBI', 10.5)
    c.drawString(x0, y - 4, '« À nous de garder les noms. »')
    c.setFillColor(white); c.setFont('OSB', 8)
    c.drawString(x0, bleed + 0.5 * IN, 'COURANT CONTINENTAL · BANA ! Les Pisteurs du Temps')
    # zone code-barres KDP (laisser vide) : 2 x 1,2 po en bas à droite de la 4e
    # dos
    sx = bleed + W
    if npages >= 79:
        c.saveState(); c.translate(sx + spine / 2, CH / 2); c.rotate(-90)
        fs = min(9, spine - 0.125 * IN)
        c.setFillColor(white); c.setFont('OSB', fs)
        c.drawCentredString(0, -fs / 2.8, 'BANA !  ·  LES LETTRES AUX ANCÊTRES  ·  EMMA B.')
        c.restoreState()
    c.save()
    print('couverture :', out, f'{CW/IN:.3f} x {CH/IN:.3f} po, dos {spine/IN:.3f} po')


if __name__ == '__main__':
    out, n = build()
    build_cover(n)
