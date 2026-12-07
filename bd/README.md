# BANA ! Les Lettres aux Ancêtres : chaîne de production des planches

1. `parse_scenario.py` lit le scénario V1.3 (`../sources/scenario_v1_3/s0..s5.txt`) et écrit `planches.json` (116 planches, 464 cases).
2. `build_prompts.py` écrit `prompts.json` : un prompt par case, sans texte dans l'image. Les cases qui montrent de près une inscription réelle sont classées « reserve » (22) et attendent une photographie autorisée ou un relevé validé.
3. Les images sont générées avec Runway (modèle nano-banana-2.1, 1K, 3:4) et déposées dans `panels/<planche>_<case>.png`. Fiches de personnages : `refs/`. Identifiants des tâches : `runway_tasks.json`.
4. `compose.py <planche> ...` compose la page A4 (300 dpi) : grille 2 x 2, lettrage tiré du scénario (jamais de l'image), pastilles D/H/F, sources en pied de page. Sortie : `pages/planche_<id>.png`. Une case sans image devient un cadre « RÉSERVE ».

Règles : aucune inscription ancienne inventée ; personnages et âges provisoires ; citations anciennes en paraphrase à valider.
