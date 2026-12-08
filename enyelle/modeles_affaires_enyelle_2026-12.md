# Modèles d'affaires : hybridation solaire de la centrale d'Enyellé, solarisation des sites CIB et modèles intégrés

*Décembre 2026. Complète `modeles_financiers_electrification_2026-12.md`.*

*Statut des informations : **[S]** sourcée (recherches des agents, voir la note sur les modèles financiers), **[C]** calculée, **[H]** hypothèse, **[I]** inférence.*

*Calculs : `scripts/plan_financement_250kva.py` et `scripts/modeles_affaires_calculs.py`. Résultats : `outputs/modeles_financiers/`.*

*Hypothèses communes : gasoil à 850 F/L sauf mention contraire ; taux de 8 % sur 20 ans pour la CIB ou un financement public ; 12 % pour un investisseur privé [H].*

---

## 0. Vue d'ensemble

| Famille | Modèle | Qui investit | Qui exploite | Qui paie quoi | Verdict pour Enyellé [I] |
|---|---|---|---|---|---|
| **A. Centrale communale** (250 kVA, 260 ménages) | A1 Investissement CIB + don à la commune | CIB | E2C / commune | CIB : investissement ; ménages : tarif | Simple, mais risque d'abandon sans contrat d'exploitation |
| | **A2 Conversion de la dotation de 1 500 L + opérateur sous contrat** | CIB (± bailleur) | ANER ou délégataire | CIB : contribution plafonnée à la valeur des 1 500 L ; ménages : tarif | **Recommandé** |
| | A3 ESCO / location (énergie en service) | Investisseur privé | ESCO | CIB : redevance mensuelle | **Trop cher seul** : redevance 1,7 à 4 fois la valeur de la dotation [C] |
| | A4 Concession / délégation de service public | Délégataire + subvention | Délégataire | Ménages : tarif ; CIB et bailleur : subvention d'équilibre | Possible pour H2/H3 avec un don |
| | A5 Programme public (PEZor/ANER) avec cofinancement CIB | PNUD / État + CIB | ANER | Bailleur : investissement ; CIB : part RSE | Bon levier pour passer à H2/H3 |
| **B. Sites industriels CIB** (scierie, base vie) | B1 Autoproduction (investissement propre) | CIB | CIB ou mainteneur | — | Le moins cher par kWh si la CIB a le capital |
| | B2 Contrat d'achat d'électricité sur site (PPA) | Développeur | Développeur | CIB : prix du kWh sur 10-15 ans | Pertinent **si la demande atteint ~1 MW** (précédent Olam–Husk) |
| | B3 Location d'une centrale hybride | Loueur | Loueur | CIB : loyer fixe | Solution de transition, peu d'engagement |
| | B4 Biomasse (résidus de scierie) + solaire | CIB | CIB | — | Précédent Pokola ; à étudier selon les résidus disponibles |
| **C. Intégrés** (CIB + ville) | C1 Mini-réseau « ancre » (CIB + communauté) | Développeur ou CIB | Opérateur | CIB : PPA ; ménages : tarif social | Le plus efficace économiquement, mais complexe |
| | C2 Surplus solaire de la CIB vendu à la centrale communale | CIB | CIB + E2C/ANER | E2C/ANER : achat des kWh | Valorise l'excédent de midi |
| | C3 Portefeuille multi-sites CIB | Développeur | Développeur | CIB : PPA cadre | Donne la taille critique pour un investisseur |

---

## Famille A — Hybridation solaire de la centrale communale

**Rappel des scénarios** (simulation horaire, gasoil à 850 F/L) :

| Scénario | Énergie | Installation | Investissement | Gasoil après hybridation | Exploitation de l'hybride (O&M, gasoil, provision batteries) |
|---|---|---|---|---|---|
| H1 Service actuel (18h-21h) | 129 kWh/j | 40 kWc / 200 kWh | 136 M FCFA | ≈ 110 L/mois | 5,9 M FCFA/an |
| H2 Service 18h-06h | 252 kWh/j | 80 kWc / 350 kWh | 217 M FCFA | ≈ 210 L/mois | 10,6 M FCFA/an |
| H3 Service 24 h/24 | 396 kWh/j | 120 kWc / 400 kWh | 269 M FCFA | ≈ 280 L/mois | 12,8 M FCFA/an |

Valeur de la dotation CIB : 1 500 L × 850 F × 12 = **15,3 M FCFA/an** [C].

### A1. Investissement CIB puis don des équipements à la commune

**Principe.** La CIB achète et installe le PV et les batteries, puis les remet à la commune ou à E2C. Les livraisons de gasoil sont réduites d'autant.

**Flux.** La CIB paie l'investissement (136 à 269 M FCFA). Les ménages paient le tarif actuel à l'exploitant. La CIB livre ensuite 110 à 280 L/mois au lieu de 1 500.

**Pour la CIB.**
- Économie de gasoil d'environ 12,4 à 14,3 M FCFA/an [C].
- En H1, l'investissement est récupéré en 8 à 10 ans environ [C].

**Risques.**
- Personne n'est payé pour entretenir l'installation.
- Rien n'est mis de côté pour remplacer les batteries (environ 32 à 65 M FCFA à 10 ans, soit 60 % du coût initial [C]).
- Le gasoil économisé n'est réaffecté nulle part.

**Précédent [S].** La CIB à Pokola fournit gratuitement l'électricité de sa cogénération. L'ATIBT/FFEM a identifié la maintenance comme le premier obstacle de ce type de schéma.

**Verdict [I].** Acceptable seulement si l'on y ajoute un contrat d'exploitation et un fonds de renouvellement, ce qui revient au modèle A2.

### A2. Conversion de la dotation et opérateur sous contrat de performance (recommandé)

**Principe.** Un avenant au cahier des charges particulier (Code forestier, art. 132-137) transforme l'obligation « 1 500 L/mois » en contribution énergétique. Elle comprend :
- l'investissement initial, porté par la CIB, éventuellement avec un bailleur ;
- un versement annuel plafonné à la valeur des 1 500 L et indexé sur le prix du gasoil ;
- une petite réserve de gasoil (100 à 300 L/mois) pour le secours.

**Acteurs.**

| Rôle | Acteur |
|---|---|
| Propriétaire des équipements | Commune / État, ou CIB pendant une période puis transfert |
| Exploitant | ANER (autorisée par l'arrêté 17544/2024) ou délégataire privé (décrets 2017-247 et 2017-250), payé sur indicateurs : heures de service, disponibilité, recouvrement |
| Tarif | Prépayé, validé par l'ARSEL |
| Compte séquestre | Reçoit le versement CIB et les recettes ; paie l'O&M et le renouvellement des batteries |

**Flux annuels, à 850 F/L [C].**

| M FCFA/an | H1 | H2 | H3 |
|---|---|---|---|
| Versement CIB (valeur des 1 500 L) | 15,3 | 15,3 | 15,3 |
| Exploitation de l'hybride | −5,9 | −10,6 | −12,8 |
| **Solde disponible (avant recettes tarifaires)** | **+9,4** | **+4,7** | **+2,5** |
| Recettes à 47 F/kWh (tarif E2C) | +1,9 | +3,7 | +5,8 |
| Recettes à 150 F/kWh | +6,0 | +11,7 | +18,4 |

**Avantages.**
- Pour la CIB : un coût plafonné et prévisible, sans aucune dépense supplémentaire par rapport à aujourd'hui, et la fin du risque de rupture d'approvisionnement.
- Pour la commune : un service plus long à budget égal.
- L'exploitation et le renouvellement des batteries sont financés.

**Limites.**
- Il faut l'accord du ministère de l'Économie forestière, de la commune et d'E2C.
- En H2 et H3, l'investissement reste à financer en partie (voir A5).

### A3. ESCO / location (« énergie en service »)

**Principe.** Un investisseur privé installe et possède le PV et les batteries. La CIB lui verse une redevance mensuelle à la place du gasoil, pendant 10 à 15 ans.

**Redevance nécessaire pour l'investisseur (12 %) [C] :**

| | H1 | H2 | H3 |
|---|---|---|---|
| Sur 10 ans | 30,0 M FCFA/an | 49,0 M FCFA/an | 60,4 M FCFA/an |
| Sur 15 ans | 25,9 M FCFA/an | 42,5 M FCFA/an | 52,3 M FCFA/an |
| Valeur de la dotation | 15,3 M FCFA/an | 15,3 M FCFA/an | 15,3 M FCFA/an |
| **Écart à combler** | **+10,6 à +14,7** | **+27 à +34** | **+37 à +45** |

**Constat.** Sans subvention, la redevance coûterait à la CIB **1,7 à 4 fois** ce qu'elle dépense aujourd'hui en gasoil. Le projet est aussi trop petit pour les ESCO et loueurs identifiés (Aggreko, CrossBoundary, Escotel), qui travaillent à l'échelle du mégawatt [S/I].

**Verdict [I].** Viable seulement si un don réduit l'investissement d'au moins 40 à 60 %, ou si Enyellé est regroupé avec d'autres sites (C3).

### A4. Concession / délégation de service public

**Principe.** L'autorité concédante (ministère ou ANER) confie à un opérateur la production et la distribution sur Enyellé pour 15 à 20 ans. Ce cadre est prévu par la loi 14-2003 et les décrets 2017-247 et 2017-250 [S].

**Flux.**
- L'opérateur encaisse les tarifs des ménages.
- Il reçoit une subvention d'équilibre (CIB et/ou bailleur).
- Selon le contrat, il finance tout ou partie de l'investissement.

**Précédents [S].** SHER au Mali ; producteurs indépendants à Madagascar (GES/Axian pour la JIRAMA) ; subventions par branchement au Nigeria (350 à 592 $ par branchement).

**Verdict [I].**
- C'est le modèle qui permet le mieux d'étendre le réseau et d'ajouter des clients (H3, nouveaux branchements).
- Mais il suppose un opérateur intéressé par un site de 260 clients et un tarif d'environ 150 F/kWh. La capacité de payer à ce niveau n'est pas vérifiée : cela représente environ 5 900 F par mois et par ménage en H3 [C].

### A5. Programme public avec cofinancement de la CIB

**Principe.** Enyellé devient un site du programme PNUD–gouvernement PEZor, qui prévoit 257 mini-centrales solaires [S]. Le bailleur finance le PV et les batteries, la CIB apporte sa part RSE ou sa dotation convertie, et l'ANER exploite.

**Besoin de don pour équilibrer, en complément de la dotation [C] :**

| Tarif | H1 | H2 | H3 |
|---|---|---|---|
| 150 F/kWh | ≈ 0 | ≈ 55 M FCFA (26 %) | ≈ 65 M FCFA (24 %) |
| Tarif E2C (47 F/kWh) | ≈ 25 M FCFA (18 %) | ≈ 135 M FCFA (62 %) | ≈ 190 M FCFA (70 %) |

**Verdict [I].** C'est la voie naturelle pour passer de H1 à H2 ou H3, combinée avec A2. Le point incertain est l'éligibilité : la Likouala n'est pas citée dans le PEZor.

---

## Famille B — Solarisation des sites industriels de la CIB

**Avertissement.** On ne sait pas si la CIB dispose aujourd'hui d'une production électrique autonome à Enyellé. L'EIES de 2016 prévoyait des groupes de 2 × 725 kVA et 3 × 320 kVA pour un besoin de 1,25 MW, mais leur installation n'a pas été vérifiée (voir `formulaire_collecte_CIB.md`). Les chiffres ci-dessous reposent sur un **profil hypothétique** : 700 kW pendant les deux équipes de travail, 120 kW le reste du temps, soit environ **11 800 kWh/j** et environ 1,5 million de litres de gasoil par an en tout-diesel. Ce profil est **environ 90 fois** plus grand que la consommation de la centrale communale.

**Résultats de la simulation (scénario C4) [C] :**

| Gasoil | Coût en tout-diesel | Coût de l'hybride (investissement CIB à 8 %) | Prix de PPA indicatif (développeur à 12 %, 15 ans) | Économie avec un PPA | Installation | Investissement | Gasoil après hybridation |
|---|---|---|---|---|---|---|---|
| 625 F/L | 248 F/kWh | 188 F/kWh | ≈ 227 F/kWh | 8 % | 2,7 MWc / 5 MWh | 6,3 M$ | 0,49 M L/an |
| 850 F/L | 328 F/kWh | 202 F/kWh | ≈ 259 F/kWh | 21 % | 3,5 MWc / 9 MWh | 9,1 M$ (≈ 5,4 Md FCFA) | 0,19 M L/an |
| 1 000 F/L | 381 F/kWh | 209 F/kWh | ≈ 266 F/kWh | 30 % | 3,5 MWc / 9 MWh | 9,1 M$ | 0,19 M L/an |
| 1 200 F/L | 452 F/kWh | 217 F/kWh | ≈ 281 F/kWh | 38 % | 4,4 MWc / 9 MWh | 10,3 M$ | 0,12 M L/an |

### B1. Autoproduction (investissement propre de la CIB)

- **Principe.** La CIB achète et possède la centrale PV + batteries couplée à ses groupes, et confie la maintenance à un intégrateur.
- **Économie [C].** Environ 540 M FCFA/an à 850 F/L, soit −38 % sur le coût du kWh.
- **Précédents [S].** Fekola (mine, 38 M$ autofinancés) ; Bonus Harvest (scierie au Gabon, 2026) ; Pokola (cogénération autofinancée, environ 15 M€).
- **Limites.** Il faut immobiliser environ 5,4 Md FCFA, et la CIB porte seule le risque technique.

### B2. Contrat d'achat d'électricité sur site (PPA « construire, posséder, exploiter »)

- **Principe.** Un développeur finance, construit et exploite la centrale sur le site de la CIB. La CIB achète les kWh à prix fixe ou indexé pendant 10 à 15 ans, et ses groupes restent en secours.
- **Économie [C].** Environ 21 % à 850 F/L, sans investissement initial. Elle tombe à environ 8 % au prix officiel de 625 F/L.
- **Précédents [S].** **Olam Agri–Husk Power** (Nigeria, 10 ans, 1,3 MWc), un précédent dans le groupe de la CIB ; Essakane (15 ans) ; Rosh Pinah (15 ans, avec alimentation prévue de la ville).
- **Conditions [I].** Une garantie de la maison mère ; une durée d'exploitation de la concession au moins égale à celle du PPA ; une clause de reprise si la scierie ferme.

### B3. Location d'une centrale hybride

- **Principe.** Un loueur installe une centrale conteneurisée PV + batteries et facture un loyer mensuel fixe sur 3 à 7 ans, avec reprise possible du matériel en fin de contrat.
- **Précédents [S].** Aggreko (Granny Smith : aucun investissement initial ; Syama : 16 ans) ; la CDC loue 8 centrales hybrides à la SEEG au Gabon.
- **Verdict [I].** Utile comme phase de test sur une partie de la charge, avant un PPA ou un investissement propre. Le coût par kWh est généralement plus élevé qu'avec B2 (non chiffré).

### B4. Biomasse (résidus de scierie), éventuellement avec du solaire

- **Principe.** Une chaudière ou un gazéifieur alimenté par les sciures et chutes produit de l'électricité ; le PV réduit la charge de jour.
- **Précédent [S].** Pokola : environ 3,1 MWel. Une chaudière est prévue en phase II à Enyellé (EIES 2016).
- **Verdict [I].** À évaluer selon le volume réel de résidus. C'est un investissement lourd mais il fournit une électricité disponible la nuit. Ce modèle n'est pas chiffré ici.

---

## Famille C — Modèles intégrés (CIB et communauté)

### C1. Mini-réseau « ancre » : la CIB, gros client stable, avec la communauté

- **Principe.** Une seule centrale hybride alimente les installations de la CIB (client principal, sous PPA) et le réseau de la ville (tarif social). La CIB garantit l'essentiel des recettes ; la ville bénéficie de la taille et des excédents solaires.
- **Précédents [S].** Le modèle « Anchor–Business–Community » (Bboxx–Orange en RDC) ; Rosh Pinah (PPA d'une mine étendu à la ville).
- **Avantages [I].** C'est le coût par kWh le plus bas pour tous : l'excédent solaire de midi de la CIB couvre la journée en ville, et un seul opérateur suffit.
- **Limites [I].**
  - Il faut raccorder les sites, si la distance est importante.
  - Le cadre juridique est mixte : un producteur privé vend à la fois à un industriel et au service public.
  - Le service de la ville dépend de l'activité de la CIB : si la scierie ferme, le modèle perd son ancre.

### C2. Excédent solaire de la CIB vendu à la centrale communale

- **Principe.** Si la CIB installe du PV sur son site (B1 ou B2), l'excédent de midi et des week-ends est vendu à E2C ou à l'ANER, ou cédé au titre de la RSE, pour la centrale communale. Cela peut remplacer une partie du PV du modèle A.
- **Cadre [S].** Autorisation d'un producteur indépendant (loi 14-2003) ; achat validé par l'ARSEL.
- **Verdict [I].** Pertinent seulement si les deux sites sont proches et si la CIB solarise ses installations. Le chiffrage nécessite les courbes de charge réelles.

### C3. Portefeuille multi-sites de la CIB

- **Principe.** Regrouper dans un seul appel d'offres ou un seul contrat cadre plusieurs sites : les sites industriels CIB, la centrale d'Enyellé, éventuellement Pokola et d'autres bases. On atteint ainsi la taille de plusieurs mégawatts qui intéresse les développeurs (PPA, ESCO) et les bailleurs (BAD/SEFA, Fonds bleu).
- **Verdict [I].** C'est la seule façon de rendre le modèle ESCO (A3) viable pour la centrale communale sans don important.

---

## Matrice de décision

| Critère | A2 Conversion de la dotation | A3 ESCO seule | A5 PEZor + CIB | B1 Autoproduction CIB | B2 PPA CIB | C1 Mini-réseau « ancre » |
|---|---|---|---|---|---|---|
| Investissement initial de la CIB | Moyen (136 à 269 M FCFA) | Nul | Faible | Élevé (≈ 5,4 Md FCFA) | Nul | Nul à élevé |
| Coût annuel pour la CIB par rapport à aujourd'hui | = ou − | **+70 à +300 %** | − | −38 % | −8 à −38 % | − |
| Sécurité de l'approvisionnement en gasoil | +++ | +++ | +++ | +++ | +++ | +++ |
| Complexité juridique | Moyenne (avenant) | Moyenne | Élevée (programme) | Faible | Moyenne | Élevée |
| Délai de mise en œuvre | 6 à 12 mois [H] | 12 à 18 mois [H] | 18 à 36 mois [H] | 9 à 15 mois [H] | 12 à 24 mois [H] | 24 mois et plus [H] |
| Données manquantes clés | Clause des 1 500 L | Intérêt d'un opérateur | Éligibilité PEZor | Courbes de charge de la CIB | Courbes de charge, garantie | Les deux |

## Recommandation [I]

1. **Court terme, centrale communale : A2 en H1.** On garde le service actuel, on convertit la dotation et on met en place un opérateur sous contrat. La valeur des 1 500 L couvre l'exploitation et environ la moitié de l'investissement (à 8 % sur 15 ans) ; le reste vient d'une avance de la CIB sans intérêts, remboursée en ≈ 14 ans, d'un tarif plus élevé ou d'un don d'environ 57 M FCFA (voir `analyse_conversion_dotation_300menages.md`).
2. **Moyen terme : passer à H2 ou H3 grâce à A5.** La subvention PEZor ou d'un autre bailleur représenterait environ 25 % de l'investissement à un tarif d'environ 150 F/kWh, ou davantage au tarif E2C.
3. **En parallèle, sites CIB : diagnostic énergétique**, à partir du formulaire de collecte. Ensuite :
   - si la charge réelle dépasse environ 1 MW, consulter des développeurs de PPA (B2), en s'appuyant sur le précédent Olam–Husk ;
   - si la CIB dispose de capital, l'autoproduction (B1) donne le coût le plus bas.
4. **Si la CIB solarise ses sites**, étudier l'ancre C1 ou la vente d'excédent C2 pour la ville, et regrouper les sites (C3) pour attirer les financeurs.

## Limites

- Les coûts ne s'appuient sur aucun devis. Les taux de 8 % et de 12 % sont des hypothèses, et le prix de PPA est une estimation, pas une offre.
- Le scénario C4 de la CIB repose sur un profil de charge **hypothétique**. L'existence même d'une production autonome de la CIB à Enyellé n'est pas vérifiée.
- Les durées de mise en œuvre sont des ordres de grandeur, sans source.
- La faisabilité juridique de la conversion de la dotation et de la vente d'électricité par un producteur privé à la commune reste à confirmer auprès du ministère, de l'ARSEL et d'E2C.
