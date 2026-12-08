# Projet : hybridation solaire de la centrale thermique d'Enyellé (250 kVA)

*Note de pré-dimensionnement, décembre 2026. Statut des valeurs : **[D]** donnée du projet, **[S]** sourcée, **[C]** calculée, **[H]** hypothèse.*

## 1. Le projet
| Élément | Valeur | Statut |
|---|---|---|
| Centrale thermique de la commune d'Enyellé | 250 kVA (≈ 200 kW) | [D] |
| Ménages alimentés | 260 | [D] |
| Gasoil fourni par la CIB (convention) | 1 500 L/mois | [D] (aussi dans le cahier des charges de l'UFA Mimbeli-Ibenga, 2016 [S]) |
| Problème | Fluctuation du prix et ruptures d'approvisionnement en gasoil | [D] |
| Objectif de la CIB | Hybrider la centrale avec du solaire | [D] |

## 2. Ce que permettent aujourd'hui les 1 500 L/mois
Le calcul repose sur un groupe de 200 kW avec une consommation typique de 6,4 + 0,24 × P litres/heure [H].
- 1 500 L/mois correspondent à environ **50 L/jour**, soit **environ 3 h de service par jour** (de 18 h à 21 h, horaire observé en 2016 [S]) pour une charge moyenne d'environ 43 kW.
- Cela représente environ **130 kWh/jour**, soit environ 0,5 kWh par ménage et par jour [C].
- **Le groupe est très surdimensionné.** Il tourne à environ 20 % de sa puissance, ce qui donne un mauvais rendement : environ 0,39 L/kWh [C].
- **Prolonger le service au diesel est hors de portée.** Il faudrait environ **4 200 L/mois** pour un service de 18 h à 6 h et environ **7 600 L/mois** pour un service 24 h/24 [C].

## 3. Résultats de la simulation horaire
Méthode : irradiation NASA POWER 2015–2024, calage sur PVGIS ; le groupe existant est conservé en secours ; dimensions optimisées pour le coût sur 20 ans (8 %).

**Gasoil à 850 FCFA/L** (fourchette testée : 625 à 1 200 FCFA/L).

| Scénario | Énergie | Solaire | Batteries | Investissement | Gasoil | Part solaire | Coût du kWh : diesel seul → hybride | Économie par an | Retour sur investissement |
|---|---|---|---|---|---|---|---|---|---|
| **H1** Même service (18h–21h) | 129 kWh/j | 40 kWc | 200 kWh | **≈ 136 M FCFA** (227 k$) | 1 526 → **≈ 110 L/mois** | 92 % | 400 → 382 F | 16 M F | **≈ 8 ans** |
| **H2** Service 18h–06h [H] | 252 kWh/j | 80 kWc | 350 kWh | **≈ 217 M FCFA** (362 k$) | 4 176 → **≈ 210 L/mois** | 92 % | 606 → 324 F | 51 M F | **≈ 4 ans** |
| **H3** Service 24 h/24 [H] | 396 kWh/j | 120 kWc | 400 kWh | **≈ 269 M FCFA** (449 k$) | 7 563 → **≈ 280 L/mois** | 93 % | 716 → 255 F | 97 M F | **≈ 3 ans** |

**Sensibilité au prix du gasoil** (détail : `outputs/centrale_250kva/hybridation_250kva.csv`)
- **H1** : au prix officiel de 625 F/L, l'hybridation ne se rembourse pas sur le seul carburant ; l'optimum économique reste alors le statu quo. À 1 000 et 1 200 F/L, le retour sur investissement est de 7 et 6 ans.
- **H2** : retour sur investissement de 3 à 5 ans entre 625 et 1 200 F/L.
- **H3** : retour sur investissement de 2 à 3 ans entre 625 et 1 200 F/L.

Pour H2 et H3, les économies sont calculées par rapport à un service diesel équivalent, qui n'existe pas aujourd'hui.

## 4. Lecture pour la CIB
1. **Approvisionnement.** Dans tous les scénarios, la centrale dépend 7 à 14 fois moins du gasoil : 110 à 280 L/mois au lieu de 1 500. Une rupture de livraison ne coupe plus le service, et les 1 500 L/mois prévus par la convention deviennent une réserve largement suffisante.
2. **Budget à gasoil constant.** Avec moins de 20 % du gasoil actuel, l'hybride peut faire passer le service **de 3 h à 24 h par jour** (H3). C'est la meilleure option économique et sociale, à condition que la demande suive (hypothèse à vérifier).
3. **L'hybridation à service constant (H1) se justifie par la fiabilité plus que par la rentabilité.** Son retour sur investissement est d'environ 8 ans à 850 F/L, et elle ne se rembourse pas au prix officiel.
4. **Option à étudier : un petit groupe de secours** (environ 40–60 kVA) à la place du groupe de 250 kVA. Cela améliorerait nettement le rendement des quelques heures de secours. Le 250 kVA resterait en réserve.

## 5. Points de vigilance
- **Propriété et cadre** : la centrale est un actif public (SNE puis E2C). L'hybridation par la CIB nécessite un accord avec E2C et la commune, voire le ministère : propriété des équipements, exploitation, maintenance, tarif, éventuel avenant à la convention.
- **Hypothèses de demande** : les profils H2 et H3 (10 kW la nuit, 12 kW le jour) sont des hypothèses. Une ouverture 24 h/24 fera augmenter la consommation et pourra attirer de nouveaux branchements.
- **Coûts** : ce sont des hypothèses sans devis, pour du PV posé à 1 100 $/kWc, de l'électronique à 300 $/kWc, des batteries à 450 $/kWh et un forfait de 60 k$ pour le pilotage, les protections, le génie civil et le transport. L'onduleur des batteries doit tenir la pointe, d'au moins 60 kW.
- **État du réseau de distribution** : il n'est pas inclus dans le chiffrage.

## 6. Données à collecter pour passer au dimensionnement définitif
1. Relevés réels : heures de marche du groupe, litres consommés par mois, kWh produits s'il existe un compteur, pointe de charge.
2. État du groupe de 250 kVA (heures cumulées, dernière révision) et du tableau de distribution.
3. Composition des 260 clients : ménages, commerces, services publics ; mode de facturation et tarif appliqué.
4. Service souhaité (H1, H2 ou H3) et nombre de nouveaux raccordements attendus.
5. Terrain disponible près de la centrale (environ 0,1 à 0,25 ha pour 40 à 120 kWc) et ombrage.
6. Prix réel du gasoil payé par la CIB, livré à Enyellé.

*Calculs reproductibles : `scripts/hybridation_centrale_250kva.py`.*
