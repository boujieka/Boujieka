"""Rendu des vidéos de lancement à partir des planches (banc-titre animé).
Usage : python3 render.py main|short sortie_sans_son.mp4"""
import sys, math, subprocess
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FIN = '../kdp/fin/'
FPS = 30
FONT = '/usr/share/fonts/truetype/crosextra/Caladea-'
NAVY = (14, 30, 64); GOLD = (214, 172, 82); CREAM = (247, 240, 222)

def F(style, size): return ImageFont.truetype(FONT + style + '.ttf', size)

# Plan : (début, durée, image, départ, arrivée)  ; départ/arrivée = (cx, cy, w) en dixièmes
# de la largeur/hauteur de l'image ; w = largeur du cadre en dixièmes de la largeur.
MAIN = dict(W=1920, H=1080, dur=88.0, shots=[
    (0.0, 7.0, 'P01', (3.5, 2.45, 3.6), (4.5, 2.45, 3.4)),
    (7.0, 4.0, 'P01', (2.05, 5.95, 3.6), (1.75, 6.0, 2.5)),
    (11.0, 3.9, 'P01', (2.1, 8.15, 3.8), (2.3, 8.1, 3.3)),
    (14.9, 4.6, 'P03', (4.9, 4.15, 2.9), (4.95, 4.2, 2.5)),
    (19.5, 7.8, 'P17', (2.6, 4.85, 5.0), (4.3, 4.85, 5.0)),
    (27.3, 4.2, 'P18', (1.85, 4.15, 3.3), (5.15, 4.25, 3.3)),
    (31.5, 3.0, 'P20', (5.2, 2.1, 3.3), (5.2, 2.05, 2.7)),
    (34.5, 3.0, 'P20', (1.6, 5.15, 2.6), (5.2, 5.15, 2.6)),
    (37.5, 3.8, 'P08', (2.1, 2.4, 3.8), (4.4, 2.4, 3.8)),
    (41.3, 4.4, 'P10', (1.7, 4.15, 3.3), (4.7, 4.15, 3.3)),
    (45.7, 3.8, 'P15', (1.6, 4.1, 3.0), (1.5, 4.05, 2.5)),
    (49.5, 2.5, 'P39', (2.9, 2.22, 4.9), (3.8, 2.22, 4.9)),
    (52.0, 2.0, 'P67', (1.75, 2.7, 3.1), (1.8, 4.0, 3.1)),
    (54.0, 3.2, 'P69', (3.3, 2.9, 6.0), (3.3, 2.7, 4.6)),
    (57.2, 3.6, 'P85', (2.35, 2.1, 4.3), (2.35, 4.5, 4.3)),
    (60.8, 3.8, 'P86', (2.7, 3.74, 3.6), (2.6, 3.72, 3.3)),
    (64.6, 3.8, 'P89', (1.8, 1.76, 2.9), (7.9, 1.76, 2.9)),
    (68.4, 4.4, 'P01', (8.2, 8.4, 3.5), (8.2, 8.45, 3.1)),
    (72.8, 6.0, 'SAFETY', None, None),
    (78.8, 9.2, 'END', None, None),
  ],
  vo=[(0.6, 'N01'), (7.3, 'N02'), (11.2, 'N03'), (19.8, 'D04'), (27.6, 'N04'), (31.8, 'N05'),
      (37.8, 'N06'), (46.2, 'I06'), (49.6, 'N07'), (57.6, 'N08'), (64.9, 'N09'), (73.2, 'N10'), (79.4, 'N11')],
  kickers=[(15.6, 19.2, 'Le dompteur-de-Selkis, spécialiste des morsures et des piqûres'),
           (29.6, 31.3, 'Avant de soigner, reconnaître'),
           (34.8, 37.3, 'Un livre de 38 « serpents »'),
           (37.8, 41.0, 'Séquence 1 · Rê mordu, ou le prix d’un nom'),
           (49.6, 51.9, 'Séquence 3 · Isis et les sept scorpions'),
           (52.1, 53.9, 'Séquence 5 · Horus piqué'),
           (54.1, 57.0, 'Le soleil s’arrête'),
           (57.5, 60.6, 'Séquence 7 · De la parole à l’eau'),
           (65.0, 68.2, 'Papyrus de Brooklyn · Papyrus de Turin · Stèle Metternich')],
  cuts={7.0: 0.08, 49.5: 0.1, 52.0: 0.1, 54.0: 0.1},
)

SHORT = dict(W=1080, H=1920, dur=30.0, shots=[
    (0.0, 3.2, 'P01', (2.1, 6.05, 2.6), (1.95, 6.05, 2.2)),
    (3.2, 3.0, 'P03', (4.95, 4.25, 2.8), (4.95, 4.25, 2.6), 16/9),
    (6.2, 2.8, 'P17', (1.75, 4.85, 3.2), (1.7, 4.85, 3.0), 16/9),
    (9.0, 2.8, 'P20', (5.2, 2.15, 3.0), (5.2, 2.15, 2.6)),
    (11.8, 3.0, 'P15', (1.55, 4.1, 2.9), (1.5, 4.05, 2.5)),
    (14.8, 4.4, 'P85', (2.35, 2.5, 4.2), (2.35, 4.4, 4.2)),
    (19.2, 10.8, 'END', None, None),
  ],
  vo=[(0.2, 'N02'), (3.4, 'S02'), (9.2, 'S03'), (15.0, 'S04'), (19.6, 'S05')],
  kickers=[(0.3, 3.0, 'Il y a plus de 2 000 ans, en Égypte'),
           (6.3, 8.8, 'Quel serpent ?'),
           (9.2, 11.6, '38 « serpents » · 1 formule divine'),
           (15.0, 19.0, 'Papyrus de Brooklyn · Stèle Metternich')],
  cuts={3.2: 0.15},
)

TEXT = {}
SPEAKER = {'D04': 'Le dompteur', 'I06': 'Isis'}
for line in open('lines.tsv', encoding='utf-8'):
    i, sp, t = line.rstrip('\n').split('\t'); TEXT[i] = t

def vo_dur(i):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'vo_p/{i}.wav'],
                       capture_output=True, text=True)
    return float(r.stdout)

def sub_chunks(cfg):
    """Sous-titres : une phrase par carton, durée au prorata des caractères."""
    out = []
    for t0, i in cfg['vo']:
        if i in ('N11', 'S05'): continue
        d = vo_dur(i); txt = TEXT[i]
        parts, cur = [], ''
        for ch in txt:
            cur += ch
            if ch in '.?!' : parts.append(cur.strip()); cur = ''
        if cur.strip(): parts.append(cur.strip())
        # regrouper les fragments très courts
        merged = []
        for p in parts:
            if merged and (len(merged[-1]) < 22 or len(p) < 14): merged[-1] += ' ' + p
            else: merged.append(p)
        tot = sum(len(p) for p in merged); t = t0
        for k, p in enumerate(merged):
            dd = d * len(p) / tot
            lab = SPEAKER.get(i)
            out.append((t, t + dd + (0.25 if k == len(merged) - 1 else 0), (lab + ' : ' if lab else '') + p))
            t += dd
    return out

def ease(x): return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, x)))

_cache = {}
def img(name):
    if name not in _cache:
        if name == 'COVER': _cache[name] = Image.open('front.png').convert('RGB')
        else: _cache[name] = Image.open(FIN + name + '.png').convert('RGB')
    return _cache[name]

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def vignette(W, H):
    import numpy as np
    y, x = np.mgrid[0:H, 0:W]
    r = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) / 1.414
    m = np.clip((r - 0.55) / 0.45, 0, 1) ** 1.6 * 120   # bords seulement, centre intact
    return Image.fromarray(m.astype('uint8'), 'L')

def shot_frame(cfg, s, t):
    W, H = cfg['W'], cfg['H']
    t0, dur, name, a, b = s[:5]
    asp = s[5] if len(s) > 5 else 4 / 3
    x = ease((t - t0) / dur)
    im = img(name); iw, ih = im.size
    cx = (a[0] + (b[0] - a[0]) * x) / 10 * iw
    cy = (a[1] + (b[1] - a[1]) * x) / 10 * ih
    cw = (a[2] + (b[2] - a[2]) * x) / 10 * iw
    if W > H:   # 16:9 plein cadre
        ch = cw * H / W
        return im.resize((W, H), Image.LANCZOS, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
    # vertical : case en 4:3 au centre, fond flouté
    ch = cw / asp
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    fh = int(W / asp)
    fg = im.resize((W, fh), Image.LANCZOS, box=box)
    bw = cw * W / H * 4 / 3  # fond : même centre, plus haut
    bg = im.resize((54, 96), Image.BILINEAR, box=(cx - ch * W / H * 0.9, cy - ch * 0.9, cx + ch * W / H * 0.9, cy + ch * 0.9))
    bg = bg.filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BICUBIC)
    bg = Image.blend(bg, Image.new('RGB', (W, H), NAVY), 0.55)
    bg.paste(fg, (0, (H - fh) // 2))
    return bg

def card_safety(cfg):
    W, H = cfg['W'], cfg['H']
    c = Image.new('RGB', (W, H), NAVY); d = ImageDraw.Draw(c)
    f1 = F('Bold', 64 if W > H else 70); f2 = F('Regular', 44 if W > H else 50)
    y = H * 0.30
    for ln in wrap(d, 'Document d’histoire', f1, W * 0.8):
        d.text((W / 2, y), ln, font=f1, fill=GOLD, anchor='mm'); y += 90
    d.line([(W / 2 - 160, y), (W / 2 + 160, y)], fill=GOLD, width=3); y += 70
    for para in ['Les remèdes anciens présentés dans cet album ne doivent jamais être appliqués.',
                 'Une morsure de serpent ou une piqûre de scorpion est une urgence : appelez les secours.']:
        for ln in wrap(d, para, f2, W * 0.72):
            d.text((W / 2, y), ln, font=f2, fill=CREAM, anchor='mm'); y += 62
        y += 34
    return c

def card_end(cfg, t, t0):
    W, H = cfg['W'], cfg['H']
    c = Image.new('RGB', (W, H), NAVY); d = ImageDraw.Draw(c)
    cov = img('COVER'); x = ease((t - t0) / 6)
    if W > H:
        ch = int(H * (0.84 + 0.04 * x)); cw = int(cov.width * ch / cov.height)
        cv = cov.resize((cw, ch), Image.LANCZOS)
        c.paste(cv, (int(W * 0.95) - cw, (H - ch) // 2))
        L, maxw, y = W * 0.07, W * 0.5, H * 0.24
        al = 'la'; X = L
    else:
        cw = int(W * (0.62 + 0.03 * x)); ch = int(cov.height * cw / cov.width)
        cv = cov.resize((cw, ch), Image.LANCZOS)
        c.paste(cv, ((W - cw) // 2, int(H * 0.08)))
        maxw, y = W * 0.86, H * 0.08 + ch + 70
        al = 'ma'; X = W / 2
    a = min(1, max(0, (t - t0 - 0.6) / 1.0))
    def tx(s, f, col, dy):
        nonlocal y
        for ln in wrap(d, s, f, maxw):
            colA = tuple(int(NAVY[k] + (col[k] - NAVY[k]) * a) for k in range(3))
            d.text((X, y), ln, font=f, fill=colA, anchor=al); y += dy
    tx('BANA ! Les Pisteurs du Temps', F('Italic', 40), GOLD, 72)
    tx('Les Maîtres de la Vie', F('Bold', 84 if W > H else 76), CREAM, 100)
    tx('Tome IV', F('Bold', 54), GOLD, 70)
    tx('Dieux guérisseurs et Maîtres des venins', F('BoldItalic', 50), CREAM, 64)
    y += 40
    tx('Emma B.', F('BoldItalic', 48), GOLD, 60)
    tx('Courant Continental', F('Regular', 38), CREAM, 60)
    if W < H:
        y += 30
        tx('Document d’histoire : ces remèdes ne doivent jamais être appliqués. Une morsure de serpent est une urgence médicale.', F('Italic', 34), GOLD, 46)
    return c

def overlays(cfg, fr, t, subs):
    W, H = cfg['W'], cfg['H']
    d = ImageDraw.Draw(fr, 'RGBA')
    # titre d'appoint (kicker)
    for k0, k1, s in cfg['kickers']:
        if k0 <= t <= k1:
            a = min(1, (t - k0) / 0.4, (k1 - t) / 0.4)
            f = F('BoldItalic', 44 if W > H else 54)
            maxw = W * 0.8
            lines = wrap(d, s, f, maxw)
            lh = 58 if W > H else 70
            tw = max(d.textlength(l, font=f) for l in lines)
            x0 = 70 if W > H else (W - tw) / 2 - 30
            y0 = 60 if W > H else H * 0.13
            d.rounded_rectangle([x0, y0, x0 + tw + 60, y0 + lh * len(lines) + 30], 14, fill=NAVY + (int(205 * a),),
                                outline=GOLD + (int(255 * a),), width=2)
            for j, l in enumerate(lines):
                d.text((x0 + 30, y0 + 15 + j * lh), l, font=f, fill=GOLD + (int(255 * a),))
    # sous-titres
    for s0, s1, s in subs:
        if s0 <= t <= s1:
            a = min(1, (t - s0) / 0.15, (s1 - t) / 0.15)
            f = F('Bold', 46 if W > H else 54)
            lines = wrap(d, s, f, W * (0.78 if W > H else 0.86))
            lh = 60 if W > H else 70
            yb = H - 70 if W > H else H * 0.80
            y0 = yb - lh * len(lines)
            for j, l in enumerate(lines):
                tw = d.textlength(l, font=f)
                d.rounded_rectangle([(W - tw) / 2 - 18, y0 + j * lh - 6, (W + tw) / 2 + 18, y0 + (j + 1) * lh + 2], 8,
                                    fill=(0, 0, 0, int(150 * a)))
                d.text((W / 2, y0 + j * lh + lh / 2 - 2), l, font=f, fill=(255, 255, 255, int(255 * a)), anchor='mm')
    return fr

def base(cfg, s, t):
    if s[2] == 'SAFETY': return card_safety(cfg)
    if s[2] == 'END': return card_end(cfg, t, s[0])
    return shot_frame(cfg, s, t)

G = {}
def init(mode):
    G['cfg'] = MAIN if mode == 'main' else SHORT
    G['subs'] = sub_chunks(G['cfg'])
    G['vig'] = vignette(G['cfg']['W'], G['cfg']['H'])

def frame(n):
    cfg = G['cfg']; t = n / FPS; shots = cfg['shots']
    k = max(i for i, s in enumerate(shots) if s[0] <= t)
    s = shots[k]
    fr = base(cfg, s, t)
    # fondu enchaîné avec le plan précédent
    if k > 0:
        xf = cfg['cuts'].get(s[0], 0.45)
        if t - s[0] < xf:
            fr = Image.blend(base(cfg, shots[k - 1], t), fr, (t - s[0]) / xf)
    if s[2] not in ('SAFETY', 'END'):
        fr = Image.composite(Image.new('RGB', fr.size, (0, 0, 0)), fr, G['vig'])
    # ouverture au noir / fermeture au noir
    if t < 0.6: fr = Image.blend(Image.new('RGB', fr.size), fr, t / 0.6)
    if t > cfg['dur'] - 1.2: fr = Image.blend(fr, Image.new('RGB', fr.size), min(1, (t - cfg['dur'] + 1.2) / 1.2))
    fr = overlays(cfg, fr.convert('RGB'), t, G['subs'])
    return fr.convert('RGB').tobytes()

if __name__ == '__main__':
    mode, out = sys.argv[1], sys.argv[2]
    init(mode); cfg = G['cfg']
    N = int(cfg['dur'] * FPS)
    if len(sys.argv) > 3:   # images de contrôle
        for tt in map(float, sys.argv[3].split(',')):
            Image.frombytes('RGB', (cfg['W'], cfg['H']), frame(int(tt * FPS))).save(f'chk_{mode}_{tt:05.1f}.png')
        sys.exit()
    ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                           '-s', f"{cfg['W']}x{cfg['H']}", '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
                           '-profile:v', 'high', '-tune', 'film', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    with Pool(4, initializer=init, initargs=(mode,)) as p:
        for k, b in enumerate(p.imap(frame, range(N), chunksize=8)):
            ff.stdin.write(b)
            if k % 300 == 0: print(k, '/', N, flush=True)
    ff.stdin.close(); ff.wait()
    print('ok', out)
