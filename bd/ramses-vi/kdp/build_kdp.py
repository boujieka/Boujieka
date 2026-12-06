"""Assemble l'intérieur et la couverture KDP d'un volume de la série.

Format : broché KDP 8,25 x 6 po (paysage), couleur premium, avec fond perdu.
Usage : python3 build_kdp.py                 -> Volume 1 (ce dossier)
        python3 build_kdp.py ../volume2/kdp  -> autre volume : manifest.txt, sources/, volume.json
Sorties : <dossier>/sortie/interieur.pdf + couverture.pdf + aperçus
"""
import hashlib
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = Path(__file__).resolve().parent                    # polices et logos communs
BASE = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE   # dossier du volume
OUT = BASE / "sortie"
CACHE = BASE / "build"
BRAND = HERE.parent / "brand"

IN = 72.0
TRIM_W, TRIM_H, BLEED = 8.25, 6.0, 0.125
PAGE_W, PAGE_H = TRIM_W + BLEED, TRIM_H + 2 * BLEED      # fond perdu : extérieur, haut, bas
MARGIN = 0.375                                             # intérieur et extérieur (KDP, 24-150 p., avec fond perdu)
SPINE_PER_PAGE = 0.002347                                  # couleur premium (KDP)
SPINE_TEXT_MIN_PAGES = 79                                  # KDP : pas de texte au dos en dessous

NAVY, NAVY_DARK = HexColor("#0e1830"), HexColor("#0a1124")
GOLD, CREAM, MUTED = HexColor("#d4a94f"), HexColor("#f3e6c8"), HexColor("#b9ad92")
TAG = {"H": HexColor("#2f6f4f"), "F": HexColor("#2c5d8a"), "S": HexColor("#8a4b2c")}

pdfmetrics.registerFont(TTFont("Cinzel", str(HERE / "fonts/Cinzel.ttf")))
pdfmetrics.registerFont(TTFont("Garamond", str(HERE / "fonts/EBGaramond.ttf")))
pdfmetrics.registerFont(TTFont("GaramondIt", str(HERE / "fonts/EBGaramond-Italic.ttf")))

TITLE = "Les Mystères du tombeau de Ramsès VI"
VOL = {
    "num": 1,
    "sub1": "Le Livre de la Terre",
    "sub2": "Le secret de la renaissance solaire",
    "personnages": "le Dr Kerbu, Nefertari Hassan, Adel Mansour, Maya, Julien Marsac",
    "historiques": None,
    "fiction": "la mission scientifique et l'accès nocturne au tombeau",
    "lecture_note": "Les salles du tombeau sont désignées par les lettres du Theban Mapping Project "
                    "(de A, l'entrée, à K, au bout de l'axe).",
}
if (BASE / "volume.json").exists():
    VOL.update(json.loads((BASE / "volume.json").read_text(encoding="utf8")))
SUBTITLE = f"{VOL['sub1']} — {VOL['sub2']}"
VOL_LABEL = VOL.get("vol_label", f"Volume {VOL['num']}")        # « Volume 2 », « L'intégrale »
AUTHOR = "Emma B."
MOTTO = ("« … comme si le dieu solaire allait d'un commencement à un autre sans jamais "
         "atteindre la “fin”. »")
MOTTO_SRC = "J. C. Darnell (2018, p. 498), paraphrasant J. A. Roberson (2012, p. 148)"


# ---------------------------------------------------------------- images

def prepared(src: Path, target_w_in=7.0, dpi=300) -> Path:
    """Agrandit l'image (Lanczos) pour atteindre 300 ppp à la taille imprimée, l'accentue légèrement ;
    JPEG haute qualité en cache. (Agrandir n'ajoute pas de détail : seule une source plus grande le fait.)"""
    CACHE.mkdir(exist_ok=True)
    tag = hashlib.md5(str(src.resolve()).encode()).hexdigest()[:6]   # deux volumes = mêmes noms de fichiers
    dst = CACHE / (f"{src.stem}_{tag}_{dpi}ppp.jpg")
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        im = Image.open(src).convert("RGB")
        scale = max(1.0, target_w_in * dpi / im.width)
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
        im.save(dst, "JPEG", quality=92, subsampling=0, dpi=(dpi, dpi))
    return dst


def read_manifest():
    pages = []
    for line in (BASE / "manifest.txt").read_text(encoding="utf8").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        path, _, label = (p.strip() for p in line.partition("|"))
        pages.append({"src": path, "label": label or None})
    return pages


# ---------------------------------------------------------------- mise en page

def trim_box(page_no):
    """Zone de coupe (x0, y0) en points. Page impaire = belle page : petit fond (reliure) à gauche."""
    x0 = 0 if page_no % 2 == 1 else BLEED * IN
    return x0, BLEED * IN


def content_box(page_no):
    x0, y0 = trim_box(page_no)
    return (x0 + MARGIN * IN, y0 + MARGIN * IN,
            (TRIM_W - 2 * MARGIN) * IN, (TRIM_H - 2 * MARGIN) * IN)


def background(c):
    c.setFillColor(NAVY)
    c.rect(0, 0, PAGE_W * IN, PAGE_H * IN, stroke=0, fill=1)


def centered(c, text, y, font, size, color, x_center):
    c.setFont(font, size)
    c.setFillColor(color)
    c.drawCentredString(x_center, y, text)


def wrap(text, font, size, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if pdfmetrics.stringWidth(test, font, size) <= width:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def paragraph(c, text, x, y, width, font="Garamond", size=10, color=CREAM, leading=None):
    leading = leading or size * 1.3
    c.setFont(font, size)
    c.setFillColor(color)
    for line in wrap(text, font, size, width):
        c.drawString(x, y, line)
        y -= leading
    return y


def gold_rule(c, x_center, y, half):
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.8)
    c.line(x_center - half, y, x_center + half, y)


def brand_asset(name, transparent_white=False):
    """Logo de la marque, mis en cache ; option : blanc -> transparent (PNG)."""
    CACHE.mkdir(exist_ok=True)
    src = BRAND / name
    dst = CACHE / (src.stem + ("_alpha.png" if transparent_white else ".png"))
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        im = Image.open(src).convert("RGBA")
        if transparent_white:
            px = im.load()
            for yy in range(im.height):
                for xx in range(im.width):
                    r, g, b, a = px[xx, yy]
                    m = min(r, g, b)
                    if m > 175:                     # fond blanc -> transparent, bord adouci
                        px[xx, yy] = (r, g, b, max(0, min(255, round(255 * (232 - m) / 57))))
            im = im.crop(im.getbbox())
        im.save(dst)
    return dst


def signature(c, xc, y, h):
    """Signature « Emma B. » (dorée), fond blanc rendu transparent, centrée en xc, base en y."""
    if not (BRAND / "signature_emma_b.jpg").exists():
        centered(c, f"{AUTHOR.upper()} PRÉSENTE", y + 14, "Cinzel", 11, GOLD, xc)
        return
    img = brand_asset("signature_emma_b.jpg", transparent_white=True)
    w, hh = Image.open(img).size
    dw = h * w / hh
    c.drawImage(str(img), xc - dw / 2, y, dw, h, mask="auto")


def logo_card(c, xc, yc, size):
    """Logo Courant Continental sur une carte crème arrondie (le logo a un fond blanc)."""
    if not (BRAND / "logo_courant_continental.jpg").exists():
        return
    img = brand_asset("logo_courant_continental.jpg")
    pad = size * 0.06
    c.setFillColor(HexColor("#ffffff"))
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.6)
    c.roundRect(xc - size / 2 - pad, yc - size / 2 - pad, size + 2 * pad, size + 2 * pad, 5, stroke=1, fill=1)
    c.drawImage(str(img), xc - size / 2, yc - size / 2, size, size)


def page_image(c, page_no, src):
    bx, by, bw, bh = content_box(page_no)
    img = prepared(BASE / src)
    w, h = Image.open(img).size
    s = min(bw / w, bh / h)
    dw, dh = w * s, h * s
    x, y = bx + (bw - dw) / 2, by + (bh - dh) / 2
    c.drawImage(str(img), x, y, dw, dh)
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.6)
    c.rect(x - 2, y - 2, dw + 4, dh + 4, stroke=1, fill=0)
    return Image.open(BASE / src).width / (dw / IN)     # résolution réelle de la source (ppp)


def page_titre(c, page_no):
    bx, by, bw, bh = content_box(page_no)
    xc = bx + bw / 2
    top = by + bh
    signature(c, xc, top - 48, 46)
    gold_rule(c, xc, top - 52, 150)
    centered(c, "LES MYSTÈRES DU", top - 105, "Cinzel", 26, GOLD, xc)
    centered(c, "TOMBEAU DE RAMSÈS VI", top - 148, "Cinzel", 36, GOLD, xc)
    gold_rule(c, xc, top - 172, 150)
    centered(c, VOL["sub1"], top - 205, "GaramondIt", 20, CREAM, xc)
    centered(c, VOL["sub2"], top - 228, "GaramondIt", 15, CREAM, xc)
    centered(c, VOL_LABEL.upper(), top - 275, "Cinzel", 14, GOLD, xc)
    centered(c, "Une aventure archéologique du Dr Kerbu", by + 20, "Garamond", 12, MUTED, xc)
    logo_card(c, bx + bw - 34, by + 34, 56)


def page_mentions(c, page_no):
    bx, by, bw, bh = content_box(page_no)
    x, w = bx + 20, bw - 40 - 120          # colonne de texte : la carte du logo occupe le coin bas droit
    y = by + bh - 20
    blocks = [
        ("Cinzel", 10, GOLD, f"{TITLE} — {VOL_LABEL}"),
        ("GaramondIt", 10, CREAM, SUBTITLE),
        None,
        ("Garamond", 9.5, CREAM, f"© 2026 {AUTHOR} Tous droits réservés."),
        ("Garamond", 9.5, CREAM, "ISBN : [à compléter avant publication]"),
        ("Garamond", 9.5, CREAM, "Dépôt légal : [mois année]"),
        ("Garamond", 9.5, CREAM, "Impression à la demande. Le lieu d'impression figure sur la dernière page."),
        None,
        ("Cinzel", 9, GOLD, "Avertissement"),
        ("Garamond", 9.5, CREAM,
         "Cette bande dessinée est une œuvre de fiction appuyée sur des sources historiques. Les "
         f"personnages contemporains ({VOL['personnages']}), "
         f"{VOL['fiction']} sont imaginaires ; toute ressemblance "
         "avec des personnes existantes serait fortuite. Les reconstitutions de l'Antiquité et les "
         "scènes mythologiques sont des interprétations visuelles, et non des copies exactes des parois."),
        *([("Garamond", 9.5, CREAM, VOL["historiques"])] if VOL["historiques"] else []),
        None,
        ("Garamond", 9.5, CREAM,
         "Les illustrations ont été réalisées à l'aide d'un outil de génération d'images par "
         f"intelligence artificielle, sous la direction éditoriale d'{AUTHOR}"),
    ]
    logo_card(c, bx + bw - 52, by + 52, 92)
    for b in blocks:
        if b is None:
            y -= 12
            continue
        font, size, color, text = b
        y = paragraph(c, text, x, y, w, font, size + 1, color) - 3


def page_lecture(c, page_no):
    bx, by, bw, bh = content_box(page_no)
    xc = bx + bw / 2
    top = by + bh
    centered(c, "COMMENT LIRE CETTE BANDE DESSINÉE", top - 26, "Cinzel", 14, GOLD, xc)
    gold_rule(c, xc, top - 40, 170)
    y = top - 72
    rows = [
        ("H", "Histoire documentée", "Monuments, inscriptions, dates et faits vérifiables, sourcés dans les "
              "pages documentaires."),
        ("F", "Fiction", "Personnages d'aujourd'hui, dialogues, mission scientifique et péripéties."),
        ("S", "Symbolisme", "Interprétations philosophiques ou poétiques, présentées comme telles."),
    ]
    for tag, name, text in rows:
        c.setFillColor(TAG[tag])
        c.roundRect(bx + 30, y - 6, 30, 20, 4, stroke=0, fill=1)
        centered(c, f"[{tag}]", y, "Cinzel", 10, CREAM, bx + 45)
        c.setFont("Cinzel", 10.5)
        c.setFillColor(GOLD)
        c.drawString(bx + 75, y + 2, name)
        paragraph(c, text, bx + 75, y - 13, bw - 120, size=10)
        y -= 62
    y -= 4
    y = paragraph(c, "Les cases bordées d'un liseré doré sont des reconstitutions : le passé ou le "
                     "monde des dieux, tel que les images le racontent — pas un événement réel.",
                  bx + 30, y, bw - 60, "GaramondIt", 10.5)
    paragraph(c, VOL["lecture_note"], bx + 30, y - 8, bw - 60, "GaramondIt", 10.5)


def toc_line(c, x1, x2, y, label, no, size):
    c.setFont("Garamond", size)
    c.setFillColor(CREAM)
    c.drawString(x1, y, label)
    c.drawRightString(x2, y, str(no))
    lw = pdfmetrics.stringWidth(label, "Garamond", size)
    nw = pdfmetrics.stringWidth(str(no), "Garamond", size)
    c.setFillColor(MUTED)
    dots_x = x1 + lw + 6
    while dots_x < x2 - nw - 6:
        c.drawString(dots_x, y, ".")
        dots_x += size * 0.38


def page_sommaire(c, page_no, entries):
    """entries : (libellé, page, groupe) ; plusieurs groupes (intégrale) -> une colonne par volume."""
    bx, by, bw, bh = content_box(page_no)
    xc = bx + bw / 2
    top = by + bh
    centered(c, "SOMMAIRE", top - 26, "Cinzel", 16, GOLD, xc)
    gold_rule(c, xc, top - 40, 120)
    groups = []
    for label, no, grp in entries:
        if not groups or groups[-1][0] != grp:
            groups.append((grp, []))
        groups[-1][1].append((label, no))
    if len(groups) == 1:
        y = top - 80
        x1, x2 = bx + 70, bx + bw - 70
        items = groups[0][1]
        step = min(30, (y - by - 14) / max(1, len(items) - 1))
        for label, no in items:
            toc_line(c, x1, x2, y, label, no, 13)
            y -= step
        return
    col_w = (bw - 40) / len(groups)
    for k, (grp, items) in enumerate(groups):
        x1 = bx + 10 + k * (col_w + 20)
        x2 = x1 + col_w - 10
        y = top - 70
        head = items[0] if grp else None
        if grp:                                   # 1er élément = l'ouverture du volume
            label, no = items[0]
            c.setFont("Cinzel", 11)
            c.setFillColor(GOLD)
            c.drawString(x1, y, grp["titre"].upper())
            c.drawRightString(x2, y, str(no))
            y -= 15
            c.setFont("GaramondIt", 11)
            c.setFillColor(CREAM)
            c.drawString(x1, y, grp["sous_titre"])
            y -= 20
            items = items[1:]
        step = min(22, (y - by - 8) / max(1, len(items) - 1))
        for label, no in items:
            short = label.split(" — ", 1)
            txt = label if pdfmetrics.stringWidth(label, "Garamond", 10.5) < col_w - 40 else short[0] + " — " + short[1][:28] + "…"
            toc_line(c, x1, x2, y, txt, no, 10.5)
            y -= step


def page_volume(c, page_no, grp):
    """Page d'ouverture d'un volume dans l'intégrale : sa couverture et son titre."""
    bx, by, bw, bh = content_box(page_no)
    xc = bx + bw / 2
    top = by + bh
    art = grp.get("image")
    tx = xc
    if art and (BASE / art).exists():
        img = prepared(BASE / art, target_w_in=4.2)
        w, h = Image.open(img).size
        dh = bh - 40
        dw = dh * w / h
        if dw > bw * 0.58:
            dw = bw * 0.58
            dh = dw * h / w
        x = bx + 10
        y = by + (bh - dh) / 2
        c.drawImage(str(img), x, y, dw, dh)
        c.setStrokeColor(GOLD)
        c.setLineWidth(0.8)
        c.rect(x - 2, y - 2, dw + 4, dh + 4, stroke=1, fill=0)
        tx = x + dw + (bx + bw - (x + dw)) / 2
    yc = by + bh / 2
    centered(c, grp["titre"].upper(), yc + 52, "Cinzel", 26, GOLD, tx)
    gold_rule(c, tx, yc + 36, 80)
    y = yc + 8
    half = (bx + bw - tx) * 2 - 30 if art else bw - 120
    for line in wrap(grp["sous_titre"], "GaramondIt", 18, half):
        centered(c, line, y, "GaramondIt", 18, CREAM, tx)
        y -= 23
    for line in wrap(grp.get("sous_titre2", ""), "GaramondIt", 13, half):
        centered(c, line, y - 2, "GaramondIt", 13, MUTED, tx)
        y -= 18


def page_a_suivre(c, page_no, heading="À SUIVRE…"):
    bx, by, bw, bh = content_box(page_no)
    xc = bx + bw / 2
    yc = by + bh / 2
    centered(c, heading, yc + 60, "Cinzel", 24, GOLD, xc)
    gold_rule(c, xc, yc + 40, 110)
    y = yc + 5
    for line in wrap(MOTTO, "GaramondIt", 14, bw - 140):
        centered(c, line, y, "GaramondIt", 14, CREAM, xc)
        y -= 19
    centered(c, MOTTO_SRC, y - 8, "Garamond", 9.5, MUTED, xc)


GENERATED = {"@titre": page_titre, "@mentions": page_mentions, "@lecture": page_lecture,
             "@a_suivre": page_a_suivre,
             "@fin": lambda c, n: page_a_suivre(c, n, VOL.get("fin", f"FIN DU VOLUME {VOL['num']}"))}


def build_interior():
    pages = read_manifest()
    vols = {str(v["num"]): v for v in VOL.get("volumes", [])}
    entries, grp = [], None
    for i, p in enumerate(pages):
        if p["src"].startswith("@volume"):
            grp = vols[p["src"].split()[1]]
            entries.append((grp["titre"], i + 1, grp))
        elif p["label"]:
            entries.append((p["label"], i + 1, grp))
    OUT.mkdir(exist_ok=True)
    c = canvas.Canvas(str(OUT / "interieur.pdf"), pagesize=(PAGE_W * IN, PAGE_H * IN), initialFontName="Garamond")
    c.setTitle(f"{TITLE} — {VOL_LABEL}")
    c.setAuthor(AUTHOR)
    report = []
    for i, p in enumerate(pages, start=1):
        background(c)
        if p["src"] == "@sommaire":
            page_sommaire(c, i, entries)
        elif p["src"].startswith("@volume"):
            page_volume(c, i, vols[p["src"].split()[1]])
        elif p["src"] in GENERATED:
            GENERATED[p["src"]](c, i)
        else:
            dpi = page_image(c, i, p["src"])
            report.append((i, p["src"], dpi))
        c.showPage()
    c.save()
    return len(pages), report


# ---------------------------------------------------------------- couverture

def split_wrap(path):
    """Sépare 4e de couverture / dos / 1re de couverture dans la maquette (repère : colonnes bleu nuit du dos)."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    navy = []
    for x in range(int(w * 0.40), int(w * 0.60)):
        col = [im.getpixel((x, y)) for y in range(0, h, 6)]
        r = sum(c[0] for c in col) / len(col)
        b = sum(c[2] for c in col) / len(col)
        if b - r > 20:
            navy.append(x)
    left, right = min(navy), max(navy)
    return im.crop((0, 0, left - 1, h)), im.crop((right + 3, 0, w, h))


def erase_barcode(back):
    """Efface le code-barres (ISBN invalide) : cadre blanc en bas à droite, remplacé par un flou sombre."""
    w, h = back.size
    g = back.convert("L")
    # lignes et colonnes majoritairement blanches = cadre du code-barres (le texte clair, lui, est clairsemé)
    x0, y0 = int(w * 0.55), int(h * 0.70)
    white = lambda x, y: g.getpixel((x, y)) > 238
    rows = [y for y in range(y0, h) if sum(white(x, y) for x in range(x0, w)) > (w - x0) * 0.35]
    if not rows:
        return back
    cols = [x for x in range(x0, w) if sum(white(x, y) for y in range(min(rows), max(rows) + 1)) > len(rows) * 0.5]
    xs, ys = cols or [x0], rows
    box = (max(min(xs) - 6, 0), max(min(ys) - 6, 0), min(max(xs) + 6, w), min(max(ys) + 6, h))
    blurred = ImageEnhance.Brightness(back.filter(ImageFilter.GaussianBlur(60))).enhance(0.32)
    out = back.copy()
    out.paste(blurred.crop(box), box)
    return out


def panel(art, trim_left_px, px_w, px_h, dpi):
    """Panneau paysage : fond = l'illustration floutée ; au centre de la zone de coupe, l'illustration nette."""
    bg_scale = max(px_w / art.width, px_h / art.height)
    bg = art.resize((round(art.width * bg_scale), round(art.height * bg_scale)), Image.LANCZOS)
    bg = bg.crop(((bg.width - px_w) // 2, (bg.height - px_h) // 2,
                  (bg.width - px_w) // 2 + px_w, (bg.height - px_h) // 2 + px_h))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(28))).enhance(0.45)
    fh = round((TRIM_H - 0.30) * dpi)                       # marge de sécurité > 0,125 po
    fw = round(art.width * fh / art.height)
    fg = art.resize((fw, fh), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=50, threshold=2))
    x = trim_left_px + (round(TRIM_W * dpi) - fw) // 2
    y = (px_h - fh) // 2
    bg.paste(fg, (x, y))
    return bg, (x, y, fw, fh)


def build_cover(npages, dpi=300):
    spine = npages * SPINE_PER_PAGE
    W = 2 * BLEED + 2 * TRIM_W + spine
    H = PAGE_H
    pw, ph = round((TRIM_W + BLEED) * dpi), round(H * dpi)
    face, dos = BASE / "sources/couverture_face.png", BASE / "sources/couverture_dos.png"
    if face.exists() and dos.exists():
        # couverture paysage définitive : chaque image remplit son panneau (fond perdu compris)
        def fill(path, pad=0.0):
            im = Image.open(path).convert("RGB")
            if pad:   # marge de sécurité : l'image nette est réduite sur un fond flou d'elle-même
                bgd = im.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
                bgd = ImageEnhance.Brightness(bgd).enhance(0.55)
                small = im.resize((round(im.width * (1 - 2 * pad)), round(im.height * (1 - 2 * pad))), Image.LANCZOS)
                bgd.paste(small, ((im.width - small.width) // 2, (im.height - small.height) // 2))
                im = bgd
            s = max(pw / im.width, ph / im.height)
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
            return im.crop(((im.width - pw) // 2, (im.height - ph) // 2,
                            (im.width - pw) // 2 + pw, (im.height - ph) // 2 + ph))
        back_img, front_img, back_box, front_box = fill(dos), fill(face, VOL.get("cover_pad", 0.0)), None, None
    else:
        # épreuve provisoire : illustration portrait centrée sur son propre fond flou
        back, front = split_wrap(BASE / "sources/00_couverture_portrait_source.png")
        back = erase_barcode(back)
        back_img, back_box = panel(back, round(BLEED * dpi), pw, ph, dpi)
        front_img, front_box = panel(front, 0, pw, ph, dpi)
    full = Image.new("RGB", (round(W * dpi), ph), (14, 24, 48))
    full.paste(back_img, (0, 0))
    fx = round((BLEED + TRIM_W + spine) * dpi)
    full.paste(front_img, (fx, 0))
    OUT.mkdir(exist_ok=True)
    CACHE.mkdir(exist_ok=True)
    jpg = CACHE / "couverture.jpg"
    full.save(jpg, "JPEG", quality=94, subsampling=0, dpi=(dpi, dpi))
    c = canvas.Canvas(str(OUT / "couverture.pdf"), pagesize=(W * IN, H * IN), initialFontName="Garamond")
    c.setTitle(f"{TITLE} — {VOL_LABEL} — couverture")
    c.drawImage(str(jpg), 0, 0, W * IN, H * IN)
    # liserés dorés autour des illustrations nettes
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.8)
    for off, box in ((0, back_box), (fx, front_box)):
        if box is None:
            continue
        x, y, w, h = box
        c.rect((off + x) / dpi * IN - 2, (ph - y - h) / dpi * IN - 2, w / dpi * IN + 4, h / dpi * IN + 4)
    # quatrième de couverture : texte composé (volume.json « quatrieme »), logo en bas à gauche ;
    # le coin inférieur droit (2 x 1,2 po) reste libre pour le code-barres ajouté par KDP
    if VOL.get("quatrieme"):
        x0 = (BLEED + 0.55) * IN
        tw = (TRIM_W * 0.56) * IN
        y = (H - 0.75) * IN
        styles = [("GaramondIt", 15)] + [("Garamond", 12.6)] * (len(VOL["quatrieme"]) - 1)
        h_txt = sum(len(wrap(t, f, z, tw)) * z * 1.3 + 9 for t, (f, z) in zip(VOL["quatrieme"], styles))
        c.setFillColor(HexColor("#0a1124"))
        c.setFillAlpha(0.66)
        c.roundRect(x0 - 18, y - h_txt + 4, tw + 36, h_txt + 14, 8, stroke=0, fill=1)
        c.setFillAlpha(1)
        first = True
        for para, (font, size) in zip(VOL["quatrieme"], styles):
            y = paragraph(c, para, x0, y, tw, font, size, GOLD if first else CREAM) - 9
            first = False
        logo_card(c, (BLEED + 0.85) * IN, 0.62 * IN, 0.7 * IN)
    # dos : bleu nuit, deux filets ; texte seulement à partir de 79 pages (règle KDP)
    sx = (BLEED + TRIM_W) * IN
    c.setFillColor(NAVY_DARK)
    c.rect(sx, 0, spine * IN, H * IN, stroke=0, fill=1)
    if npages >= SPINE_TEXT_MIN_PAGES:
        c.saveState()
        c.translate(sx + spine * IN / 2 + 3, H * IN / 2)
        c.rotate(-90)
        c.setFont("Cinzel", min(8, spine * IN * 0.55))
        c.setFillColor(GOLD)
        c.drawCentredString(0, 0, VOL.get("dos", f"{TITLE.upper()} · {VOL['num']}"))
        c.restoreState()
    c.save()
    full.resize((full.width // 4, full.height // 4), Image.LANCZOS).save(OUT / "apercu_couverture.jpg", quality=88)
    return W, spine


def previews():
    import subprocess
    subprocess.run(["pdftoppm", "-jpeg", "-r", "40", str(OUT / "interieur.pdf"), str(CACHE / "p")], check=True)
    files = sorted(CACHE.glob("p-*.jpg"))
    ims = [Image.open(f) for f in files]
    w, h = ims[0].size
    cols = 4
    sheet = Image.new("RGB", (w * cols, h * ((len(ims) + cols - 1) // cols)), "white")
    for k, im in enumerate(ims):
        sheet.paste(im, ((k % cols) * w, (k // cols) * h))
    sheet.save(OUT / "apercu_interieur.jpg", quality=85)
    for f in files:
        f.unlink()


if __name__ == "__main__":
    n, report = build_interior()
    W, spine = build_cover(n)
    previews()
    print(f"Intérieur : {n} pages, {PAGE_W} x {PAGE_H} po (fond perdu)")
    print(f"Couverture : {W:.3f} x {PAGE_H} po, dos {spine:.3f} po")
    low = min(d for _, _, d in report)
    print(f"Résolution réelle des planches : {low:.0f} ppp (KDP recommande 300)")
    if n < 24:
        print(f"ATTENTION : {n} pages < 24, minimum KDP en couleur premium")
