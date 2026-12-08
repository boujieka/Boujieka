# Enyellé : coût du diesel et marché de l'électrification (CIB et communautés environnantes)

*Version de travail, décembre 2026. Chaque valeur est marquée selon son statut : **[S]** sourcée, **[C]** calculée à partir de données téléchargées, **[H]** hypothèse de modélisation, **[I]** inférence.*

---

## Partie A : Prix du gasoil et scénarios recalculés

### A1. Prix du gasoil retenu

| Élément | Valeur | Statut |
|---|---|---|
| Prix plafond officiel du gazole, unique sur tout le territoire (arrêté n° 95 du 04/02/2025, JO n° 7 du 13/02/2025) | **625 FCFA/L**, toujours en vigueur en novembre 2026 | [S] |
| Prix d'entrée de distribution du gazole (même arrêté) | 376,72 FCFA/L HT, soit 447,92 TTC | [S] |
| Prix observé dans la Likouala en 2015 (SDAT Likouala, 2015) | 1 000 FCFA/L | [S] |
| Marché noir en période de pénurie, Brazzaville (2024 et novembre 2026) | 1 000 à 1 200 FCFA/L | [S] |
| Station-service à Enyellé ou prix pratiqué à Enyellé | **non documenté en ligne** | — |
| **Valeur centrale pour les ménages et le réseau public** | **1 000 FCFA/L** | [I] (dernier prix local observé, cohérent avec les surcoûts de transport et les ruptures saisonnières de l'Oubangui) |
| Valeur centrale pour la CIB (achat en gros, station interne) | 625 à 850 FCFA/L | [I], à confirmer avec le formulaire, question D1 |

> **Le prix exact à la pompe à Enyellé n'a pas pu être établi.** Le chiffre de 1 000 FCFA/L est une estimation fondée sur la dernière observation locale disponible (2015). Un simple relevé terrain, par exemple un appel à un commerçant, à la mairie, au HCR ou au PAM sur place, permettrait de le remplacer. C'est la donnée la moins chère à obtenir et elle changerait directement le scénario tout-diesel.

### A2. Méthode
La simulation est **horaire**, avec optimisation des tailles (script `scripts/dispatch_hybride.py`, résultats dans `outputs/dispatch/resultats_dispatch.csv`).

- **Ensoleillement** : séries horaires NASA POWER 2015–2024, calées sur le productible PVGIS (3,97 kWh/kWc/j). [C]
- **Profils de charge** :
  - ménages : pointe de 18 h à 22 h ;
  - commerces et institutions : de jour ;
  - CIB : deux équipes, 06h–14h30 et 17h–01h30, six jours sur sept. La puissance de 700 kW pendant les équipes et de 120 kW le reste du temps est une **hypothèse** [H]. Seuls les horaires viennent de l'EIES 2016 [S].
- **Batteries LFP** : rendement 0,95 × 0,95, état de charge entre 20 et 100 %. [H]
- **Diesel** : modules de 100 kW (250 kW pour la CIB), courbe de consommation HOMER, charge minimale de 30 %. [H]
- **Coûts unitaires** [H] :
  - PV : 1 000 $/kWc, plus 200 $/kWc d'électronique ;
  - batteries : 400 $/kWh, remplacées à 10 ans ;
  - diesel : 450 $/kW ;
  - réseau : 0,9 M$, plus 200 $ par branchement.
- **Financement** : 8 % sur 20 ans, 600 FCFA/USD. [H]

### A3. Résultats (FCFA/kWh livré, prix du gasoil de 625 à 1 500 FCFA/L)

| Scénario | Demande | Tout-diesel | Hybride optimal | PV, batteries, diesel optimaux | CAPEX | Part renouvelable |
|---|---|---|---|---|---|---|
| C1 Communauté, central 2030 (70 % raccordés, 0,6 kWh/ménage/j) | 2 549 kWh/j | **452 → 803** (602 à 1 000 F/L) | **356 → 377** (367 à 1 000 F/L) | 0,8–0,9 MWc, 2 MWh, 300 kW | 4,3–4,4 M$ | 93–95 % |
| C2 Communauté, haut 2030 (80 %, 0,9 kWh) | 4 170 kWh/j | 359 → 676 | 296 → 319 | 1,3–1,5 MWc, 3–4 MWh, 500 kW | 5,5–6,2 M$ | 89–97 % |
| C3 Communauté centrale + CIB [H] | 14 377 kWh/j | 282 → 598 | 217 → 241 | 3,3–5,3 MWc, 6–12 MWh, 1,25 MW | 9,8–15,1 M$ | 69–96 % |
| C4 CIB seule, sans réseau public [H] | 11 828 kWh/j | 248 → 558 | 188 → 224 | 2,7–4,4 MWc, 5–12 MWh | 6,3–11,6 M$ | 69–97 % |

Le détail des coûts de production, des coûts récurrents et des litres consommés par an est dans le CSV.

**Ce qu'il faut en retenir** [C/I]
1. **Le prix du gasoil change le jugement sur le diesel, pas sur la solution hybride.** Entre 625 et 1 500 FCFA/L, le tout-diesel communautaire passe de 452 à 803 FCFA/kWh, alors que l'hybride optimal ne varie que de 356 à 377. À 1 000 FCFA/L, l'hybride coûte **39 % de moins** que le tout-diesel (367 contre 602).
2. **L'optimum est très solaire** : 93 à 95 % d'énergie renouvelable pour la communauté. Le diesel ne sert plus que de secours, environ 20 000 à 28 000 L/an contre 374 000 L/an en tout-diesel.
3. **Le modèle horaire est un peu plus favorable que le calcul journalier simplifié** (367 contre 407 FCFA/kWh dans le scénario central) : il optimise le rôle du diesel au lieu de surdimensionner le PV pour juillet.
4. **Pour la CIB**, l'intérêt dépend directement de son prix d'achat du gasoil :
   - au prix officiel (625 F/L), l'hybride réduit son coût d'environ 24 % (188 contre 248 FCFA/kWh) ;
   - à 850 F/L, d'environ 38 % (202 contre 328) ;
   - ce sont les valeurs de la question D1 du formulaire qui trancheront.
5. **L'écart avec le tarif E2C reste énorme.** Même la seule production hybride communautaire (environ 200 FCFA/kWh) coûte 4 à 5 fois le tarif réglementé (44–49 FCFA). La conclusion de décembre ne change pas : il faudra une subvention d'investissement, un tarif contractuel fondé sur le coût, une charge d'ancrage, ou une combinaison des trois.

---

## Partie B : Analyse géospatiale de la zone

Sources : bâtiments Overture (release 2026-11-18.0, qui inclut Google Open Buildings), WorldPop R2025A à 100 m (2023), OSM et Overture pour routes et rivières, établissements de santé WHO/KEMRI et HOTOSM, données d'entrée OnSSET du GEP 2022. Scripts dans `scripts/geo/`, sorties dans `outputs/geo/`.

### B1. Cartes
- `outputs/geo/carte1_zone_principale_clusters.png` : zone de 2,2 à 3,5° N et de 17,4 à 18,7° E, localités et cercles de 5, 20 et 50 km
- `outputs/geo/carte2_zoom_enyelle.png` : bâtiments, routes et Ibenga
- `outputs/geo/carte3_contexte_elargi.png` : Dongou, Impfondo et Bétou

### B2. Enyellé en chiffres

| Indicateur | Valeur | Statut |
|---|---|---|
| Bâtiments détectés | 1 179 (surface médiane 60 m²) | [C] |
| Emprise bâtie | 1,5 à 1,9 km² ; 630 à 790 bâtiments/km² | [C] |
| Population | RGPH-5 2023 : **14 674** [S] ; WorldPop 2023 : 9 716 [C] (sous-estimation de 25 à 35 %) | |
| Personnes par bâtiment détecté (avec le RGPH) | environ 12,4, ce qui indique des bâtiments non détectés (toits végétaux, cases sous canopée) | [I] |
| Longueur de réseau BT nécessaire | 16 km (routes OSM) à 25 km (arbre couvrant minimal) | [C] |
| Centrale SNE/E2C | non localisée dans OSM ni dans Overture | — |
| Site industriel probable de la CIB | parcelle industrielle de 26 ha, centrée vers 2,852° N, 18,049° E, **à 6,5 km au nord-est**, avec un bâtiment de 4 382 m² | [I], à confirmer |

**Conséquence pour le réseau** [H] : avec un coût de 15 à 25 k$/km pour la basse tension et de 25 à 35 k$/km pour la moyenne tension :
- desservir la ville en basse tension coûterait environ 0,25 à 0,6 M$, ce qui reste dans l'enveloppe de 0,9 M$ du modèle, réhabilitation comprise ;
- une **interconnexion de 6,5 km en moyenne tension avec la CIB** coûterait environ 0,15 à 0,25 M$. Ce montant est faible devant l'écart de coût entre les scénarios C1 et C3.

### B3. Population autour d'Enyellé (côté Congo, WorldPop 2023, valeurs minimales)

| Distance | Population | Localités notables | Statut |
|---|---|---|---|
| < 5 km | 11 300 (RGPH : 14 674 pour la seule communauté urbaine) | Enyellé | [C] |
| 5–20 km | **3 056** | hameaux de 10 à 25 bâtiments | [C] |
| 20–50 km | 27 647 | **Boyellé** (1 631 bâtiments, 8 341 habitants WorldPop, 40 km, au bord de l'Oubangui) ; deux localités sans nom de 664 et 503 bâtiments (42–43 km) ; Mimbelli (215 bâtiments, 39 km, sur l'Ibenga) | [C] |
| > 50 km | 66 273 | **Bétou** (6 280 bâtiments, 37 105 habitants WorldPop, 63 km) ; Ikpembele (site de réfugiés, 80 km) | [C] |

**Lecture géographique** [I]
- **Enyellé est un îlot de densité isolé.** Dans un rayon de 5 à 20 km, il n'y a quasiment pas de population : une extension du réseau au-delà de la ville n'a pas de sens économique.
- **Le deuxième bassin de population est la rive de l'Oubangui**, de Boyellé à Bétou, à 40–65 km. C'est un **marché distinct**. Une ligne MT de 40 km vers Boyellé coûterait environ 1 à 1,4 M$ [H] pour environ 1 600 à 2 000 ménages. Un mini-réseau local à Boyellé serait probablement moins cher, sous réserve de calcul.
- **La rive RDC est densément peuplée** (Dongo et Bomba Ngay : 2 697 bâtiments ; Mawuya : 2 539), mais elle sort du périmètre institutionnel congolais.
- **Population du district** : le RGPH-5 donne 51 188 habitants pour le district d'Enyellé. Il n'existe pas de limite fiable du district pour vérifier ce chiffre géographiquement. Boyellé dépendrait du district de Bétou selon le SDAT 2015.

---

## Partie C : Analyse du marché

### C1. Segmentation et taille du marché (horizon 2030)

| # | Segment | Taille (base) | Demande indicative | Solution adaptée | Statut |
|---|---|---|---|---|---|
| 1 | **Ville d'Enyellé, ménages** | 18 050 habitants en 2030 [H : +3 %/an], soit 3 470 à 4 400 ménages (4,1 à 5,2 personnes) | 0,35 kWh/j par ménage la première année, 0,6 kWh/j en 2030 (repères AMDA), soit environ 1 800 kWh/j | Mini-réseau hybride sur le réseau E2C réhabilité | [S/H] |
| 2 | Commerces, artisans, usages productifs (Enyellé) | non inventorié | environ 400 à 700 kWh/j [H] | Même réseau ; financement d'appareils (congélateurs, moulins) | [H] |
| 3 | Services publics (CSI, 13 primaires et 2 collèges en 2015, lycée CIB, mairie, eau) | environ 15 à 20 sites [S, SDAT 2015 ; I] | inclus dans le segment 2 | Raccordement, plus PV de secours pour les charges critiques du CSI | [S/I] |
| 4 | **CIB, scierie d'Enyellé** | 1,25 MW prévus (EIES 2016) [S] ; site probable à 6,5 km [I] | hypothèse de 11 800 kWh/j [H] | Hybride sur site et/ou interconnexion MT ; client d'ancrage ou producteur indépendant | [S/H] |
| 5 | Autres industriels du bois du district : **Mokabi SA (Rougier), site de Moualé** ; **BPL, Lopola et Lombo** | agréments 2024 [S] ; puissance inconnue | inconnue | Hybridation sur site (projets séparés) | [S] |
| 6 | Hameaux à moins de 20 km | environ 3 000 personnes, soit environ 600 ménages [C/I] | < 0,1 kWh/j par ménage | Kits solaires individuels (pas d'opérateur PAYGo confirmé au Congo-Brazzaville [S]) | [C/I] |
| 7 | **Rive de l'Oubangui, 20–50 km** (Boyellé et localités voisines) | environ 26 000 personnes WorldPop, valeur minimale [C] | à modéliser | Mini-réseaux locaux (Boyellé), kits ailleurs | [C/I] |
| 8 | **Personnes déplacées venues de RDC (2026)** | 15 043 personnes, 3 005 ménages, réparties entre les districts de Bétou et d'Enyellé (IFRC, juillet 2026) [S] | éclairage, pompage, santé | Solutions humanitaires (HCR, PAM) : lanternes, kits, PV pour les points de service | [S/I] |
| 9 | Télécoms | un seul mât cartographié (Airtel, Bétou) [C] ; aucune donnée à Enyellé | inconnue | Contrat d'énergie si un pylône est confirmé | [C] |
| 10 | Bétou (hors périmètre immédiat) | 37 000 habitants WorldPop, minimum [C] ; Likouala Timber fournissait le courant 24 h/24 en 2015 [S] | — | Marché distinct, possible phase 2 | [S/C] |

### C2. Concurrence et solutions de référence

| Solution actuelle | Coût ou statut |
|---|---|
| Réseau E2C local | Service de 18 h à 21 h (2016) [S], tarif de 44 à 49 FCFA/kWh [S], dépendant du don de 1 500 L/mois de la CIB [S] |
| Groupes privés | « Courants mais coûteux » [S, SDAT 2015]. À 1 000 FCFA/L, un petit groupe consomme souvent 0,5 L/kWh ou plus, soit plus de 500 FCFA/kWh de carburant seul [I] |
| Kits solaires | Pas d'opérateur PAYGo confirmé au Congo-Brazzaville [S] : c'est une **lacune de marché** |
| Projets publics voisins | Centrale thermique d'Impfondo de 5,64 MW (2023) et volet solaire non mis en service [S] ; aucun projet annoncé pour Enyellé [S] ; route du corridor 13 en travaux 2026–2030 [S], qui réduira les coûts logistiques |

### C3. Positionnement recommandé [I]
1. **Phase 1 : cœur urbain d'Enyellé et charge d'ancrage CIB.** Mini-réseau hybride avec environ 93 % de solaire, sur le réseau existant réhabilité (16 à 25 km de BT), avec interconnexion MT de 6,5 km avec la CIB si son profil de charge le justifie. Selon le modèle, le coût moyen passerait de 367 FCFA/kWh (communauté seule) à 232 FCFA/kWh (communauté avec la CIB) à 1 000 FCFA/L.
2. **En parallèle : énergie pour les services essentiels**, CSI et pompage d'eau en priorité. C'est rapide et finançable en subvention : l'hôpital d'Impfondo a reçu 60,5 kWc pour 120 M FCFA en 2026 [S].
3. **Hors réseau** : un programme de kits solaires pour les hameaux et un volet humanitaire pour les personnes déplacées, en coordination avec le HCR.
4. **Phase 2 : la rive de l'Oubangui.** Mini-réseau à Boyellé, et, à étudier séparément, Bétou avec Likouala Timber, ainsi que Mokabi et BPL.
5. **Cadre institutionnel** : autorisation d'électrification rurale (art. 51 du Code de l'électricité) ou délégation à tarif fondé sur le coût, avec un financement de la différence par la subvention d'investissement et la charge d'ancrage (voir la synthèse de décembre).

### C4. Données manquantes, par ordre d'impact
1. **Les réponses de la CIB au formulaire**, en particulier le prix du gasoil (D1), la courbe de charge jour et nuit (C2) et l'intérêt pour un achat d'électricité (H1–H2).
2. **Le prix réel du gasoil à Enyellé** : un simple relevé terrain.
3. **Une enquête auprès de 300 à 400 ménages et un inventaire des commerces et institutions** d'Enyellé.
4. **La localisation et l'état de la centrale E2C**, et le tracé du réseau existant.
5. **La population par quartier et par village en 2023** (tableaux RGPH-5), et une vérification sur le terrain des bâtiments manqués par l'imagerie.
6. **Les profils de Mokabi et de BPL** : puissance installée et intérêt.

---

## Fichiers
- Modèle horaire : `scripts/dispatch_hybride.py` → `outputs/dispatch/resultats_dispatch.csv`
- Géospatial : `scripts/geo/*` → `outputs/geo/` (cartes PNG, `localites_zone_principale.csv`, `clusters_localites.geojson`, `infrastructures.geojson`, `statistiques.json`)
- Synthèse précédente : `synthese_recherches_2026-12.md` ; formulaire : `formulaire_collecte_CIB.md`
