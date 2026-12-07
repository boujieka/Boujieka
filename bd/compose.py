"""Compose une planche : 4 cases en grille 2 x 2, lettrage d'après le scénario.

Usage : python3 compose.py 038 [P01 ...]
Images attendues : panels/<id>_<k>.png (sans texte). Absente = case de réserve.
Les textes, statuts et sources viennent de planches.json (scénario), jamais de l'image.
"""
import json, re, sys, pathlib
from PIL import Image, ImageDraw, ImageFont

W, H = 2480, 3508                 # A4 portrait, 300 dpi
M, G, TOP, FOOT = 110, 40, 190, 300
FD = '/usr/share/fonts/opentype/inter/'
F = lambda n, s: ImageFont.truetype(FD + n, s)
F_REG, F_BOLD, F_IT, F_SEMI = (lambda s: F('Inter-Regular.otf', s)), (lambda s: F('Inter-Bold.otf', s)), (lambda s: F('Inter-Italic.otf', s)), (lambda s: F('Inter-SemiBold.otf', s))
COL = {'D': (66, 97, 108), 'H': (196, 140, 50), 'F': (169, 94, 66)}      # ardoise, ocre, latérite
INK, PAPER = (36, 52, 58), (250, 246, 238)
CAP = {'CART-D': ((220, 232, 227), 'D'), 'CART-H': ((245, 233, 204), 'H'), 'CART-F': ((243, 225, 218), 'F'),
       'LEG': ((236, 228, 210), None), 'RECIT': ((255, 248, 220), None), 'CIT': ((255, 255, 255), None),
       'TITRE': ((255, 255, 255), None), 'SON': None}

def wrap(d, txt, font, maxw):
    lines, cur = [], ''
    for w in txt.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def split_src(t):
    m = re.match(r'^(.*?)\s*\[([^\]]+)\]\s*(.*)$', t)
    return (m[1] + (' ' + m[3] if m[3] else ''), m[2]) if m else (t, None)

def box(d, x, y, w, lines, font, fill, outline=INK, pad=22, lh=None, radius=0, head=None, headfont=None):
    lh = lh or int(font.size * 1.3)
    hh = int(headfont.size * 1.3) if head else 0
    h = pad * 2 + hh + lh * len(lines)
    if radius: d.rounded_rectangle([x, y, x + w, y + h], radius, fill=fill, outline=outline, width=4)
    else: d.rectangle([x, y, x + w, y + h], fill=fill, outline=outline, width=3)
    yy = y + pad
    if head: d.text((x + pad, yy), head, font=headfont, fill=INK); yy += hh
    for l in lines: d.text((x + pad, yy), l, font=font, fill=INK); yy += lh
    return h

def trim(img):
    """Retire les cadres et marges que le modèle dessine parfois autour de l'image."""
    import numpy as np
    a = np.asarray(img.convert('L'), dtype=float); h, w = a.shape
    def edge(get, n):
        k = 0
        while k < n * 0.12:
            v = get(k)
            if (v.std() < 18 and (v.mean() > 225 or v.mean() < 40)): k += 1
            else: break
        return k
    t = edge(lambda k: a[k, :], h); b = edge(lambda k: a[h - 1 - k, :], h)
    l = edge(lambda k: a[:, k], w); r = edge(lambda k: a[:, w - 1 - k], w)
    # bandeau parasite : ligne de séparation nette (blanche ou noire) dans le quart supérieur
    for y in range(int(h * 0.25), t, -1):
        row = a[y, :]
        if row.std() < 10 and (row.mean() > 245 or row.mean() < 35):
            t = y + 1; break
    return img.crop((l, t, w - r, h - b)) if (t or b or l or r) else img

def panel(img, cell, case, sources):
    cw, ch = cell
    if img: img = trim(img)
    if img:
        r = max(cw / img.width, ch / img.height)
        im = img.resize((int(img.width * r) + 1, int(img.height * r) + 1), Image.LANCZOS)
        ox, oy = (im.width - cw) // 2, (im.height - ch) // 2
        im = im.crop((ox, oy, ox + cw, oy + ch)).convert('RGB')
    else:
        im = Image.new('RGB', (cw, ch), (232, 226, 214))
    d = ImageDraw.Draw(im)
    if not img:
        msg = wrap(d, 'RÉSERVE : ' + ' '.join(case['desc']), F_IT(34), cw - 160)
        y = ch // 2 - len(msg) * 24
        for l in msg: d.text((80, y), l, font=F_IT(34), fill=(110, 100, 90)); y += 48
    inner = cw - 60
    # légendes en haut
    y = 26
    caps = [t for t in case['textes'] if t['qui'].split(' ')[0] in CAP and t['qui'] != 'SON']
    dial = [t for t in case['textes'] if t not in caps]
    for t in caps:
        txt, src = split_src(t['texte'])
        if src: sources.append(src)
        fill, st = CAP.get(t['qui'], ((255, 255, 255), None))
        font = F_IT(36) if t['qui'] in ('RECIT', 'CIT') else F_REG(34)
        if t['qui'] == 'CIT': txt = txt + '  (paraphrase)'
        if t['qui'] == 'TITRE': font = F_BOLD(46)
        bwid = inner - (170 if y < 100 else 0)
        lines = wrap(d, txt, font, bwid - 50 - (40 if st else 0))
        h = box(d, 30, y, bwid, lines, font, fill)
        if st: d.rectangle([30, y, 44, y + h], fill=COL[st])
        y += h + 14
    # bulles en bas, de bas en haut
    blocks = []
    for t in dial:
        txt, src = split_src(t['texte'])
        if src: sources.append(src)
        if t['qui'] == 'SON':
            blocks.append(('son', txt)); continue
        blocks.append(('bulle', t['qui'], txt))
    yb = ch - 30
    for b in reversed(blocks):
        if b[0] == 'son':
            f = F_BOLD(60); w = d.textlength(b[1], font=f)
            d.text((cw - w - 50, yb - 80), b[1], font=f, fill=COL['F'], stroke_width=4, stroke_fill='white'); yb -= 100; continue
        _, qui, txt = b
        f = F_REG(38); hf = F_BOLD(30)
        lines = wrap(d, txt, f, inner - 120)
        h = 22 * 2 + int(hf.size * 1.3) + int(f.size * 1.3) * len(lines)
        yb -= h
        box(d, 50, yb, inner - 40, lines, f, (255, 255, 255), radius=40, head=qui, headfont=hf)
        yb -= 16
    # pastille de statut
    st = case['statut']
    bw = 30 + int(d.textlength(st, font=F_BOLD(40))) + 30
    d.rounded_rectangle([cw - bw - 20, 20, cw - 20, 86], 33, fill=COL[st[0]] if st[0] in COL else INK, outline='white', width=4)
    d.text((cw - bw + 10, 30), st, font=F_BOLD(40), fill='white')
    return im

def page(p, panels_dir='panels', out_dir='pages'):
    pg = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(pg)
    head = 'Prologue' if p['chapitre'] == 'P' else 'Épilogue' if p['chapitre'] == 'E' else f"Chapitre {p['chapitre']}. {p['chapitre_titre']}"
    d.text((M, 70), f"Planche {p['id']}  |  {p['titre']}", font=F_BOLD(54), fill=INK)
    tw = d.textlength(head, font=F_IT(36)); d.text((W - M - tw, 84), head, font=F_IT(36), fill=(90, 90, 90))
    cw, ch = (W - 2 * M - G) // 2, (H - TOP - FOOT - G) // 2
    sources = []
    for i, c in enumerate(p['cases']):
        f = pathlib.Path(panels_dir) / f"{p['id']}_{c['k']}.png"
        img = Image.open(f) if f.exists() else None
        im = panel(img, (cw, ch), c, sources)
        x, y = M + (i % 2) * (cw + G), TOP + (i // 2) * (ch + G)
        pg.paste(im, (x, y)); d.rectangle([x, y, x + cw, y + ch], outline=INK, width=6)
    # pied de page : légende des statuts, sources, folio
    y0 = H - FOOT + 50
    x = M
    for k, lab in [('D', 'documenté'), ('H', 'hypothèse ou restitution'), ('F', 'fiction')]:
        d.rounded_rectangle([x, y0, x + 50, y0 + 44], 22, fill=COL[k]); d.text((x + 15, y0 + 4), k, font=F_BOLD(32), fill='white')
        d.text((x + 64, y0 + 6), lab, font=F_REG(30), fill=INK); x += 64 + d.textlength(lab, font=F_REG(30)) + 50
    src = '; '.join(dict.fromkeys(sources))
    if src:
        for i, l in enumerate(wrap(d, 'Sources : ' + src + '. Citations anciennes : paraphrases à valider.', F_REG(28), W - 2 * M)[:3]):
            d.text((M, y0 + 70 + i * 38), l, font=F_REG(28), fill=(70, 70, 70))
    folio = str(int(p['id']) + 4) if p['id'].isdigit() else ''
    if folio: d.text((W - M - d.textlength(folio, font=F_BOLD(34)), H - 80), folio, font=F_BOLD(34), fill=INK)
    out = pathlib.Path(out_dir) / f"planche_{p['id']}.png"; pg.save(out, optimize=True)
    return out

if __name__ == '__main__':
    data = {p['id']: p for p in json.loads(pathlib.Path('planches.json').read_text(encoding='utf8'))}
    for pid in sys.argv[1:] or data:
        print(page(data[pid]))
