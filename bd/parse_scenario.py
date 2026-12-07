"""Lit le scénario (s0..s5) et écrit planches.json : planches, cases, statuts, descriptions, textes."""
import json, re, sys, pathlib
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '../sources/scenario_v1_3')
out, ch, pl, cs = [], None, None, None
for f in ['s0.txt', 's1.txt', 's2.txt', 's3.txt', 's4.txt', 's5.txt']:
    for raw in (SRC / f).read_text(encoding='utf8').split('\n'):
        l = raw.rstrip()
        if not l.strip(): continue
        if m := re.match(r'^## (\S+) \| (.+?) \| (.+)$', l): ch = {'num': m[1], 'titre': m[2]}; continue
        if m := re.match(r'^### ([PE]\d{2}|\d{3}) \| (.+)$', l):
            pl = {'id': m[1], 'titre': m[2], 'chapitre': ch['num'], 'chapitre_titre': ch['titre'], 'cases': []}; out.append(pl); continue
        if m := re.match(r'^C(\d) \| (.+?) \| ([DHF/*]+)$', l):
            cs = {'k': int(m[1]), 'cadre': m[2], 'statut': m[3], 'desc': [], 'textes': []}; pl['cases'].append(cs); continue
        if l.startswith('> '): cs['desc'].append(l[2:]); continue
        if m := re.match(r'^([A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 \-]*?(?: \([^)]+\))?) : (.+)$', l):
            cs['textes'].append({'qui': m[1], 'texte': m[2]}); continue
        raise SystemExit(f'non lu : {f}: {l}')
pathlib.Path('planches.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
print(len(out), 'planches', sum(len(p['cases']) for p in out), 'cases')
