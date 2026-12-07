"""Construit prompts.json : un prompt d'image par case, sans aucun texte dans l'image.

Règles issues de la bible :
- aucune inscription ancienne inventée : les cases qui montrent de près un texte réel
  (bol, stèle, papyrus, lin, signes, colonnes, hiératique) sont classées « reserve »
  et attendent une photographie autorisée ou un relevé validé ;
- les personnages récurrents sont tirés de leurs fiches de référence (refs/) ;
- aucun rite réservé, aucun fantôme, aucune apparition.
"""
import json, re, pathlib

STYLE = ("Semi-realistic European bande dessinée style, clean confident ink outlines, flat muted colors "
         "with soft shading, warm ochre and slate-blue palette. No text, no letters, no writing, no hieroglyphs, "
         "no speech bubbles, no watermark. Full-bleed artwork filling the entire canvas edge to edge, "
         "no border, no frame, no panel gutters, a single panel only.")
CHARS = {'Amani': 'amani', 'Néo': 'neo', 'Mariam': 'mariam', 'Naya': 'naya'}
# Amani : design de l'autrice adopté (tresses à perles dorées, créoles, sweat gris, sac à dos,
# carnet vert relié à ânkh doré). Fiche : refs/amani_v2.png (asset Runway ci-dessous ;
# l'URL signée expire, renvoyer le fichier avec init_upload si besoin). Ancienne fiche : ff219fb4-...
REF_TASK = {'amani': 'asset:4fc60482-1a41-4991-bfcc-e1b6fb1f9bb4', 'neo': '9a237e18-a44a-4ace-b9a4-7bec44a69dbe',
            'mariam': '04bd91c6-bb2a-45cc-a3be-3ddb53693d0b', 'naya': 'ccc64bf9-29fd-4b54-9b4d-0fb6ebbe4490'}
TEXTUAL = re.compile(r'signes|colonnes|hiératique|inscription|écriture|texte|lignes|fac-similé|photographie autorisée|dessin validé|relevé', re.I)
CLOSE = re.compile(r'Gros plan|Insert|Macro|Vignette|Panneau|Cartouche', re.I)
SETTING = {'P': 'Upper Egypt in 1924 or Bangangté (West Cameroon) today, as described',
           'E': 'Upper Egypt in 1924 or Bangangté (West Cameroon) today, as described'}

def kind(case):
    d = ' '.join(case['desc'])
    if re.search(r'photographie autorisée|dessin validé|fac-similé|relevé validé', d, re.I): return 'reserve'
    if CLOSE.search(case['cadre']) and TEXTUAL.search(d): return 'reserve'
    return 'generate'

def prompt(p, case):
    d = ' '.join(case['desc'])
    who = [v for k, v in CHARS.items() if re.search(rf'\b{k}\b', d + ' ' + case['cadre'])]
    tags = ' '.join(f'@{w}' for w in who)
    hist = case['statut'].startswith('H') or 'H' in case['statut']
    txt = (f"Comic book panel, portrait framing, {case['cadre']}. Scene (French description to depict faithfully): {d} "
           + (f"Recurring characters {tags} must match their reference sheets exactly in face, hair and clothing. " if who else '')
           + ("This is a historical restitution: plausible, sober, no invented inscriptions on objects. " if hist else '')
           + "Any ancient object appears without legible marks. No ghosts, no apparitions, no reserved rituals. "
           + "Leave the top or bottom fifth calm for lettering. " + STYLE)
    return txt, who

if __name__ == '__main__':
    data = json.loads(pathlib.Path('planches.json').read_text(encoding='utf8'))
    out = []
    for p in data:
        for c in p['cases']:
            k = kind(c); t, who = prompt(p, c)
            out.append({'id': f"{p['id']}_{c['k']}", 'statut': c['statut'], 'mode': k, 'refs': [REF_TASK[w] for w in who], 'prompt': t})
    pathlib.Path('prompts.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    n = len(out); r = sum(o['mode'] == 'reserve' for o in out)
    print(n, 'cases ;', n - r, 'à générer ;', r, 'en réserve photo')
