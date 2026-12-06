# LES MYSTÈRES DU TOMBEAU DE RAMSÈS VI

**Volume 1 — Le Livre de la Terre : le secret de la renaissance solaire**

Bande dessinée d'aventure archéologique (projet de série, publication visée : Amazon KDP).
Héros : **Dr Kerbu**, archéologue africain spécialiste des textes funéraires égyptiens.

## Contenu

| Fichier | Contenu |
|---|---|
| [`bible/`](bible/00_index_et_corrections.md) | **Bible complète** : référence historique sourcée, Livre de la Terre, divinités, histoire, 12 épisodes détaillés, édition KDP, bibliographie |
| [`01_couverture.md`](01_couverture.md) | Brief de couverture, prompt de croquis, 4ᵉ de couverture, tranche |
| [`02_prologue.md`](02_prologue.md) | Prologue « Celui qui descend dans la Terre » (2 planches, case par case) |
| [`03_episode_01_la_porte_de_kv9.md`](03_episode_01_la_porte_de_kv9.md) | Épisode 1 : 4 planches et page documentaire |

## Convention de balisage

- **[H] Histoire documentée** : vérifiable dans une source publiée, référencée dans la bible.
- **[F] Fiction narrative** : personnages contemporains, dialogues, mission scientifique.
- **[S] Symbolisme / interprétation** : lecture philosophique, présentée comme telle.

Statuts de vérification : **V** vérifié · **C** sources en désaccord · **N** non vérifié.

## Volume 2 — *Le Livre noyé : Abydos, là où tout commence*

| Fichier | Contenu |
|---|---|
| [`volume2/bible/`](volume2/bible/00_index.md) | Bible du Volume 2 : l'Osireion d'Abydos, référence sourcée, 12 épisodes planche par planche |
| `volume2/01_…` à `volume2/13_…` | Prologue « La copie » et découpage case par case des 12 épisodes |
| `volume2/*.docx` | Exports Word (bible, scénario) |

## Intégrale — *Les Mystères du tombeau de Ramsès VI*, volumes 1 et 2

| Fichier | Contenu |
|---|---|
| `integrale/kdp/manifest.txt` | Ordre des pages : titre, mentions, mode de lecture, sommaire en deux colonnes, ouverture du Volume 1, ses 62 planches, ouverture du Volume 2, ses 62 planches, page finale (131 pages) |
| `integrale/kdp/volume.json` | Textes propres à l'intégrale (mentions, 4ᵉ de couverture, texte du dos) |
| `integrale/kdp/sources/` | Couverture de l'intégrale (1ʳᵉ et 4ᵉ), couverture du Volume 1 pour sa page d'ouverture |

Construction : `cd kdp && python3 build_kdp.py ../integrale/kdp` → `integrale/kdp/sortie/interieur.pdf` et `couverture.pdf`.

## En-tête des planches : logo Courant Continental

Le bandeau de chaque planche portait la signature « Emma B. ». `tools/entete_logo.py` l'efface et pose le logo
Courant Continental (`brand/logo_courant_continental_hd.png`, sans le slogan, illisible à cette taille) sur une
carte crème à liseré doré. Les planches d'origine sont conservées dans `kdp/sources_originales/` et
`volume2/kdp/sources_originales/` ; `sources/` contient les planches traitées, utilisées par les livres.

```
python3 tools/entete_logo.py kdp/sources_originales kdp/sources
python3 tools/entete_logo.py volume2/kdp/sources_originales volume2/kdp/sources
```
