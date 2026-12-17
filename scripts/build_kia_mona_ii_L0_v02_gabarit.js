// Livrable L0, rapport de démarrage, version 0.2, au gabarit des livrables de l'étude.
const { createKit } = require('./gabarit_vipro');
const OUT = process.argv[2] || 'docs/Kia_Mona_II_L0_Rapport_de_demarrage_v0.2.docx';

const k = createKit({ code: 'L0', dateShort: '17 DÉC. 2026' });
const { P, Lead, Small, Eyebrow, Title, Subtitle, H2, Section, N, B, T, Callout, Gap } = k;
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));

// 00 Page d'ouverture
add(
  Eyebrow('00', 'Tranche ferme  •  Jalon G0', false),
  Title('Rapport de démarrage'),
  Subtitle('Gestion intégrée des déchets municipaux et valorisation énergétique'),
  Small('Grand Projet Kinshasa Kia Mona, commune de Maluku'),
  Small('Ville de Kinshasa  •  République démocratique du Congo'),
  Gap(120),
  ...T(['Document', 'Référence'], [
    ['Livrable', 'L0  •  Plan de travail et dispositifs de contrôle'],
    ['Destinataires', 'Comité d’investissement de VIPRO S.A et Comité de Suivi CSSPEVK-VIPRO S.A'],
    ['Version', '0.2 du 17 décembre 2026  •  Soumise à discussion'],
    ['Base', 'Termes de référence V4.0 du 17 décembre 2026  •  Dossier de démarrage et note de travaux n° 1 du 17 décembre 2026'],
    ['Direction de l’étude', 'Tranche T1 votée  •  Directeur d’étude : ........................................'],
    ['Classeur associé', 'Kia_Mona_II_L0_Registres_v0.2.xlsx'],
    ['Diffusion', 'Restreinte aux Parties et aux intervenants autorisés'],
  ], [2300, 7300]),
  H2('Objet de la décision'),
  P('Arrêter le périmètre de recherche à Maluku, organiser l’accès aux données et vérifier, au jalon G0, que les conditions de lancement de la préfaisabilité sont réunies. La tranche T1 a été votée : ce rapport en organise l’exécution.'),
  P('Les termes de référence de référence sont ceux de la version 4.0 du 17 décembre 2026. Elle reprend la version 3.0 et précise le contenu des quatre annexes obligatoires du rapport L1, que la section 08 du présent rapport intègre.'),
  H2('Repères de lecture'),
  Small('01 à 04    Décisions, changements, implantation, gouvernance'),
  Small('05 à 08    Calendrier, données, campagne pilote, préfaisabilité'),
  Small('09 à 12    Qualité, sécurité, confidentialité, risques et budget'),
  Small('13 à 15    Matrice des livrables, fiche de décision G0, références'),
);

// 01 Synthèse
const s1 = k.list();
add(
  ...Section('01', 'Synthèse décisionnelle', 'Décision proposée au démarrage'),
  Lead('Le projet doit établir quelle quantité de déchets peut être acheminée durablement à Maluku, à quel coût, et avec quel potentiel de valorisation. Les recherches déjà menées sur sources publiques montrent que trois questions peuvent, à elles seules, arrêter le projet.'),
  N('**Qui paiera ?** Aucun texte consulté ne fait du CSSPEVK un acheteur d’électricité ni le titulaire du gisement de déchets (motif d’arrêt X6).', s1),
  N('**La technologie est-elle éprouvée ?** Le seul « Biodrum » documenté publiquement prépare les déchets mais ne produit pas d’électricité, et aucune référence de 16 MW sur ordures ménagères n’a été trouvée chez les partenaires cités (X5).', s1),
  N('**Les déchets brûlent-ils assez bien ?** Leur pouvoir calorifique n’a jamais été mesuré à Kinshasa ; ils sont organiques à environ 65 % et très humides (X2).', s1),
  H2('Recommandation au Comité'),
  P('Lancer dès la première semaine de janvier les démarches qui demandent du temps : avocat, fournisseur de technologie, ACE, SNEL, REGEDEK et Banque mondiale. Tenir G0 la semaine du 25 janvier 2027. Ne lancer la campagne pilote qu’une fois les autorisations d’accès obtenues.'),
  ...T(['Décision à prendre', 'Pièce attendue', 'Échéance', 'Pilote'], [
    ['Nommer l’équipe', 'Lettres de désignation du Directeur d’étude et des points focaux', 'S1', 'Parties'],
    ['Délimiter la recherche', 'Plan directeur daté et polygone numérique', 'S2', 'CSSPEVK'],
    ['Choisir l’implantation', 'Relevé de décision sur Kia Mona et sur la variante de comparaison', 'G0', 'Comité de Suivi'],
    ['Autoriser la collecte', 'Accords d’accès, assurance, consignes locales', 'S3', 'Direction d’étude'],
    ['Cadrer l’étude d’impact', 'Réponse écrite de l’ACE, consultation de bureaux agréés', 'S3', 'Référent environnement'],
    ['Sécuriser les échanges', 'Accord écrit des Parties sur les outils et la diffusion', 'G0', 'VIPRO S.A et Parties'],
  ], [2200, 4300, 1100, 2000]),
  H2('Résultat attendu au troisième mois'),
  P('Le Comité disposera du rapport de préfaisabilité L1, de ses quatre annexes et du rapport pilote L2. Il pourra juger si le gisement justifie des mesures sur deux saisons et si les incertitudes foncières, technologiques et contractuelles permettent d’engager T2 (571 600 € HT).'),
);

// 02 Changements
add(
  ...Section('02', 'Révision', 'Ce qui change par rapport à la version 0.1'),
  P('La version 0.1 posait un cadre solide : fiche de décision, plan de douze semaines, refus de toute donnée inventée. Elle a été complétée sur les points suivants.'),
  ...T(['N°', 'Constat', 'Correction'], [
    ['1', 'Les trois motifs d’arrêt n’étaient pas priorisés ; le payeur était un risque « à évaluer »', 'Ils structurent le plan de travail et le rapport L1, avec une criticité élevée'],
    ['2', 'L’auteur de l’étude d’impact restait à confirmer', 'Le décret n° 14/019 impose un bureau agréé (article 21) : consultation dès S2'],
    ['3', 'Le titre de production n’était pas traité', 'Depuis 2025, la concession relève du Gouvernement central à partir de 5 MW : question confiée à l’avocat'],
    ['4', 'L’implantation exclusive dans Kia Mona était une simple hypothèse', 'Elle devient une décision à acter, avec une variante de comparaison'],
    ['5', 'Les démarches longues commençaient en S5 ou S6', 'Elles partent en S1'],
    ['6', 'Le pilote ne visait pas le pouvoir calorifique', 'Mesure prioritaire sur le résidu après tri ; laboratoire réservé en S3'],
    ['7', 'Le classeur était vide et doublait le registre de l’étude', 'Classeur unique, prérempli'],
  ], [600, 4400, 4600]),
  Callout('Le calendrier est désormais daté, et les données publiques déjà réunies (poste 220 kV de Maluku, distances, aires protégées, programme Kin la Belle de la Banque mondiale) sont intégrées au raisonnement.'),
);

// 03 Périmètre
add(
  ...Section('03', 'Périmètre', 'Implantation dans Kinshasa Kia Mona'),
  P('Le CSSPEVK présente un périmètre urbain d’environ 43 300 ha à Maluku, et un arrêté foncier du 20 avril 2026 déclare d’utilité publique un peu plus de 43 000 ha. Aucune carte de ces limites n’est publiée. Cette surface est celle du projet urbain : l’emprise de l’installation reste à déterminer, et la situer dans Kia Mona ne donne aucun droit sur une parcelle.'),
  ...T(['Échelle', 'Délimitation retenue', 'Analyse à conduire'], [
    ['Implantation', 'À l’intérieur de Kinshasa Kia Mona, sous réserve de la décision du Comité de Suivi', 'Zonage, parcellaire, occupations, droits, relief et drainage'],
    ['Variante de comparaison', 'Un site ou une station de transfert plus proche des communes productrices, par exemple vers Mpasa', 'Coût complet par tonne livrée ; le protocole admet « toute autre localisation convenue »'],
    ['Approvisionnement', 'Maluku et communes de Kinshasa accessibles à un coût raisonnable', 'Tonnages livrables, rotations, saisons, transfert'],
    ['Raccordement', 'Corridors vers le poste 220 kV de Maluku', 'Capacité libre sur les deux transformateurs de 75 MVA'],
  ], [2000, 3900, 3700]),
  H2('Ce que l’on sait déjà'),
  B('Maluku est à environ 77 km de la Gombe par la route, et à 55 à 62 km de Masina, Kimbanseke et N’djili.'),
  B('Le seul poste de transport cartographié dans la commune est le poste 220 kV de Maluku.'),
  B('Les aires protégées de Bombo-Lumene et de la vallée de la N’sele couvrent environ 30 % de la commune.'),
  B('Un aérodrome se trouve à 2,6 km du poste électrique.'),
  H2('Méthode de présélection'),
  P('Obtenir le fichier officiel et vérifier sa projection ; délimiter au moins huit emprises dans les cinq zones de recherche repérées ; écarter les incompatibilités établies (aires protégées, zones inondables, servitudes des lignes, abords de l’aérodrome, habitat futur, captages du réseau d’eau prévu) ; présenter à G1 les fiches, la carte et la grille ; reconnaître au moins trois emprises en T2 et proposer à G2 un site préférentiel et un site de repli.'),
);

// 04 Pilotage
add(
  ...Section('04', 'Pilotage', 'Organisation et décisions à instruire'),
  P('Le Comité d’investissement approuve les engagements financiers. Le Comité de Suivi examine les résultats et arbitre entre les Parties. Le Directeur d’étude tient le planning, prépare les décisions, signe les livrables et organise les contrôles indépendants.'),
  ...T(['Point', 'Instruction proposée', 'Pilote'], [
    ['Payeur', 'Établir qui peut signer et payer le contrat d’achat d’électricité et le contrat de traitement, et avec quelles ressources', 'Juriste'],
    ['Titre de production', 'Choisir la voie : appel d’offres ou entente directe après Conseil des ministres', 'Juriste'],
    ['Déchets', 'Fournisseur, payeur, garantie de tonnage, débiteur en cas de déficit, rôle de la REGEDEK', 'Juriste'],
    ['Étude d’impact', 'Séquence de la procédure et choix du bureau agréé', 'Référent environnement'],
    ['Volumes', 'Mesurer les flux : les deux chiffres du protocole ne reposent pas sur le même ratio', 'Statisticien'],
    ['Durées', 'Tester 25 ans depuis le bouclage financier et depuis la mise en service', 'Financier'],
    ['Réception', 'Harmoniser par écrit les articles 9.1 et 10', 'Parties'],
    ['Ingénierie', 'Avant-projet sommaire dans l’étude, avant-projet détaillé en option après G4', 'Comité de Suivi'],
    ['Validité', 'Couvrir par écrit les 14 mois d’étude au-delà des 12 mois du protocole', 'Parties'],
    ['Accès des tiers', 'Droits de revue des experts, prêteurs, assureurs et de l’ACE', 'VIPRO S.A'],
    ['Renvois', 'Corriger les renvois des articles 2 et 5 sur l’original signé', 'Juriste'],
    ['Entité signataire', 'Confirmer quelle société VIPRO est partie au protocole et au NCNDA', 'Juriste'],
  ], [1900, 5900, 1800]),
  H2('Cadence'),
  P('Réunion de lancement avec les Parties, puis point hebdomadaire avec les responsables de volets et relevé d’actions sous deux jours ouvrés. Le Comité de Suivi se réunit à chaque jalon et au moins une fois par trimestre. Tout blocage est inscrit au classeur avec son effet et la décision demandée.'),
);

// 05 Calendrier
add(
  ...Section('05', 'Plan de travail', 'Programme des douze premières semaines'),
  P('Hypothèse : mobilisation le lundi 4 janvier 2027. Les dates fixent des objectifs ; les jalons restent soumis aux décisions des comités.'),
  ...T(['Semaine', 'Dates', 'Travail prévu', 'Preuve attendue'], [
    ['S0', '17 au 31 déc. 2026', 'Lettre au CSSPEVK pour installer le Comité de Suivi ; désignation du Directeur d’étude', 'Lettre envoyée'],
    ['S1', '4 au 8 janv.', 'Lancement ; mandat de l’avocat ; dossier demandé au fournisseur ; lettres à l’ACE et à la SNEL ; contacts REGEDEK et Banque mondiale ; demandes de données', 'Compte rendu, courriers datés'],
    ['S2', '11 au 15 janv.', 'Réception du périmètre ; consultation de bureaux agréés ; visite de démarrage', 'Fiche de visite'],
    ['S3', '18 au 22 janv.', 'Devis, contrat de laboratoire et autorisations d’envoi, plans qualité et HSE, règles de diffusion', 'Dossier G0'],
    ['S4  •  G0', '25 au 29 janv.', 'Examen du L0, décision d’implantation, périmètre des travaux autorisés', 'Procès-verbal'],
    ['S5 et S6', '1er au 12 févr.', 'Entretiens, analyse du dossier fournisseur, présélection des sites, protocole pilote', 'Protocole visé, fiches de sites'],
    ['S7 et S8', '15 au 26 févr.', 'Campagne pilote en saison des pluies, prélèvements pour le pouvoir calorifique', 'Données brutes, chaîne de garde'],
    ['S9 et S10', '1er au 12 mars', 'Résultats de laboratoire, effectifs, scénarios, dépôt des TdR à l’ACE', 'Avis statistique, accusé de dépôt'],
    ['S11', '15 au 19 mars', 'Revue croisée du L1 et du L2, avis juridique', 'L1 et L2'],
    ['S12  •  G1', '22 au 26 mars', 'Réserves, budget de T2, calendrier des saisons', 'Décision de passage'],
  ], [1200, 1500, 4800, 2100]),
  Callout('**Chemin critique** : périmètre officiel et accès, avis juridique sur le payeur, résultats de laboratoire. Si les analyses tardent, G1 peut glisser jusqu’au 28 avril 2027, fin de la période M2 à M6 du protocole, sans arrêter le travail documentaire.'),
);

// 06 Données
add(
  ...Section('06', 'Données', 'Plan de collecte et de contrôle'),
  ...T(['Interlocuteur', 'Données à demander', 'Cible', 'Contrôle'], [
    ['CSSPEVK', 'Plan directeur géoréférencé, phasage, réserves foncières, études antérieures, arrêté n° 043/2026, textes fixant ses attributions', 'S1', 'Version officielle, projection'],
    ['Avocat congolais', 'Avis sur le payeur, le titre de production, le contrat de traitement, la REGEDEK', 'S1, avis S11', 'Avis signé'],
    ['Fournisseur de technologie', 'Procédé complet, références en service, douze mois de données d’exploitation, garanties, états financiers', 'S1, réponse S5', 'Confirmation par les exploitants'],
    ['ACE', 'Procédure, contenu des TdR, agrément des bureaux, consultations, délais, frais', 'S1', 'Réponse écrite datée'],
    ['SNEL', 'Capacité libre au poste 220 kV de Maluku, renforcements prévus', 'S1, réponse S6', 'Avis du gestionnaire'],
    ['REGEDEK et Ville', 'Tonnages, circuits, dépôts, flotte, coûts, contrats', 'S1', 'Dates, tare, couverture'],
    ['Banque mondiale', 'Zones et calendrier de collecte de Kin la Belle, destination prévue des déchets', 'S1', 'Compte rendu'],
    ['Services fonciers', 'Titres, servitudes, litiges, arrêtés du 20 avril 2026', 'S2', 'Concordance spatiale'],
    ['INS, commune, météorologie', 'Population par zone, pluies et crues', 'S5', 'Millésime, séries'],
    ['Prêteurs', 'Ratios exigés, maturité technologique, exigences environnementales et sociales', 'S6', 'Source datée'],
  ], [2100, 4300, 1200, 2000]),
  P('Chaque demande porte un identifiant dans le classeur, avec dates d’envoi et de réception, droits d’usage et écart restant. Relance après cinq jours ouvrés, arbitrage en réunion hebdomadaire si le blocage persiste.'),
  Small('Une case vide signifie une valeur inconnue. Le classeur sépare les hypothèses des observations contrôlées.'),
);

// 07 Terrain
add(
  ...Section('07', 'Terrain', 'Visite de démarrage et campagne pilote'),
  H2('Visite de démarrage  •  S2'),
  P('Itinéraire convenu avec le CSSPEVK. Relever les voies praticables par les poids lourds, les points bas, les occupations, les cours d’eau, les équipements sensibles et les réseaux visibles, sans conclure sur les droits fonciers. Aucun sondage. Le compte rendu indique la date, les participants, l’autorisation, les coordonnées et leur précision, les photos autorisées et les suites.'),
  H2('Campagne pilote  •  S7 et S8'),
  P('Le pilote éprouve les instruments et la variabilité des flux ; il ne permet pas d’extrapoler un tonnage annuel. Sa priorité est le pouvoir calorifique : prélever séparément le déchet brut et le résidu après tri des recyclables, puis mesurer en laboratoire accrédité l’humidité, les cendres et le pouvoir calorifique supérieur, avec calcul du pouvoir calorifique inférieur sur brut.'),
  ...T(['Strate', 'Unité et précaution de mesure'], [
    ['S1 à S3  •  ménages', 'Trois niveaux de revenu ; noter la période de production de chaque pesée'],
    ['S4 et S5  •  activités', 'Marchés, commerces, bureaux, institutions, hôtels ; séparer les apports professionnels'],
    ['S6  •  collecte', 'Camion, circuit, heure, masse brute et tare ; éviter le double comptage au transfert'],
    ['S7  •  Kia Mona et Maluku', 'Ménages et activités déjà présents ; le développement futur relève des scénarios'],
  ], [2600, 7000]),
  H2('Laboratoire'),
  P('Envoyer des échantillons de déchets à l’étranger demande des autorisations et du temps. Le contrat de laboratoire, les autorisations d’exportation et le conditionnement sont donc préparés dès S3, et la possibilité d’un laboratoire en RDC est examinée au même moment.'),
  H2('Du pilote aux campagnes principales'),
  P('Pour chaque fraction déterminante et pour le pouvoir calorifique, recalculer n = (t × s / (e × moyenne))², arrondi au supérieur, pour viser ±10 % à 90 % de confiance. Les campagnes de saison sèche et de saison des pluies relèvent de T2, après avis signé du statisticien.'),
);

// 08 Préfaisabilité
add(
  ...Section('08', 'Préfaisabilité', 'Méthode du rapport L1'),
  P('Le rapport L1 traite d’abord les trois motifs d’arrêt, puis compare les scénarios. Le diagnostic juridique est relu par un avocat congolais.'),
  ...T(['Annexe du L1', 'Contenu exigé par les TdR V4.0', 'Précision apportée par le présent rapport'], [
    ['L1-A  •  Liste élargie des sites potentiels', 'Carte et fiche par site : localisation, superficie estimée, accès, situation foncière connue, contraintes ; sources et vérifications à conduire en T2', 'Au moins huit sites dans les cinq zones de recherche ; note de 0 à 5 par critère ; un zéro sur le foncier ou l’inondabilité élimine le site'],
    ['L1-B  •  Revue documentaire de la technologie Biodrum', 'Performances annoncées comparées aux résultats documentés des références ; caractéristiques des déchets traités ; écarts avec les données pilotes ; essais à prévoir en T2', 'Confrontation aux critères des prêteurs (technologie éprouvée, pouvoir calorifique d’au moins 7 MJ/kg en moyenne) et variante de référence éprouvée'],
    ['L1-C  •  Seuils financiers des prêteurs', 'Tableau par indicateur : définition, mode de calcul, seuil, source et date ; exigences confirmées distinguées des hypothèses', 'Chaîne de paiement et scénario sans recette garantie, au regard du motif d’arrêt X6'],
    ['L1-D  •  TdR de l’EIES', 'Version datée soumise à l’ACE, preuve de dépôt, observations reçues ; la réception ne vaut pas approbation par l’ACE', 'TdR établis par le bureau agréé retenu'],
  ], [2300, 3900, 3400]),
  P('Le Comité de Suivi vérifie chacune des quatre annexes lors de la réception du rapport L1.'),
  H2('Scénarios'),
  P('Sur 25 ans : A sans production électrique, B 16 MW, C 32 MW, D capacité ajustée au gisement, avec une montée en puissance modulaire et une technologie alternative. Aucun niveau de puissance n’est acquis. Pour chaque origine de déchets, distinguer production, collecte, livraison et fraction résiduelle, puis comparer le coût complet par tonne livrée, à Kia Mona et pour la variante.'),
  H2('Pondérations de la grille de sites, à valider à G1'),
  P('Foncier 20 %, transport 15 %, accès 10 %, raccordement 15 %, géotechnique et hydrologie 10 %, sensibilité environnementale et sociale 15 %, eau et exutoires 5 %, urbanisme et extension 10 %. La stabilité du classement est testée en faisant varier ces poids.'),
);

// 09 Qualité
add(
  ...Section('09', 'Assurance qualité', 'Plan d’assurance qualité'),
  P('Le producteur d’une donnée en documente la provenance. Le responsable du volet vérifie qu’elle convient à l’usage prévu. Le Directeur d’étude autorise la diffusion après traitement des observations et obtention des visas requis.'),
  ...T(['Niveau', 'Contrôle', 'Trace conservée'], [
    ['N1  •  production', 'Sources, unités, dates, conversions, doublons, cohérence des flux ; recalcul des résultats clés', 'Fiche de contrôle, fichiers, tests'],
    ['N2  •  revue croisée', 'Relecture contradictoire par une personne ou un moyen distinct du producteur, comparée aux pièces originales', 'Rapport de revue, décisions motivées'],
    ['N3  •  expertise', 'Avis du professionnel compétent sur les points critiques', 'Avis signé et périmètre'],
  ], [2100, 5200, 2300]),
  H2('Classement des données'),
  P('**A** : mesure selon un protocole validé, laboratoire accrédité ou document officiel vérifié. **B** : source secondaire recoupée, datée et délimitée, utilisée avec une sensibilité explicite. **C** : hypothèse ou déclaration non étayée, réservée aux scénarios. Les chiffres du protocole sur le gisement sont classés C : 4 millions de tonnes par an d’un côté, 7 000 à 9 000 tonnes par jour de l’autre, soit 2,56 à 3,29 millions.'),
  H2('Contrôles bloquants et archivage'),
  P('Sont écartés les masses sans tare vérifiable, les échantillons sans identifiant et les cartes sans référentiel connu. Les sources brutes sont conservées en lecture seule ; traitements, cartes, modèles, rapports et avis sont versionnés, et les tableaux de décision sont reproduits depuis la version gelée avant diffusion.'),
);

// 10 HSE
add(
  ...Section('10', 'Santé, sécurité et environnement', 'Plan HSE des interventions'),
  P('Le coordonnateur HSE prépare une fiche par sortie. Avant tout déplacement, il vérifie les accès écrits, l’assurance, les conditions locales, les moyens d’alerte, le centre de soins et l’itinéraire de repli.'),
  ...T(['Situation', 'Mesures préalables et motif d’arrêt'], [
    ['Circulation', 'Véhicule contrôlé, conducteur désigné, zone piétonne délimitée ; arrêt si les engins ne sont plus séparés des équipes'],
    ['Déchets et coupures', 'Personnel formé, protections adaptées, hygiène, avis du médecin du travail sur les vaccinations ; zone isolée en cas de déchet suspect'],
    ['Pluie et terrain', 'Météo, accès et communications vérifiés ; arrêt en cas de crue, de sol instable ou de perte du moyen de repli'],
    ['Milieu naturel', 'Aire de travail autorisée, contenants adaptés, résidus récupérés et tracés'],
    ['Travaux intrusifs', 'Aucun sondage lors de la visite initiale ; ensuite, droit écrit du détenteur légal et repérage des réseaux'],
    ['Relations locales', 'Expliquer l’étude, respecter les refus, éviter les photos identifiantes, aucune promesse d’emploi ni de compensation'],
  ], [2200, 7400]),
  P('Le briefing couvre aussi la prévention du harcèlement, des abus et de la corruption, avec un canal de signalement confidentiel. En cas d’incident : mise à l’abri, secours, information immédiate du coordonnateur, reprise après levée documentée du danger.'),
);

// 11 Confidentialité
add(
  ...Section('11', 'Confidentialité', 'Données, outils et droits d’accès'),
  P('Les informations reçues des Parties relèvent de l’article 16 du protocole et de l’accord de non-divulgation. Tout outil de traitement hébergé par un tiers, logiciel en ligne ou service d’analyse, ne peut être utilisé qu’avec l’accord écrit préalable des Parties, qui en fixe la liste, les offres et les catégories de données admises.'),
  ...T(['Classe', 'Règle'], [
    ['Publique', 'Outils approuvés ; vérification du document d’origine, de sa date et de son champ'],
    ['Interne', 'Comptes nominatifs ; offres excluant toute réutilisation des données par le prestataire'],
    ['Confidentielle', 'Accord écrit des Parties, accès restreint, extraits limités au besoin'],
    ['Protégée', 'Savoir-faire et données du fournisseur de technologie exclus des outils externes sans son accord'],
    ['Personnelle', 'Pseudonymisation avant traitement, clé de correspondance séparée'],
  ], [2100, 7500]),
  P('Chaque usage est consigné dans le journal des outils du classeur. En cas de divulgation possible : suspension de l’accès, signalement au Directeur d’étude sous 24 heures, information des Parties, mesures correctives documentées.'),
);

// 12 Risques et budget
add(
  ...Section('12', 'Risques et budget', 'Maîtrise des risques et des engagements'),
  ...T(['Risque', 'Criticité', 'Réponse', 'Pilote'], [
    ['Payeur sans capacité juridique ou financière (X6)', 'Élevée', 'Avis juridique de S1 à S11 ; scénario sans recette garantie', 'Juriste'],
    ['Technologie non éprouvée à l’échelle visée (X5)', 'Élevée', 'Dossier fournisseur dès S1 ; variante de référence éprouvée', 'Ingénieur procédés'],
    ['Pouvoir calorifique insuffisant (X2)', 'Élevée', 'Mesure dès le pilote sur le résidu après tri', 'Expert déchets'],
    ['Périmètre officiel absent', 'Moyenne', 'Demande en S1 ; classement suspendu sans fichier opposable', 'SIG'],
    ['Résultats de laboratoire tardifs', 'Moyenne', 'Laboratoire et autorisations en S3 ; G1 avant le 28 avril 2027', 'Statisticien'],
    ['Concurrence ou dépendance vis-à-vis de Kin la Belle', 'Moyenne', 'Contact en S1 ; coordination des zones et des flux', 'Direction d’étude'],
    ['Coûts nouveaux non budgétés', 'Moyenne', 'Trois devis en S3 ; arbitrage du Comité d’investissement', 'Direction d’étude'],
  ], [3000, 1100, 3800, 1700]),
  ...T(['Tranche', 'Décision préalable', 'EUR HT'], [
    ['T1  •  Cadrage', 'Votée', '199 600'],
    ['T2  •  Campagnes', 'G1', '571 600'],
    ['T3  •  Études techniques', 'G2', '841 800'],
    ['T4  •  Audit et structuration', 'G3', '294 500'],
    ['Total T1 à T4', 'Estimation avec aléas', '1 907 500'],
  ], [3000, 4100, 2500], { totalLast: true }),
  Small('T5, option d’avant-projet détaillé : 170 500 € HT, après un GO au jalon G4, hors total.'),
  Callout('**Arbitrage budgétaire.** Les quinze postes de T1 et la provision pour aléas utilisent exactement le plafond voté. Trois postes nouveaux restent à chiffrer : le bureau agréé pour l’étude d’impact, les frais de l’ACE et l’expédition des échantillons. Ils seront pris sur la provision pour aléas (18 170 €) ou soumis au Comité d’investissement pour un relèvement du plafond.'),
);

// 13 Matrice
add(
  ...Section('13', 'Annexe A', 'Matrice de production et de validation'),
  ...T(['Livrable', 'Échéance', 'Terrain', 'Validation'], [
    ['L0  •  Rapport de démarrage', 'G0 (S4)', 'Visite de démarrage', 'Comité d’investissement, Comité de Suivi'],
    ['L1  •  Préfaisabilité, annexes L1-A à L1-D', 'G1 (S12)', 'Entretiens, dépôt des TdR', 'Avocat congolais, Comité de Suivi'],
    ['L2  •  Campagne pilote', 'G1 (S12)', 'Campagne pilote', 'Statisticien'],
    ['L3  •  Gisement et logistique', 'M5 et M8', 'Déterminant', 'Laboratoire, statisticien'],
    ['L4  •  Sélection du site', 'G2', 'Déterminant', 'Comité de Suivi, services fonciers'],
    ['L5  •  Vérification technologique', 'M8', 'Visites, essais', 'Ingénieur indépendant'],
    ['L6  •  Avant-projet et raccordement', 'M10', 'Relevés', 'Ingénieur indépendant, SNEL'],
    ['L7  •  Étude d’impact et PGES', 'Selon l’ACE', 'Déterminant', 'ACE, bureau agréé'],
    ['L8  •  Étude de marché actualisée', 'M9', 'Enquêtes', 'Triangulation des sources'],
    ['L9  •  Modèle financier et audit', 'M11 et M13', 'Devis', 'Auditeur de modèle'],
    ['L10  •  Analyse économique', 'M10', 'Enquêtes ciblées', 'Économiste indépendant'],
    ['L11  •  Structuration des contrats', 'M12', 'Consultations', 'Conseils des Parties'],
    ['L12  •  Note d’investissement', 'G4', '-', 'Comité d’investissement, auditeur'],
  ], [3500, 1500, 2100, 2500]),
);

// 14 Fiche G0
add(
  ...Section('14', 'Annexe B', 'Fiche de décision G0'),
  P('Réunion du ........................  à ........................   Référence du procès-verbal ........................'),
  P('Présidence ........................   Secrétariat ........................'),
  ...T(['N°', 'Contrôle à consigner', 'Pièce, visa ou réserve'], [
    ['01', 'Directeur d’étude, points focaux et comités en place', ''],
    ['02', 'Plan directeur géoréférencé et périmètre de recherche reçus', ''],
    ['03', 'Décision d’implantation dans Kia Mona et variante actées', ''],
    ['04', 'Visite de démarrage faite, autorisations de collecte obtenues', ''],
    ['05', 'Réponse de l’ACE reçue, bureau agréé consulté', ''],
    ['06', 'Avocat mandaté, dossier demandé au fournisseur de technologie', ''],
    ['07', 'Assurance, plans qualité et HSE visés', ''],
    ['08', 'Accord écrit des Parties sur les outils et la diffusion', ''],
    ['09', 'Budget de T1 recalé sur devis, laboratoire retenu', ''],
    ['10', 'Clarifications du protocole consignées avec responsables et dates', ''],
  ], [700, 5900, 3000]),
  H2('Décision à renseigner en séance'),
  P('☐ Lancement autorisé      ☐ Décision reportée      ☐ Arrêt'),
  P('Périmètre autorisé et motifs ..................................................................................'),
  P('Réserves, responsables et délais ............................................................................'),
  P('Date de réexamen ........................   Prochain jalon ........................'),
  ...T(['Direction d’étude', 'Comité de Suivi', 'Comité d’investissement'], [
    ['Nom, date et signature\n\n\n', 'Nom, date et signature\n\n\n', 'Nom, date et signature\n\n\n'],
  ], [3200, 3200, 3200], { plainFirst: true }),
);

// 15 Références
add(
  ...Section('15', 'Annexe C', 'Références et dossier de remise'),
  H2('Sources examinées'),
  B('CSSPEVK et VIPRO S.A, termes de référence de l’étude, version 4.0 du 17 décembre 2026.'),
  B('VIPRO S.A, dossier de démarrage et note de travaux n° 1 du 17 décembre 2026, avec leurs sources.'),
  B('CSSPEVK, présentation institutionnelle de Kinshasa Kia Mona, csspevk.cd.'),
  B('Ministère du Plan de la RDC, édition 2026, entretien avec le Coordonnateur principal du CSSPEVK, pages 162 et 163.'),
  B('CSSPEVK, atelier sur l’approvisionnement en eau potable de Maluku, 28 août 2026.'),
  B('Décret n° 14/019 du 2 août 2014 sur les mécanismes procéduraux de protection de l’environnement.'),
  B('Ordonnance-loi n° 25/025 du 5 février 2025 modifiant la loi n° 14/011 sur l’électricité.'),
  H2('Utilisation du classeur'),
  P('Commencer par les onglets G0, Arbitrages et Données, à mettre à jour à chaque réunion avec dates et preuves. Reporter les sorties dans Visites et les emprises dans Sites dès réception des données officielles ; les codes KM-01 à KM-08 n’ont pas de valeur géographique. Chaque observation garde son identifiant jusqu’à sa clôture.'),
  H2('Réception'),
  P('Remise des versions modifiable et PDF avec accusé de réception. Les Parties confirment le délai de 30 jours calendaires pour les observations, puis les étapes d’escalade de 8 et 15 jours. Une autorisation de poursuivre ne remplace aucun visa scientifique ou réglementaire.'),
);

k.save(k.build(C, { title: 'Kia Mona II, livrable L0, rapport de démarrage, version 0.2', description: 'Plan de travail et dispositifs de contrôle de l’étude de faisabilité' }), OUT);
