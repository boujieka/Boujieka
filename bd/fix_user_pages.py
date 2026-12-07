"""Réinsère les cases corrigées dans les planches fournies (source_user/) -> pages_user/."""
from PIL import Image
def fit(img, w, h, oy=0.15):
    r = max(w / img.width, h / img.height); im = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    x = (im.width - w) // 2; y = int((im.height - h) * oy)
    return im.crop((x, y, x + w, y + h))
def patch(page, case_img, box, keep=None):
    P = Image.open(page).convert('RGB'); x0, y0, x1, y1 = box
    src = P.copy(); P.paste(fit(Image.open(case_img).convert('RGB'), x1 - x0, y1 - y0), (x0, y0))
    if keep: P.paste(src.crop(keep), keep[:2])   # remet l'étiquette d'origine (numéro et cadrage)
    return P
# 001.2 : portrait de l'arrière-grand-père, nom illisible, cartouche Narmer retiré
patch('source_user/planche_001.png', 'panels_user/001_2_edit.png', (728, 183, 1442, 632), keep=(728, 183, 960, 232)).save('pages_user/planche_001.png')
# P02.2 : coquille « leëtres » corrigée
patch('source_user/planche_P02.png', 'panels_user/P02_2_edit.png', (728, 183, 1442, 612)).save('pages_user/planche_P02.png')
# P01 : inchangée (l'essai de déplacement des pots a ajouté deux pots ; l'original est conservé)
Image.open('source_user/planche_P01.png').convert('RGB').save('pages_user/planche_P01.png')
ims = [Image.open(f'pages_user/{n}.png').convert('RGB') for n in ['couverture', 'planche_P01', 'planche_P02', 'planche_001']]
ims[0].save('/home/user/Boujieka/BANA_Planches_Corrigees_Design_Utilisateur_V0_2.pdf', save_all=True, append_images=ims[1:])
print('ok')
