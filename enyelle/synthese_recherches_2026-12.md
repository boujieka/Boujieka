# Enyellé : synthèse des recherches complémentaires (décembre 2026)

Ce document fait le point sur quatre axes : la demande et la capacité de payer, le gisement solaire, le cadre tarifaire et réglementaire, et la situation de la CIB. Chaque chiffre est soit sourcé, soit signalé comme hypothèse. Les calculs sont reproductibles avec `scripts/scenarios_affines.py` et `scripts/solar_analysis.py`.

## 1. Ce qui change par rapport à la note initiale

| Paramètre | Note initiale | Valeur affinée | Base |
|---|---|---|---|
| GHI annuelle | 4,5 kWh/m²/j | 4,84 (NASA) à 5,38 (PVGIS-SARAH3) | Données téléchargées |
| Productible livré, moyenne annuelle | 3,2–3,6 kWh/kWc/j | 3,3–3,5 | PVGIS × 0,85 |
| Productible livré, pire mois (juillet) | non traité | 2,9–3,1 | PVGIS / GSA / NASA |
| Jours sombres consécutifs | non traité | au plus 2 à 3 jours ; aucune séquence ≥ 3 jours sous 50 % de la moyenne | NASA journalier 2001–2024 |
| Consommation par ménage | 1,2 kWh/j | an 1 : 0,25–0,5 ; 2030 : 0,5–0,9 (centre 0,6) | AMDA 2024 (Afrique de l'Ouest et du Centre : 8,1 kWh/mois) ; Rwanda |
| Taille des ménages | 4,1 | 4,1 à 5,2 (5,2 = ménages pauvres, EHCVM 2022) | INS |
| Tarif de référence pour les ménages | non traité | E2C : environ 44–49 FCFA/kWh, inchangé depuis 1994 | Pacte Mission 300 ; LIZIBA |
| Pauvreté dans la Likouala | non traité | 82,3 % ; 873 FCFA/personne/jour | INS, EHCVM-C 2022 |
| Production autonome CIB à Enyellé | supposée | Prévue en 2016 : groupes 2 × 725 + 3 × 320 kVA, besoin de 1,25 MW. Installation réelle **non vérifiée**. | EIES de 2016, p. 44 |
| Engagement de 1 500 L/mois de gasoil | cité | **Confirmé** par le cahier des charges (depuis mars 2016) et par Olam (2021). Poursuite après 2021 non vérifiée. | EIES, annexe 1 |
| « Pacte national de l'énergie » | cité | **Existe**. Adopté le 17/09/2025 (Mission 300). | Banque mondiale / BAD |
| « PERAC » | cité | **Introuvable**. À retirer ou à corriger (PEAC ?). | — |
| Coût de raccordement BGFA (1 046–1 948 USD) | cité | Chiffres exacts, mais ce sont deux moyennes régionales de l'AMDA reprises par le BGFA, pas une fourchette | AMDA 2025, fig. 12 |

## 2. Scénarios recalculés

Le PV est dimensionné pour juillet, le pire mois. Le stockage couvre 50 % de la demande communautaire. Hypothèses : 8 % sur 20 ans, 600 FCFA/USD, PV 1 USD/Wc, batteries 400 USD/kWh, raccordement 200 USD, réseau 0,9 M USD, O&M 3 % du CAPEX par an, imprévus 10 %.

| Scénario | Demande (kWh/j) | PV (MWc) | Batteries (MWh) | CAPEX (M USD) | LCOE (USD/kWh) | LCOE avec 50 % de subvention du CAPEX | Coûts récurrents seuls |
|---|---|---|---|---|---|---|---|
| Note initiale (80 %, 1,2 kWh) | 5 226 | 1,81 | 3,55 | 6,2 | 0,50 (300 F) | 0,33 (201 F) | 0,17 (101 F) |
| Affiné, an 1 (50 %, 0,35 kWh) | 1 170 | 0,41 | 0,80 | 2,9 | 1,04 (626 F) | 0,70 (422 F) | 0,36 (217 F) |
| **Affiné, central 2030 (70 %, 0,6 kWh)** | **2 549** | **0,88** | **1,73** | **4,1** | **0,68 (407 F)** | **0,45 (273 F)** | **0,23 (138 F)** |
| Affiné, haut 2030 (80 %, 0,9 kWh) | 4 170 | 1,45 | 2,83 | 5,4 | 0,55 (328 F) | 0,37 (219 F) | 0,18 (111 F) |
| Central 2030 + ancrage CIB de jour, 2 000 kWh/j | 4 549 | 1,58 | 1,73 | 5,0 | 0,45 (272 F) | 0,30 (180 F) | 0,15 (87 F) |
| Central 2030 + ancrage CIB de jour, 5 000 kWh/j | 7 549 | 2,62 | 1,73 | 6,4 | 0,34 (203 F) | 0,22 (132 F) | 0,10 (62 F) |

**Lecture des résultats**
1. Avec une demande réaliste, la centrale est environ deux fois plus petite (0,9 MWc au lieu de 1,6 MWc). Mais le coût du kWh **augmente** d'environ 35 %, parce que le réseau et les branchements ne diminuent pas avec la consommation.
2. Même avec 100 % du CAPEX subventionné, les **seuls coûts récurrents** (environ 140 FCFA/kWh dans le scénario central) dépassent environ 3 fois le tarif E2C (44–49 FCFA). Un modèle communautaire seul ne peut donc pas recouvrer ses coûts au tarif national. Trois leviers sont possibles, et le plus probable est de les combiner :
   - une **charge d'ancrage** (CIB) ;
   - une **subvention d'exploitation** ou un tarif fondé sur le coût, fixé dans un contrat de délégation (décret 2017-252) ;
   - des **usages productifs** et un financement des appareils électriques.
3. La charge d'ancrage est le levier le plus puissant, mais il **n'est pas encore démontré** :
   - Les scénarios d'ancrage supposent que la consommation de la CIB a lieu de jour, alimentée directement par le PV. Or l'EIES prévoit deux équipes, de 06h00 à 14h30 et de 17h00 à 01h30. Une part importante de la charge serait donc nocturne, ce qui demanderait plus de batteries ou du diesel.
   - Ils supposent aussi que la CIB paierait le même prix, alors que son coût actuel du diesel est inconnu.
   - Le formulaire CIB sert précisément à lever ces deux inconnues.

## 3. Cadre institutionnel : options juridiquement possibles

Ces conclusions sont des inférences tirées de la loi 14-2003 et des décrets de 2017. Elles doivent être validées par un juriste.

| Option | Base | Tarif | Lourdeur |
|---|---|---|---|
| E2C exploite | statu quo | grille de 1994 (environ 45 FCFA), d'où un déficit structurel | faible, mais non viable sans subvention permanente |
| Opérateur privé par autorisation rurale | art. 51 ; décret 2017-250 (non lu) | à préciser | légère, à confirmer (statut « rural » d'Enyellé ? zone exclusive d'E2C ?) |
| Délégation (concession ou affermage d'un réseau isolé) | art. 23–32 ; décrets 2017-247 et 2017-252 | contractuel, fondé sur le coût, après avis de l'ARSEL | lourde (appel d'offres, décret en Conseil des ministres), mais la plus sûre |
| CIB productrice indépendante + distributeur tiers | décret 2017-248 | prix libre entre producteur et acheteur (art. 20) | moyenne |

**Contexte**
- Le Pacte Mission 300 prévoit, sans date de réalisation constatée :
  - une option de participation du privé hors réseau ;
  - une nouvelle grille tarifaire avec tarif social, attendue en décembre 2026 ;
  - des exonérations de taxes sur l'équipement solaire.
- Le Pacte vise 10 % de l'accès rural par mini-réseaux.
- Le PNUD mène déjà le programme PEZor (257 mini-centrales PV), mais Enyellé ne figure pas dans le pilote identifié.
- Aucune électrification planifiée de la Likouala ou d'Enyellé n'a été trouvée.

## 4. Précisions factuelles à intégrer dans la note
- L'EIES date de **septembre 2016**. La date « 2019 » est celle de son dépôt sur l'Open Timber Portal. La concession est l'**UFA Mimbeli-Ibenga**.
- L'unité de transformation d'Enyellé a été inaugurée en **2021** selon Olam : 150 emplois, 75 logements à porter à 125. Son fonctionnement actuel n'est pas vérifié.
- En 2016, la ville n'était desservie que de **18 h à 21 h** (consultation publique de l'EIES). La presse de 2025 décrit encore des horaires du même ordre dans la Likouala.
- **Précédent de Pokola** : une cogénération biomasse alimente l'usine et la ville. Sa puissance est donnée à 6,3 MW dans une source Olam de 2026 et à environ 4 MW dans d'autres ; à clarifier. En 2016, la CIB déclarait ne pas envisager la cogénération à Enyellé « dans l'immédiat ».
- Retirer « PERAC ». Corriger la référence BGFA (« AMDA 2025, cité par BGFA 2025 »).

## 5. Lacunes restantes et moyens de les combler

| Lacune | Moyen |
|---|---|
| Consommation et capacité de payer réelles | Enquête auprès d'environ 300 à 400 ménages, stratifiée par quartier, plus inventaire des commerces et institutions |
| État de la centrale E2C, clients, horaires | Demande à la direction départementale d'E2C et visite |
| Charge réelle de la CIB, prix du diesel, profil jour/nuit | Formulaire CIB (`formulaire_collecte_CIB.md`) |
| Écart entre bases satellite (environ 11 %) | Station de mesure au sol ou pyranomètre de chantier, plus comparaison avec la production PV existante si elle existe |
| Décrets 2017-249 et 2017-250 (vente du surplus, autorisation rurale) | Lecture des textes au Journal officiel et avis d'un juriste |
