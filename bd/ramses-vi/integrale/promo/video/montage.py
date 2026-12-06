"""Montage de la vidéo promo de 60 s de l'intégrale, en deux formats.

Usage : python3 montage.py youtube|tiktok [--apercu]
  youtube : 1920x1080 (16:9)        tiktok : 1080x1920 (9:16)
  --apercu : demi-définition, rendu rapide
Entrées : planches du livre (plans.py), couverture de l'intégrale, logo,
          audio/voix_off.mp3 (voix off) et audio/musique.wav (python3 musique.py).
Sorties : sortie/promo_integrale_<format>.mp4 et sortie/vignette_<format>.png
          (image d'ouverture, servant aussi de miniature / couverture).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]                      # bd/ramses-vi
sys.path.insert(0, str(HERE))
from plans import PLANS  # noqa: E402

FORMATS = {"youtube": (1920, 1080), "tiktok": (1080, 1920)}
FMT = next((a for a in sys.argv[1:] if a in FORMATS), "youtube")
APERCU = "--apercu" in sys.argv
W, H = FORMATS[FMT]
if APERCU:
    W, H = W // 2, H // 2
VERT = H > W
S = (W / 1080) if VERT else (W / 1920)      # échelle des tailles (polices, marges)
FPS = 25
DUR = 60.0
NAVY = (10, 20, 42)
GOLD = (214, 172, 88)
CREAM = (246, 238, 220)
FONT_T = str(ROOT / "kdp/fonts/Cinzel.ttf")
FONT_I = str(ROOT / "kdp/fonts/EBGaramond-Italic.ttf")
WATERMARK = "@courant continentale"         # filigrane, tel que demandé
O = 1.5                                     # décalage dû à l'image d'ouverture (0-2,5 s)
INTRO = 2.5

# Voix off : (début dans le fichier, fin, position dans la vidéo avant décalage)
VOIX = [(0.00, 5.55, 1.0), (6.62, 11.30, 7.5), (12.00, 15.70, 13.0), (16.30, 17.85, 18.0),
        (18.45, 24.90, 22.6), (25.45, 28.25, 30.0), (28.80, 32.40, 39.6), (32.88, 36.15, 46.0),
        (36.45, 39.84, 53.2)]

# Plans (temps avant décalage) : (nom, début, fin, mouvement, textes)
# mouvement : ("zoom", z0, z1) ou ("pan", x0, x1) en fraction de la marge disponible
# textes : (texte, police, taille, ligne, t_in, t_out) ; ligne 0 = principale, 1 = secondaire
SHOTS = [
    ("plafond", 0.5, 7.0, ("zoom", 1.14, 1.0), []),
    ("vallee", 6.5, 12.5, ("pan", 0.0, 1.0), [("VALLÉE DES ROIS · KV9", "T", 64, 0, 7.4, 12.0)]),
    ("equipe", 12.5, 17.5, ("zoom", 1.0, 1.08), []),
    ("livre", 17.5, 22.5, ("zoom", 1.0, 1.12), [("Le Livre de la Terre", "I", 78, 0, 18.0, 22.2)]),
    ("abydos", 22.5, 25.8, ("pan", 0.0, 1.0), [("ABYDOS", "T", 80, 0, 22.9, 25.6)]),
    ("osireion", 25.8, 28.4, ("pan", 0.15, 0.85), [("Derrière le temple de Séthi Iᵉʳ", "I", 60, 0, 26.0, 28.3)]),
    ("piliers", 28.2, 30.2, ("zoom", 1.0, 1.1), []),
    ("copie", 30.0, 34.2, ("zoom", 1.0, 1.1), [("LA COPIE ?", "T", 96, 0, 30.6, 34.0)]),
    ("m_kerbu", 34.0, 35.35, ("zoom", 1.0, 1.08), []),
    ("m_barque", 35.25, 36.6, ("zoom", 1.08, 1.0), []),
    ("m_nout", 36.5, 37.85, ("zoom", 1.0, 1.1), []),
    ("m_scarabee", 37.75, 39.1, ("zoom", 1.0, 1.15), []),
    ("aube", 39.0, 45.3, ("pan", 0.0, 1.0), []),
    ("COUVERTURE", 45.0, 52.8, ("zoom", 1.0, 1.06), [
        ("L'INTÉGRALE · Volumes 1 et 2", "T", 58, 0, 47.0, 52.6),
        ("Le Livre de la Terre · Le Livre noyé", "I", 50, 1, 47.6, 52.6)]),
    ("FIN", 52.5, 60.0, ("zoom", 1.0, 1.0), []),
]
XFADE = 0.5
MIN_H = 620 if VERT else 600     # hauteur minimale d'une case à l'écran (sinon panoramique)


def font(kind, size):
    return ImageFont.truetype(FONT_T if kind == "T" else FONT_I, max(8, int(size * S)))


def fit_font(d, txt, kind, size, maxw):
    f = font(kind, size)
    while d.textlength(txt, font=f) > maxw and size > 20:
        size -= 2
        f = font(kind, size)
    return f


def load_panel(name):
    if name == "COUVERTURE":
        return Image.open(ROOT / "integrale/kdp/sources/couverture_face.png").convert("RGB")
    f, (x0, y0, x1, y1) = PLANS[name]
    im = Image.open(ROOT / f).convert("RGB")
    w, h = im.size
    return im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))


def background(img, w=None, h=None, dark=0.38):
    w, h = w or W, h or H
    iw, ih = img.size
    sc = max(w / iw, h / ih)                       # couvrir tout le cadre
    small = img.resize((max(1, int(iw * sc / 8)), max(1, int(ih * sc / 8))), Image.BILINEAR)
    small = small.filter(ImageFilter.GaussianBlur(3))
    big = small.resize((int(iw * sc), int(ih * sc)), Image.BICUBIC)
    l, t = (big.width - w) // 2, (big.height - h) // 2
    bg = big.crop((l, t, l + w, t + h))
    return np.asarray(bg).astype(np.float32) * dark + np.array(NAVY, np.float32) * 0.25


def draw_centered(d, y, txt, kind, size, col, w, maxw=None, shadow_img=None):
    f = fit_font(d, txt, kind, size, maxw or w * 0.9)
    tw = d.textlength(txt, font=f)
    d.text(((w - tw) / 2, y), txt, font=f, fill=col)
    return f.size


def card(im, d, cx, top, size, pad, img):
    """Logo sur une carte blanche bordée d'or."""
    bw = max(2, int(5 * size / 420))
    box = (cx - size // 2 - pad, top - pad, cx + size // 2 + pad, top + size + pad)
    d.rounded_rectangle(box, radius=int(size * 0.06), fill=GOLD)
    d.rounded_rectangle((box[0] + bw, box[1] + bw, box[2] - bw, box[3] - bw), radius=int(size * 0.05), fill=(255, 255, 255))
    im.paste(img.resize((size, size), Image.LANCZOS), (cx - size // 2, top))


LOGO = None


def logo():
    global LOGO
    if LOGO is None:
        LOGO = Image.open(ROOT / "brand/logo_courant_continental_hd.png").convert("RGB")
    return LOGO


def intro_card(w, h):
    """Image d'ouverture (et miniature) : couverture de l'intégrale sur fond flou."""
    vert = h > w
    s = (w / 1080) if vert else (w / 1920)
    cov = load_panel("COUVERTURE")
    im = Image.fromarray(np.clip(background(cov, w, h, 0.45), 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    if vert:
        cw = int(w * 0.9)
        ch = int(cw * cov.height / cov.width)
        top = int(h * 0.20)
    else:
        ch = int(h * 0.74)
        cw = int(ch * cov.width / cov.height)
        top = int(h * 0.06)
    left = (w - cw) // 2
    g = max(2, int(4 * s))
    d.rectangle((left - g, top - g, left + cw + g, top + ch + g), fill=GOLD)
    im.paste(cov.resize((cw, ch), Image.LANCZOS), (left, top))
    y = top + ch + int((40 if vert else 22) * s)
    f = fit_font(d, "LES DEUX VOLUMES RÉUNIS", "T", 66 if vert else 60, w * 0.9)
    tw = d.textlength("LES DEUX VOLUMES RÉUNIS", font=f)
    d.text(((w - tw) / 2 + 2 * s, y + 3 * s), "LES DEUX VOLUMES RÉUNIS", font=f, fill=(0, 0, 0))
    d.text(((w - tw) / 2, y), "LES DEUX VOLUMES RÉUNIS", font=f, fill=GOLD)
    if vert:
        y += int(f.size * 1.5)
        f2 = fit_font(d, "Une bande dessinée d'enquête", "I", 54, w * 0.9)
        tw = d.textlength("Une bande dessinée d'enquête", font=f2)
        d.text(((w - tw) / 2, y), "Une bande dessinée d'enquête", font=f2, fill=CREAM)
        card(im, d, w // 2, int(h * 0.055), int(150 * s), int(8 * s), logo())
    else:
        ls = int(130 * s)
        card(im, d, w - ls // 2 - int(40 * s), h - ls - int(40 * s), ls, int(7 * s), logo())
    return im


def end_card():
    im = Image.new("RGB", (W, H), NAVY)
    d = ImageDraw.Draw(im)
    ls = int(420 * S) if not VERT else int(560 * S)
    top = int(110 * S) if not VERT else int(H * 0.2)
    card(im, d, W // 2, top, ls, int(18 * S), logo())
    y = top + ls + int(70 * S)
    lines = ([("LES MYSTÈRES DU TOMBEAU DE RAMSÈS VI", "T", 54, CREAM)] if not VERT else
             [("LES MYSTÈRES DU TOMBEAU", "T", 64, CREAM), ("DE RAMSÈS VI", "T", 64, CREAM)])
    lines += [("L'intégrale · Volumes 1 et 2", "I", 46 if not VERT else 60, GOLD),
              ("Disponible sur Amazon", "T", 40 if not VERT else 50, CREAM)]
    for txt, kind, size, col in lines:
        fs = draw_centered(d, y, txt, kind, size, col, W)
        y += int(fs * 1.55)
    return np.asarray(im).astype(np.float32)


def watermark_layer():
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font("T", 34 if not VERT else 40)
    tw = d.textlength(WATERMARK, font=f)
    if VERT:   # en haut à gauche : hors des zones occupées par l'interface de TikTok
        x, y = int(60 * S), int(H * 0.115)
    else:      # en bas à droite
        x, y = W - tw - int(48 * S), H - f.size - int(40 * S)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x, y + 2 * S), WATERMARK, font=f, fill=(0, 0, 0, 160))
    sh = sh.filter(ImageFilter.GaussianBlur(3 * S))
    d.text((x, y), WATERMARK, font=f, fill=CREAM + (150,))
    a = np.asarray(Image.alpha_composite(sh, layer)).astype(np.float32)
    return a[..., :3], a[..., 3:] / 255.0


class Shot:
    def __init__(self, name, t0, t1, move, texts):
        self.name, self.t0, self.t1, self.texts = name, t0, t1, texts
        self.static = None
        if name == "FIN":
            self.static = end_card()
            return
        if name == "INTRO":
            self.static = np.asarray(intro_card(W, H)).astype(np.float32)
            return
        img = load_panel(name)
        self.bg = background(img)
        iw, ih = img.size
        if name == "COUVERTURE":
            sc = min(W * 0.9 / iw, H * 0.72 / ih) if not VERT else W * 0.9 / iw
        else:
            sc = min(W * 0.94 / iw, H * 0.86 / ih)
            if ih * sc < MIN_H * S and (move[0] == "pan" or VERT):
                sc = MIN_H * S / ih              # case trop basse : on l'agrandit et on la parcourt
                if move[0] == "zoom" and iw * sc > W * 0.94:
                    move = ("pan", 0.15, 0.85)
        self.move = move
        zmax = max(move[1], move[2]) if move[0] == "zoom" else 1.0
        self.base = (iw * sc, ih * sc)
        big = img.resize((int(iw * sc * zmax), int(ih * sc * zmax)), Image.LANCZOS)
        self.big = big.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        bw, bh = self.base
        out_w = min(bw, W * 0.94) if move[0] == "pan" else bw
        self.out = (int(round(out_w)), int(round(bh)))
        self.ox = (W - self.out[0]) // 2
        if name == "COUVERTURE":
            self.oy = int(H * 0.05) if not VERT else int(H * 0.18)
        else:
            self.oy = (H - self.out[1]) // 2
        bottom = self.oy + self.out[1]
        self.text_layers = [self.text_layer(bottom, *tx) for tx in texts]

    def text_layer(self, bottom, txt, kind, size, line, tin, tout):
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        f = fit_font(d, txt, kind, size, W * 0.9)
        tw = d.textlength(txt, font=f)
        gap = int((30 if VERT else 14) * S)
        y = bottom + gap + line * int(size * S * 1.25)
        if not VERT and self.name != "COUVERTURE":
            y = min(y, H - int(size * S * 1.6))
        x = (W - tw) / 2
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).text((x, y + 3 * S), txt, font=f, fill=(0, 0, 0, 230))
        shadow = shadow.filter(ImageFilter.GaussianBlur(6 * S))
        d.text((x, y), txt, font=f, fill=GOLD + (255,) if kind == "T" else CREAM + (255,))
        a = np.asarray(Image.alpha_composite(shadow, layer)).astype(np.float32)
        return (a[..., :3], a[..., 3:] / 255.0, tin, tout)

    def render(self, t):
        if self.static is not None:
            return self.static.copy()
        p = (t - self.t0) / (self.t1 - self.t0)
        p = p * p * (3 - 2 * p)                      # adoucissement
        bw, bh = self.base
        frame = self.bg.copy()
        out_w, out_h = self.out
        if self.move[0] == "zoom":
            z = self.move[1] + (self.move[2] - self.move[1]) * p
            cw, ch = self.big.width / z, self.big.height / z
            cx = self.big.width / 2
            # la couverture reste calée en haut : le titre (et l'accent de MYSTÈRES) n'est jamais rogné
            cy = ch / 2 if self.name == "COUVERTURE" else self.big.height / 2
            box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
        else:
            margin = bw - out_w
            x = margin * (self.move[1] + (self.move[2] - self.move[1]) * p)
            box = (x, 0, x + out_w, bh)
        fg = self.big.transform((out_w, out_h), Image.EXTENT, box, Image.BILINEAR)
        ox, oy = self.ox, self.oy
        frame[oy - 2:oy + out_h + 2, ox - 2:ox + out_w + 2] = GOLD
        frame[oy:oy + out_h, ox:ox + out_w] = np.asarray(fg).astype(np.float32)
        for txt_rgb, txt_a, tin, tout in self.text_layers:
            al = np.clip(min((t - tin) / 0.5, (tout - t) / 0.5), 0, 1)
            if al > 0:
                frame = frame * (1 - txt_a * al) + txt_rgb * txt_a * al
        return frame


def vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return (1 - 0.28 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)


def shifted(s):
    name, t0, t1, move, texts = s
    t1 = DUR if name == "FIN" else t1 + O
    return (name, t0 + O, t1, move, [(a, b, c, d, e + O, f + O) for a, b, c, d, e, f in texts])


def main():
    out_dir = HERE / "sortie"
    out_dir.mkdir(exist_ok=True)
    tag = FMT + ("_apercu" if APERCU else "")
    # image d'ouverture, enregistrée aussi comme miniature (YouTube 1280x720 ; TikTok 1080x1920)
    thumb = intro_card(*((1280, 720) if FMT == "youtube" else (1080, 1920)))
    if not APERCU:
        thumb.save(out_dir / f"vignette_{FMT}.png")

    shots = [Shot("INTRO", 0.0, INTRO, ("zoom", 1, 1), [])] + [Shot(*shifted(s)) for s in SHOTS]
    vig = vignette()
    wm_rgb, wm_a = watermark_layer()
    silent = out_dir / f"_video_{tag}.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                           "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", str(silent)],
                          stdin=subprocess.PIPE)
    n = int(DUR * FPS)
    for i in range(n):
        t = i / FPS
        act = [s for s in shots if s.t0 <= t < s.t1]
        frame = None
        for s in act:
            f = s.render(t)
            fade_in = min(1.0, (t - s.t0) / XFADE) if (frame is not None) else 1.0
            frame = f if frame is None else frame * (1 - fade_in) + f * fade_in
        if frame is None:
            frame = np.zeros((H, W, 3), np.float32)
        if t >= INTRO - XFADE:                   # l'image d'ouverture reste nette (miniature)
            frame = frame * vig
            k = np.clip((t - INTRO + XFADE) / XFADE, 0, 1)
            frame = frame * (1 - wm_a * k) + wm_rgb * wm_a * k
        if 39.0 + O <= t < 39.8 + O:             # flash de l'aube
            k = 1 - (t - 39.0 - O) / 0.8
            frame = frame * (1 - 0.7 * k) + 255 * 0.7 * k
        if t > DUR - 1.2:
            frame *= max(0.0, (DUR - t) / 1.2)
        ff.stdin.write(np.clip(frame, 0, 255).astype(np.uint8).tobytes())
        if i % 250 == 0:
            print(f"{t:5.1f} s", file=sys.stderr)
    ff.stdin.close()
    ff.wait()

    voix = HERE / "audio/voix_off.mp3"
    filt, labels = [], []
    for k, (a, b, at) in enumerate(VOIX):
        at += O
        filt.append(f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,"
                    f"afade=t=out:st={b - a - 0.08:.2f}:d=0.08,adelay={int(at * 1000)}|{int(at * 1000)}[v{k}]")
        labels.append(f"[v{k}]")
    filt.append("".join(labels) + f"amix=inputs={len(VOIX)}:normalize=0,aformat=channel_layouts=stereo,"
                f"volume=1.15,apad=whole_dur={DUR}[vo]")
    filt.append("[vo]asplit=2[vo1][vo2]")
    filt.append("[2:a]volume=0.42[mu]")
    filt.append("[mu][vo1]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[mud]")
    filt.append("[mud][vo2]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=0:60[aout]")
    final = out_dir / f"promo_integrale_{tag}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), "-i", str(voix),
                    "-i", str(HERE / "audio/musique.wav"), "-filter_complex", ";".join(filt),
                    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", str(final)], check=True)
    silent.unlink()
    print("écrit", final, file=sys.stderr)


if __name__ == "__main__":
    main()
