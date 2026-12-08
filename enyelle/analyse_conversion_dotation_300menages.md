# Option : la CIB convertit son don de 1 500 L/mois de gasoil en financement de l'hybridation solaire du groupe de 250 kVA (300 ménages)

*Décembre 2026. Statut : **[D]** donnée du projet, **[S]** sourcée, **[C]** calculée, **[H]** hypothèse, **[I]** inférence.*

*Calculs reproductibles :*
- *`scripts/hybridation_centrale_250kva.py data/solar outputs/centrale_250kva 300` (simulation horaire, 300 ménages) ;*
- *`scripts/conversion_dotation_300menages.py` → `outputs/modeles_financiers/conversion_dotation_300menages*.csv`.*

---

## 1. Résumé

1. **Avec 300 ménages, le statu quo se dégrade.** Les 1 500 L/mois ne permettent plus que **≈ 2,7 h** de service par jour au lieu de 3 h. Il faudrait ≈ 1 670 L/mois pour garder 3 h [C].
2. **Après hybridation, la valeur du don suffit largement à faire fonctionner la centrale.** Elle vaut ≈ 15,3 M FCFA/an à 850 F/L. L'exploitation coûte 6,4 M FCFA/an en H1, 12,3 M en H2 et 14,5 M en H3. Ce montant comprend la maintenance, le gasoil restant et une réserve pour remplacer les batteries [C].
3. **En revanche, le don seul ne rembourse qu'une partie de l'investissement.** Il reste ≈ 8,9 M FCFA/an en H1, mais seulement 3,0 M en H2 et 0,8 M en H3. Sur 15 ans à 8 %, cela finance ≈ **77 M FCFA**, alors qu'il faut **152 M FCFA** en H1 (≈ 50 %), 249 M en H2 (≈ 10 %) et 310 M en H3 (≈ 2 %) [C].
4. **Conclusion [I].** La conversion du don est **faisable pour H1** (service du soir pour 300 ménages), à l'une de ces conditions :
   - la CIB avance l'investissement sans demander d'intérêts et se rembourse en ≈ **14 ans** sur le don et les recettes au tarif E2C ;
   - un tarif d'environ 150 F/kWh est appliqué, et le remboursement prend ≈ **10 ans** ;
   - un don d'un bailleur d'environ **57 M FCFA** complète le financement.
5. **Pour H2 et H3 (nuit ou 24 h/24), le don converti finance l'exploitation mais presque pas l'investissement.** Il faut un cofinancement (PNUD, PEZor) d'environ **110 à 250 M FCFA** selon le tarif.
6. **Correction de mes notes précédentes.** J'avais écrit que H1 était « quasi autofinançable » et se remboursait en « ≈ 8 ans ». C'était trop optimiste. Ce délai de 8 ans compare l'hybride à un service tout-diesel complet, entretien du groupe compris. Il n'intègre pas le remplacement des batteries. Vu du budget réel de la CIB, qui ne paie que le gasoil, le remboursement est plus long (voir §4).

---

## 2. Le projet à 300 ménages : résultats de simulation (gasoil 850 F/L)

La consommation est augmentée en proportion du nombre de ménages, ×300/260 [H]. Méthode : NASA POWER horaire 2015-2024 calé sur PVGIS, groupe existant de 200 kW gardé en secours, dimensionnement optimisé.

| Scénario | Énergie | Installation | Investissement hybride | + 40 nouveaux branchements [H] | Investissement total | Gasoil en tout-diesel | Gasoil après hybridation | Part solaire |
|---|---|---|---|---|---|---|---|---|
| **H1** Service du soir (18h-21h) | 149 kWh/j | 50 kWc / 200 kWh | 145 M FCFA | 7,2 M FCFA | **152 M FCFA** | 1 671 L/mois | **143 L/mois** | 91 % |
| **H2** Service 18h-06h | 291 kWh/j | 90 kWc / 400 kWh | 242 M FCFA | 7,2 M FCFA | **249 M FCFA** | 4 459 L/mois | **261 L/mois** | 91 % |
| **H3** Service 24 h/24 | 457 kWh/j | 140 kWc / 450 kWh | 303 M FCFA | 7,2 M FCFA | **310 M FCFA** | 8 008 L/mois | **316 L/mois** | 93 % |

**Remarques.**
- Les nouveaux branchements sont comptés à 300 $ l'unité (compteur prépayé, câble, pose) [H]. **L'extension éventuelle du réseau basse tension n'est pas chiffrée.**
- Au prix officiel de 625 F/L, H1 n'est pas rentable pour le seul gasoil économisé : la simulation conserve alors le statu quo.

---

## 3. Comment fonctionne la conversion

**Aujourd'hui.** La CIB livre 1 500 L/mois, soit ≈ 15,3 M FCFA/an à 850 F/L. Ce gasoil est brûlé dans un groupe qui tourne à ≈ 20 % de sa puissance. Il n'en reste aucun équipement durable.

**Après conversion [I] :**
```
CIB ──(valeur de 1 500 L/mois, indexée sur le prix du gasoil, plafonnée)──► Compte dédié (séquestre)
                                                                              │
Ménages ──(tarif prépayé validé par l'ARSEL)──────────────────────────────────┤
                                                                              ├──► Exploitant (ANER ou délégataire) : maintenance, gasoil de secours
                                                                              ├──► Réserve pour remplacer les batteries (à 10 ans)
                                                                              └──► Remboursement de l'investissement (à la CIB ou au prêteur)
```

**Deux façons de financer l'investissement :**
- **S1 – Préfinancement par la CIB.** La CIB paie l'installation l'année 0, puis récupère sa mise sur les dons futurs non dépensés.
- **S2 – Prêt remboursé par le don.** Un prêteur (banque, bailleur ou CIB elle-même) avance l'investissement. Le compte dédié le rembourse avec la part du don qui reste après l'exploitation.

---

## 4. Résultats financiers (300 ménages)

### 4.1 Ce que le don peut financer, en M FCFA par an

| Gasoil | Scénario | Valeur du don | Exploitation de l'hybride | **Disponible pour l'investissement** | + recettes tarif E2C (47 F) | + recettes tarif 150 F |
|---|---|---|---|---|---|---|
| 850 F/L | H1 | 15,3 | 6,4 | **8,9** | +2,2 | +6,9 |
| 850 F/L | H2 | 15,3 | 12,3 | **3,0** | +4,2 | +13,5 |
| 850 F/L | H3 | 15,3 | 14,5 | **0,8** | +6,7 | +21,3 |
| 625 F/L | H1 | 11,2 | — (statu quo optimal) | — | | |
| 1 000 F/L | H1 / H2 / H3 | 18,0 | 6,6 / 12,8 / 15,0 | **11,4 / 5,2 / 3,0** | | |
| 1 200 F/L | H1 / H2 / H3 | 21,6 | 7,0 / 12,3 / 15,8 | **14,6 / 9,3 / 5,8** | | |

### 4.2 Investissement finançable par le don seul et besoin de financement complémentaire (850 F/L)

| | H1 | H2 | H3 |
|---|---|---|---|
| Investissement total | 152 | 249 | 310 |
| Finançable par le don seul (8 %, 15 ans) | 77 (51 %) | 25 (10 %) | 7 (2 %) |
| Finançable par le don seul (12 %, 10 ans, prêteur privé) | 51 | 17 | 5 |
| **Don d'un bailleur nécessaire** – don seul | 76 | 224 | 303 |
| **Don d'un bailleur nécessaire** – don + tarif E2C | **57** | 187 | 246 |
| **Don d'un bailleur nécessaire** – don + tarif 150 F/kWh | **16** | 108 | 121 |

*Montants en M FCFA, remboursement sur 15 ans à 8 % [C].*

### 4.3 Si la CIB avance l'investissement sans intérêts (850 F/L)

Durée pour que la CIB récupère sa mise grâce aux dons futurs non dépensés [C] :

| | H1 | H2 | H3 |
|---|---|---|---|
| Don seul | 17 ans | 83 ans | > 100 ans |
| Don + tarif E2C | **14 ans** | 35 ans | 41 ans |
| Don + tarif 150 F/kWh | **10 ans** | 15 ans | 14 ans |

**Facture moyenne par ménage** (pour comparer avec la capacité de payer, qui n'est pas mesurée) [C] :

| | H1 | H2 | H3 |
|---|---|---|---|
| Tarif E2C | ≈ 600 F/mois | ≈ 1 200 F/mois | ≈ 1 850 F/mois |
| Tarif 150 F/kWh | ≈ 1 900 F/mois | ≈ 3 800 F/mois | ≈ 5 900 F/mois |

Pour mémoire, le revenu moyen par client des mini-réseaux d'Afrique de l'Ouest et du Centre est ≈ 3,16 $/mois, soit ≈ 1 900 F [S, AMDA 2024].

### 4.4 Trésorerie cumulée de la CIB par rapport au statu quo (S1, H1, 850 F/L)

Hypothèse : la CIB paie tout, y compris l'exploitation et le remplacement réel des batteries à l'année 10, sans recettes tarifaires.

| Année | 0 | 5 | 8 | 10 | 15 | 20 |
|---|---|---|---|---|---|---|
| Cumul (M FCFA) | −152 | −91 | −55 | −63 | −2 | **+59** |

→ Sans recettes tarifaires, la CIB ne retrouve son équilibre qu'après ≈ **15 ans**. Avec les recettes E2C affectées à l'exploitation, ce délai tombe à ≈ 13-14 ans [C].

### 4.5 Sensibilités (H1)

| Paramètre | Effet |
|---|---|
| **Prix du gasoil** | À 1 200 F/L, le don seul finance 125 M FCFA sur 15 ans, et un tarif de 150 F/kWh suffit à boucler le financement. À 625 F/L, l'hybridation ne se justifie pas par le seul carburant. |
| **Investissement −30 %** (offres concurrentielles, prix des batteries en baisse) | Avec le tarif E2C, le don complémentaire nécessaire tombe à ≈ 14 M FCFA. Avec 150 F/kWh, il devient nul. Pour H2 et H3 à 150 F/kWh, il reste ≈ 30-35 M FCFA [C]. |
| **Investissement +30 %** (logistique en Likouala, accès fluvial) | Le besoin de financement complémentaire augmente d'environ 45 M FCFA en H1 [C]. |

---

## 5. Lecture pour les parties prenantes [I]

**Pour la CIB**
- **Gains :**
  - un coût annuel plafonné et prévisible, qui ne dépasse pas la valeur des 1 500 L ;
  - la fin des ruptures de gasoil et de la logistique de livraison ;
  - un actif visible et durable au titre de la RSE, au lieu d'un carburant brûlé.
- **Coût réel :**
  - en H1, l'opération est à peu près neutre pour la CIB sur 14-15 ans, à condition qu'elle avance ≈ 150 M FCFA et accepte de ne pas être rémunérée sur cette avance ;
  - si la CIB exige un rendement de 8 %, il manque ≈ 57 à 76 M FCFA.
- **Point de vigilance :** la durée d'engagement doit être au moins égale à la durée de remboursement. Il faut donc vérifier la durée restante de la convention et du cahier des charges de la concession Mimbeli-Ibenga. **Cette durée n'est pas connue.**

**Pour la commune et les ménages**
- **H1 :** le service du soir est garanti pour 300 ménages, y compris les jours de rupture de gasoil, mais il reste limité à 3 h.
- **H2 / H3 :** c'est le vrai changement (service de nuit ou 24 h/24), mais il dépend d'un cofinancement et d'un tarif plus élevé.

**Pour l'État et les bailleurs (PNUD)**
- L'opération donne un **effet de levier**. La CIB apporte l'équivalent de 77 à 150 M FCFA, plus la garantie de financement de l'exploitation. Un don de 16 à 250 M FCFA, selon le scénario et le tarif, complète le montage.
- C'est un format adapté à un site pilote du PEZor.

---

## 6. Conditions contractuelles indispensables [I]

1. **Avenant au cahier des charges particulier** (Code forestier 2020, art. 132-137 [S]), approuvé par le ministère de l'Économie forestière. Il remplace l'obligation « 1 500 L/mois » par une contribution énergétique.
2. **Formule de la contribution :**
   - montant annuel = 1 500 L × prix du gasoil de référence (à définir : prix officiel ou prix livré), avec un plafond et un plancher ;
   - durée au moins égale à la durée de remboursement (≈ 15 ans) ;
   - clause en cas d'arrêt de l'exploitation forestière.
3. **Convention tripartite** CIB – commune / E2C – exploitant (ANER ou délégataire, décrets 2017-247 et 2017-250 [S]). Elle doit fixer :
   - qui possède les équipements ;
   - le transfert de propriété à la fin du remboursement ;
   - les indicateurs de performance : heures de service, disponibilité, taux de recouvrement.
4. **Compte séquestre**, avec un ordre de priorité des paiements : (1) exploitation et maintenance, (2) gasoil de secours, (3) réserve pour les batteries, (4) remboursement de l'investissement.
5. **Tarif prépayé validé par l'ARSEL**, avec un tarif social pour les petits consommateurs.
6. **Réserve de gasoil** de 150 à 300 L/mois maintenue pour le secours, prélevée sur la contribution.
7. **40 nouveaux branchements**, avec des critères d'attribution transparents.

---

## 7. Points faibles de l'option et du raisonnement

- **Le don n'est pas forcément libre d'emploi.** S'il s'agit d'une obligation du cahier des charges, sa conversion relève d'une décision administrative et non d'un simple choix de la CIB.
- **La consommation de 300 ménages est extrapolée** de celle de 260, elle-même déduite des 1 500 L. Aucune mesure réelle n'existe : ni courbe de charge, ni compteur.
- **Les coûts ne reposent sur aucun devis.** La logistique en Likouala peut les faire varier de ±30 % ou plus.
- **L'état du réseau et du groupe de 250 kVA n'est pas connu**, et leur remise en état n'est pas chiffrée.
- **Le prix de référence du gasoil** (625 F/L officiel ou ≈ 850 F/L livré) change l'équation du tout au tout. C'est un point de négociation majeur avec la CIB.
- **Indexer la contribution sur le gasoil a un double effet.** Si le prix monte, la CIB paie plus, alors que l'hybride consomme peu. Il faut probablement figer un montant en FCFA, révisé périodiquement.

## 8. Données à obtenir avant de décider

1. Le texte exact de l'obligation « 1 500 L » et la durée restante de la convention ou du cahier des charges.
2. Le prix réel du gasoil livré à Enyellé payé par la CIB.
3. Les relevés de la centrale : heures de marche, litres consommés, pointe de charge. Le nombre réel de clients et la liste d'attente.
4. L'état du groupe et du réseau basse tension, et le coût d'extension pour les 40 nouveaux branchements.
5. Une enquête de capacité de payer et le tarif actuel.
6. Des devis d'au moins deux intégrateurs, pour 50 kWc / 200 kWh et pour 140 kWc / 450 kWh.
7. La position du PNUD (PEZor) sur un cofinancement.
