"""Remplace la signature « Emma B. » du bandeau des planches par le logo Courant Continental.

Usage : python3 entete_logo.py DOSSIER_ORIGINAUX DOSSIER_SORTIE [fichier ...]
La signature est effacée (remplissage par le fond bleu voisin), puis le logo est posé
sur une carte crème à liseré doré, dans le style des cartouches « Épisode / Planche ».
Les pages sans bandeau (ex. pleine page de prologue) sont recopiées telles quelles.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

BRAND = Path(__file__).resolve().parent.parent / "brand"
LOGO = BRAND / "logo_courant_continental_hd.png"
CREAM = (246, 238, 220)
GOLD = (196, 154, 72)
DEBUG = False


def box_blur(a, r):
    """Flou boîte séparable (r = rayon), appliqué sur les deux axes."""
    for ax in (0, 1):
        c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode="edge"), axis=ax)
        sl_hi = [slice(None)] * a.ndim
        sl_lo = [slice(None)] * a.ndim
        sl_hi[ax] = slice(2 * r + 1, None)
        sl_lo[ax] = slice(None, -(2 * r + 1))
        a = (c[tuple(sl_hi)] - c[tuple(sl_lo)]) / (2 * r + 1)
    return a


def logo_image():
    im = Image.open(LOGO).convert("RGB")
    a = np.asarray(im).astype(int)
    ink = (a.min(2) < 200)
    rows = ink.sum(1)
    # coupe le slogan (illisible à cette taille) : premier grand blanc sous « CONTINENTAL »
    h = len(rows)
    ys = np.where(rows > 0)[0]
    cut = ys[-1]
    for y in range(int(h * 0.78), int(h * 0.90)):
        if rows[y] < 3:
            cut = y
            break
    ys2 = np.where(rows[:cut] > 0)[0]
    xs = np.where(ink[:cut].any(0))[0]
    im = im.crop((xs[0], ys2[0], xs[-1] + 1, cut))
    # blanc -> transparent
    a = np.asarray(im).astype(int)
    m = a.min(2)
    alpha = np.clip((245 - m) * 255 / 45, 0, 255).astype(np.uint8)
    rgba = np.dstack([a.astype(np.uint8), alpha])
    return Image.fromarray(rgba, "RGBA")


def banner_bottom(a, W, H):
    """Bas du bandeau : première ligne où le bleu nuit cesse de dominer."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    navy = (b >= r + 5) & (lum < 120)
    x0, x1 = int(0.07 * W), int(0.6 * W)
    top = navy[int(0.02 * H):int(0.05 * H), x0:x1].mean()
    if top < 0.45:
        return None
    for y in range(int(0.05 * H), int(0.14 * H)):
        if navy[y, x0:x1].mean() < 0.25:
            return y if y >= int(0.076 * H) else None
    return None


def title_left(a, W, H, yb):
    """Bord gauche du titre « LES MYSTÈRES » : premier trait vertical clair et haut (>= 2 % de H)
    entre 20,5 % et 27 % de la largeur, dans la bande du titre."""
    y0, y1 = int(0.2 * yb), int(0.85 * yb)
    xa, xb = int(0.205 * W), int(0.27 * W)
    z = a[y0:y1, xa:xb]
    lum = 0.3 * z[..., 0] + 0.59 * z[..., 1] + 0.11 * z[..., 2]
    bright = lum > 140
    need = int(0.02 * H)
    for x in range(bright.shape[1]):
        run = best = 0
        for v in bright[:, x]:
            run = run + 1 if v else 0
            best = max(best, run)
        if best >= need:
            return xa + x
    return None


def find_dot(a, W, H, yb):
    """Point final de la signature « B. » : petit amas clair presque carré, entre 18 % et 26 % de la
    largeur, dans la bande du titre ; renvoie (x_début, x_fin) en pixels absolus, ou None."""
    y0, y1 = int(0.25 * yb), int(0.9 * yb)
    xa, xb = int(0.18 * W), int(0.26 * W)
    z = a[y0:y1, xa:xb]
    lum = 0.3 * z[..., 0] + 0.59 * z[..., 1] + 0.11 * z[..., 2]
    br = (lum > 120) & (z[..., 0] > z[..., 2] + 30)          # doré/orangé
    cols = br.sum(0) > 0
    best = None
    i = 0
    while i < len(cols):
        if not cols[i]:
            i += 1
            continue
        j = i
        while j < len(cols) and cols[j]:
            j += 1
        rows_ = np.where(br[:, i:j].any(1))[0]
        hh, ww = rows_[-1] - rows_[0] + 1, j - i
        # même zone sans critère de couleur : une lettre blanche du titre y apparaît haute
        # la zone est étendue aux colonnes claires contiguës (pied du « L » rattaché à son jambage)
        anyc = (lum > 120).any(0)
        li, rj = max(0, i - 2), min(len(anyc), j + 2)
        while li > 0 and anyc[li - 1]:
            li -= 1
        while rj < len(anyc) and anyc[rj]:
            rj += 1
        lr = np.where((lum[:, li:rj] > 120).any(1))[0]
        tall = len(lr) and (lr[-1] - lr[0] + 1) > 0.016 * H
        if 0.0025 * W <= ww <= 0.012 * W and hh <= 0.014 * H and 0.5 <= hh / ww <= 2.0 and not tall:
            best = (xa + i, xa + j - 1)                      # on garde le dernier point avant le titre
        i = j
    return best


def process(src, dst, logo):
    im = Image.open(src).convert("RGB")
    W, H = im.size
    a = np.asarray(im).astype(float)
    yb = banner_bottom(a, W, H)
    x0, x1 = int(0.07 * W), int(0.232 * W)
    tl = None
    dot = find_dot(a, W, H, yb) if yb is not None else None
    if dot is not None:
        x1 = dot[1] + max(3, int(0.003 * W))      # rien n'est effacé après le point de « B. »
    elif yb is not None:
        # sans point : si une lettre claire du titre touche le bord droit de la zone, on recule
        band = a[int(0.2 * yb):int(0.85 * yb)]
        lumb = 0.3 * band[..., 0] + 0.59 * band[..., 1] + 0.11 * band[..., 2]
        x = x1
        if (lumb[:, x] > 150).sum() > 0.01 * H:
            while x > x0 and (lumb[:, x] > 150).sum() > 1:
                x -= 1
            x1 = x - max(3, int(0.003 * W))
    if yb is None:
        im.save(dst)
        return "sans bandeau"
    y0 = int(0.004 * H)
    reg = a[y0:yb - 2, x0:x1]
    r, g, b = reg[..., 0], reg[..., 1], reg[..., 2]
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    navy = (b >= r + 5) & (lum < 120)
    if navy.mean() < 0.35:
        im.save(dst)
        return "sans bandeau (fond non bleu)"
    mask = ~navy
    # Garder seulement la signature : on retire les amas de colonnes séparés par un vide
    # et collés au bord droit (début du titre) ou au bord gauche (figure ailée).
    colhit = mask.sum(0) > max(3, int(0.08 * mask.shape[0]))
    gap = max(4, int(0.004 * W))
    clusters, s0, empty = [], None, 0
    for i, v in enumerate(colhit):
        if v:
            if s0 is None:
                s0 = i
            empty = 0
            last = i
        elif s0 is not None:
            empty += 1
            if empty >= gap:
                clusters.append((s0, last)); s0 = None
    if s0 is not None:
        clusters.append((s0, last))
    n = mask.shape[1]
    while dot is None and clusters and clusters[-1][1] >= n - 2 and len(clusters) > 1:
        clusters.pop()
    while clusters and clusters[0][0] <= 1 and len(clusters) > 1 and clusters[0][1] - clusters[0][0] < 0.03 * W:
        clusters.pop(0)
    # début du titre « LES… » pris dans la zone : amas tardif, haut comme une capitale
    title_start = n
    while dot is None and len(clusters) > 1:
        a_, b_ = clusters[-1]
        rows_ = np.where(mask[:, a_:b_ + 1].any(1))[0]
        if x0 + a_ > 0.19 * W and len(rows_) and rows_[-1] - rows_[0] > 0.015 * H:
            title_start = a_
            clusters.pop()
        else:
            break
    if DEBUG:
        print("  clusters", [(x0 + a_, x0 + b_) for a_, b_ in clusters], "x1", x1, "dot", dot)
    if not clusters or sum(b - a for a, b in clusters) < 0.05 * W:
        im.save(dst)
        return "pas de signature détectée"
    dens = mask[:, clusters[0][0]:clusters[-1][1] + 1].mean()
    if dens > 0.32:
        im.save(dst)
        return f"pas de signature (zone pleine, densité {dens:.2f})"
    keepcols = np.zeros(n, bool)
    keepcols[clusters[0][0]:(x1 - x0) if dot is not None else clusters[-1][1] + 1] = True
    mask &= keepcols[None, :]
    # dilatation
    m = box_blur(mask.astype(float), 3) > 0.01
    keep = (~m).astype(float)
    fill = np.empty_like(reg)
    for ch in range(3):
        num = box_blur(box_blur(reg[..., ch] * keep, 12), 12)
        den = box_blur(box_blur(keep, 12), 12)
        fill[..., ch] = num / np.maximum(den, 1e-3)
    # grain discret pour éviter un aplat trop lisse
    rng = np.random.default_rng(0)
    fill += rng.normal(0, 4, fill.shape[:2])[..., None]
    reg2 = np.where(m[..., None], fill, reg)
    out = a.copy()
    out[y0:yb - 2, x0:x1] = reg2
    # point final de « B. » parfois juste à droite de la zone : petit amas doré isolé
    za = x0 + clusters[-1][1] + 1
    zb = int(0.25 * W) if dot is None else za
    if zb > za:   # s'arrêter avant le jambage du « L » (trait clair haut d'au moins 1,6 % de H)
        band = out[int(0.2 * yb):int(0.85 * yb), za:zb]
        lb = 0.3 * band[..., 0] + 0.59 * band[..., 1] + 0.11 * band[..., 2] > 120
        for xx in range(lb.shape[1]):
            col, run, best = lb[:, xx], 0, 0
            for v in col:
                run = run + 1 if v else 0
                best = max(best, run)
            if best >= 0.016 * H:
                zb = za + max(0, xx - int(0.008 * W))
                break
    zy0, zy1 = int(0.2 * yb), int(0.85 * yb)
    z = out[zy0:zy1, za:zb]
    zr, zg, zbb = z[..., 0], z[..., 1], z[..., 2]
    dot = (zr > 150) & (zg > 100) & (zbb < 140) & (zr > zbb + 40)
    colh = dot.any(0)
    i = 0
    while i < len(colh):
        if colh[i]:
            j = i
            while j < len(colh) and colh[j]:
                j += 1
            rows_ = np.where(dot[:, i:j].any(1))[0]
            hh = rows_[-1] - rows_[0] + 1
            if (j - i) < 0.012 * W and hh < 0.015 * H and (j - i) <= hh * 2.5:
                if title_start == n and j < len(colh) - 1:
                    pass
                y_lo, y_hi = rows_[0] - 3, rows_[-1] + 4
                patch = z[max(0, y_lo):y_hi, max(0, i - 3):j + 3]
                bgc = np.median(z[max(0, y_lo - 8):y_hi + 8, max(0, i - 12):j + 12].reshape(-1, 3), 0)
                patch[...] = bgc
            else:
                break  # premier amas non ponctuel : c'est le titre
            i = j
        i += 1
    res = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    # carte + logo, centrée sur la signature effacée
    cx = x0 + (clusters[0][0] + clusters[-1][1]) / 2
    x1 = x0 + clusters[-1][1] + gap
    bh = yb
    ch_ = int(bh * 0.88)
    lw, lh = logo.size
    pad = int(ch_ * 0.07)
    inner_h = ch_ - 2 * pad
    inner_w = int(inner_h * lw / lh)
    cw = inner_w + 2 * pad
    cx = min(max(cx, x0 + cw / 2), x1 - cw / 2)
    left, top = int(cx - cw / 2), int((bh - ch_) / 2)
    d = ImageDraw.Draw(res)
    rad = int(ch_ * 0.08)
    bw = max(2, int(ch_ * 0.018))
    d.rounded_rectangle((left, top, left + cw, top + ch_), radius=rad, fill=GOLD)
    d.rounded_rectangle((left + bw, top + bw, left + cw - bw, top + ch_ - bw), radius=max(1, rad - bw), fill=CREAM)
    lg = logo.resize((inner_w, inner_h), Image.LANCZOS)
    res.paste(lg, (left + pad, top + pad), lg)
    res.save(dst)
    return f"logo ({cw}x{ch_} px, densité {dens:.2f})"


def main():
    src_dir, dst_dir = Path(sys.argv[1]), Path(sys.argv[2])
    dst_dir.mkdir(parents=True, exist_ok=True)
    names = sys.argv[3:] or sorted(p.name for p in src_dir.glob("*.png"))
    logo = logo_image()
    for n in names:
        print(n, process(src_dir / n, dst_dir / n, logo))


if __name__ == "__main__":
    main()
