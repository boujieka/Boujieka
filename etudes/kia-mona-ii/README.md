# Étude de faisabilité détaillée Kia Mona II

Dossier de travail de l'étude conduite par VIPRO S.A au titre du protocole d'accord signé avec le CSSPEVK le 28 octobre 2026.

Références : termes de référence V3.0 (`docs/TdR_Kia_Mona_II_Faisabilite_Detaillee_V3.docx`) et dossier de démarrage (`docs/Kia_Mona_II_Dossier_Demarrage.docx`).

| Dossier | Contenu |
|---|---|
| `data_raw/` | Données brutes reçues ou mesurées. Lecture seule : on ne les modifie jamais. |
| `data_processed/` | Données nettoyées, produites par les scripts de `src/`. |
| `src/` | Scripts de traitement, de calcul et de contrôle. |
| `models/` | Bilans matière et énergie, modèle financier. |
| `tests/` | Contrôles automatiques (bouclages, unités, cohérence). |
| `gis/` | Couches cartographiques. |
| `reports/` | Livrables L0 à L12. |
| `docs/` | Documents reçus (textes, courriers, études). |
| `journal/` | Décisions, réserves et journal d'utilisation des outils. |

`registre_variables.csv` recense chaque donnée avec sa source et son niveau de fiabilité : A (mesure ou document officiel vérifié), B (source secondaire recoupée), C (non vérifiée, utilisable en scénario seulement).

Règle de confidentialité : aucune donnée reçue du CSSPEVK ne doit être versée dans ce dossier, ni traitée avec un outil en ligne, avant l'accord écrit des Parties prévu au jalon G0. Ce dépôt n'est pas un espace autorisé pour ces données tant que cet accord n'existe pas.
