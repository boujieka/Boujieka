"""Applique les corrections de texte (rev*.tsv) sur les images agrandies.
Usage : python3 patch.py  (lit up/, ocr3/, rev*.tsv, pages.tsv ; écrit fin/, patchlog.tsv, chk/)
"""
import csv, glob, os, re, sys, unicodedata
from difflib import SequenceMatcher
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

FD = '/usr/share/fonts/truetype/crosextra/'
FONTS = {k: FD + f'Caladea-{k}.ttf' for k in ('Regular', 'Italic', 'Bold', 'BoldItalic')}
FRONT = 4
os.makedirs('fin', exist_ok=True); os.makedirs('chk', exist_ok=True)

def norm(s):
    s = unicodedata.normalize('NFKD', s.lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    return re.sub(r"[^a-z0-9§']+", '', s)

def toks(s):
    return [t for t in s.split() if t]

def load_ocr(pid):
    W = []
    for r in csv.DictReader(open(f'ocr3/{pid}.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r['level'] != '5' or not (r['text'] or '').strip():
            continue
        l, t, w, h = (int(r[k]) for k in ('left', 'top', 'width', 'height'))
        W.append(dict(t=r['text'], n=norm(r['text']), conf=float(r['conf']), x0=l, y0=t, x1=l + w, y1=t + h,
                      line=(r['block_num'], r['par_num'], r['line_num'])))
    return W

def find_window(W, imp):
    it = toks(imp); target = norm(imp); k = len(it)
    if not target:
        return None, 0
    best = (0, None)
    for n in range(max(1, k - 3), k + 4):
        for i in range(0, len(W) - n + 1):
            cand = ''.join(w['n'] for w in W[i:i + n])
            if not cand or abs(len(cand) - len(target)) > max(6, len(target) * 0.5):
                continue
            r = SequenceMatcher(None, cand, target, autojunk=False).ratio()
            if r > best[0]:
                best = (r, (i, n))
    return best[1], best[0]

def map_tokens(imp_t, win):
    """index token imprimé -> liste d'index de mots OCR (alignement caractère par caractère)."""
    A = ' '.join(imp_t).lower(); B = ' '.join(w['t'] for w in win).lower()
    a_tok = []; p = 0
    for i, t in enumerate(imp_t):
        a_tok += [i] * len(t); a_tok.append(-1); p += len(t) + 1
    b_tok = []
    for j, w in enumerate(win):
        b_tok += [j] * len(w['t']); b_tok.append(-1)
    m = {i: set() for i in range(len(imp_t))}
    for blk in SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            ia, jb = a_tok[blk.a + k], b_tok[blk.b + k]
            if ia >= 0 and jb >= 0:
                m[ia].add(jb)
    # tokens non alignés : interpoler entre voisins
    for i in range(len(imp_t)):
        if not m[i]:
            prv = [max(m[k]) for k in range(i - 1, -1, -1) if m[k]][:1]
            nxt = [min(m[k]) for k in range(i + 1, len(imp_t)) if m[k]][:1]
            if prv and nxt and nxt[0] - prv[0] >= 2:
                m[i] = set(range(prv[0] + 1, nxt[0]))
            elif prv and nxt:
                m[i] = set()
            elif prv:
                q = prv[0] + 1
                m[i] = {q} if q < len(win) and win[q]['line'] == win[prv[0]]['line'] else set()
            elif nxt:
                m[i] = {nxt[0] - 1} if nxt[0] > 0 else set()
    return m

def measure(font, text):
    b = font.getbbox(text)
    return b[2] - b[0], b[3] - b[1], b

def calibrate(words, fpath):
    sizes, sxs = [], []
    f100 = ImageFont.truetype(fpath, 100)
    for w in words:
        if len(w['t']) < 2:
            continue
        rw, rh, _ = measure(f100, w['t'])
        if rh <= 0 or rw <= 0:
            continue
        s = 100 * (w['y1'] - w['y0']) / rh
        sizes.append(s)
    size = float(np.median(sizes)) if sizes else float(np.median([w['y1'] - w['y0'] for w in words])) * 1.1
    f = ImageFont.truetype(fpath, max(8, int(round(size))))
    for w in words:
        rw, _, _ = measure(f, w['t'])
        if rw > 0 and len(w['t']) >= 3:
            sxs.append((w['x1'] - w['x0']) / rw)
    sx = float(np.clip(np.median(sxs), 0.7, 1.3)) if sxs else 1.0
    return size, sx

def ink_color(img, words):
    px = []; rings = []
    for w in words:
        y0, y1, x0, x1 = w['y0'], w['y1'], w['x0'], w['x1']
        rings.append(img[max(0, y0 - 6):y0, x0:x1].reshape(-1, 3)); rings.append(img[y1:y1 + 6, x0:x1].reshape(-1, 3))
    bg = np.median(np.concatenate(rings), 0)
    for w in words:
        reg = img[w['y0']:w['y1'], w['x0']:w['x1']].reshape(-1, 3).astype(int)
        if len(reg):
            d = np.abs(reg - bg).sum(1); px.append(reg[d >= np.percentile(d, 88)])
    p = np.concatenate(px) if px else np.zeros((1, 3))
    return tuple(int(v) for v in np.median(p, 0))

def erase(img, x0, y0, x1, y1):
    H, W_ = img.shape[:2]
    x0, y0 = max(0, x0 - 4), max(0, y0 - 4); x1, y1 = min(W_, x1 + 4), min(H, y1 + 4)
    ring = np.concatenate([img[max(0, y0 - 6):y0, x0:x1].reshape(-1, 3), img[y1:y1 + 6, x0:x1].reshape(-1, 3),
                           img[y0:y1, max(0, x0 - 6):x0].reshape(-1, 3), img[y0:y1, x1:x1 + 6].reshape(-1, 3)])
    bg = np.median(ring, 0)
    reg = img[y0:y1, x0:x1].astype(int)
    d = np.abs(reg - bg).sum(2)
    mask = np.zeros(img.shape[:2], np.uint8)
    mask[y0:y1, x0:x1] = (d > 60).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), 1)
    if ring.std(0).mean() < 12:  # fond uni : aplat
        img[y0:y1, x0:x1] = bg.astype(np.uint8)
    else:
        img[:] = cv2.inpaint(img, mask, 5, cv2.INPAINT_TELEA)
    return bg

def fits(text, maxw, size, sx, fpath):
    f = ImageFont.truetype(fpath, max(8, int(round(size))))
    return f.getlength(text) * min(sx, 1.0) * 0.74 / min(sx, 1.0) <= maxw * 1.0 or False

def draw_text(pil, text, x0, base, maxw, size, sx, fpath, color, center=None):
    size0 = size
    for _ in range(20):
        f = ImageFont.truetype(fpath, max(8, int(round(size))))
        w = f.getlength(text)
        if w * sx <= maxw:
            break
        if sx > 0.74:
            sx = max(0.74, maxw / max(1, w)); continue
        size *= 0.96
    if size < size0 * 0.86:
        raise ValueError('trop long')
    f = ImageFont.truetype(fpath, max(8, int(round(size))))
    w = int(f.getlength(text)) + 4; asc, desc = f.getmetrics()
    pad = 10
    lay = Image.new('L', (w + 2 * pad, asc + desc + 2 * pad), 0)
    ImageDraw.Draw(lay).text((pad, pad + asc), text, font=f, fill=255, anchor='ls')
    nw = max(1, int(round(lay.width * sx)))
    lay = lay.resize((nw, lay.height), Image.LANCZOS)
    col = Image.new('RGB', lay.size, color)
    if center is not None:
        x0 = center - (nw - 2 * pad * sx) / 2
    pil.paste(col, (int(x0 - pad * sx), int(base - asc - pad)), lay)
    return w * sx

def detect_font(img, words, fallback):
    cand = sorted([w for w in words if len(w['n']) >= 4 and w.get('conf', 0) >= 60], key=lambda w: -len(w['n']))[:4]
    if not cand:
        return fallback
    score = {k: 0.0 for k in FONTS}
    for w in cand:
        reg = img[w['y0']:w['y1'], w['x0']:w['x1']].astype(int)
        if reg.size == 0:
            continue
        ring = np.concatenate([img[max(0, w['y0'] - 5):w['y0'], w['x0']:w['x1']].reshape(-1, 3), img[w['y1']:w['y1'] + 5, w['x0']:w['x1']].reshape(-1, 3)])
        bg = np.median(ring, 0)
        mask = (np.abs(reg - bg).sum(2) > 90).astype(np.float32)
        H, Wd = mask.shape
        for k, fp in FONTS.items():
            f = ImageFont.truetype(fp, 80); b = f.getbbox(w['t'])
            lay = Image.new('L', (b[2] - b[0] + 2, b[3] - b[1] + 2), 0)
            ImageDraw.Draw(lay).text((-b[0] + 1, -b[1] + 1), w['t'], font=f, fill=255)
            r = np.asarray(lay.resize((Wd, H), Image.BILINEAR), np.float32) / 255 > 0.5
            inter = (mask * r).sum(); uni = ((mask > 0) | r).sum()
            score[k] += inter / max(1, uni)
    return FONTS[max(score, key=score.get)]

def pick_font(zone, pid=''):
    z = zone.lower()
    if 'titre' in z and 'planche' in z:
        n = int(pid[1:]) if pid[1:].isdigit() else 0
        return FONTS['Italic'] if n >= 61 else FONTS['Regular']
    if 'en-tête' in z or 'en-tete' in z:
        return FONTS['BoldItalic']
    if 'titre' in z and 'planche' in z:
        return FONTS['Italic']
    if any(k in z for k in ('cartouche', 'bulle', 'récit', 'papyrus', 'légende de la vignette')):
        return FONTS['Italic']
    return FONTS['Regular']

DESC = set('gjpqyQ,;()[]{}')

def right_edge(img, seg, limit):
    y0 = min(w['y0'] for w in seg); y1 = max(w['y1'] for w in seg); x = max(w['x1'] for w in seg)
    band = img[y0:y1, :].astype(int)
    bg = np.median(band[:, max(0, x + 2):x + 12].reshape(-1, 3), 0) if x + 12 < img.shape[1] else band[:, -1].mean(0)
    for xx in range(x + 4, min(img.shape[1] - 1, limit)):
        col = band[:, xx]
        if (np.abs(col - bg).sum(1) > 120).mean() > 0.25:
            return xx - 6
    return limit

def apply(img, W, row, log, depth=0):
    pid, zone, imp, cor = row['page'], row['zone'], row['texte_imprime'], row['correction']
    if depth == 0:
        n0 = len(log)
        res = apply(img, W, row, log, 1)
        if res is not None:
            return res
        status = log[-1][4] if len(log) > n0 else ''
        if os.environ.get('PASS2') and status.startswith(('NON', 'TROP', 'DOUTE', 'INCOH', 'SPAN')):
            it_, ct_ = toks(imp), toks(cor)
            ops_ = [o for o in SequenceMatcher(None, it_, ct_, autojunk=False).get_opcodes() if o[0] != 'equal']
            if ops_ and len(ops_) <= 2:
                a1 = max(0, min(o[1] for o in ops_) - 1); a2 = min(len(it_), max(o[2] for o in ops_) + 1)
                b1 = max(0, min(o[3] for o in ops_) - 1); b2 = min(len(ct_), max(o[4] for o in ops_) + 1)
                sub_i = ' '.join(it_[a1:a2]); sub_c = ' '.join(ct_[b1:b2])
                if len(norm(sub_i)) >= 6 and sub_i != imp:
                    n1 = len(log)
                    r2 = apply(img, W, dict(page=pid, zone=zone, texte_imprime=sub_i, correction=sub_c, _sub=1), log, 1)
                    if r2 is not None:
                        log[-1] = (pid, zone, imp, cor, '2e passe ' + log[-1][4])
                        del log[n0:n1]
                        return r2
                    del log[n1:]
        return None
    if cor.strip().startswith('(ligne à supprimer)'):
        cor = ''
    loc, score = find_window(W, imp)
    if not loc or score < (0.72 if depth <= 1 and not row.get('_sub') else 0.9):
        log.append((pid, zone, imp, cor, f'NON LOCALISE {score:.2f}')); return None
    i, n = loc
    i = max(0, i - 2); n = min(len(W) - i, n + 4)
    win = W[i:i + n]
    it, ct = toks(imp), toks(cor)
    m = map_tokens(it, win)
    ops = [o for o in SequenceMatcher(None, it, ct, autojunk=False).get_opcodes() if o[0] != 'equal']
    if not ops:
        log.append((pid, zone, imp, cor, 'IDENTIQUE')); return None
    i1 = min(o[1] for o in ops); i2 = max(o[2] for o in ops)
    j1 = min(o[3] for o in ops); j2 = max(o[4] for o in ops)
    if i1 == i2:  # insertion pure : englober le mot précédent
        if i1 > 0:
            i1 -= 1; j1 -= 1
        else:
            i2 += 1; j2 += 1
    idx = sorted(set().union(*[m[k] for k in range(i1, min(i2, len(it)))]))
    if not idx and i1 > 0 and m.get(i1 - 1):
        # mot non lu par l'OCR (symbole) : boîte virtuelle juste après le mot précédent
        pw = win[max(m[i1 - 1])]
        size0, sx0 = calibrate(win, pick_font(zone, pid))
        f0 = ImageFont.truetype(pick_font(zone, pid), max(8, int(size0)))
        wd = int(f0.getlength(' '.join(it[i1:i2])) * sx0)
        vx0 = pw['x1'] + int(size0 * 0.25)
        vw = dict(t=' '.join(it[i1:i2]), n='', conf=99, x0=vx0, x1=vx0 + wd, y0=pw['y0'], y1=pw['y1'], line=pw['line'])
        win = win + [vw]; m[i1] = {len(win) - 1}
        idx = [len(win) - 1]
    if not idx:
        log.append((pid, zone, imp, cor, 'NON ALIGNE')); return None
    # prolonger jusqu'à la fin de la ligne dans la fenêtre si la correction est plus longue
    last_line = win[idx[-1]]['line']
    k2 = i2
    while len(' '.join(ct[j1:j2])) > len(' '.join(it[i1:i2])) + 1 and k2 < len(it):
        nxt = sorted(m[k2])
        if not nxt or win[nxt[0]]['line'] != last_line:
            break
        idx = sorted(set(idx) | set(nxt)); k2 += 1; j2 += 1
    full = []
    for k in range(idx[0], idx[-1] + 1):
        if k in idx:
            full.append(k); continue
        w = win[k]
        lft = [win[q] for q in idx if q < k]; rgt = [win[q] for q in idx if q > k]
        if lft and rgt and lft[-1]['line'] == w['line'] == rgt[0]['line']:
            full.append(k)
    # cohérence : le premier mot doit suivre le mot imprimé précédent
    if i1 > 0 and m.get(i1 - 1):
        pv = max(m[i1 - 1])
        if full[0] - pv > 2 and win[pv]['line'] != win[full[0]]['line']:
            log.append((pid, zone, imp, cor, 'INCOHERENT')); return None
    span = [win[k] for k in full]
    sp2 = [w for k, w in zip(full, span) if k in idx or w['conf'] >= 35 or len(w['n']) >= 3]
    span = sp2 or span
    # écarter les mots aberrants (bruit OCR dans l'image)
    hmed = np.median([w['y1'] - w['y0'] for w in win])
    span = [w for w in span if (w['y1'] - w['y0']) < 2.2 * hmed]
    if not span:
        log.append((pid, zone, imp, cor, 'SPAN VIDE')); return None
    new = ' '.join(ct[j1:j2])
    a_ = norm(' '.join(it[i1:k2])); b_ = norm(' '.join(w['t'] for w in span))
    if len(a_) >= 3 and SequenceMatcher(None, a_, b_, autojunk=False).ratio() < 0.5:
        log.append((pid, zone, imp, cor, f'DOUTE « {" ".join(w["t"] for w in span)} »')); return None
    for ext in range(4):
        same = sorted([w for w in W if w['line'] == span[-1]['line'] and w['x0'] > span[-1]['x1']], key=lambda w: w['x0'])
        can = bool(same) and same[0]['conf'] >= 85 and ext < 3
        res = render(img, W, span, new, zone, pid, log, imp, cor, not can)
        if res:
            before, after, span, new = res
            log.append((pid, zone, imp, cor, f'OK {score:.2f} « {" ".join(w["t"] for w in span)} » -> « {new} »'))
            return before, after
        if not can:
            return None
        span = span + [same[0]]; new = new + ' ' + same[0]['t']
    return None

def render(img, W, span, new, zone, pid, log, imp, cor, final):
    segs = []
    for w in span:
        if segs and segs[-1][0]['line'] == w['line'] and w['x0'] > segs[-1][-1]['x0']:
            segs[-1].append(w)
        else:
            segs.append([w])
    lines = {x['line'] for x in span}
    lw = [w for w in W if w['line'] in lines and w.get('conf', 0) >= 50 and len(w['n']) >= 2] or span
    fpath = detect_font(img, lw, pick_font(zone, pid))
    size, sx = calibrate(lw, fpath)
    color = ink_color(img, span)
    box = (min(w['x0'] for w in span), min(w['y0'] for w in span), max(w['x1'] for w in span), max(w['y1'] for w in span))
    before = img[max(0, box[1] - 40):box[3] + 40, max(0, box[0] - 60):box[2] + 60].copy()
    avail = []; bases = []
    for s in segs:
        same = [w for w in W if w['line'] == s[0]['line']]
        nxt = [w['x0'] for w in same if w['x0'] > s[-1]['x1'] and w not in s]
        right = (min(nxt) - max(6, int((min(nxt) - s[-1]['x1']) * 0.7))) if nxt else right_edge(img, s, s[-1]['x1'] + int(size * 6))
        avail.append(max(10, right - s[0]['x0']))
        nod = [w['y1'] for w in same if not (set(w['t']) & DESC)]
        bases.append(int(np.median(nod)) if nod else int(np.median([w['y1'] for w in same]) - size * 0.2))
    backup = img.copy()
    lefts = [s_[0]['x0'] for s_ in segs]; cents = [(s_[0]['x0'] + s_[-1]['x1']) / 2 for s_ in segs]
    centered = len(segs) >= 2 and np.std(cents) < np.std(lefts) * 0.7
    for s in segs:
        erase(img, min(w['x0'] for w in s), min(w['y0'] for w in s), max(w['x1'] for w in s), max(w['y1'] for w in s))
    words = new.split(); pil = Image.fromarray(img)
    tot = sum(avail); parts = []; k = 0
    for si, s in enumerate(segs):
        if si == len(segs) - 1:
            parts.append(words[k:]); break
        target = avail[si] / tot * len(new); acc = []; ln = 0
        while k < len(words) and (ln + len(words[k]) <= target + 2 or not acc):
            acc.append(words[k]); ln += len(words[k]) + 1; k += 1
        parts.append(acc)
    try:
        for s, p, aw, bs in zip(segs, parts, avail, bases):
            if p:
                c = None
                if centered:
                    c = (s[0]['x0'] + s[-1]['x1']) / 2; aw = max(aw, (s[-1]['x1'] - s[0]['x0']) * 1.25)
                draw_text(pil, ' '.join(p), s[0]['x0'], bs, aw, size, sx, fpath, color, c)
    except ValueError:
        img[:] = backup
        if final:
            log.append((pid, zone, imp, cor, f'TROP LONG « {" ".join(w["t"] for w in span)} »'))
        return None
    img[:] = np.asarray(pil)
    after = img[max(0, box[1] - 40):box[3] + 40, max(0, box[0] - 60):box[2] + 60].copy()
    return before, after, span, new

def redraw_folio(img, num, probe=False, href=None):
    H, Wd = img.shape[:2]
    y0, x0 = int(H * 0.92), int(Wd * 0.84)
    reg = img[y0:, x0:]
    lum = reg.astype(int).mean(2)
    dark = (lum < 140).astype(np.uint8)
    h, w = dark.shape
    ff = dark.copy(); m = np.zeros((h + 2, w + 2), np.uint8)
    for (yy, xx) in [(r, 0) for r in range(h)] + [(r, w - 1) for r in range(h)] + [(0, c) for c in range(w)] + [(h - 1, c) for c in range(w)]:
        if ff[yy, xx] == 1:
            cv2.floodFill(ff, m, (xx, yy), 2)
    holes = (ff == 1).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(holes, 8)
    comps = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > 60 and cen[k][1] + y0 > H * 0.955 and cen[k][0] + x0 > Wd * 0.86
             and st[k, cv2.CC_STAT_HEIGHT] > H * 0.008]
    if not comps:
        return False
    hs = [st[k, cv2.CC_STAT_HEIGHT] for k in comps]; hm = max(hs)
    comps = [k for k in comps if st[k, cv2.CC_STAT_HEIGHT] > 0.6 * hm]
    mask = np.isin(lab, comps).astype(np.uint8) * 255
    ys, xs = np.nonzero(mask)
    gx0, gx1, gy0, gy1 = xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0
    ink = tuple(int(v) for v in np.median(reg[mask > 0], 0))
    if not probe:
        full = np.zeros(img.shape[:2], np.uint8); full[y0:, x0:] = cv2.dilate(mask, np.ones((7, 7), np.uint8))
        img[:] = cv2.inpaint(img, full, 7, cv2.INPAINT_TELEA)
    hgt = gy1 - gy0 + 1; cx = (gx0 + gx1) / 2; cy = (gy0 + gy1) / 2
    if probe:
        return hgt, cx, cy
    if href and hgt < 0.85 * href:
        hgt = href; gy0 = int(cy - hgt / 2)
    f100 = ImageFont.truetype(FONTS['Bold'], 100)
    b0 = f100.getbbox('0123456789')
    f = ImageFont.truetype(FONTS['Bold'], max(10, int(100 * hgt / (b0[3] - b0[1]))))
    t = str(num); bb = f.getbbox(t)
    tw = bb[2] - bb[0]
    sx = min(1.0, (gx1 - gx0 + 1) * 1.25 / tw) if len(t) <= 2 else 1.0
    lay = Image.new('L', (bb[2] + 20, bb[3] + 20), 0)
    ImageDraw.Draw(lay).text((10, 10), t, font=f, fill=255)
    lay = lay.crop((bb[0] + 10, bb[1] + 10, bb[2] + 10, bb[3] + 10))
    lay = lay.resize((max(1, int(lay.width * sx)), lay.height), Image.LANCZOS)
    pil = Image.fromarray(img)
    pil.paste(Image.new('RGB', lay.size, ink), (int(cx - lay.width / 2), int(gy0)), lay)
    img[:] = np.asarray(pil)
    return True

def main():
    rows = []
    for fn in sorted(glob.glob('rev*.tsv')):
        for r in csv.DictReader(open(fn, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
            if r.get('type', '').strip() != 'image' and r.get('texte_imprime', '').strip() not in ('', '(image)'):
                rows.append(r)
    PL = [l.rstrip('\n').split('\t') for l in open('pages.tsv', encoding='utf-8') if l.strip() and not l.startswith('#')]
    order = [p[0] for p in PL]
    only = sys.argv[1:]
    excl = set()
    if os.path.exists('exclude.tsv'):
        for l in open('exclude.tsv', encoding='utf-8'):
            if l.strip():
                a = l.rstrip('\n').split('\t'); excl.add((a[0], a[1]))
    rows = [r for r in rows if (r['page'], r['texte_imprime']) not in excl]
    HREF = {(2896, 2172): 50.0, (2624, 2398): 32.0, (2804, 2244): 32.0, (2048, 3072): 43.0}
    log = []; sheets = []
    for pid in ['couverture'] + order:
        if only and pid not in only:
            continue
        img = np.array(Image.open(f'up/{pid}.png').convert('RGB'))
        W = load_ocr(pid) if os.path.exists(f'ocr3/{pid}.tsv') else []
        mine = [r for r in rows if r['page'] == pid]
        hdr = ' '.join(w['t'] for w in W[:80])
        if 'Reconna' in hdr and re.search(r'Reconna\S*\s+de\s+serpent', hdr):
            if (pid, 'Séquence 2. Reconnaître de serpent') not in excl:
                mine.insert(0, dict(page=pid, zone='en-tête de séquence', texte_imprime='Séquence 2. Reconnaître de serpent', correction='Séquence 2. Reconnaître le serpent'))
        for r in mine:
            res = apply(img, W, r, log)
            if res:
                sheets.append((pid, r['zone'], res))
        if pid != 'couverture':
            ok = redraw_folio(img, FRONT + 1 + order.index(pid), href=HREF.get(img.shape[:2]))
            log.append((pid, 'folio', '', str(FRONT + 1 + order.index(pid)), 'OK' if ok else 'FOLIO NON TROUVE'))
        Image.fromarray(img).save(f'fin/{pid}.png')
        print(pid, len(mine), flush=True)
    with open('patchlog.tsv', 'w', encoding='utf-8') as f:
        for l in log:
            f.write('\t'.join(x.replace('\t', ' ') for x in l) + '\n')
    # planches de contrôle avant/après
    k = 0
    for i in range(0, len(sheets), 8):
        tiles = []
        for pid, zone, (b, a) in sheets[i:i + 8]:
            h = max(b.shape[0], 1); scale = min(1.0, 900 / max(b.shape[1], 1))
            bi = Image.fromarray(b).resize((int(b.shape[1] * scale), int(h * scale)))
            ai = Image.fromarray(a).resize(bi.size)
            t = Image.new('RGB', (bi.width * 2 + 30, bi.height + 34), 'white')
            t.paste(bi, (0, 34)); t.paste(ai, (bi.width + 30, 34))
            ImageDraw.Draw(t).text((4, 4), f'{pid} {zone}'[:110], font=ImageFont.truetype(FONTS['Regular'], 22), fill='black')
            tiles.append(t)
        Wm = max(t.width for t in tiles); Hm = sum(t.height + 10 for t in tiles)
        sh = Image.new('RGB', (Wm, Hm), (200, 200, 200)); y = 0
        for t in tiles:
            sh.paste(t, (0, y)); y += t.height + 10
        sh.save(f'chk/sheet{k:02d}.png'); k += 1

if __name__ == '__main__':
    main()
