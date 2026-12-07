"""Corrige les textes de la couverture fournie (source_user/couverture.png).
Chapitre : la planche 038 appartient au chapitre III « La mère de Hou ».
Chiffres : prologue + 112 planches + épilogue = 116 planches, 464 cases (scénario V1.3)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
V = Image.open('source_user/couverture.png').convert('RGB'); d = ImageDraw.Draw(V)
LS = '/usr/share/fonts/truetype/liberation/'
import glob; LS = glob.glob('/usr/share/fonts/**/LiberationSerif-Bold.ttf', recursive=True)[0].rsplit('/',1)[0] + '/'
def fill_rows(box, xs=None):
    """Repeint la zone par interpolation verticale entre la ligne au-dessus et la ligne au-dessous."""
    global V, d
    a = np.asarray(V).astype(float); x0, y0, x1, y1 = box
    top, bot = a[y0 - 2, x0:x1], a[y1 + 1, x0:x1]
    t = np.linspace(0, 1, y1 - y0)[:, None, None]
    a[y0:y1, x0:x1] = top[None] * (1 - t) + bot[None] * t
    V = Image.fromarray(a.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(V)
def center(box, txt, font, fill, stroke=0, sf=None):
    x0, y0, x1, y1 = box; w = d.textlength(txt, font=font)
    bb = d.textbbox((0, 0), txt, font=font)
    d.text(((x0 + x1 - w) / 2, (y0 + y1) / 2 - (bb[1] + bb[3]) / 2), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=sf)
# 1. bandeau « CHAPITRE I » -> « CHAPITRE III »
b = (735, 584, 952, 610); fill_rows(b, [728, 731, 956, 959])
center(b, 'CHAPITRE III', ImageFont.truetype(LS + 'LiberationSerif-Bold.ttf', 22), (245, 236, 220))
# 2. sous-titre du chapitre
b = (648, 621, 1052, 657); fill_rows(b)
center(b, 'La mère de Hou', ImageFont.truetype(LS + 'LiberationSerif-BoldItalic.ttf', 27), (250, 244, 230))
# 3. bloc « Album »
b = (614, 806, 762, 870); fill_rows(b)
f1 = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 13)
f2 = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Regular.otf', 15)
d.text((616, 808), 'Album illustré', font=f1, fill=(40, 40, 60))
d.text((628, 828), '116 planches', font=f2, fill=(40, 40, 60))
d.text((628, 848), '464 cases', font=f2, fill=(40, 40, 60))
V.save('pages_user/couverture.png'); print('ok')
