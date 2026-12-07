#!/usr/bin/env python3
"""Rendu du motion comic « Les Lettres aux Ancêtres », épisode par épisode.

python3 bd/video/motion/render.py P        # prologue
python3 bd/video/motion/render.py I II ... # chapitres
Variables : VOICES (dossier des voix Piper), OUT (dossier de sortie), WORK,
TTS_ENGINE=chatterbox (voix expressives, contrôle par reconnaissance vocale), SUFFIX.
"""
import json, os, re, subprocess, sys, wave, hashlib
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(ROOT, 'bd', 'kdp', 'src')
FONTS = os.path.join(ROOT, 'bd', 'kdp', 'fonts')
VOICES = os.environ.get('VOICES', '/tmp/voices')
WORK = os.environ.get('WORK', '/tmp/motion_work')
OUT = os.environ.get('OUT', os.path.join(ROOT, 'video_out'))
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(ROOT, 'bd', 'kdp'))
from build_kdp import panel_box  # noqa: E402

FPS = 25; VW, VH = 1920, 1080
PL = json.load(open(os.path.join(ROOT, 'bd', 'planches.json')))
PR = json.load(open(os.path.join(ROOT, 'bd', 'prompts.json')))
RESERVE = {p['id'] for p in PR if p['mode'] == 'reserve'}
FIX = {'076_3', '078_1', '078_2', '078_3'}
# cases en réserve vérifiées à l'œil : aucune inscription visible
RESERVE_OK = {'P01_3'}
NAVY = (14, 42, 92); GOLD = (233, 181, 38); PAPER = (246, 239, 225); RED = (122, 26, 20)
STATUS_COL = {'D': (30, 110, 60), 'H': (190, 140, 20), 'F': (170, 40, 90)}
F = lambda n, s: ImageFont.truetype(os.path.join(FONTS, n + '.ttf'), s)

# ------------------------------------------------------------ voix
CAST = {  # rôle -> (modèle, locuteur, length_scale, facteur de hauteur)
    'NARRATEUR': ('tom', None, 1.05, 1.0), 'LECTEUR': ('upmc', 1, 1.15, 0.94),
    'AMANI': ('siwis', None, 1.0, 1.0), 'MARIAM': ('upmc', 0, 1.0, 1.0),
    'NÉO': ('upmc', 1, 0.95, 1.06), 'NAYA': ('siwis', None, 1.15, 0.90),
}
MALE = ('tom', None, 1.0, 0.92); FEMALE = ('upmc', 0, 1.05, 1.08); CHILD = ('siwis', None, 0.95, 1.18)
VOICE_OF = {'LEG': 'NARRATEUR', 'CART-D': 'NARRATEUR', 'CART-H': 'NARRATEUR', 'CART-F': 'NARRATEUR',
            'CIT': 'LECTEUR', 'RECIT': 'AMANI'}


def cast_for(qui):
    base = re.sub(r'\s*\(.*\)', '', qui).strip()
    role = VOICE_OF.get(base, base)
    if role in CAST:
        return role, CAST[role]
    if role.startswith('ENFANT'):
        return role, CHILD
    if role in ('MÈRE', 'FILLE', 'VOISINE', 'COUSINE', 'INFIRMIÈRE'):
        return role, FEMALE
    return role, MALE


def speakable(t):
    t = re.sub(r'\[[^\]]*\]', ' ', t)
    t = re.sub(r'\([^)]*[ꜥꜣḫḥṯḏšḳỉ][^)]*\)', ' ', t)
    rep = {'≠': ' différent de ', 'av. J.-C.': 'avant Jésus-Christ', 'apr. J.-C.': 'après Jésus-Christ',
           ' × ': ' sur ', 'cm': 'centimètres', '§': 'paragraphe', '…': '...', '« ': '', ' »': '', '«': '', '»': ''}
    for a, b in rep.items():
        t = t.replace(a, b)
    t = re.sub(r'\bn° ?', 'numéro ', t)
    if ENGINE in ('chatterbox', 'runway'):
        t = spell_out(t)
    return re.sub(r'\s+', ' ', t).strip()


def spell_out(t):
    """Chatterbox lit mal chiffres et lettres isolées : on les écrit en toutes lettres."""
    from num2words import num2words
    w = lambda n: num2words(int(n), lang='fr')
    t = re.sub(r'\b([DHF])\b(?=\s*[,:)])', lambda m: {'D': 'Dé', 'H': 'Ache', 'F': 'Èfe'}[m[1]], t)
    t = re.sub(r'\b(\d{3,4})\s?[-–]\s?(\d{3,4})\b', r'entre \1 et \2', t)  # 2118-1980
    t = t.replace('Vers entre', 'Entre').replace('vers entre', 'entre')
    t = re.sub(r'(?<=\d)\s?(km|m|kg|g)\b(?=[\s,.;:)]|$)',
               lambda m: ' ' + {'km': 'kilomètres', 'm': 'mètres', 'kg': 'kilos', 'g': 'grammes'}[m[1]], t)
    t = re.sub(r'(\d+),(\d+)', lambda m: f'{w(m[1])} virgule {w(m[2])}', t)
    t = re.sub(r'(\d+)\.(?=\d)', r'\1 point ', t)  # numéros d'inventaire : 47.1000
    t = re.sub(r'([A-Z]{2,4})(?=\d)', r'\1 ', t)
    t = re.sub(r'\b(?!ISAC\b)([A-Z]{2,4})\b', lambda m: ' '.join(m[1]), t)  # sigles épelés
    t = t.replace('<', '').replace('>', '').replace('“', '').replace('”', '')
    t = re.sub(r'(\d)\s(?=\d{3}\b)', r'\1', t)  # 4 000 -> 4000
    rom = lambda r: sum({'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100}[c] * (-1 if i + 1 < len(r) and
                    {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100}[c] < {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100}[r[i + 1]] else 1)
                    for i, c in enumerate(r))
    ordo = lambda m: num2words(rom(m[1]), lang='fr', to='ordinal')
    t = re.sub(r'\b([IVXLC]{2,})(e|er)\b', ordo, t)
    t = re.sub(r'\b([IVX])(e|er)\b(?=\s+(?:siècle|dynastie|millénaire|roi|pharaon))', ordo, t)
    t = re.sub(r'\b(\d+)(e|er|ère)\b', lambda m: num2words(int(m[1]), lang='fr', to='ordinal'), t)
    t = re.sub(r'\d+', lambda m: w(m[0]), t)
    return t


_voices = {}


ENGINE = os.environ.get('TTS_ENGINE', 'piper')  # piper | chatterbox
# Chatterbox (MIT) : jeu plus expressif. Chaque rôle garde le timbre de sa voix
# Piper (clip de référence) ; « exaggeration » règle l'intensité du jeu.
CBX_EXAG = {'NARRATEUR': 0.55, 'LECTEUR': 0.4, 'AMANI': 0.65, 'MARIAM': 0.5,
            'NÉO': 0.6, 'NAYA': 0.5}
REF_LINE = ("Écoute bien. Cette histoire commence dans une maison de Bangangté, "
            "devant une vieille boîte en métal, et elle traverse quatre mille ans.")
_cbx = {}


def _norm(s):
    import unicodedata
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '', s)


def _asr():
    if 'asr' not in _cbx:
        from faster_whisper import WhisperModel
        _cbx['asr'] = WhisperModel('small', device='cpu', compute_type='int8')
    return _cbx['asr']


def _check_and_trim(wav, sr, text):
    """Renvoie (score, échantillon de fin) : on coupe après le dernier mot attendu."""
    import difflib, numpy as np, scipy.signal as ss
    a = ss.resample_poly(wav, 16000, sr).astype(np.float32)
    segs, _ = _asr().transcribe(a, language='fr', word_timestamps=True, beam_size=1)
    words = [w for s in segs for w in (s.words or [])]
    target = _norm(text)
    acc = ''; best = (0.0, None)
    for w in words:
        acc += _norm(spell_out(w.word))
        r = difflib.SequenceMatcher(None, acc, target).ratio()
        if r > best[0]:
            best = (r, w.end)
    if best[1] is None:
        return 0.0, len(wav)
    return best[0], min(len(wav), int((best[1] + 0.18) * sr))


def tts_cbx(text, role, spec, out):
    import numpy as np, soundfile as sf, torch
    ref = os.path.join(WORK, f'ref_{_norm(role)}.wav')
    if not os.path.exists(ref):
        tts_piper(REF_LINE, spec, ref)
    if 'm' not in _cbx:
        torch.set_num_threads(int(os.environ.get('CBX_THREADS', '4')))
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        _cbx['m'] = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    m = _cbx['m']; best = None
    for seed in (1, 2, 3):
        torch.manual_seed(seed)
        w = m.generate(text, language_id='fr', audio_prompt_path=ref,
                       exaggeration=CBX_EXAG.get(role, 0.5), cfg_weight=0.45, temperature=0.75)
        w = w.squeeze().numpy()
        score, end = _check_and_trim(w, m.sr, text)
        if best is None or score > best[0]:
            best = (score, w[:end])
        if score >= 0.9:
            break
    if best[0] < 0.75:  # diction non fiable : on garde Piper pour cette réplique
        print(f'  [cbx->piper] {best[0]:.2f} {text[:60]}', flush=True)
        return tts_piper(text, spec, out)
    raw = out + '.raw.wav'
    sf.write(raw, best[1], m.sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af',
                    'aresample=48000,loudnorm=I=-18:TP=-2', '-ac', '1', out], check=True)
    os.remove(raw)


def tts(text, spec, out, role=''):
    if os.path.exists(out):
        return
    if ENGINE == 'chatterbox':
        return tts_cbx(text, role, spec, out)
    return tts_piper(text, spec, out)


def tts_piper(text, spec, out):
    if os.path.exists(out):
        return
    from piper import PiperVoice, SynthesisConfig
    model, spk, ls, pitch = spec
    if model not in _voices:
        _voices[model] = PiperVoice.load(os.path.join(VOICES, f'fr_FR-{model}-medium.onnx'))
    v = _voices[model]
    raw = out + '.raw.wav'
    with wave.open(raw, 'wb') as w:
        v.synthesize_wav(text, w, syn_config=SynthesisConfig(speaker_id=spk, length_scale=ls))
    sr = v.config.sample_rate
    af = f'asetrate={int(sr * pitch)},aresample=48000,atempo={1 / pitch:.4f}' if pitch != 1.0 else 'aresample=48000'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', af + ',loudnorm=I=-18:TP=-2', '-ac', '1', out], check=True)
    os.remove(raw)


def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))


# ------------------------------------------------------------ cases
def white_runs(vals, lo, hi, thr):
    best = None; start = None
    for i in range(lo, hi):
        if vals[i] > thr:
            start = i if start is None else start
        else:
            if start is not None and (best is None or i - start > best[1] - best[0]):
                best = (start, i)
            start = None
    if start is not None and (best is None or hi - start > best[1] - best[0]):
        best = (start, hi)
    return best


def all_runs(vals, lo, hi, thr, minlen=2):
    runs = []; start = None
    for i in range(lo, hi):
        if vals[i] > thr:
            start = i if start is None else start
        else:
            if start is not None and i - start >= minlen:
                runs.append((start, i))
            start = None
    return runs


def cut(total, runs, minpart):
    parts = []; prev = 0
    for (r0, r1) in runs:
        if r0 - prev >= minpart and total - r1 >= minpart:
            parts.append((prev, r0)); prev = r1
    parts.append((prev, total))
    return parts


def split_cases(path, n):
    im = Image.open(path).convert('RGB')
    b = panel_box(im)
    a = im.crop(b); g = a.convert('L'); w, h = g.size; px = g.load()
    rows = [sum(1 for x in range(0, w, 2) if px[x, y] > 215) / (w / 2) for y in range(h)]
    # 1) grille 2 x 2 classique : une gouttière horizontale au milieu, une verticale par bande
    def best(vals, lo, hi):
        rs = all_runs(vals, lo, hi, 0.85)
        return max(rs, key=lambda r: r[1] - r[0]) if rs else None
    r = best(rows, int(h * 0.3), int(h * 0.7))
    boxes = []
    for (y0, y1) in ([(0, r[0]), (r[1], h)] if r else [(0, h)]):
        cols = [sum(1 for y in range(y0, y1, 2) if px[x, y] > 215) / ((y1 - y0) / 2) for x in range(w)]
        c = best(cols, int(w * 0.25), int(w * 0.75))
        for (x0, x1) in ([(0, c[0]), (c[1], w)] if c else [(0, w)]):
            boxes.append((b[0] + x0, b[1] + y0, b[0] + x1, b[1] + y1))
    if len(boxes) == n:
        return boxes, True
    # 2) découpage récursif « guillotine » : on coupe la plus grande région le long d'une gouttière qui la traverse
    def gutter(r):
        x0, y0, x1, y1 = r; ww, hh = x1 - x0, y1 - y0
        opts = []
        rw = [sum(1 for x in range(x0, x1, 2) if px[x, y] > 215) / (ww / 2) for y in range(y0, y1)]
        for (g0, g1) in all_runs(rw, int(hh * 0.15), int(hh * 0.85), 0.9):
            opts.append((g1 - g0, 'h', y0 + g0, y0 + g1))
        cl = [sum(1 for y in range(y0, y1, 2) if px[x, y] > 215) / (hh / 2) for x in range(x0, x1)]
        for (g0, g1) in all_runs(cl, int(ww * 0.15), int(ww * 0.85), 0.9):
            opts.append((g1 - g0, 'v', x0 + g0, x0 + g1))
        return max(opts) if opts else None
    regs = [(0, 0, w, h)]
    while len(regs) < n:
        cands = sorted(regs, key=lambda r: -(r[2] - r[0]) * (r[3] - r[1]))
        done = False
        for r in cands:
            gtr = gutter(r)
            if gtr:
                _, k, g0, g1 = gtr; regs.remove(r)
                regs += [(r[0], r[1], r[2], g0), (r[0], g1, r[2], r[3])] if k == 'h' else [(r[0], r[1], g0, r[3]), (g1, r[1], r[2], r[3])]
                done = True; break
        if not done:
            break
    regs.sort(key=lambda r: (round(r[1] / (h * 0.08)), r[0]))
    boxes = [(b[0] + r[0], b[1] + r[1], b[0] + r[2], b[1] + r[3]) for r in regs]
    if len(boxes) != n:
        return [b] * n, False
    return boxes, True


# ------------------------------------------------------------ images
def badge(d, x, y, txt, col):
    f = F('Oswald-SemiBold', 34)
    tw = d.textlength(txt, font=f)
    d.rounded_rectangle((x - tw - 30, y, x, y + 54), 12, fill=col)
    d.text((x - tw - 15, y + 5), txt, font=f, fill='white')


def compose_shot(img, label, statut, note, out):
    """Image 2x (3840x2160) pour un zoom propre."""
    S = 2
    W, H = VW * S, VH * S
    k = max(W / img.width, H / img.height)
    bg = img.resize((int(img.width * k) + 1, int(img.height * k) + 1))
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H)).filter(ImageFilter.GaussianBlur(40))
    bg = Image.blend(bg, Image.new('RGB', (W, H), (20, 20, 30)), 0.55)
    sc = min(0.92 * W / img.width, 0.86 * H / img.height)
    fg = img.resize((int(img.width * sc), int(img.height * sc)), Image.LANCZOS)
    if note:
        fg = fg.filter(ImageFilter.GaussianBlur(28))
    x = (W - fg.width) // 2; y = (H - fg.height) // 2
    sh = Image.new('RGBA', (fg.width + 40, fg.height + 40), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle((20, 20, fg.width + 20, fg.height + 20), fill=(0, 0, 0, 150))
    bg.paste(sh.filter(ImageFilter.GaussianBlur(14)), (x - 14, y - 6), sh.filter(ImageFilter.GaussianBlur(14)))
    bg.paste(fg, (x, y))
    d = ImageDraw.Draw(bg)
    if note:
        f = F('MW-BoldItalic', 64)
        tw = d.textlength(note, font=f)
        d.rounded_rectangle(((W - tw) / 2 - 50, H / 2 - 70, (W + tw) / 2 + 50, H / 2 + 70), 30, fill=PAPER)
        d.text(((W - tw) / 2, H / 2 - 42), note, font=f, fill=RED)
    bg.save(out, quality=93)


def card(lines, out, sub=None):
    S = 2; W, H = VW * S, VH * S
    im = Image.new('RGB', (W, H), NAVY); d = ImageDraw.Draw(im)
    y = H / 2 - 60 * len(lines)
    for i, (t, f, col) in enumerate(lines):
        tw = d.textlength(t, font=f); d.text(((W - tw) / 2, y), t, font=f, fill=col); y += f.size * 1.35
    if sub:
        f = F('MW-Italic', 44); tw = d.textlength(sub, font=f); d.text(((W - tw) / 2, H - 200), sub, font=f, fill=(200, 200, 210))
    im.save(out, quality=93)


# ------------------------------------------------------------ rendu
def render_shot(img, audio, seconds, out, zoom=0.06, label=None, statut=None):
    n = max(1, int(round(seconds * FPS)))
    vf = (f"zoompan=z='1+{zoom}*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={VW}x{VH}:fps={FPS},format=yuv420p")
    overlays = []
    if label:
        # pastilles dessinées après le zoom, donc fixes
        ov = out + '.ov.png'
        o = Image.new('RGBA', (VW, VH), (0, 0, 0, 0)); d = ImageDraw.Draw(o)
        f = F('Oswald-SemiBold', 26)
        tw = d.textlength(label, font=f)
        d.rounded_rectangle((30, VH - 64, 30 + tw + 28, VH - 24), 9, fill=NAVY + (235,))
        d.text((44, VH - 61), label, font=f, fill=GOLD)
        if statut:
            col = STATUS_COL.get(statut[0], (90, 90, 90))
            t = '[' + statut + ']'; tw = d.textlength(t, font=f)
            d.rounded_rectangle((VW - 30 - tw - 28, VH - 64, VW - 30, VH - 24), 9, fill=col + (235,))
            d.text((VW - 30 - tw - 14, VH - 61), t, font=f, fill='white')
        o.save(ov); overlays = ['-i', ov]
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-framerate', str(FPS), '-i', img]
    cmd += ['-i', audio] if audio else ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono']
    cmd += overlays
    fc = f"[0:v]{vf}[v]"
    if overlays:
        fc += ";[v][2:v]overlay=0:0[v]"
    cmd += ['-filter_complex', fc + (f";[1:a]apad,atrim=0:{n / FPS},aresample=48000[a]"), '-map', '[v]', '-map', '[a]',
            '-t', f'{n / FPS}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-r', str(FPS),
            '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-ar', '48000', out]
    subprocess.run(cmd, check=True)


def silence(sec, out):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(sec), out], check=True)


def concat_audio(parts, out, gap=0.35):
    lst = out + '.txt'
    sil = os.path.join(WORK, f'sil_{gap}.wav')
    if not os.path.exists(sil):
        silence(gap, sil)
    lead = os.path.join(WORK, 'sil_0.4.wav')
    if not os.path.exists(lead):
        silence(0.4, lead)
    with open(lst, 'w') as f:
        f.write(f"file '{lead}'\n")
        for p in parts:
            f.write(f"file '{p}'\nfile '{sil}'\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c:a', 'pcm_s16le', '-ar', '48000', out], check=True)


LABEL = lambda c: {'P': 'PROLOGUE', 'E': 'ÉPILOGUE'}.get(c, 'CHAPITRE ' + c)
CPS = 14


def srt_time(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def episode(ch, idx):
    ps = [p for p in PL if p['chapitre'] == ch]
    W = os.path.join(WORK, ch); os.makedirs(W, exist_ok=True)
    clips = []; srt = []; t = 0.0; report = []

    def add(clip, seconds, subs=()):
        nonlocal t
        clips.append(clip)
        for (a, b, txt) in subs:
            srt.append((t + a, t + b, txt))
        t += seconds

    titre = ps[0]['titre'] if ch in ('P', 'E') else ps[0]['chapitre_titre']
    c0 = os.path.join(W, 'card_open.jpg')
    card([('BANA ! LES PISTEURS DU TEMPS', F('Oswald-SemiBold', 64), GOLD),
          ('Les Lettres aux Ancêtres', F('MW-BoldItalic', 130), (255, 255, 255)),
          ('', F('MW-Regular', 40), GOLD), (f'Épisode {idx} · {LABEL(ch).capitalize() if ch in "PE" else LABEL(ch)}', F('Oswald-SemiBold', 70), GOLD),
          (titre, F('MW-Italic', 80), (255, 255, 255))], c0, sub='Adaptation en motion comic · voix de synthèse')
    v = os.path.join(W, 'open.mp4'); render_shot(c0, None, 6, v, zoom=0.03); add(v, 6)
    for p in ps:
        path = os.path.join(SRC, p['id'] + '.png')
        if not os.path.exists(path):
            cp = os.path.join(W, f"miss_{p['id']}.jpg")
            card([(f"PLANCHE {p['id']}", F('Oswald-SemiBold', 80), GOLD), (p['titre'], F('MW-BoldItalic', 90), (255, 255, 255))], cp,
                 sub='Planche en cours de dessin')
            v = os.path.join(W, f"miss_{p['id']}.mp4"); render_shot(cp, None, 3, v, zoom=0.02); add(v, 3)
            report.append(f"{p['id']} : planche absente, carton de 3 s")
            continue
        boxes, ok = split_cases(path, len(p['cases']))
        if not ok:
            report.append(f"{p['id']} : découpage automatique impossible, planche entière utilisée")
        src = Image.open(path).convert('RGB')
        for c, bx in zip(p['cases'], boxes):
            cid = f"{p['id']}_{c['k']}"
            note = None
            if cid in FIX:
                note = 'Case en cours de correction'
            elif cid in RESERVE and cid not in RESERVE_OK:
                note = 'En attente d’une image autorisée'
            img = os.path.join(W, f'{cid}.jpg')
            compose_shot(src.crop(bx), None, c['statut'], note, img)
            parts = []; subs = []; at = 0.4
            for i, tx in enumerate(c['textes']):
                if tx['qui'] in ('SON', 'TITRE'):
                    continue
                role, spec = cast_for(tx['qui'])
                say = speakable(tx['texte'])
                if not say:
                    continue
                wav = os.path.join(W, f'{cid}_{i}.wav')
                tts(say, spec, wav, role)
                dd = dur(wav); parts.append(wav)
                shown = re.sub(r'\s+', ' ', tx['texte']).strip()
                who = '' if role in ('NARRATEUR', 'LECTEUR') else role + ' : '
                subs.append((at, at + dd, who + shown)); at += dd + 0.35
            base = 4.0 if re.search(r'ensemble|large', c['cadre'], re.I) else 3.0
            seconds = max(base, at + 0.6)
            aud = None
            if parts:
                aud = os.path.join(W, f'{cid}_mix.wav'); concat_audio(parts, aud)
            v = os.path.join(W, f'{cid}.mp4')
            render_shot(img, aud, seconds, v, zoom=0.07 if base > 3 else 0.05,
                        label=f"PLANCHE {p['id']} · {p['titre']}", statut=c['statut'])
            add(v, seconds, subs)
    cf = os.path.join(W, 'card_end.jpg')
    last = ch == 'E'
    card([('À nous de garder les noms.' if last else 'À suivre', F('MW-BoldItalic', 110), (255, 255, 255)),
          ('Les sources de chaque case sont dans l’album.', F('MW-Italic', 50), GOLD)], cf,
         sub={'chatterbox': 'Voix de synthèse (Chatterbox, Resemble AI, licence MIT)', 'runway': 'Voix de synthèse (Runway)'}.get(ENGINE, 'Voix de synthèse (Piper)') + ' · images : planches de l’album')
    v = os.path.join(W, 'end.mp4'); render_shot(cf, None, 5, v, zoom=0.02); add(v, 5)
    lst = os.path.join(W, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{c}'\n" for c in clips))
    name = f"BANA_Motion_Comic_Ep{idx:02d}_{LABEL(ch).replace(' ', '_').replace('É', 'E')}" + os.environ.get('SUFFIX', '')
    out = os.path.join(OUT, name + '.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out], check=True)
    with open(os.path.join(OUT, name + '.srt'), 'w') as f:
        for i, (a, b, tx) in enumerate(srt, 1):
            f.write(f'{i}\n{srt_time(a)} --> {srt_time(b)}\n{tx}\n\n')
    print(name, f'{t / 60:.1f} min', *report, sep='\n  ')


if __name__ == '__main__':
    order = ['P', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'E']
    for ch in sys.argv[1:]:
        episode(ch, order.index(ch) + 1)
