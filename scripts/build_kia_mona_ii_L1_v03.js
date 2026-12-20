// Livrable L1, rapport de préfaisabilité et diagnostic juridique préliminaire, version 0.3 ; sortie intermédiaire convertie ensuite au gabarit Abaris.
const fs = require('fs');
const path = require('path');
const { Paragraph, ImageRun, AlignmentType } = require('docx');
const { createKit } = require('./gabarit_vipro');

const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || 'build/L1_v03_source.docx';
const k = createKit({ code: 'L1', dateShort: '20 DÉC. 2026' });
const { P, Lead, Small, Eyebrow, Title, Subtitle, H2, Section, N, B, T, Callout, Gap } = k;
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));

// 00 Ouverture
add(
  Eyebrow('00', 'Tranche T1  •  Version 0.3  •  Revue documentaire', false),
  Title('Rapport de préfaisabilité et diagnostic juridique préliminaire'),
  Subtitle('Gestion des déchets et valorisation énergétique dans le Grand Projet Kinshasa Kia Mona'),
  Small('Commune de Maluku, Ville de Kinshasa  •  République démocratique du Congo'),
  Gap(100),
  ...T(['Document', 'Référence'], [
    ['Livrable', 'L1  •  Préfaisabilité et diagnostic juridique, avec les annexes L1-A à L1-D'],
    ['Destinataires', 'Comité d’investissement de VIPRO S.A et Comité de Suivi CSSPEVK-VIPRO S.A'],
    ['Version', '0.3 du 20 décembre 2026  •  CSSPEVK confirmé acheteur de l’énergie  •  Préparation du jalon G1 (22 au 26 mars 2027)'],
    ['Établi par', 'Abaris Advisors, pour le compte de VIPRO S.A'],
    ['Base', 'TdR V4.2  •  Rapport de démarrage L0 V1.1  •  Note de travaux n° 1  •  Modèle Kia_Mona_II_L1_Modele_v0.2.xlsx'],
    ['Statut', 'Préfaisabilité documentaire, avant campagne pilote, avis juridique et réponse de l’ACE'],
    ['Diffusion', 'Restreinte aux Parties et aux intervenants autorisés'],
  ], [2200, 7400]),
  H2('Décision proposée'),
  P('Garder 16 MW comme scénario de référence à vérifier. Ne fixer ni la puissance, ni la technologie, ni le financement. Les pièces disponibles ne démontrent encore ni le tonnage livrable à Maluku, ni la capacité d’évacuation électrique, ni les garanties de paiement de l’acheteur, et les premiers calculs montrent que le projet n’équilibre ses comptes qu’à des conditions de prix plus élevées que celles testées.'),
  ...T(['Question', 'Ce que montre la revue', 'Décision à préparer'], [
    ['Gisement', 'À 16 MW, il faut recevoir environ 557 000 t/an, soit 1 526 t/j, dont 290 000 t/an de refus et de cendres à éliminer', 'Mesurer flux, tri et pouvoir calorifique pendant la campagne pilote'],
    ['Recettes', 'Avec les prix testés, le scénario B n’atteint pas l’équilibre : il faut environ 18,5 €/t de redevance ou 132 €/MWh', 'Documenter les garanties de paiement du CSSPEVK, identifier le payeur de la redevance et obtenir des prix écrits'],
    ['Coûts cachés', 'Élimination des refus, collecte et distance pèsent plus que la technologie dans le résultat', 'Fixer qui supporte la collecte (article 8) et trouver des exutoires'],
    ['Foncier', 'Le projet urbain est connu ; aucune emprise ne dispose d’une preuve cadastrale', 'Obtenir le polygone officiel avant toute notation'],
  ], [1700, 4500, 3400]),
  Callout('Tous les chiffres sont des tests de niveau C, calculés sans devis ni offre. Ils servent à repérer les seuils et les leviers, non à prévoir. Les montants sont en euros, comme l’impose l’article 4 du protocole.'),
);

// 01 Synthèse
const s1 = k.list();
add(
  ...Section('01', 'Synthèse', 'Ce que montrent les premiers calculs'),
  Lead('Le modèle de la version 0.1 donnait au scénario de 16 MW une valeur actuelle nette proche de zéro. Il omettait plusieurs coûts : une fois ceux-ci intégrés, le projet perd environ 25 millions d’euros de valeur dans les hypothèses de test, et il faut des prix plus élevés pour l’équilibrer.'),
  ...T(['Indicateur, hypothèses de test', 'A sans électricité', 'B 16 MW', 'C 32 MW', 'D 48 MW (test)'], [
    ['Déchets reçus, t/an', '557 000', '557 000', '1 114 000', '1 671 000'],
    ['Investissement, M €', '17', '90', '166', '237'],
    ['VAN à 10 % réel, M €', '-71', '-25', '-31', '-32'],
    ['DSCR simplifié', 'négatif', '1,14', '1,27', '1,36'],
    ['Redevance pour une VAN nulle, €/t', '27,6', '18,5', '16,7', '15,7'],
    ['Tarif pour une VAN nulle, €/MWh', 'sans objet', '132', '124', '119'],
  ], [3200, 1600, 1600, 1600, 1600]),
  N('**La production d’électricité réduit le coût du service.** Pour le même tonnage, le scénario A demande environ 27,6 €/t pour s’équilibrer, contre 18,5 €/t pour le scénario B. L’électricité vaut donc environ 9 €/t dans ces hypothèses, à condition que le pouvoir calorifique et la disponibilité soient au rendez-vous.', s1),
  N('**Elle ne suffit pas à équilibrer le projet aux prix testés.** Avec 13,6 €/t et 109 €/MWh, il manque environ 5 €/t de redevance ou 23 €/MWh de tarif.', s1),
  N('**Grandir n’améliore pas le résultat.** Une fois l’investissement de tri et l’élimination rapportés au tonnage, 32 et 48 MW perdent autant de valeur que 16 MW, et demandent deux à trois fois plus de déchets.', s1),
  H2('Trois facteurs décideront de la viabilité'),
  B('**La quantité de déchets réellement livrable et son pouvoir calorifique après tri.**'),
  B('**Le coût de la chaîne amont et aval** : collecte, transport jusqu’à Maluku, élimination des refus et des cendres.'),
  B('**La solvabilité des payeurs** : le CSSPEVK, acheteur de l’électricité, et le payeur de la redevance de traitement, ainsi que le niveau des prix qu’ils accepteront.'),
  Small('La Banque mondiale estime la production de Kinshasa à environ 12 000 t/j, dont 98 % sont déversées ou brûlées à ciel ouvert. Le potentiel est réel ; sa mobilisation industrielle reste à démontrer.'),
);

// 02 Gisement
add(
  ...Section('02', 'Gisement', 'Quel volume peut atteindre Maluku ?'),
  P('Le chiffre de la Banque mondiale décrit une pratique de gestion ; il ne mesure ni la collecte effective ni le volume que le projet pourra contractualiser.'),
  ...T(['Repère', 'Équivalent sur 365 jours', 'Lecture'], [
    ['Protocole, valeur journalière', '8 000 t/j, soit 2,92 Mt/an', 'Valeur centrale de 7 000 à 9 000 t/j, non sourcée'],
    ['Protocole, valeur annuelle', '4 Mt/an, soit 10 959 t/j', 'Incohérente avec la précédente de 1,08 Mt/an'],
    ['Banque mondiale, avril 2026', '12 000 t/j, soit 4,38 Mt/an', 'Repère externe ; aucun droit du projet sur ce flux'],
    ['Besoin du scénario B', '1 526 t/j, soit 0,557 Mt/an', '12,7 % du repère de la Banque mondiale, à livrer sur le site'],
  ], [2600, 2900, 4100]),
  H2('Bilan matière du scénario B'),
  P('Sur 557 000 t reçues chaque année, 306 000 t partent en conversion, 28 000 t sont vendues comme matières, et environ 290 000 t de refus et de cendres doivent être éliminées dans un site autorisé. Ce dernier flux, absent de la version 0.1, est désormais compté à 10 €/t dans le cas de base.'),
  H2('Ce que la campagne pilote doit mesurer'),
  P('Sur au moins six communes et Maluku, distinguer ménages, marchés, activités et flux de camions ; peser avant et après tri ; mesurer le pouvoir calorifique et l’humidité de la fraction destinée à la conversion, sur le même lot. Les tonnages déjà engagés dans le programme Kin la Belle sont exclus du gisement disponible jusqu’à confirmation des accords.'),
  Small('Le P90 désigne le tonnage annuel atteint ou dépassé avec 90 % de probabilité. Il exige des mesures représentatives et l’examen des contrats ; le modèle laisse cette valeur vide.'),
);

// 03 Puissance
add(
  ...Section('03', 'Dimensionnement', 'Puissance et tonnages'),
  P('Les MW s’entendent nets au point de livraison. Le rendement net inclut les auxiliaires. Une disponibilité de 85 % correspond à 7 446 heures à pleine puissance.'),
  ...T(['Scénario', 'GWh nets/an', 'Résidu converti, t/an', 'Déchets reçus, t/an', 'Rotations/j', 'Refus et cendres, t/an'], [
    ['A  •  sans électricité', '0', '0', '557 000', '77', '529 000'],
    ['B  •  16 MW', '119', '306 000', '557 000', '77', '290 000'],
    ['C  •  32 MW', '238', '613 000', '1 114 000', '153', '580 000'],
    ['D  •  48 MW, test', '357', '919 000', '1 671 000', '229', '871 000'],
  ], [2200, 1300, 1600, 1600, 1200, 1700]),
  Small('Rotations : moyenne sur 365 jours à 20 t par rotation. La flotte dépendra des jours de collecte, des pointes et des attentes.'),
  H2('Effet du pouvoir calorifique sur le scénario B'),
  ...T(['PCI du résidu', 'Déchets reçus, t/an', 'VAN, M €', 'DSCR'], [
    ['5 MJ/kg', '780 000', '-45', '0,85'],
    ['7 MJ/kg (base)', '557 000', '-25', '1,14'],
    ['9 MJ/kg', '433 000', '-14', '1,32'],
  ], [2400, 2400, 2400, 2400]),
  P('Un déchet moins calorifique exige davantage de tonnes pour la même électricité, donc plus de transport, de tri et d’élimination : le résultat se dégrade, comme on l’attend. La version 0.1 montrait l’inverse, faute de coût d’élimination.'),
  H2('Séquence d’investissement'),
  P('Si le P90 mesuré ne couvre pas le scénario B, tester une première unité plus petite. Ne retenir une seconde ligne que si les tonnages supplémentaires, le débouché électrique et les exutoires sont garantis. Demander à la SNEL une étude de capacité au poste 220 kV de Maluku : la puissance des transformateurs ne démontre pas la capacité disponible.'),
);

// 04 Économie
const s4 = k.list();
add(
  ...Section('04', 'Économie du service', 'Coût de livraison et valeur du service'),
  H2('Corrections apportées au modèle'),
  N('**Monnaie** : euros, au taux de 1,10 USD pour 1 € pour convertir les valeurs de test de la version 0.1.', s4),
  N('**Élimination** des refus et des cendres : 10 €/t dans le cas de base, testée de 0 à 20 €/t.', s4),
  N('**Investissement** de réception et de tri proportionnel au tonnage reçu (30 € par t/an), en plus de l’investissement de conversion (4,6 M€ par MW à 16 MW, avec un effet d’échelle).', s4),
  N('**Exploitation** : 3 % de l’investissement par an, plus 3 €/t reçue.', s4),
  N('**Collecte** à la charge du projet : nulle dans le cas de base, testée à 10 €/t, car l’article 8 du protocole confie l’approvisionnement à VIPRO S.A.', s4),
  H2('Sensibilités du scénario B, une hypothèse à la fois'),
  ...T(['Hypothèse modifiée', 'VAN, M €', 'DSCR', 'Redevance d’équilibre, €/t'], [
    ['Cas de base', '-25', '1,14', '18,5'],
    ['Collecte à la charge du projet, 10 €/t', '-76', '0,26', '28,5'],
    ['Élimination à 20 €/t', '-51', '0,68', '23,8'],
    ['Investissements +20 %', '-48', '0,88', '23,1'],
    ['Tarif 90 €/MWh', '-46', '0,78', '22,6'],
    ['Distance 77 km', '-41', '0,86', '21,6'],
    ['Disponibilité 75 %', '-33', '0,98', '21,0'],
    ['Élimination gratuite', '+1', '1,60', '13,3'],
    ['Redevance 20 €/t', '+7', '1,70', '18,5'],
    ['Tarif 130 €/MWh', '-2', '1,53', '14,1'],
    ['Matières vendues 50 €/t', '-12', '1,36', '16,0'],
    ['Combiné : PCI 6, investissements +20 %, 77 km, élimination 20 €/t', '-106', '0,08', '31,5'],
  ], [4200, 1600, 1400, 2400], { plainFirst: true }),
  Callout('**Lecture.** La collecte, l’élimination, le prix de l’électricité et la redevance pèsent davantage que la technologie elle-même. Ce sont eux qu’il faut sécuriser en premier.'),
  H2('Pourquoi garder 16 MW comme référence'),
  P('Dans le modèle corrigé, aucune puissance plus élevée n’améliore la valeur, et 32 MW demandent 1,1 million de tonnes par an, soit environ un quart des déchets de toute la ville selon la Banque mondiale. La limite est d’abord physique : le gisement mobilisable. Une puissance plus élevée ne se justifiera que par des mesures et des contrats d’approvisionnement.'),
  Small('Non modélisé : impôts, renouvellements majeurs, fonds de roulement, intérêts pendant la construction, inflation et change dans le temps, revenus carbone.'),
);

// 05 Juridique
add(
  ...Section('05', 'Diagnostic juridique', 'Diagnostic juridique préliminaire'),
  P('Lecture documentaire, à contrôler par un avocat inscrit en RDC sur les originaux.'),
  ...T(['Objet', 'Lecture préliminaire', 'Justificatif requis'], [
    ['Titre de production', 'Depuis l’ordonnance-loi du 5 février 2025, la concession de production relève du Gouvernement central à partir de 5 MW', 'Qualification du titre, cartographie énergétique, consultation du ministère et de l’ARE'],
    ['Attribution', 'Appel d’offres, ou entente directe pour raisons stratégiques après délibération en Conseil des ministres', 'Voie retenue et calendrier'],
    ['Production locale', 'Au moins 10 % de la production réservés à la population locale', 'Modalités d’application'],
    ['Raccordement', 'Le statut de la ligne dédiée et son propriétaire restent à préciser', 'Accord de raccordement, droits de passage'],
    ['Achat d’électricité', 'Les Parties ont confirmé le CSSPEVK comme acheteur unique de l’énergie et contrepartie du PPA. Reste à établir sa capacité juridique : la loi réserve la vente d’électricité aux distributeurs et aux grands comptes', 'Acte de désignation, texte de création, mandat, autorisation d’engagement, tarif, sûretés'],
    ['Déchets', 'L’article 8 confie l’approvisionnement à VIPRO S.A, alors que la redevance serait payée par le CSSPEVK et que la gestion relève de la REGEDEK', 'Fournisseur, payeur, garantie de tonnage, débiteur du déficit'],
    ['Partenariat public-privé', 'Tout engagement de paiement public suppose une programmation budgétaire (loi n° 18/016)', 'Inscription budgétaire ou instrument de garantie'],
    ['Étude d’impact', 'Étude confiée à un bureau agréé ; examen par l’ACE en trois mois (décret n° 14/019)', 'Réponse de l’ACE, agrément du bureau'],
    ['Foncier', 'Le zonage ne confère aucun titre', 'Titres, servitudes, autorisations écrites'],
  ], [2000, 4600, 3000]),
  H2('L’acheteur de l’énergie'),
  P('La désignation du CSSPEVK règle l’identité de l’acheteur. Elle ouvre trois vérifications que les prêteurs feront de toute façon : son droit d’acheter de l’électricité pendant 25 ans ; l’usage de l’énergie achetée si la ville nouvelle n’est pas encore peuplée à la mise en service ; la sécurité de ses paiements, c’est-à-dire ses ressources, une garantie de l’État ou d’un bailleur, un compte séquestre et la devise de paiement. Ces points sont posés à VIPRO S.A dans le questionnaire client du 20 décembre 2026, questions P1 à P9.'),
  H2('Clause de durée à harmoniser'),
  P('Si la concession de 25 ans court dès le bouclage financier, trois années de construction réduisent la période de recettes à 22 ans : la VAN du scénario B passe de -25 à -27 M€ dans le modèle.'),
  P('L’avocat vérifiera aussi l’entité VIPRO signataire, les droits de partage avec les prêteurs, le renouvellement du protocole et la procédure de réception des études.'),
);

// 06 L1-A
const map = fs.readFileSync(path.join(ROOT, 'etudes/kia-mona-ii/gis/carte_maluku_osm.png'));
add(
  ...Section('06', 'Annexe L1-A', 'Liste élargie des sites potentiels'),
  P('Le CSSPEVK décrit une opération urbaine d’environ 43 300 ha. L’emprise de l’usine doit se situer dans Kia Mona. Les zones ci-dessous sont des pistes à croiser avec les limites officielles : aucune n’est confirmée.'),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new ImageRun({ type: 'png', data: map, transformation: { width: 430, height: Math.round(430 * 1430 / 1690) }, altText: { title: 'Carte de Maluku', description: 'Réseau électrique, routes, eau et aires protégées', name: 'carte' } })] }),
  Small('Extraction OpenStreetMap du 17 décembre 2026, données © contributeurs OpenStreetMap, ODbL, incomplètes et non validées par la SNEL.'),
  ...T(['Zone', 'Piste', 'Vérification prioritaire'], [
    ['Z1', 'Abords du poste 220 kV de Maluku et de la zone économique spéciale, hors abords de l’aérodrome', 'Servitudes aéronautiques, lignes, habitat futur'],
    ['Z2', 'Route nationale 1 entre Kimpoko et Menkao, près de la ligne 220 kV vers Bandundu', 'Accès poids lourds, emprise de la voie'],
    ['Z3', 'Route nationale 1 vers Dumi, le long de la même ligne', 'Coût du raccordement, distance aux apports'],
    ['Z4', 'Secteur de Kingakati cité par l’arrêté foncier', 'Droits des occupants, drainage, réseaux'],
    ['Z5', 'Zone industrielle du plan du CSSPEVK', 'Compatibilité avec les autres industries'],
  ], [900, 4900, 3800]),
  Callout('**Réserve L1-A.** Les TdR V4.2 demandent une carte et une fiche par site. Elles seront produites dès réception du périmètre officiel ; si moins de huit emprises sont admissibles, les exclusions seront documentées et soumises au Comité de Suivi.'),
);

// 07 L1-B
add(
  ...Section('07', 'Annexe L1-B', 'Revue documentaire de la technologie Biodrum'),
  P('Les TdR V4.2 demandent de comparer les performances annoncées aux résultats documentés des installations de référence. À ce jour, aucune donnée du fournisseur n’a été reçue : la comparaison porte sur les sources publiques.'),
  ...T(['Élément', 'Ce que disent les sources publiques', 'Niveau', 'Écart avec le besoin du projet'], [
    ['Biodrum', 'Tambour rotatif de Masias Recycling, aujourd’hui Bianna : séchage biologique et préparation de combustible, 23 à 130 t/j par tambour ; pas de production d’électricité', 'C', 'Il faut une chaudière et une turbine distinctes ; de l’ordre de 7 à 12 tambours de 130 t/j selon le flux traité'],
    ['Vyncke', 'Chaudières et cogénération au combustible issu de déchets, jusqu’à 8,5 MW électriques selon ses publications', 'C', 'Aucune référence publiée de 16 MW sur ordures ménagères, ni en Afrique'],
    ['Biocrude Technologies', 'Comptes publics : aucun chiffre d’affaires d’exploitation et doute sur la continuité de l’activité (rapport du 12 novembre 2026)', 'A', 'Capacité financière à démontrer avant tout rôle dans le projet'],
    ['Repère régional', 'L’unité de Reppie (Addis-Abeba) traiterait moins de la moitié des déchets prévus, faute de pouvoir calorifique', 'B, à recouper', 'Risque identique à Kinshasa'],
  ], [1700, 4100, 900, 2900]),
  H2('Ce qu’exigent les prêteurs'),
  P('Technologie éprouvée avec plusieurs installations de référence en exploitation, pouvoir calorifique d’au moins 7 MJ/kg en moyenne et jamais sous 6, données d’exploitation sur plusieurs mois continus, garanties de performance d’un responsable unique de la chaîne (guides de la Banque mondiale et de l’ISWA).'),
  H2('Essais à prévoir en T2'),
  P('Essais sur des flux représentatifs de chaque saison, en présence de l’ingénieur indépendant ; bilan matière et énergie complet, de la réception au compteur de livraison ; comparaison avec une filière thermique de référence et avec le scénario A, à déchets et contraintes de rejet identiques.'),
  Callout('**Réserve L1-B.** Aucun essai ni bilan fournisseur audité ne permet aujourd’hui de garantir 16 MW. Les écarts avec les données de la campagne pilote seront ajoutés dès leur réception.'),
);

// 08 L1-C
add(
  ...Section('08', 'Annexe L1-C', 'Seuils financiers des prêteurs'),
  P('Aucun prêteur n’a encore communiqué de seuils. Le tableau distingue, comme l’exigent les TdR V4.2, ce qui est confirmé de ce qui reste une hypothèse.'),
  ...T(['Indicateur', 'Définition et calcul', 'Seuil retenu', 'Source et date', 'Statut'], [
    ['DSCR', 'Flux disponible pour la dette divisé par le service annuel de la dette', '1,30', 'Hypothèse de test, 17 décembre 2026', 'À confirmer'],
    ['LLCR', 'Valeur actualisée des flux sur la durée du prêt divisée par la dette restante', 'Aucun', 'Non communiqué', 'À obtenir'],
    ['Part de dette', 'Dette rapportée à l’investissement', '60 %', 'Hypothèse de test', 'À confirmer'],
    ['Durée et taux', 'Annuités constantes, sans différé', '15 ans, 8 % réel', 'Hypothèse de test', 'À confirmer'],
    ['Devise', 'Monnaie des contrats et de la dette', 'Euro', 'Protocole, article 4', 'Confirmé par le protocole'],
    ['Réserve de dette', 'Mois de service couverts par une réserve dédiée', 'Aucun', 'Non communiqué', 'À obtenir'],
    ['Sûretés de paiement', 'Compte séquestre, garanties, assurance du risque politique, apportés par le CSSPEVK ou pour son compte', 'Aucun', 'Protocole, annexe C (indicatif)', 'À négocier'],
  ], [1500, 3200, 1400, 2000, 1500]),
  H2('Résultats du scénario B face au seuil testé'),
  P('Avec les prix testés, le DSCR simplifié atteint 1,14, sous le seuil de 1,30. Il faudrait une redevance d’environ 15,5 €/t pour l’atteindre, et 18,5 €/t pour une VAN nulle. Sans redevance, le flux ne couvre pas le service de la dette.'),
  Small('Ces ratios excluent impôts, renouvellements, fonds de roulement et réserves ; ils ne valent pas engagement bancaire.'),
);

// 09 L1-D
add(
  ...Section('09', 'Annexe L1-D', 'Termes de référence de l’EIES'),
  P('Projet de TdR à déposer auprès de l’ACE. Sa réception par le Comité de Suivi atteste la soumission ; elle ne vaut pas approbation par l’ACE.'),
  ...T(['Rubrique', 'Contenu attendu'], [
    ['Maîtrise de la mission', 'Promoteur dûment mandaté ; bureau d’études agréé, indépendant, équipe décrite (décret n° 14/019, article 21)'],
    ['Aire d’influence', 'Usine, réception, chaîne de préparation et de conversion, effluents, exutoires, voies, stations de transfert, lignes électriques'],
    ['Variantes', 'Absence de projet, gestion sans électricité, puissances échelonnées, procédés et localisations dans Kia Mona'],
    ['État initial', 'Air, bruit, sols, eaux, crues, biodiversité, milieu humain, récupérateurs ; deux saisons, points géoréférencés, méthodes et contrôles'],
    ['Impacts', 'Par phase : dangers, récepteurs, probabilité, gravité, effets résiduels ; dispersion des rejets, odeurs, lixiviats, incendies, cendres, trafic'],
    ['Consultations', 'Autorités, riverains, travailleurs informels, associations de femmes ; langues accessibles ; registre anonymisé ; mécanisme de réclamation'],
    ['Plan de gestion', 'Pour chaque mesure : coût, responsable, fréquence, indicateur, seuil d’alerte, correction ; construction, exploitation et fermeture'],
    ['Livrables', 'Cadrage, rapport provisoire, rapport final avec résumé non technique, plans de suivi et d’urgence, cartes et données'],
  ], [2300, 7300]),
  Callout('**Suivi ACE.** Bureau agréé à retenir. Date de dépôt, référence, accusé de réception et observations à joindre ; aucun dépôt n’est encore attesté.'),
);

// 10 Dossier G1
add(
  ...Section('10', 'Dossier de décision', 'Pièces de réception et sources'),
  ...T(['Pièce', 'État au 20 décembre 2026'], [
    ['L1  •  Diagnostic', 'Analyse documentaire faite ; acte désignant le CSSPEVK acheteur, avis juridique signé et pouvoirs des parties à obtenir'],
    ['L1-A  •  Sites', 'Cinq zones et grille disponibles ; carte et fiches par site après réception du périmètre'],
    ['L1-B  •  Technologie', 'Revue des sources publiques faite ; dossier du fournisseur et données pilotes attendus'],
    ['L1-C  •  Seuils', 'Hypothèses de test ; courriers des prêteurs et devis absents'],
    ['L1-D  •  EIES', 'Projet de TdR prêt ; bureau agréé, dépôt et observations de l’ACE attendus'],
    ['L2  •  Pilote', 'Rapport distinct requis au jalon G1'],
    ['Modèle', 'Kia_Mona_II_L1_Modele_v0.2.xlsx : entrées modifiables, scénarios, sensibilités'],
  ], [2600, 7000]),
  H2('Sources'),
  B('CSSPEVK et VIPRO S.A, termes de référence V4.2, 20 décembre 2026 ; rapport de démarrage L0 V1.1 et note de travaux n° 1.'),
  B('Banque mondiale, communiqué du 28 avril 2026 sur le programme Kin la Belle.'),
  B('Journal officiel de la RDC, numéro spécial du 24 février 2025 (ordonnance-loi n° 25/025).'),
  B('Décret n° 14/019 du 2 août 2014 ; loi n° 18/016 du 9 juillet 2018.'),
  B('Masias Recycling, documentation commerciale du Biodrum ; Vyncke, publications de la société.'),
  B('Biocrude Technologies USA, rapport trimestriel déposé le 12 novembre 2026 auprès de l’autorité boursière américaine.'),
  B('Banque mondiale, guides de 1999 et 2018 sur l’incinération des déchets ; ISWA, 2013.'),
  Callout('Validation du Directeur d’étude, revue indépendante et décision du Comité de Suivi à consigner avant réception.'),
);

k.save(k.build(C, { title: 'Kia Mona II, livrable L1, préfaisabilité et diagnostic juridique, version 0.3', description: 'Rapport de préfaisabilité' }), OUT);
