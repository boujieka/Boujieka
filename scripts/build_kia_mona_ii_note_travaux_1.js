// Note de travaux n° 1 au gabarit des livrables de l'étude.
const fs = require('fs');
const path = require('path');
const { Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun } = require('docx');
const { createKit, NAVY, TEAL } = require('./gabarit_vipro');
const k = createKit({ code: 'NT1', dateShort: '17 DÉC. 2026', status: 'DOCUMENT DE TRAVAIL INTERNE' });
const ROOT = path.resolve(__dirname, '..');
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));
const lst = () => k.list();
const P = (t, o = {}) => k.P(t, o);
const Note = t => [k.Callout(t), k.Gap(120)];
const H2 = t => k.H2(t);
const B = t => k.B(t);
const N = (t, ref) => k.N(t, ref);
const T = (h, r, w, o) => k.T(h, r, w, o);
const BR = () => k.Gap(0);
const LABELS = { 1: 'Synthèse', 2: 'Volet V1', 3: 'Volet V2', 4: 'Volet V3', 5: 'Volet V4', 6: 'Suite de la tranche T1' };
const H1 = t => {
  const m = t.match(/^(\d+)\. (.*)$/);
  return [k.Eyebrow(m[1].padStart(2, '0'), LABELS[+m[1]]), new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { after: 160 }, children: [
    new TextRun({ text: m[1] + '   ', font: 'Calibri', size: 44, bold: true, color: TEAL }),
    new TextRun({ text: m[2], font: 'Calibri', size: 44, bold: true, color: NAVY })] })];
};

// ---------- Couverture
add(
  k.Eyebrow('NT1', 'Tranche T1  •  Travaux sur sources publiques', false),
  k.Title('Note de travaux n° 1'),
  k.Subtitle('Premiers enseignements des sources publiques : cadre juridique, gisement de déchets, site de Maluku et technologie'),
  k.Small('Grand Projet Kinshasa Kia Mona, commune de Maluku'),
  k.Small('Ville de Kinshasa  •  République démocratique du Congo'),
  k.Gap(120),
  ...T(['Rubrique', 'Information'], [
    ['Date', '17 décembre 2026'],
    ['Statut', 'Document de travail interne à VIPRO S.A, avant toute donnée du CSSPEVK et tout travail de terrain'],
    ['Volets couverts', 'V1 cadre juridique, V2 gisement, V3 site et cartographie, V4 technologie'],
    ['Notes détaillées', 'Dossier etudes/kia-mona-ii/reports, avec la liste complète des sources consultées'],
    ['Fiabilité', 'A : texte ou mesure officiels consultés ; B : source secondaire sérieuse et datée ; C : non vérifié ou déclaration commerciale'],
  ], [2400, 7200]),
  BR(),
);

// ---------- Synthèse
const s1 = lst();
add(
  H1('1. Ce qu’il faut retenir'),
  P('Ces premiers travaux ne remettent pas en cause l’intérêt du projet : Kinshasa produit beaucoup de déchets, presque tous déversés ou brûlés, et un poste électrique de 220 kV existe à Maluku. Ils font en revanche apparaître, dès le départ, trois points qui peuvent faire échouer le projet tel qu’il est écrit dans le protocole. Mieux vaut les traiter maintenant, pendant la tranche T1, que les découvrir au jalon G3.'),
  N('**Le payeur n’a pas de base juridique visible.** Aucun texte consulté ne fait du CSSPEVK un acheteur d’électricité ni le titulaire du gisement de déchets. La loi réserve la vente aux distributeurs et aux grands comptes, et les déchets relèvent de la Régie provinciale (REGEDEK). C’est le motif d’arrêt X6.', s1),
  N('**La technologie annoncée n’est pas une centrale.** Le seul « Biodrum » documenté publiquement est un tambour espagnol qui sèche et prépare les déchets. Il faut une chaudière et une turbine derrière lui. Aucune référence de 16 MW électriques sur ordures ménagères n’a été trouvée chez les partenaires cités, et l’un d’eux, Biocrude Technologies, déclare n’avoir jamais réalisé de chiffre d’affaires. C’est le motif d’arrêt X5.', s1),
  N('**Le pouvoir calorifique des déchets de Kinshasa n’a jamais été mesuré.** Les déchets sont organiques à environ 65 % et très humides. Les prêteurs exigent au moins 7 MJ/kg en moyenne, et le tri des plastiques fait baisser cette valeur. Seule la campagne de mesure tranchera. C’est le motif d’arrêt X2.', s1),
  P('Deux éléments nouveaux modifient aussi le cadre. Le Gouvernement central est désormais seul compétent pour accorder une concession de production de 5 MW et plus, par appel d’offres ou par entente directe après délibération en Conseil des ministres. Et la Banque mondiale a approuvé en avril 2026 un programme de 250 millions de dollars pour les déchets de Kinshasa, « Kin la Belle », avec lequel le projet devra se coordonner.'),
);

// ---------- V1
add(
  H1('2. Cadre juridique (volet V1)'),
  H2('2.1 Textes cités par le protocole'),
  ...T(['Texte cité', 'Constat', 'Niveau'], [
    ['Loi n° 14/011 du 17 juin 2014 sur l’électricité', 'En vigueur, mais modifiée par la loi n° 18/031 du 13 décembre 2018 et par l’ordonnance-loi n° 25/025 du 5 février 2025, que le protocole ne cite pas', 'A'],
    ['« Loi n° 14/010 de 2014 » modifiant le Code des investissements', 'Introuvable. Le Code de 2002 reste en vigueur ; une révision est en préparation', 'A pour le Code, C pour la modification'],
    ['Décret n° 23/35 du 10 octobre 2023 (CSSPEVK), modifié le 30 mars 2026', 'Existe. Le CSSPEVK y est une structure technique placée sous l’autorité du Premier ministre ; sa personnalité juridique n’est pas confirmée', 'B'],
    ['Décret n° 23/122 du 2 décembre 2023', 'Existence et date confirmées par le sommaire du Journal officiel', 'A'],
    ['Arrêté n° 043/CAB-MIN/RHE/ASM/2026', 'Introuvable ; copie à demander au CSSPEVK', 'C'],
  ], [3200, 5000, 1400]),
  H2('2.2 Ce que disent les textes en vigueur'),
  P('**Le titre de production.** Depuis l’ordonnance-loi de 2025, la concession de production est accordée par le Gouvernement central pour toute puissance égale ou supérieure à 5 MW (article 47 modifié, texte lu au Journal officiel du 24 février 2025). L’attribution se fait par appel d’offres, ou par entente directe « pour des raisons stratégiques et de souveraineté » après délibération en Conseil des ministres (article 39 modifié). Le protocole ne vaut donc pas titre. Le concessionnaire doit en outre réserver au moins 10 % de sa production à la population locale (article 54 modifié).'),
  P('**L’acheteur.** Les producteurs indépendants vendent aux distributeurs et aux grands comptes ; les tarifs sont fixés par arrêté interministériel sur proposition de l’Autorité de régulation (ARE). Rien ne désigne le CSSPEVK comme acheteur.'),
  P('**Les partenariats public-privé.** La loi n° 18/016 du 9 juillet 2018 impose une programmation budgétaire avant tout engagement de paiement public. Si l’autorité donne suite à une offre spontanée, elle lance un appel d’offres et indemnise l’auteur de ses frais : le droit de premier refus de l’article 15 du protocole n’en protège donc qu’une partie.'),
  P('**L’étude d’impact.** Le décret n° 14/019 du 2 août 2014 vise expressément les centrales thermiques et les unités de traitement des déchets. Il confie l’étude à un **bureau agréé**, aux frais du promoteur ; l’ACE dispose de trois mois pour l’examiner, faute de quoi le certificat est réputé acquis. Le budget et l’équipe devront intégrer ce bureau agréé.'),
  P('**Les déchets et le foncier.** La gestion des déchets relève de la REGEDEK, établissement provincial créé en 2025 selon la presse, dont le texte de création reste introuvable. Un périmètre de 43 159 ha à Maluku a été déclaré d’utilité publique par arrêtés du 20 avril 2026 (niveau B).'),
  P('Neuf questions précises ont été préparées pour l’avocat congolais chargé de l’avis juridique ; la première porte sur la personnalité juridique et le budget du CSSPEVK.'),
);

// ---------- V2
add(
  H1('3. Gisement de déchets (volet V2)'),
  P('Aucune pesée à l’échelle de la ville n’a jamais été publiée : tous les totaux disponibles multiplient une population par un ratio par habitant. Les ratios trouvés vont de 0,46 kg par habitant et par jour (moyenne d’Afrique subsaharienne) à 0,75 (étude ONUDI de 2018), avec une seule pesée récente de 0,64 dans le district de Lukunga, sur trois jours et pour les seuls ménages.'),
  ...T(['Grandeur', 'Valeur retenue pour l’instant', 'Source principale', 'Niveau'], [
    ['Production de Kinshasa', '7 800 à 12 750 t/j (2,9 à 4,7 Mt/an)', 'Calcul : plus de 17 millions d’habitants × 0,46 à 0,75 kg', 'B'],
    ['Repère le plus récent', 'Environ 12 000 t/j, dont 98 % déversés ou brûlés', 'Banque mondiale, communiqué du 28 avril 2026 (vérifié)', 'B'],
    ['Part organique', 'Environ 65 %', 'Données JICA et ONUDI, méthode non publiée', 'B'],
    ['Plastiques', '14 à 15 %', 'Idem', 'B'],
    ['Humidité', '60 à 70 %', 'Fiche ONU-Habitat, méthode non publiée', 'B'],
    ['Pouvoir calorifique inférieur (PCI)', 'Aucune mesure publiée', 'Repère : 10,1 MJ/kg mesuré à Harare', 'Non disponible'],
    ['Tonnage arrivant au site contrôlé de Mpasa', '22 100 t/an en 2018, soit environ 60 t/j', 'Projet ONUDI et FEM', 'B'],
  ], [2600, 2800, 3200, 1000]),
  P('**Le protocole.** Ses deux chiffres reposent sur des ratios différents : 4 millions de tonnes par an supposent 0,64 kg par habitant et par jour ; 7 000 à 9 000 tonnes par jour supposent 0,41 à 0,53 kg. L’affirmation « moins de 5 % collectés et traités » n’est exacte que si elle désigne l’élimination en site contrôlé ; la collecte elle-même est estimée entre 6 et 25 % selon les sources.'),
  P('**Ce qu’il faut pour 16 MW.** À titre d’illustration, une unité de 16 MW nets demanderait entre 550 et 1 150 tonnes par jour de fraction résiduelle, selon que le PCI se situe à 10 ou à 6 MJ/kg et le rendement à 25 ou à 20 %. C’est 5 à 14 % du gisement total, mais un multiple de ce qui atteint aujourd’hui un site autorisé. Pour 32 MW, il faudrait 1 100 à 2 300 tonnes par jour.'),
  P('**Le point critique.** Plus le tri récupère de plastiques, plus le résidu destiné à l’énergie se rapproche du seuil de 6 MJ/kg. Le recyclage et la production d’électricité se disputent donc une partie de la même ressource. L’unité de Reppie à Addis-Abeba, conçue pour 25 MW, traite moins de la moitié des déchets prévus pour cette raison (rapport d’une organisation opposée à l’incinération, à recouper).'),
  P('**Le programme Kin la Belle** de la Banque mondiale (250 millions de dollars, approuvé en avril 2026) vise la collecte pour trois millions d’habitants dans sa première phase. Il peut devenir une source d’approvisionnement ou un concurrent pour le même gisement : un contact avec l’équipe du programme et avec la REGEDEK est nécessaire dès la tranche T1.'),
);

// ---------- V3
const mapBuf = fs.readFileSync(path.join(ROOT, 'etudes/kia-mona-ii/gis/carte_maluku_osm.png'));
add(
  H1('4. Site et cartographie de Maluku (volet V3)'),
  P('**Le périmètre de Kinshasa Kia Mona n’est publié nulle part** : aucune carte, aucune coordonnée, et des superficies qui varient selon les sources (43 300 ha sur le site du CSSPEVK, plus de 43 000 ha dans l’arrêté foncier d’avril 2026, 48 600 ha en 2024). Le plan de masse officiel doit être demandé au CSSPEVK : sans lui, aucun site ne peut être positionné avec certitude.'),
  P('**Le raccordement.** Un bulletin de la SNEL d’octobre 2025 confirme un poste de 220 kV à Maluku, équipé de deux transformateurs de 75 MVA, relié à Kimwenza et à Kimbanseke. C’est le seul poste de transport cartographié dans la commune. La ligne à courant continu Inga-Kolwezi qui traverse la commune ne permet pas de raccordement : elle constitue une servitude.'),
  P('**La distance aux déchets.** Par la route, Maluku se trouve à environ 77 km de la Gombe et à 55 à 62 km des communes très peuplées de l’est (Masina, Kimbanseke, N’djili). Le coût du transport des déchets pèsera lourd dans l’économie du projet ; une station de transfert intermédiaire sera probablement nécessaire.'),
  P('**Les contraintes.** Les aires protégées de Bombo-Lumene et le parc de la vallée de la N’sele couvrent environ 30 % de la commune, surtout au sud. Un aérodrome se trouve à 2,6 km du poste électrique, ce qui interdit d’y implanter une activité qui attire les oiseaux. Les vallées et les berges du fleuve sont à traiter comme inondables jusqu’à preuve du contraire.'),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new ImageRun({ type: 'png', data: mapBuf, transformation: { width: 500, height: Math.round(500 * 1430 / 1690) }, altText: { title: 'Carte de Maluku', description: 'Réseau électrique, routes, eau et aires protégées de la commune de Maluku', name: 'carte' } })] }),
  Note('Carte établie à partir d’OpenStreetMap, extraction du 17 décembre 2026. Données © contributeurs OpenStreetMap, ODbL. Données contributives et probablement incomplètes, non validées par la SNEL.'),
  P('Cinq zones de recherche sont proposées pour la présélection d’au moins huit sites : les abords du poste 220 kV et de la zone économique spéciale, deux tronçons de la route nationale 1 longés par la ligne vers Bandundu, le secteur de Kingakati et la zone industrielle du plan du CSSPEVK, dès que ce plan sera communiqué.'),
);

// ---------- V4
add(
  H1('5. Technologie (volet V4)'),
  ...T(['Acteur', 'Ce qui est établi', 'Niveau'], [
    ['Biodrum', 'Tambour rotatif de prétraitement de Masias Recycling (aujourd’hui Bianna, Espagne) : séchage biologique et préparation de combustible, 23 à 130 t/j par tambour. Ne produit pas d’électricité. Aucune référence ni évaluation indépendante publiées. Aucun lien public avec VIPRO, Vyncke ou Biocrude', 'C'],
    ['Vyncke (Belgique)', 'Chaudières et cogénération au combustible issu de déchets, jusqu’à 8,5 MW électriques selon ses propres publications. Aucune référence de 16 MW sur ordures ménagères, aucune en Afrique subsaharienne', 'C'],
    ['Biocrude Technologies', 'Comptes déposés à l’autorité boursière américaine : aucun chiffre d’affaires d’exploitation depuis sa création, 9 764 258 dollars de pertes cumulées au 30 septembre 2026 et un doute substantiel sur sa continuité d’exploitation (rapport du 12 novembre 2026, vérifié). Aucune installation en service ; projet de Moroni annoncé en 2016 et non réalisé', 'A'],
    ['VIPRO', 'Le site de la société la présente comme congolaise, sans référence industrielle ni fournisseur nommé', 'C'],
  ], [1800, 6800, 1000]),
  P('**Ce qu’exigent les prêteurs.** Les guides de la Banque mondiale (1999 et 2018) et de l’ISWA (2013) demandent une technologie éprouvée, avec de nombreuses installations de référence en exploitation depuis plusieurs années, un PCI d’au moins 7 MJ/kg en moyenne et jamais inférieur à 6, un gisement combustible d’au moins 100 000 tonnes par an et des données d’exploitation sur plusieurs mois de fonctionnement continu. La Banque mondiale classe la pyrolyse et la gazéification parmi les technologies émergentes non démontrées à grande échelle sur ordures ménagères.'),
  P('**Conséquence.** En l’état des sources publiques, la configuration annoncée ne satisfait pas le critère de bancabilité B2 (technologie éprouvée). Il faut obtenir du fournisseur un dossier complet (dix questions préparées) et étudier dès maintenant, comme le prévoient les TdR, une variante de référence éprouvée : préparation de combustible suivie d’une chaudière à grille ou à lit fluidisé de fournisseur ayant des références en déchets municipaux.'),
);

// ---------- Actions
add(
  H1('6. Actions proposées pour la suite de la tranche T1'),
  ...T(['N°', 'Action', 'Motif', 'Échéance proposée'], [
    ['1', 'Confier l’avis juridique avec les neuf questions préparées, en priorité la capacité du CSSPEVK à acheter et à payer', 'Motif d’arrêt X6', 'Janvier 2027'],
    ['2', 'Demander au fournisseur de technologie le dossier complet (dix questions), et aux partenaires leurs états financiers', 'Motif d’arrêt X5', 'Janvier 2027'],
    ['3', 'Prendre contact avec la REGEDEK et l’équipe du programme Kin la Belle', 'Gisement, approvisionnement, coordination', 'Janvier à février 2027'],
    ['4', 'Demander au CSSPEVK le plan de masse de Kinshasa Kia Mona, l’arrêté n° 043/2026 et le texte de l’arrêté foncier', 'Présélection des sites', 'Premier Comité de Suivi'],
    ['5', 'Demander à la SNEL la capacité disponible du poste 220 kV de Maluku', 'Raccordement', 'Février 2027'],
    ['6', 'Ajouter un bureau d’études agréé pour l’étude d’impact et mettre à jour le budget', 'Décret n° 14/019, article 21', 'Avant G1'],
    ['7', 'Ajuster le protocole par avenant ou par lettre : références juridiques, acheteur, fournisseur de déchets', 'Écarts relevés', 'À discuter en Comité de Suivi'],
    ['8', 'Préparer la campagne pilote de mars 2027 avec mesure du PCI sur le résidu après tri', 'Motif d’arrêt X2', 'Février 2027'],
  ], [500, 4800, 2400, 1900]),
  Note('Ces constats reposent uniquement sur des sources publiques consultées le 17 décembre 2026. Les points marqués B ou C restent à confirmer par les documents officiels, les mesures de terrain ou les fournisseurs.'),
);
k.save(k.build(C, { title: 'Kia Mona II, note de travaux n° 1', description: 'Premiers enseignements des sources publiques' }), process.argv[2] || 'docs/Kia_Mona_II_Note_Travaux_01.docx');
