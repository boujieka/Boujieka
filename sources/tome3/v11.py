import re, csv
SC='/tmp/claude-0/s/605939224466/scratchpad/'
s = open(SC+'t3/scenario3.md', encoding='utf-8').read()
def R(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
def block(p):
    m = re.search(r'^## Planche %d\..*?(?=^## |^# )' % p, s, re.S | re.M); return m
def NA(p, c, detail, label='non attesté'):
    global s
    m = block(p); lines = m.group(0).split('\n'); hit = 0
    for i, l in enumerate(lines):
        if l.startswith('| %s |' % c):
            assert l.endswith(' |'), l
            lines[i] = l[:-2] + ' · **%s** : ' % label + detail + ' |'; hit += 1
    assert hit == 1, (p, c, hit)
    s = s[:m.start()] + '\n'.join(lines) + s[m.end():]
def rows(f):
    with open(SC+'t3rec/'+f, encoding='utf-8') as fh:
        r = list(csv.reader(fh, delimiter='\t', quoting=csv.QUOTE_NONE))
    return r[1:]
def clean(x):
    x = x.replace('|', '/').replace(' - - ', ' […] ').replace('—', ',').replace('–', ',').strip()
    return x

# ---------- 1. corrections de planches (le texte complet contredit la planche) ----------
R("| 6 | Plan moyen : l'Aide étale une pâte claire et du miel sur un tampon de charpie, dans un petit bol. |",
  "| 6 | Plan moyen : l'Aide apporte deux petits pots, l'un de graisse, l'autre de miel. Pas de charpie : le cas 10 n'en prescrit pas. |")
R("✔ Sm 10, V 5-9 · ~ aspect de la charpie |", "✔ Sm 10, V 5-9 · ? forme des pots · corrigé en V1.1 : la charpie montrée auparavant n'est pas prescrite au cas 10 |")
R("| 7 | Plan moyen, retour au fil pratique : le Médecin pose seulement un linge propre sur la plaie et reste un moment immobile. |",
  "| 7 | Plan moyen, retour au fil pratique : le Médecin regarde la plaie sans la toucher et reste un moment immobile. |")
R("~ aucun traitement n'est donné au second examen · ? réplique |", "~ aucun traitement n'est donné au second examen · ? réplique · corrigé en V1.1 : le linge posé sur la plaie, non attesté, est retiré |")
R("**BULLE** (Le Médecin) « Ne ris pas. Lave-toi les mains et regarde. » | ? dialogue |",
  "**BULLE** (Le Médecin) « Ne ris pas. Approche et regarde. » | ? dialogue · corrigé en V1.1 : l'ordre de se laver les mains, absent du papyrus, est retiré |")
CORR = {(30,'6'), (65,'7'), (48,'5')}

# ---------- 2. mentions « non attesté » ----------
inv = rows('inv.tsv')
nNA = nD = 0
for r in inv:
    p, cs, rem, cas, st, just, det = r
    if st == 'Attesté': continue
    c = cs.split(',')[0].strip()
    if (int(p), c) in CORR: continue
    if st == 'Non attesté':
        NA(int(p), c, clean(det)); nNA += 1
    else:
        NA(int(p), c, clean(det), 'détail non attesté'); nD += 1
print('NA', nNA, 'détails', nD)

# ---------- 3. mode d'emploi ----------
R("- Les blessures sont montrées avec sobriété. L'album s'adresse aussi à des élèves.\n",
  "- Les blessures sont montrées avec sobriété. L'album s'adresse aussi à des élèves.\n"
  "- Tout remède ou geste de soin qui n'est pas dans le papyrus porte, dans la colonne « Source », la mention **non attesté**. Quand le soin existe mais que la planche ajoute un détail (quantité, ustensile, délai, position), la mention est **détail non attesté**. Le dossier « Les remèdes du tome III » les récapitule.\n")

# ---------- 4. dossiers ----------
def planches_par_cas():
    d = {}
    for m in re.finditer(r'^## Planche (\d+)\..*?(?=^## |^# )', s, re.S | re.M):
        for n in set(re.findall(r'Sm (\d+)', m.group(0))):
            d.setdefault(int(n), set()).add(int(m.group(1)))
    return {k: ', '.join(str(x) for x in sorted(v)) for k, v in d.items()}
PPC = planches_par_cas()

out = []
out.append("# Les remèdes du tome III\n")
out.append("Ce dossier recense tous les remèdes et gestes de soin que les 96 planches montrent ou citent. Chacun a été vérifié sur la traduction complète de Breasted (1930), recto et verso, et non sur la seule mémoire du scénario.\n")
out.append("- **Attesté** : le papyrus prescrit ce soin pour ce cas, tel qu'il est montré.\n- **Attesté, détails non attestés** : le soin est dans le papyrus, mais la planche ajoute un détail inventé (ustensile, délai, position, matériau). La case porte la mention « détail non attesté ».\n- **Non attesté** : le papyrus ne contient rien de tel pour ce cas. C'est un geste de récit ; la case porte la mention « non attesté ».\n- **Corrigé en V1.1** : la planche contredisait le papyrus ; elle a été réécrite.\n")
out.append("Être attesté veut dire seulement que le praticien égyptien prescrivait ce soin. Cela ne dit rien de son efficacité. Aucune de ces préparations ne doit être reproduite sur une plaie (voir l'avertissement en fin de dossier suivant).\n")
cnt = {}
out.append("| Planche | Case | Remède ou soin | Cas | Statut | Ce qui n'est pas attesté |\n| --- | --- | --- | --- | --- | --- |")
for r in inv:
    p, cs, rem, cas, st, just, det = r
    c0 = cs.split(',')[0].strip()
    if (int(p), c0) in CORR:
        st = 'Corrigé en V1.1'; det = clean(det) + ' Planche corrigée.'
    cnt[st] = cnt.get(st, 0) + 1
    out.append('| %s | %s | %s | %s | %s | %s |' % (p, cs.replace(',', ', '), clean(rem), clean(cas), st, clean(det) if st != 'Attesté' else ''))
out.append('')
out.append("Bilan : %d soins inventoriés ; %d attestés, %d attestés avec des détails non attestés, %d non attestés, %d corrigés. Les quatre planches du prologue et les planches d'examen pur ne montrent aucun soin.\n" % (len(inv), cnt.get('Attesté',0), cnt.get('Attesté, détails non attestés',0), cnt.get('Non attesté',0), cnt.get('Corrigé en V1.1',0)))

out.append("# Tous les traitements et recettes du papyrus Edwin Smith\n")
out.append("Ce dossier donne, pour chacun des 48 cas du recto, le titre, le verdict et l'intégralité des traitements prescrits, puis les huit incantations et les cinq recettes du verso. Il sert de référence pour vérifier une planche ou en écrire une nouvelle.\n")
out.append("Les textes sont nos traductions de travail depuis l'anglais de Breasted (*The Edwin Smith Surgical Papyrus*, 1930, « Consecutive Translation » pour le recto, sections « Translation » de la partie II pour le verso), lu sur un OCR de l'édition. Les crochets droits marquent ses restitutions de passages perdus ; les demi-crochets ⸢ ⸣ et les « ? » ses lectures incertaines. Les mots égyptiens qu'il ne traduit pas restent en italique (*ymrw*, *ksnty*). Les références de colonnes et de lignes sont celles de Breasted, lues sur l'OCR : à contrôler sur le fac-similé.\n")
out.append("## Le recto : les 48 cas\n")
out.append("Breasted résume ainsi la thérapeutique du traité : le remède favori est la viande fraîche appliquée le premier jour seulement, suivie d'une application quotidienne de charpie imbibée de graisse et de miel ; pour les tissus très douloureux, un mélange de miel et d'un minéral inconnu, *ymrw* ; tous ces remèdes sont bandés sur la plaie. Le tableau montre que chaque cas a sa propre formule : la charpie, par exemple, n'est pas prescrite partout.\n")
out.append("| Cas | Titre | Verdict | Traitement prescrit | Substances, matériaux, instruments | Remarques | Planches |\n| --- | --- | --- | --- | --- | --- | --- |")
rec = rows('r1.tsv') + rows('r2.tsv') + rows('r3.tsv')
assert len(rec) == 48
for r in rec:
    n, ti, ve, tr, su, ins, pa, rq = r
    sub = clean(su)
    if ins.strip() and ins.strip() != 'Aucun': sub = (sub + ' ; ' if sub != 'Aucune' else '') + clean(ins)
    rq2 = clean(rq)
    if pa.strip() != 'Non': rq2 = ('Paroles récitées : ' + clean(pa[4:].strip(' :')) + '. ' + rq2).strip()
    out.append('| %s | %s | %s | %s | %s | %s | %s |' % (n, clean(ti), clean(ve), clean(tr), sub, rq2, PPC.get(int(n), '')))
out.append('')
out.append("## Le verso : huit incantations et cinq recettes\n")
out.append("Breasted insiste : ces textes n'ont aucun lien avec le traité de chirurgie. Le même scribe les a copiés plus tard au dos du rouleau, et un second scribe a ajouté les deux dernières recettes. Leur méthode et leur idée de la maladie sont celles des papyrus de recettes comme Ebers et Hearst. Breasted met en garde contre toute lecture moderne : passer une fleur sur la nourriture et les lits n'a rien d'une désinfection, c'est de la magie.\n")
out.append("| Unité | Colonnes | Titre | Objets et ingrédients | Usage | Paroles | Remarques |\n| --- | --- | --- | --- | --- | --- | --- |")
ver = rows('verso.tsv'); assert len(ver) == 13
for r in ver:
    out.append('| ' + ' | '.join(clean(x) for x in r) + ' |')
out.append('')
out.append("## Les autres papyrus\n")
out.append("Le tome III ne repose que sur le papyrus Edwin Smith. Les autres papyrus médicaux n'apparaissent ici qu'à travers ce qu'en dit Breasted ; nous n'avons pas lu leur texte pour cette bible, et nous n'en tirons aucune recette.\n")
out.append("| Papyrus | Ce que Breasted en dit | Usage dans l'album |\n| --- | --- | --- |")
out.append("| Papyrus Ebers | Les incantations et recettes du verso suivent la même méthode que les papyrus de recettes comme Ebers ; la recette des maux de femme commence par un examen, « comme celles de la dernière partie du papyrus Ebers » ; Ebers contient aussi des recettes de toilette. Breasted suppose que le dernier propriétaire du rouleau a pu être contemporain du scribe d'Ebers, voire posséder les deux papyrus. Son commentaire cite Ebers plusieurs centaines de fois, surtout pour le vocabulaire | Aucune recette d'Ebers n'est montrée. Une comparaison exigerait de lire Ebers dans une édition fiable (point à valider) |")
out.append("| Papyrus Hearst | Cité avec Ebers comme exemple de papyrus de recettes dont le verso partage la méthode | Aucun usage |")
out.append("| Papyrus médical de Berlin | Cité dans le commentaire du verso pour un nom de substance | Aucun usage |")
out.append('')
out.append("## Avertissement de sécurité\n")
out.append("Ces traitements sont des documents d'histoire. Viande crue, bouse, graisse animale ou mortier appliqués sur une plaie exposent à des infections graves. Le foret à feu brûle les tissus. Aucune de ces préparations ne doit être reproduite, ni en classe ni ailleurs. Une blessure se soigne avec un professionnel de santé.\n")

R("# Glossaire\n", '\n'.join(out) + '\n# Glossaire\n')

# ---------- 5. points à valider ----------
s = s.rstrip('\n') + '\n\n## Remèdes et recettes (version 1.1)\n\n' + '\n'.join([
"- Mentions « non attesté » et « détail non attesté » : établies sur l'OCR de la traduction de Breasted ; à confirmer sur l'édition imprimée et sur Allen 2005.",
"- Planches 30, 48 et 65 corrigées en V1.1 (charpie absente du cas 10, lavage des mains, linge du second examen du cas 34) : faire valider par le comité avant dessin.",
"- Gestes de confort inventés (ombre, coussins, couverture, coupe d'eau, éventail) : décider s'ils restent, avec leur mention, ou s'ils disparaissent.",
"- Verso : fractions de la recette des maux de femme illisibles dans l'OCR ; références de colonnes déformées par l'OCR (XVIII 13-15, XX 13-XXI 3, XXI 3-8 retenus) à vérifier sur le fac-similé.",
"- Planche 94 : le papyrus ne dit pas qu'un officiant récite ; les plumes sont portées par l'homme protégé.",
"- Translittérations des cas 41 et 46 (*nbś*, *ymȝ*, *wšb-t*, *špnn*, etc.) : lectures de l'OCR, à vérifier.",
"- Autres papyrus : aucune recette d'Ebers ou de Hearst n'est reproduite ; une comparaison suppose une édition fiable de ces textes.",
]) + '\n'
open('scenario3_v11.md', 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count('**non attesté**'), s.count('**détail non attesté**'))
