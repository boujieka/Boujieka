# Assemblage KDP : intérieur (8.5 x 11 in, fond perdu) + couverture complète
import os, sys, io
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
F = '/usr/share/fonts/truetype/crosextra/'
pdfmetrics.registerFont(TTFont('Cal', F+'Caladea-Regular.ttf'))
pdfmetrics.registerFont(TTFont('CalB', F+'Caladea-Bold.ttf'))
pdfmetrics.registerFont(TTFont('CalI', F+'Caladea-Italic.ttf'))
pdfmetrics.registerFont(TTFont('CalBI', F+'Caladea-BoldItalic.ttf'))
NAVY = (0x12/255, 0x22/255, 0x40/255); GOLD = (0xC9/255, 0x9A/255, 0x2E/255)
CREAM = (0xF7/255, 0xEF/255, 0xDC/255); INK = (0x1E/255, 0x1A/255, 0x16/255)
TW, TH, B = 8.5, 11.0, 0.125
PW, PH = (TW + B) * inch, (TH + 2*B) * inch
SRC = sys.argv[1] if len(sys.argv) > 1 else 'fin'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out'
os.makedirs(OUT, exist_ok=True)

# ---- contenu ----
PL = [l.rstrip('\n').split('\t') for l in open('pages.tsv', encoding='utf-8') if l.strip() and not l.startswith('#')]
# colonnes : id, section, libellé sommaire
FRONT = 4
def folio(i): return FRONT + 1 + i

def img_jpeg(path, rotate=False):
    im = Image.open(path).convert('RGB')
    if rotate: im = im.rotate(90, expand=True)
    sc = float(os.environ.get('SCALE', '1'))
    if sc != 1: im = im.resize((int(im.width * sc), int(im.height * sc)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=int(os.environ.get('JQ', '90')), subsampling=0, dpi=(300, 300), optimize=True); b.seek(0)
    return ImageReader(b), im.size

def page_box(n):
    """Zone utile (en points) de la page physique n (1 = recto). Marges depuis la coupe : intérieur 0,5 in, extérieur, haut, bas 0,4 in."""
    odd = n % 2 == 1
    tx0 = 0 if odd else B            # bord de coupe gauche dans le PDF
    inner, outer, tb = 0.5, 0.4, 0.4
    x0 = tx0 + (inner if odd else outer); x1 = tx0 + TW - (outer if odd else inner)
    y0 = B + tb; y1 = B + TH - tb
    return x0*inch, y0*inch, x1*inch, y1*inch, tx0*inch

def bg(c, col):
    c.setFillColorRGB(*col); c.rect(0, 0, PW, PH, stroke=0, fill=1)

def centered(c, txt, y, font, size, col, n):
    x0, _, x1, _, _ = page_box(n); c.setFont(font, size); c.setFillColorRGB(*col)
    c.drawCentredString((x0+x1)/2, y, txt)

def wrap(txt, font, size, width):
    words, lines, cur = txt.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if pdfmetrics.stringWidth(t, font, size) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def para(c, txt, x, y, width, font='Cal', size=10.5, lead=14, col=INK, align='left'):
    c.setFont(font, size); c.setFillColorRGB(*col)
    for ln in wrap(txt, font, size, width):
        if align == 'center': c.drawCentredString(x + width/2, y, ln)
        else: c.drawString(x, y, ln)
        y -= lead
    return y

def rule(c, n, y, w=2.2*inch):
    x0, _, x1, _, _ = page_box(n); m = (x0+x1)/2
    c.setStrokeColorRGB(*GOLD); c.setLineWidth(1.2); c.line(m - w/2, y, m + w/2, y)

def interior():
    c = canvas.Canvas(f'{OUT}/Maitres_de_la_Vie_T4_interieur_KDP.pdf', pagesize=(PW, PH))
    c.setTitle('Les Maîtres de la Vie, tome IV. Dieux guérisseurs et Maîtres des venins')
    c.setAuthor('Emma B.'); c.setSubject('BANA ! Les Pisteurs du Temps')
    # p1 titre
    n = 1; bg(c, CREAM)
    centered(c, 'BANA ! Les Pisteurs du Temps', PH - 2.0*inch, 'CalI', 15, NAVY, n)
    centered(c, 'LES MAÎTRES', PH - 3.4*inch, 'CalB', 46, NAVY, n)
    centered(c, 'DE LA VIE', PH - 4.1*inch, 'CalB', 46, NAVY, n)
    rule(c, n, PH - 4.5*inch)
    centered(c, 'Tome IV', PH - 5.1*inch, 'CalB', 24, GOLD, n)
    centered(c, 'Dieux guérisseurs et Maîtres des venins', PH - 5.7*inch, 'CalB', 21, NAVY, n)
    centered(c, 'La médecine de l’Égypte ancienne restituée par ses papyrus', PH - 6.15*inch, 'CalI', 13, INK, n)
    centered(c, 'Emma B.', 2.4*inch, 'CalBI', 20, NAVY, n)
    centered(c, 'Courant Continental', 1.6*inch, 'Cal', 11.5, INK, n)
    c.showPage()
    # p2 mentions
    n = 2; bg(c, CREAM); x0, y0, x1, y1, _ = page_box(n); w = x1 - x0
    y = y1 - 3.2*inch
    blocks = [
      ('CalB', 'Les Maîtres de la Vie, tome IV. Dieux guérisseurs et Maîtres des venins'),
      ('Cal', 'Collection BANA ! Les Pisteurs du Temps. Courant Continental.'),
      ('Cal', '© 2026 Emma B. Tous droits réservés. Aucune partie de cet ouvrage ne peut être reproduite sans l’autorisation écrite de l’autrice.'),
      ('CalB', 'Sources antiques et éditions utilisées'),
      ('Cal', 'Papyrus de Brooklyn 47.218.48 et 47.218.85 : S. H. Aufrère, Thot Hermès l’Égyptien (2012), d’après la numérotation de S. Sauneron (1989) ; W. Golding (2020). Papyrus de Turin et stèle Metternich : E. A. W. Budge (1912), révisé sur C. E. Sander-Hansen (1956).'),
      ('CalB', 'Lire les cases'),
      ('Cal', 'Chaque case porte un indice : ✓ le texte antique le dit ; ~ c’est déduit ou très probable ; ? c’est un choix du récit. Les noms des personnages et les décors sont inventés.'),
      ('CalB', 'Avertissement de sécurité médicale'),
      ('Cal', 'Cet album est un document d’histoire. Les remèdes anciens qu’il présente ne doivent jamais être appliqués. Une morsure de serpent ou une piqûre de scorpion est une urgence : appelez les secours et rendez-vous sans attendre dans un centre de santé.'),
    ]
    for f, t in blocks:
        if f == 'CalB': y -= 6
        y = para(c, t, x0, y, w, font=f, size=10 if f == 'Cal' else 10.5, lead=13.5) - 6
    c.showPage()
    # p3-4 sommaire
    entries = []
    for i, (pid, sec, lab) in enumerate(PL):
        entries.append((sec, lab, folio(i)))
    half = (len(entries) + 1) // 2
    dense = len(entries) > 70
    LS, FS, SG = ((11.5, 9.5, 15) if len(entries) > 86 else (13, 10.5, 17)) if dense else (15, 11, 19)
    # coupe propre : ne pas couper au milieu d'une séquence si possible
    for part, n in ((entries[:half], 3), (entries[half:], 4)):
        bg(c, CREAM); x0, y0, x1, y1, _ = page_box(n)
        y = y1 - 0.5*inch
        if n == 3:
            centered(c, 'Sommaire', y, 'CalB', 30, NAVY, n); y -= 0.25*inch; rule(c, n, y); y -= 0.45*inch
        else:
            y -= 0.2*inch
        cur = None
        for sec, lab, fo in part:
            if sec != cur:
                y -= 6; c.setFont('CalB', 13); c.setFillColorRGB(*GOLD); c.drawString(x0, y, sec); y -= SG; cur = sec
            c.setFont('Cal', FS); c.setFillColorRGB(*INK)
            lab_w = x1 - x0 - 0.6*inch
            lines = wrap(lab, 'Cal', FS, lab_w)
            for k, ln in enumerate(lines):
                c.drawString(x0 + 0.15*inch, y, ln)
                if k == len(lines) - 1:
                    tw = pdfmetrics.stringWidth(ln, 'Cal', FS)
                    c.setFillColorRGB(0.55, 0.5, 0.42)
                    dots = x0 + 0.15*inch + tw + 4
                    while dots < x1 - 0.35*inch: c.drawString(dots, y, '.'); dots += 4
                    c.setFillColorRGB(*INK); c.drawRightString(x1, y, str(fo))
                y -= LS
            assert y > y0, 'sommaire trop long'
        c.showPage()
    # planches
    for i, (pid, sec, lab) in enumerate(PL):
        n = folio(i); bg(c, NAVY)
        x0, y0, x1, y1, _ = page_box(n)
        rot = pid == 'S2'
        ir, (iw, ih) = img_jpeg(f'{SRC}/{pid}.png', rotate=rot)
        bw, bh = x1 - x0, y1 - y0
        s = min(bw/iw, bh/ih); dw, dh = iw*s, ih*s
        c.drawImage(ir, x0 + (bw-dw)/2, y0 + (bh-dh)/2, dw, dh)
        c.showPage()
    extra = 0
    if (FRONT + len(PL) + 1) % 2 == 1:   # nombre de pages pair
        n = folio(len(PL)); bg(c, CREAM); x0, y0, x1, y1, _ = page_box(n)
        centered(c, 'Notes', y1 - 1.2*inch, 'CalB', 22, NAVY, n); rule(c, n, y1 - 1.45*inch)
        c.setStrokeColorRGB(0.8, 0.74, 0.6); c.setLineWidth(0.5)
        yy = y1 - 2.1*inch
        while yy > y0 + 0.6*inch:
            c.line(x0 + 0.3*inch, yy, x1 - 0.3*inch, yy); yy -= 0.38*inch
        c.showPage(); extra = 1
    # page finale
    n = folio(len(PL) + extra); bg(c, CREAM); x0, y0, x1, y1, _ = page_box(n); w = x1 - x0
    y = y1 - 2.6*inch
    centered(c, 'À retenir', y, 'CalB', 26, NAVY, n); y -= 0.25*inch; rule(c, n, y); y -= 0.5*inch
    for t in ['Les Égyptiens observaient avec soin : le témoin, la plaie, le serpent. Leurs livres classaient trente-huit « serpents » et prescrivaient paroles et remèdes.',
              'Un remède attesté dans un papyrus nous apprend ce que l’on faisait il y a plus de deux mille ans. Il ne dit rien de son efficacité.',
              'Aujourd’hui, une morsure de serpent ou une piqûre de scorpion est une urgence médicale. On n’attend pas, on ne capture pas l’animal, on ne suit aucune recette ancienne : on appelle les secours.']:
        y = para(c, t, x0 + 0.3*inch, y, w - 0.6*inch, size=12.5, lead=17, align='center') - 14
    c.showPage()
    c.save()
    return folio(len(PL) + extra)

def cover(npages):
    spine = npages * 0.002347   # papier couleur premium
    W = (B + TW + spine + TW + B) * inch; H = (TH + 2*B) * inch
    c = canvas.Canvas(f'{OUT}/Maitres_de_la_Vie_T4_couverture_KDP.pdf', pagesize=(W, H))
    bg_rect = lambda col: (c.setFillColorRGB(*col), c.rect(0, 0, W, H, stroke=0, fill=1))
    bg_rect(NAVY)
    # face avant : image recadrée sur la zone face + fond perdu droit
    fx0 = (B + TW + spine) * inch; fw = (TW + B) * inch
    im = Image.open(f'{SRC}/couverture.png').convert('RGB')
    tgt_ratio = fw / H; r = im.width / im.height
    if r < tgt_ratio:
        newW = int(im.height * tgt_ratio); pad = newW - im.width
        import numpy as np
        a = np.array(im); left = pad // 2; right = pad - left
        a = np.pad(a, ((0, 0), (left, right), (0, 0)), mode='edge')
        im2 = Image.fromarray(a)
        blur = im2.filter(ImageFilter.GaussianBlur(6)); mask = Image.new('L', im2.size, 0)
        from PIL import ImageDraw; d = ImageDraw.Draw(mask); d.rectangle([0, 0, left+4, im2.height], fill=255); d.rectangle([im2.width-right-4, 0, im2.width, im2.height], fill=255)
        im = Image.composite(blur, im2, mask)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=95, subsampling=0); b.seek(0)
    c.drawImage(ImageReader(b), fx0, 0, fw, H)
    # dos
    bx0 = (B + 0.55) * inch; bw = (TW - 1.1) * inch
    y = H - (B + 1.3) * inch
    c.setFillColorRGB(*GOLD); c.setFont('CalI', 14); c.drawCentredString(bx0 + bw/2, y, 'BANA ! Les Pisteurs du Temps'); y -= 0.55*inch
    c.setFillColorRGB(1, 1, 1); c.setFont('CalB', 28); c.drawCentredString(bx0 + bw/2, y, 'Les Maîtres de la Vie'); y -= 0.42*inch
    c.setFillColorRGB(*GOLD); c.setFont('CalB', 17); c.drawCentredString(bx0 + bw/2, y, 'Tome IV. Dieux guérisseurs et Maîtres des venins'); y -= 0.6*inch
    txt = ['À l’aube, dans un champ de la région d’Héliopolis, un serpent blanc mord Padiousir. Sa fille Tamit court chercher le dompteur-de-Selkis, le spécialiste des morsures et des piqûres.',
           'Avant de soigner, il faut reconnaître le serpent. Le dompteur interroge l’enfant, examine la plaie, ouvre son livre de trente-huit « serpents » et récite la formule qu’Isis arracha à Rê.',
           'Cet album suit pas à pas les textes antiques : le papyrus de Brooklyn, le papyrus de Turin et la stèle Metternich. Chaque case dit ce que la source affirme, ce que l’on déduit et ce que le récit invente.']
    for t in txt:
        y = para(c, t, bx0, y, bw, font='Cal', size=13, lead=18, col=(0.97, 0.94, 0.86), align='center') - 12
    y -= 6
    y = para(c, 'Document historique : ces remèdes ne doivent jamais être appliqués. Une morsure de serpent est une urgence médicale.', bx0, y, bw, font='CalI', size=11, lead=15, col=GOLD, align='center')
    c.setFillColorRGB(0.97, 0.94, 0.86); c.setFont('CalBI', 16); c.drawString(bx0, (B + 0.75) * inch, 'Emma B.')
    c.setFont('Cal', 10.5); c.drawString(bx0, (B + 0.5) * inch, 'Courant Continental')
    c.save()
    return spine, W/inch, H/inch

if __name__ == '__main__':
    n = interior(); sp, W, H = cover(n)
    print('pages intérieur', n, 'dos', round(sp, 4), 'couverture', round(W, 3), 'x', H)
