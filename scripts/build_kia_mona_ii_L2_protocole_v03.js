// Livrable L2, protocole de terrain et cadre du rapport de la campagne pilote, version 0.3 ; sortie intermédiaire convertie ensuite au gabarit Abaris.
const { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, ShadingType, BorderStyle } = require('docx');
const { createKit, FONT, NAVY, ROW1, INK, W } = require('./gabarit_vipro');

const OUT = process.argv[2] || 'build/L2_v03_source.docx';
const k = createKit({ code: 'L2', dateShort: '20 DÉC. 2026', status: 'PROJET AVANT TERRAIN' });
const { P, Small, Eyebrow, Title, Subtitle, H2, Section, N, B, T, Callout, Gap } = k;
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));

// Formulaire : libellés grisés, zones de saisie blanches soulignées
function Form(rows, widths = [2000, 2800, 2000, 2838]) {
  const total = widths.reduce((a, b) => a + b, 0);
  const cw = widths.map(w => Math.floor(w * W / total));
  cw[cw.length - 1] += W - cw.reduce((a, b) => a + b, 0);
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const line = { style: BorderStyle.SINGLE, size: 4, color: '9FB3BA' };
  const cell = (t, i) => {
    const label = i % 2 === 0;
    return new TableCell({
      width: { size: cw[i], type: WidthType.DXA },
      borders: { top: none, left: none, right: none, bottom: label ? { style: BorderStyle.SINGLE, size: 6, color: 'FFFFFF' } : line },
      shading: label ? { fill: ROW1, type: ShadingType.CLEAR, color: 'auto' } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: t || '', font: FONT, size: 17, bold: label, color: label ? NAVY : INK })] })],
    });
  };
  return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: rows.map(r => new TableRow({ cantSplit: true, children: r.map(cell) })) }), Gap(120)];
}
const blank = n => Array.from({ length: n }, () => '');

// 00 Ouverture
add(
  Eyebrow('00', 'Campagne pilote  •  Version 0.3  •  Avant terrain', false),
  Title('Protocole de terrain et cadre du rapport de campagne pilote'),
  Subtitle('Caractérisation des déchets municipaux de Kinshasa et contrôle des hypothèses de préfaisabilité'),
  Small('Commune de Maluku, Ville de Kinshasa  •  République démocratique du Congo'),
  Gap(80),
  ...T(['Document', 'Référence'], [
    ['Livrable', 'L2  •  Protocole de terrain et rapport de la campagne pilote (TdR V4.2, § 15)'],
    ['Version', '0.3 du 20 décembre 2026  •  contenu technique de la version 0.2, aligné sur les TdR V4.2 et le L0 V1.1'],
    ['Établi par', 'Abaris Advisors, pour le compte de VIPRO S.A'],
    ['Base', 'TdR V4.2, chapitre 9 et annexes A et B  •  L0 V1.1  •  L1 v0.2 et son modèle  •  Kia_Mona_II_L2_Registres_v0.2.xlsx'],
    ['Calendrier', 'Visa du protocole en S5 et S6 (1er au 12 février 2027)  •  terrain du 15 au 19 février  •  rapport au jalon G1 (22 au 26 mars)'],
    ['Statut', 'Protocole avant terrain. Aucune mesure n’a été faite. Les valeurs reprises du L1 sont des hypothèses de niveau C.'],
    ['Diffusion', 'Restreinte aux Parties et aux intervenants autorisés (articles 12 et 16 du protocole, NCNDA)'],
  ], [2000, 7600]),
  H2('Ce que la campagne doit établir'),
  ...T(['Question', 'Preuve attendue du pilote', 'Usage pour le L1'], [
    ['Le tri et la pesée tiennent-ils sur le terrain ?', 'Bilans massiques, contrôles de balance, contrôles sur lot scindé, temps passé par lot', 'Valider la méthode avant les campagnes saisonnières'],
    ['Quel contenu énergétique ?', 'PCI sur sec, humidité mesurée au prélèvement, PCI ramené à l’état collecté', 'Tester les 7 MJ/kg du L1 et le seuil de 6 MJ/kg'],
    ['Quelle part du déchet reçu va en conversion ?', 'Fraction résiduelle pesée selon une règle de préparation écrite et constante', 'Tester les 55 % du L1, sous réserve des essais de procédé'],
    ['Combien de lots faudra-t-il par saison ?', 'Variance par strate et par indicateur, calcul itératif et approche à l’échelle de la ville', 'Fixer et budgéter la T2'],
    ['Combien coûte une tonne rendue ?', 'Tickets rapprochés, distances, charges utiles, payeur identifié', 'Tester 60 km, 1,82 EUR/km et 20 t par rotation'],
  ], [2700, 3900, 3000]),
  Callout('**Limite à garder en tête.** Quatre jours de terrain ne donnent ni un tonnage annuel ni une moyenne représentative de la ville. Le tonnage disponible se démontre par douze mois de tickets de pont-bascule fournis par les opérateurs ; le pilote vérifie la manière de les rapprocher. Les moyennes du pilote servent à calculer les effectifs, pas à remplacer les hypothèses du L1.'),
);

// 01 Revue de la version 0.1
add(
  ...Section('01', 'Revue', 'Ce que change la version 0.2'),
  P('La version 0.1 posait de bonnes règles : refus de toute valeur inventée, chaîne de garde par lot, exclusion des flux de Kin la Belle sans accord écrit, séparation entre composition et bilan des destinations, contrôles en aveugle. La revue a porté sur la méthode statistique, la mesure du pouvoir calorifique, la portée réelle d’un pilote de quatre jours et la robustesse du classeur.'),
  ...T(['Point', 'Constat sur la version 0.1', 'Correction apportée'], [
    ['Valeur de Student', 'Le calcul des effectifs prenait t à deux degrés de liberté (2,92 pour trois lots). Le besoin est alors multiplié par environ 3,2.', 'Calcul itératif avec t associé à l’effectif cherché ; la valeur prudente reste affichée pour information.'],
    ['Échelle de la précision', 'La précision de ±10 % était exigée strate par strate. Pour les fractions mineures (inertes, fines), cela peut demander plus de cent tris par strate et par saison.', 'Les TdR fixent ±10 % sans imposer l’échelle de la strate. Le classeur calcule aussi la précision de la moyenne pondérée de la ville et la répartition de Neyman. Le statisticien choisit.'],
    ['Tonnage disponible', 'Le pilote devait dire « combien de tonnes sont libres ».', 'Réponse attendue des registres annuels des opérateurs ; le pilote teste le rapprochement des tickets.'],
    ['Part convertible', 'Les pesées devaient tester les 55 % du L1.', 'Le tri manuel mesure une fraction résiduelle selon une règle écrite. La part réellement convertible relève des essais de procédé de la T2.'],
    ['Humidité', 'Le PCI « sur brut » dépendait de l’humidité à l’arrivée au laboratoire, après transport.', 'Humidité mesurée au prélèvement, pesée du contenant scellé à l’envoi et à la réception, PCI ramené à l’état collecté.'],
    ['Échantillon de laboratoire', 'La réduction d’un lot hétérogène de 100 kg n’était pas décrite.', 'Broyage puis division selon une méthode écrite par le laboratoire, avant scellé.'],
    ['Contrôles de tri', 'Un lot déjà trié ne peut pas être trié une seconde fois de façon indépendante.', 'Le lot parent tiré au sort est scindé en deux moitiés d’au moins 100 kg avant tout tri.'],
    ['Jalons', 'La décision était demandée à G0 alors que le L0 vise le protocole en S5 et S6, après G0.', 'G0 autorise le principe et le budget ; le protocole est visé en S5 et S6.'],
    ['Délai du laboratoire', 'Résultats attendus en S9 et S10, trois semaines après les prélèvements, expédition comprise.', 'Humidité mesurée sur place ; PCI prioritaire ; repli du jalon G1 prévu au L0 (28 avril 2027).'],
    ['Consignes du classeur', 'Le guide décrivait les refus comme un solde, contrairement au protocole.', 'Les refus sont une catégorie pesée, jamais calculée par différence.'],
    ['Classeur', 'Calculs par position de ligne ; pas de comparaison des contrôles, de lien avec les balances, de synthèse ni de pondération ; tonnages ressaisis.', 'Classeur v0.2 : calculs par strate, feuilles Doublons, Pondération et Synthèse, contrôles reliés, listes de saisie, feuilles protégées.'],
    ['Forme', 'En-tête différent du gabarit ; métadonnées d’un autre organisme.', 'Gabarit des livrables, métadonnées de VIPRO S.A.'],
  ], [1700, 4100, 3800]),
);

// 02 Plan de sondage
add(
  ...Section('02', 'Plan de sondage', 'Strates, lots et calendrier du pilote'),
  ...T(['Strate', 'Unité et base de sélection', 'Communes proposées'], [
    ['S1', 'Ménages des quartiers à revenu élevé', 'Gombe, Limete'],
    ['S2', 'Ménages des quartiers à revenu intermédiaire', 'Limete, Mont-Ngafula'],
    ['S3', 'Ménages des quartiers populaires', 'Masina, Kimbanseke'],
    ['S4', 'Marchés, bennes identifiables', 'N’djili, Masina'],
    ['S5', 'Commerces, bureaux, institutions, hôtels', 'Gombe, Limete'],
    ['S6', 'Camions entrants, par circuit (flux déjà collectés)', 'N’djili, Kimbanseke, Maluku'],
    ['S7', 'Ménages et établissements de Maluku et du périmètre Kia Mona', 'Maluku'],
  ], [900, 5200, 3500]),
  P('Six communes plus Maluku, comme l’exigent les TdR. Les affectations sont à confirmer quartier par quartier (population, revenu, desserte, distance, collecte) ; dans Limete, les quartiers de S1, S2 et S5 sont distincts. S6 transporte des déchets déjà produits par S1 à S5 : elle sert de contrôle croisé et son poids est nul par défaut dans la pondération.'),
  H2('Lots et contrôles'),
  B('Trois lots primaires indépendants par strate, tirés au sort sur des circuits ou des bassins distincts, un par jour : 21 lots d’au moins 100 kg nets.'),
  B('Pour les ménages, un lot réunit les apports d’un groupe de ménages de la même strate sur une durée identique. Les groupes ne se recoupent pas ; le nombre de ménages contributeurs est noté.'),
  B('Trois contrôles D01 à D03, tirés au sort avant le terrain. Le lot parent est constitué à au moins 200 kg puis scindé en deux moitiés par quartage, avant tout tri. Chaque moitié est triée par une équipe différente ; la seconde fournit aussi le doublon de laboratoire.'),
  B('Remplacement : un lot perdu ou refusé est remplacé par un créneau R01 à R06 de la même strate, avec le motif. Le lot remplacé sort des calculs ; il n’est jamais effacé.'),
  H2('Calendrier'),
  ...T(['Jour', 'Date', 'Travail', 'Sortie attendue'], [
    ['J0', 'Lundi 15 février 2027', 'Briefing HSE, essai de tri à blanc, contrôle des balances, tirage au sort des lots et des contrôles', 'Feuilles Accès et Balances complètes'],
    ['J1 à J3', '16 au 18 février', 'Chaque jour, sept lots primaires (trois équipes : 3, 2 et 2 tris) et un contrôle sur lot scindé', 'Fiches A et B signées, saisie le soir même'],
    ['J4', '19 février', 'Mesure locale de l’humidité, scellés, expédition, revue croisée des fiches', 'Registres visés, bordereaux d’envoi'],
    ['Après', '22 février au 12 mars', 'Analyses, calcul des effectifs, note du statisticien', 'Bulletins, feuilles Effectifs, Pondération et Plan'],
  ], [1100, 2000, 4300, 2200]),
  Small('La fenêtre du 15 au 26 février garde une semaine de marge (pluie, accès refusé). Saison des pluies selon le L0, à confirmer par les relevés. Forfait de 15 000 EUR au poste B3 des TdR V4.2, à confirmer par devis.'),
);

// 03 Sécurité, accès et éthique
add(
  ...Section('03', 'Sécurité et accès', 'Conditions de sortie, sécurité et respect des personnes'),
  H2('Avant la sortie'),
  B('Autorisation écrite pour chaque site, assurance, contacts d’urgence, itinéraire de repli et centre de soins identifié : la feuille Accès doit afficher « Prêt ».'),
  B('Protections individuelles : gants résistants à la coupure et à la perforation, bottes, masque, lunettes, vêtements longs. Vaccinations selon l’avis du médecin du travail.'),
  B('Séparation des engins et des piétons sur les sites de déchargement ; un guide au sol pour chaque camion.'),
  B('Eau, ombre et pauses régulières : le tri se fait en plein air, par forte chaleur.'),
  H2('Pendant le tri'),
  B('Arrêt immédiat en cas d’objet piquant, de déchet de soins, de produit chimique inconnu, de munition ou de perte des conditions de sécurité. Ces objets sont isolés, pesés dans leur contenant et confiés au personnel habilité.'),
  B('Les récupérateurs présents sur les sites sont informés de l’objet des pesées. Aucun lot n’est prélevé contre leur gré ni à leur détriment.'),
  H2('Respect des personnes et des données'),
  B('Les ménages et les producteurs participent avec un accord oral éclairé, noté sur la fiche. Les sacs fournis aux ménages ne sont pas une rémunération qui orienterait les apports.'),
  B('Les producteurs sont codés. Les photographies, datées et géolocalisées, ne montrent ni visage, ni numéro de porte, ni document personnel. Les fichiers bruts restent sur les supports de l’étude, conformément aux règles de diffusion des TdR.'),
);

// 04 Circuit de mesure
const st = k.list();
add(
  ...Section('04', 'Mesure', 'Du ticket au résidu, avec ses contrôles'),
  H2('Balances'),
  P('Chaque balance est vérifiée chaque jour sur étalon avant la première pesée ; le certificat et sa date de validité sont notés. En cas de dérive, toutes les pesées faites depuis le dernier contrôle valide sont isolées. Le classeur refuse un lot dont la balance n’a pas été contrôlée le jour même. La tolérance de chaque balance est fixée d’après sa classe et son certificat.'),
  H2('Étapes'),
  N('Créer le code saison, strate, commune, date et numéro. Rapprocher le ticket source et le mouvement aval. Peser brut et tare sur la même balance. Saisir en kilogrammes ; le registre de disponibilité convertit en tonnes.', st),
  N('Trier selon une méthode inspirée de l’ASTM D5231, ou une méthode équivalente justifiée et visée. Classer chaque objet une seule fois, dans les douze catégories de la fiche A. Tamiser les fines à 10 mm, ou justifier une autre maille.', st),
  N('Peser chaque catégorie, y compris les refus. Les refus sont la matière non classable ; ils ne servent jamais à absorber un écart de pesée.', st),
  N('Comparer la somme des catégories à la masse nette. Au-delà de 2 % d’écart, le classeur ouvre une réserve ; la pesée est reprise ou l’exclusion justifiée avant visa. Ce seuil est à valider : par forte chaleur, l’évaporation pendant un tri de plusieurs heures peut suffire à le dépasser. L’heure de début et de fin du tri est donc notée.', st),
  N('Préparer le résidu destiné à la conversion selon une règle écrite et identique pour tous les lots (par exemple : tout sauf verre, métaux, inertes, fines et dangereux). Peser séparément ce résidu, les matières récupérées, les refus envoyés à l’exutoire et les autres flux. Une matière récupérée ne devient une vente que sur justificatif.', st),
  N('Prélever sur le résidu de chaque lot primaire l’échantillon de laboratoire : broyage, homogénéisation puis division selon la méthode écrite du laboratoire. Prélever en même temps un sous-échantillon pour l’humidité, pesé immédiatement dans un contenant étanche.', st),
  H2('Humidité et pouvoir calorifique'),
  P('Le déchet perd de l’eau entre le prélèvement et l’analyse. Le PCI mesuré sur l’échantillon reçu ne représente donc pas forcément le déchet tel qu’il arrive au site. L’humidité est mesurée sur place (étuve à 105 °C jusqu’à masse constante, dans un laboratoire local), et le contenant scellé est pesé à l’envoi puis à la réception.'),
  Callout('**PCI à l’état collecté** = PCI sur sec × (1 − H / 100) − 0,02443 × H, en MJ/kg, avec H l’humidité totale en % sur brut. La même relation sert à contrôler la cohérence du bulletin (PCI brut, PCI sec et humidité du laboratoire). Le classeur applique les deux.'),
);

// 05 Laboratoire
add(
  ...Section('05', 'Laboratoire', 'Analyses, chaîne de garde et expédition'),
  P('Le laboratoire est accrédité ISO/IEC 17025 pour les paramètres demandés ; la portée d’accréditation est vérifiée et jointe. Il précise par écrit les méthodes ISO ou EN, les masses, les contenants, les délais de conservation, les conditions de transport, les limites de quantification et les incertitudes.'),
  ...T(['Série', 'Mesures et justificatifs'], [
    ['Chaque lot primaire (21)', 'PCI et PCS sur sec, humidité totale, cendres. Humidité mesurée sur place, sur le sous-échantillon pesé au prélèvement.'],
    ['Caractérisation (selon devis)', 'Matières volatiles, carbone fixe, C, H, N, S, O, chlore et fluor, avec la base (sèche ou brute), les unités et les incertitudes.'],
    ['Contaminants (selon devis)', 'Hg, Cd, Pb, As, Cr, Ni, Cu, Zn et exigences du fournisseur de technologie ou de l’EIES ; bulletin complet joint.'],
    ['Qualité', 'Scellés, blancs de transport, trois doublons sur lots scindés, contrôle de réception, méthodes, résultats signés.'],
  ], [2600, 7000]),
  P('La répartition des analyses entre le pilote et les campagnes saisonnières est arrêtée avec le laboratoire avant la commande. Le pilote donne la priorité au couple PCI et humidité. Toute mesure manquante est justifiée ; elle n’est jamais remplacée par une estimation présentée comme mesurée.'),
  H2('Expédition'),
  P('Si les analyses se font hors de la RDC, l’expédition d’échantillons de déchets demande des autorisations d’exportation et d’importation, et des précautions sanitaires pour la matière organique. Le laboratoire et un transitaire confirment par écrit les pièces exigées et les délais avant le terrain. Un séchage et un broyage faits sur place, avec la perte de masse notée, allègent ces contraintes et la dégradation pendant le transport.'),
  Callout('**Délai.** Les résultats sont attendus en S9 et S10, trois semaines après les derniers prélèvements, expédition comprise. Si l’envoi prend du retard, le rapport présente les humidités locales et signale le PCI comme attendu ; le L0 prévoit un report possible du jalon G1 jusqu’au 28 avril 2027.'),
);

// 06 Statistique
add(
  ...Section('06', 'Statistique', 'Recalcul des effectifs pour les campagnes saisonnières'),
  P('Indicateurs : proportions massiques d’organiques, de plastiques (films et rigides), de fines et d’inertes, et PCI du résidu. Seuls les lots primaires admis et visés comptent ; les contrôles servent à mesurer la répétabilité et ne sont jamais des observations indépendantes.'),
  H2('Formule et valeur de Student'),
  P('n = (t × s / (e × x̄))², avec s l’écart type, x̄ la moyenne, e = 10 % et t la valeur de Student bilatérale à 90 %. La version 0.1 prenait t au nombre de degrés de liberté du pilote, soit 2,92 pour trois lots. Or t dépend de l’effectif que l’on cherche : la pratique consiste à partir de la loi normale (1,645), puis à recalculer t pour l’effectif obtenu jusqu’à stabilité. Le classeur fait trois itérations et affiche aussi la valeur prudente.'),
  ...T(['Coefficient de variation s / x̄', 'n prudent, t à 2 ddl', 'n itératif', 'Lecture'], [
    ['0,2', '35', '13', 'Fraction dominante et stable, par exemple les organiques'],
    ['0,3', '77', '27', 'Cas fréquent pour le PCI'],
    ['0,5', '214', '70', 'Fraction secondaire'],
    ['0,8', '546', '176', 'Fraction mineure et irrégulière (inertes, fines)'],
  ], [2400, 2000, 1600, 3600]),
  Small('Effectifs par strate et par saison pour une précision relative de ±10 % à 90 %. Valeurs d’illustration, calculées pour des coefficients de variation supposés : ce ne sont pas des résultats.'),
  H2('Échelle de la précision'),
  P('Exiger ±10 % dans chaque strate conduit vite à des effectifs que le budget de la T2 ne couvre pas. Les TdR demandent ±10 % sur les fractions déterminantes et sur le PCI, sans préciser l’échelle. Pour le dimensionnement, c’est la moyenne du déchet livré au site qui compte. La feuille Pondération calcule cette moyenne stratifiée, son erreur type et l’effectif total qui donnerait ±10 %, réparti entre strates selon Neyman (plus de lots là où la strate pèse lourd et varie beaucoup). Chaque strate garde au moins le minimum des TdR : 10 tris et 3 composites par saison.'),
  P('Les poids sont la part de chaque strate dans le tonnage qui serait livré au site. Ils viennent des données de production et de collecte, sont sourcés, et ne se déduisent pas de la population seule. Le statisticien choisit l’approche dans la feuille Plan et motive son choix ; le Comité de Suivi valide avant la T2.'),
  H2('Cas où le calcul est suspendu'),
  B('Moins de trois résultats valides, moyenne ou dispersion nulle : la proposition automatique est suspendue.'),
  B('Le statisticien vérifie l’indépendance des lots, les effets de grappe, la stratification, les poids et la non-réponse.'),
);

// 07 Transfert vers le L1
add(
  ...Section('07', 'Suites', 'Campagnes saisonnières et report vers le L1'),
  H2('Minimums des TdR V4.2 (§ 9.3)'),
  ...T(['Mesure', 'Par saison', 'Deux saisons, hors pilote'], [
    ['Ménages S1, S2, S3 et S7', '50 par strate, huit jours consécutifs, premier jour exclu', '400 ménages-campagnes'],
    ['Marchés et activités S4 et S5', '15 producteurs par strate, sept jours', '60 producteurs-campagnes'],
    ['Camions S6', '14 jours consécutifs par site principal', '28 jours par site'],
    ['Tris d’au moins 100 kg', '10 par strate, plus au moins 7 contrôles', '140 tris et au moins 14 contrôles'],
    ['Composites', '3 par strate, plus au moins 3 doublons', '42 composites et au moins 6 doublons'],
    ['Essai de traitement', '1 mélange résiduel représentatif', '2 essais'],
  ], [2900, 4000, 2700]),
  Small('Les doublons dépassent les 10 % demandés par les TdR. Ces minimums ne prouvent pas la représentativité.'),
  H2('Correspondance avec le modèle de préfaisabilité'),
  P('Les cellules citées sont celles de la feuille Entrées du modèle L1 v0.2, colonne D (scénario B, 16 MW). Aucune valeur n’y est reportée avant le visa du statisticien et du Directeur d’étude.'),
  ...T(['Cellule', 'Hypothèse L1', 'Mesure du pilote', 'Règle de report'], [
    ['D3', 'PCI du résidu : 7 MJ/kg', 'PCI à l’état collecté, lots admis', 'Moyenne pondérée par la masse de résidu ; moyenne de la ville après pondération des strates'],
    ['D6', 'Part envoyée en conversion : 55 %', 'Somme des résidus sur somme des entrées', 'Rapport des sommes, pas moyenne des rapports ; à confirmer par les essais de procédé'],
    ['D7', 'Matière vendue : 5 %', 'Matières récupérées et ventes justifiées', 'Seules les ventes prouvées comptent'],
    ['D8', 'Cendres et résidus : 22 %', 'Cendres du résidu au laboratoire', 'Indication seulement : le taux réel dépend du procédé et d’une garantie du fournisseur'],
    ['D10', 'Collecte : 0 EUR/t', 'Payeur et coût par ticket', 'Le zéro ne prouve pas une gratuité ; l’article 8 du protocole reste à interpréter'],
    ['D11 à D13', '60 km aller, 1,82 EUR/km, 20 t', 'Distances, charges utiles, coût aller-retour', 'Documenter séparément ; exclure Kin la Belle sans accord écrit'],
  ], [1100, 2300, 2700, 3500]),
  H2('Contrôle de dimension'),
  P('16 × 8 760 × 0,85 × 3,6 ÷ (7 × 0,20 × 0,55) ≈ 557 000 t/an de déchets reçus pour 16 MW. La feuille Synthèse refait ce calcul avec le PCI et la fraction résiduelle mesurés, rendement et disponibilité inchangés. Ce chiffre indique un ordre de grandeur ; il ne devient un résultat qu’après la pondération et le visa.'),
);

// 08 Fiche A
const fieldsA = [
  ['Code terrain', '', 'Créneau', ''], ['Commune', '', 'Strate', ''], ['Date', '', 'Heures de début et de fin du tri', ''],
  ['GPS WGS84', '', 'Adresse (sans numéro de porte)', ''], ['Photo datée', '', 'Ticket et circuit', ''],
  ['Producteur codé', '', 'Ménages contributeurs', ''], ['Mode de collecte', '', 'Accord oral noté', '☐ Oui   ☐ Non'],
  ['Météo J et J-1', '', 'Stockage avant tri (h)', ''], ['Lot scindé', '☐ Non   ☐ Parent   ☐ Contrôle', 'Créneau associé', ''],
  ['Balance n°', '', 'Contrôle du jour', '☐ OK'], ['Brut kg', '', 'Tare kg', ''], ['Net kg', '', 'Maille des fines (mm)', ''],
];
add(
  ...Section('08', 'Fiche A', 'Pesée et tri de composition'),
  ...Form(fieldsA),
  ...T(['Catégorie', 'Masse kg', 'Catégorie', 'Masse kg'], [
    ['Organiques', '', 'Papier et carton', ''], ['Films plastiques', '', 'Plastiques rigides', ''], ['Textiles', '', 'Bois', ''],
    ['Verre', '', 'Métaux', ''], ['Inertes', '', 'Fines', ''], ['Dangereux ménagers', '', 'Refus (pesés)', ''],
    ['Somme des catégories', '', 'Écart avec le net (%)', ''],
  ], [2600, 2200, 2600, 2200]),
  H2('Préparation et destinations'),
  ...Form([
    ['Règle de préparation', '', 'Résidu préparé kg', ''], ['Matières récupérées kg', '', 'Refus vers exutoire kg', ''],
    ['Autres flux kg', '', 'Justification', ''], ['Échantillon labo n°', '', 'Masse kg et scellé', ''],
    ['Humidité : contenant n°', '', 'Masse humide kg', ''], ['Réserve et correction', '', 'Décision', '☐ Admis  ☐ À reprendre  ☐ Exclu'],
    ['Trieur et signature', '', 'Superviseur et visa', ''],
  ]),
);

// 09 Fiche B
add(
  ...Section('09', 'Fiche B', 'Chaîne de garde et analyses'),
  ...Form([
    ['Code terrain', '', 'Identifiant laboratoire', ''], ['Type', '☐ Primaire  ☐ Doublon', 'Parent', ''],
    ['Matrice', '', 'Contenant et scellé', ''], ['Masse à l’envoi kg', '', 'Masse à la réception kg', ''],
    ['Conditions de conservation', '', 'Bordereau et autorisations', ''],
  ]),
  ...T(['Opération', 'Date et heure', 'Nom et organisme', 'État et signature'], [
    ['Prélèvement', '', '', ''], ['Préparation sur place', '', '', ''], ['Remise au transporteur', '', '', ''],
    ['Réception au laboratoire', '', '', ''], ['Ouverture', '', '', ''],
  ], [2400, 2000, 2800, 2400]),
  ...T(['Mesure', 'Sur brut', 'Sur sec', 'Unité, base et incertitude'], [
    ['Humidité sur place', '', '', '% sur brut'], ['Humidité laboratoire', '', '', '% sur brut'], ['PCI', '', '', 'MJ/kg'],
    ['PCS', '', '', 'MJ/kg'], ['Cendres', '', '', '% sur sec'],
  ], [2400, 2000, 2000, 3200]),
  ...Form([
    ['Laboratoire et portée vérifiée', '', 'Méthodes', ''], ['Réserve de réception', '', 'Écart avec le contrôle', ''],
    ['Visa du laboratoire', '', 'Visa du superviseur', ''],
  ]),
);

// 10 Rapport de campagne
add(
  ...Section('10', 'Rapport de campagne', 'Cadre à compléter après le terrain'),
  ...Form([
    ['Dates et saison', '', 'Responsable', ''], ['Autorisations', '', 'Sites couverts', ''],
    ['Écarts au plan approuvé', '', 'Incidence sur les résultats', ''],
  ]),
  ...T(['Rubrique', 'Résultats à reporter après contrôle', 'Référence ou visa'], [
    ['Couverture', 'Lots prévus, réalisés, remplacés, exclus et admis par strate (feuille Synthèse)', ''],
    ['Qualité', 'Balances, bilans massiques, contrôles sur lots scindés, chaînes de garde, cohérence des bulletins, incidents', ''],
    ['Gisement', 'Tickets rapprochés et admissibles, exclusions, coûts de trajet, payeurs ; limite d’un échantillon de tickets', ''],
    ['Composition', 'Moyennes et dispersions par strate, fraction résiduelle, écarts avec le L1', ''],
    ['Énergie', 'PCI à l’état collecté, humidité, perte d’eau en transit, plage observée, incidence sur les 16 MW', ''],
    ['Statistique', '35 calculs (7 strates et 5 indicateurs), approche strate et approche ville, effectifs retenus, contrôles', ''],
    ['Logistique', 'Temps passé par lot, rendement des équipes, coût réel du pilote, délais du laboratoire', ''],
  ], [1700, 6200, 1700]),
  H2('Avis indépendant et décision au jalon G1'),
  P('Pièces jointes : données brutes autorisées, fiches signées, photographies, bulletins, classeur visé, revue croisée N2, avis N3, réserves et réponses. Une mesure critique absente entraîne une réserve et une sensibilité explicites.'),
  ...Form([
    ['Avis motivé du statisticien', '', 'Approche retenue', '☐ Strate  ☐ Ville  ☐ Autre'],
    ['Effectifs par strate', '', 'Calendrier des deux saisons', ''],
    ['Décision', '☐ Plan approuvé  ☐ Pilote complémentaire  ☐ Report', 'Conditions et délais', ''],
    ['Statisticien indépendant', '', 'Directeur d’étude', ''], ['Comité de Suivi', '', 'Date et référence du PV', ''],
  ]),
);

k.save(k.build(C, { title: 'Kia Mona II, livrable L2, protocole de terrain de la campagne pilote, version 0.3', description: 'Protocole de terrain' }), OUT);
