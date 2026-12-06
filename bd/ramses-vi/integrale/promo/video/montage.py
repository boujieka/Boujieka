"""Montage de la vidéo promo de 60 s (1920x1080, 25 i/s) de l'intégrale.

Usage : python3 montage.py [--apercu]     (--apercu : 960x540, rendu rapide)
Entrées : planches du livre (plans.py), couverture de l'intégrale, logo,
          audio/voix_off.mp3 (voix off) et audio/musique.wav (python3 musique.py).
Sortie  : sortie/promo_integrale_60s.mp4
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

APERCU = "--apercu" in sys.argv
W, H = (960, 540) if APERCU else (1920, 1080)
S = W / 1920
FPS = 25
DUR = 60.0
NAVY = (10, 20, 42)
GOLD = (214, 172, 88)
CREAM = (246, 238, 220)
FONT_T = str(ROOT / "kdp/fonts/Cinzel.ttf")
FONT_I = str(ROOT / "kdp/fonts/EBGaramond-Italic.ttf")

# Voix off : (début dans le fichier, fin, position dans la vidéo)
VOIX = [(0.00, 5.55, 1.0), (6.62, 11.30, 7.5), (12.00, 15.70, 13.0), (16.30, 17.85, 18.0),
        (18.45, 24.90, 22.6), (25.45, 28.25, 30.0), (28.80, 32.40, 39.6), (32.88, 36.15, 46.0),
        (36.45, 39.84, 53.2)]

# Plans : (nom, début, fin, mouvement, textes)
# mouvement : ("zoom", z0, z1) ou ("pan", x0, x1) en fraction de la marge disponible
# textes : (texte, police, taille, y relatif, t_in, t_out)
SHOTS = [
    ("plafond", 0.0, 7.0, ("zoom", 1.14, 1.0), []),
    ("vallee", 6.5, 12.5, ("pan", 0.0, 1.0), [("VALLÉE DES ROIS · KV9", "T", 64, 0.86, 7.4, 12.0)]),
    ("equipe", 12.5, 17.5, ("zoom", 1.0, 1.08), []),
    ("livre", 17.5, 22.5, ("zoom", 1.0, 1.12), [("Le Livre de la Terre", "I", 78, 0.86, 18.0, 22.2)]),
    ("abydos", 22.5, 25.8, ("pan", 0.0, 1.0), [("ABYDOS", "T", 80, 0.86, 22.9, 25.6)]),
    ("osireion", 25.8, 28.4, ("pan", 0.15, 0.85), [("Derrière le temple de Séthi Iᵉʳ", "I", 60, 0.88, 26.0, 28.3)]),
    ("piliers", 28.2, 30.2, ("zoom", 1.0, 1.1), []),
    ("copie", 30.0, 34.2, ("zoom", 1.0, 1.1), [("LA COPIE ?", "T", 96, 0.84, 30.6, 34.0)]),
    ("m_kerbu", 34.0, 35.35, ("zoom", 1.0, 1.08), []),
    ("m_barque", 35.25, 36.6, ("zoom", 1.08, 1.0), []),
    ("m_nout", 36.5, 37.85, ("zoom", 1.0, 1.1), []),
    ("m_scarabee", 37.75, 39.1, ("zoom", 1.0, 1.15), []),
    ("aube", 39.0, 45.3, ("pan", 0.0, 1.0), []),
    ("COUVERTURE", 45.0, 52.8, ("zoom", 1.0, 1.06), [
        ("L'INTÉGRALE · Volumes 1 et 2", "T", 58, 0.885, 47.0, 52.6),
        ("Le Livre de la Terre · Le Livre noyé", "I", 50, 0.95, 47.6, 52.6)]),
    ("FIN", 52.5, 60.0, ("zoom", 1.0, 1.0), []),
]
XFADE = 0.5
MIN_H = 600            # hauteur minimale d'une case à l'écran (sinon panoramique)


def font(kind, size):
    return ImageFont.truetype(FONT_T if kind == "T" else FONT_I, max(8, int(size * S)))


def load_panel(name):
    if name == "COUVERTURE":
        return Image.open(ROOT / "integrale/kdp/sources/couverture_face.png").convert("RGB")
    f, (x0, y0, x1, y1) = PLANS[name]
    im = Image.open(ROOT / f).convert("RGB")
    w, h = im.size
    return im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))


def background(img):
    bg = img.resize((W // 8, H // 8), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
    bg = bg.resize((W, H), Image.BICUBIC)
    arr = np.asarray(bg).astype(np.float32) * 0.38 + np.array(NAVY, np.float32) * 0.25
    return arr


def end_card():
    im = Image.new("RGB", (W, H), NAVY)
    d = ImageDraw.Draw(im)
    logo = Image.open(ROOT / "brand/logo_courant_continental_hd.png").convert("RGB")
    ls = int(420 * S)
    logo = logo.resize((ls, ls), Image.LANCZOS)
    pad, bw = int(18 * S), max(2, int(5 * S))
    cx, top = W // 2, int(110 * S)
    box = (cx - ls // 2 - pad, top - pad, cx + ls // 2 + pad, top + ls + pad)
    d.rounded_rectangle(box, radius=int(26 * S), fill=GOLD)
    d.rounded_rectangle((box[0] + bw, box[1] + bw, box[2] - bw, box[3] - bw), radius=int(22 * S), fill=(255, 255, 255))
    im.paste(logo, (cx - ls // 2, top))
    y = top + ls + int(70 * S)
    for txt, kind, size, col in [("LES MYSTÈRES DU TOMBEAU DE RAMSÈS VI", "T", 54, CREAM),
                                 ("L'intégrale · Volumes 1 et 2", "I", 46, GOLD),
                                 ("Disponible sur Amazon", "T", 40, CREAM)]:
        f = font(kind, size)
        tw = d.textlength(txt, font=f)
        d.text((cx - tw / 2, y), txt, font=f, fill=col)
        y += int(size * S * 1.55)
    return np.asarray(im).astype(np.float32)


class Shot:
    def __init__(self, name, t0, t1, move, texts):
        self.name, self.t0, self.t1, self.move, self.texts = name, t0, t1, move, texts
        if name == "FIN":
            self.static = end_card()
            return
        self.static = None
        img = load_panel(name)
        self.bg = background(img)
        iw, ih = img.size
        zmax = max(move[1], move[2]) if move[0] == "zoom" else 1.0
        sc = min(W * 0.94 / iw, H * 0.86 / ih)
        if ih * sc < MIN_H * S and move[0] == "pan":
            sc = MIN_H * S / ih              # case très large : on la parcourt
        if name == "COUVERTURE":
            sc = min(W * 0.9 / iw, H * 0.72 / ih)
        self.base = (iw * sc, ih * sc)
        # image source agrandie une fois (marge pour le zoom), affinée
        big = img.resize((int(iw * sc * zmax), int(ih * sc * zmax)), Image.LANCZOS)
        self.big = big.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        self.zmax = zmax
        self.text_layers = [self.text_layer(*tx) for tx in texts]

    def text_layer(self, txt, kind, size, yrel, tin, tout):
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        f = font(kind, size)
        tw = d.textlength(txt, font=f)
        x, y = (W - tw) / 2, yrel * H - size * S / 2
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).text((x, y + 3 * S), txt, font=f, fill=(0, 0, 0, 230))
        shadow = shadow.filter(ImageFilter.GaussianBlur(6 * S))
        d.text((x, y), txt, font=f, fill=GOLD + (255,) if kind == "T" else CREAM + (255,))
        comb = Image.alpha_composite(shadow, layer)
        a = np.asarray(comb).astype(np.float32)
        return (a[..., :3], a[..., 3:] / 255.0, tin, tout)

    def render(self, t):
        if self.static is not None:
            return self.static.copy()
        p = (t - self.t0) / (self.t1 - self.t0)
        p = p * p * (3 - 2 * p)                      # adoucissement
        bw, bh = self.base
        frame = self.bg.copy()
        if self.move[0] == "zoom":
            z = self.move[1] + (self.move[2] - self.move[1]) * p
            # fenêtre centrale de l'image agrandie, ramenée à la taille de base
            cw, ch = self.big.width / z, self.big.height / z
            cx, cy = self.big.width / 2, self.big.height / 2
            box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
            fw, fh = bw, bh
            out_w, out_h = int(round(fw)), int(round(fh))
        else:
            vis_w = min(bw, W * 0.94)
            margin = bw - vis_w
            x = margin * (self.move[1] + (self.move[2] - self.move[1]) * p)
            box = (x, 0, x + vis_w, bh)
            out_w, out_h = int(round(vis_w)), int(round(bh))
        fg = self.big.transform((out_w, out_h), Image.EXTENT, box, Image.BILINEAR)
        ox, oy = (W - out_w) // 2, (H - out_h) // 2
        if self.name == "COUVERTURE":
            oy = int(H * 0.05)
        a = np.asarray(fg).astype(np.float32)
        # liseré doré
        frame[oy - 2:oy + out_h + 2, ox - 2:ox + out_w + 2] = GOLD
        frame[oy:oy + out_h, ox:ox + out_w] = a
        for txt_rgb, txt_a, tin, tout in self.text_layers:
            al = np.clip(min((t - tin) / 0.5, (tout - t) / 0.5), 0, 1)
            if al > 0:
                frame = frame * (1 - txt_a * al) + txt_rgb * txt_a * al
        return frame


def vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return (1 - 0.28 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)


def main():
    shots = [Shot(*s) for s in SHOTS]
    vig = vignette()
    out_dir = HERE / "sortie"
    out_dir.mkdir(exist_ok=True)
    silent = out_dir / ("_video_apercu.mp4" if APERCU else "_video.mp4")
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
            # fondu d'entrée sur le plan précédent
            fade_in = (t - s.t0) / XFADE if s.t0 > 0 else 1.0
            fade_in = min(1.0, fade_in) if len(act) > 1 else 1.0
            frame = f if frame is None else frame * (1 - fade_in) + f * fade_in
        if frame is None:
            frame = np.zeros((H, W, 3), np.float32)
        frame = frame * vig
        # flash de l'aube (39 s), ouverture et fermeture au noir
        if 39.0 <= t < 39.8:
            k = 1 - (t - 39.0) / 0.8
            frame = frame * (1 - 0.7 * k) + 255 * 0.7 * k
        if t < 1.2:
            frame *= t / 1.2
        if t > DUR - 1.2:
            frame *= max(0.0, (DUR - t) / 1.2)
        ff.stdin.write(np.clip(frame, 0, 255).astype(np.uint8).tobytes())
        if i % 250 == 0:
            print(f"{t:5.1f} s", file=sys.stderr)
    ff.stdin.close()
    ff.wait()

    # audio : segments de voix off placés sur la ligne de temps + musique
    voix = HERE / "audio/voix_off.mp3"
    filt, labels = [], []
    for k, (a, b, at) in enumerate(VOIX):
        filt.append(f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,"
                    f"afade=t=out:st={b - a - 0.08:.2f}:d=0.08,adelay={int(at * 1000)}|{int(at * 1000)}[v{k}]")
        labels.append(f"[v{k}]")
    filt.append("".join(labels) + f"amix=inputs={len(VOIX)}:normalize=0,aformat=channel_layouts=stereo,volume=1.15,apad=whole_dur={DUR}[vo]")
    filt.append("[vo]asplit=2[vo1][vo2]")
    filt.append("[2:a]volume=0.42[mu]")
    filt.append("[mu][vo1]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[mud]")
    filt.append("[mud][vo2]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=0:60[aout]")
    final = out_dir / ("promo_integrale_60s_apercu.mp4" if APERCU else "promo_integrale_60s.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), "-i", str(voix),
                    "-i", str(HERE / "audio/musique.wav"), "-filter_complex", ";".join(filt),
                    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", str(final)], check=True)
    silent.unlink()
    print("écrit", final, file=sys.stderr)


if __name__ == "__main__":
    main()
