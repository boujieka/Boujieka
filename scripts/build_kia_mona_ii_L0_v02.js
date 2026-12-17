const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel,
  AlignmentType, WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak,
  Header, Footer, PageNumber,
} = require('docx');

const FONT = 'Arial';
const W = 9638;
const ACCENT = '1F5B4F';
const LIGHT = 'E3EEEA';
const GREY = 'F2F2F2';

function runs(text, opts = {}) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map(p => p.startsWith('**')
    ? new TextRun({ text: p.slice(2, -2), bold: true, font: FONT, size: opts.size || 20, color: opts.color })
    : new TextRun({ text: p, font: FONT, size: opts.size || 20, italics: opts.italics, color: opts.color, bold: opts.bold }));
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o), spacing: { after: 120, line: 276 }, alignment: o.align || AlignmentType.JUSTIFIED });
const Note = t => new Paragraph({ children: runs(t, { italics: true, size: 18, color: '404040' }), spacing: { after: 120 },
  border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 6 } }, indent: { left: 200 } });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t })] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] });
const B = t => new Paragraph({ numbering: { reference: 'bul', level: 0 }, children: runs(t), spacing: { after: 60 } });
let numCount = 0;
const numRefs = [];
const newList = () => { const r = 'n' + (++numCount); numRefs.push(r); return r; };
const N = (t, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { after: 60 } });
const BR = () => new Paragraph({ children: [new PageBreak()] });
const R = (t, align = AlignmentType.LEFT) => new Paragraph({ children: runs(t), alignment: align, spacing: { after: 40 } });
const Blank = () => new Paragraph({ children: [], spacing: { after: 120 } });

const border = { style: BorderStyle.SINGLE, size: 4, color: 'A6A6A6' };
const borders = { top: border, bottom: border, left: border, right: border };
function T(header, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const cw = widths.map(w => Math.floor(w * W / total));
  cw[cw.length - 1] += W - cw.reduce((a, b) => a + b, 0);
  const mk = (txt, i, head, shade) => new TableCell({
    width: { size: cw[i], type: WidthType.DXA }, borders,
    shading: head ? { fill: ACCENT, type: ShadingType.CLEAR, color: 'auto' } : (shade ? { fill: shade, type: ShadingType.CLEAR, color: 'auto' } : undefined),
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: String(txt).split('\n').map(line => new Paragraph({ children: runs(line, { size: 17, color: head ? 'FFFFFF' : undefined, bold: head }), spacing: { after: 20 } })),
  });
  const trs = [new TableRow({ tableHeader: true, children: header.map((h, i) => mk(h, i, true)) })];
  rows.forEach((r, ri) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => mk(c, i, false, ri % 2 ? GREY : undefined)) })));
  return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: trs }), Blank()];
}

const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));
const lst = () => newList();

// ---------- Couverture
add(
  new Paragraph({ spacing: { before: 1200, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Tranche ferme T1, jalon G0', font: FONT, size: 22, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'LIVRABLE L0', font: FONT, size: 24, bold: true, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'Rapport de démarrage', font: FONT, size: 44, bold: true, color: ACCENT })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'Gestion intégrée des déchets municipaux et valorisation énergétique', font: FONT, size: 26 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 700 }, children: [new TextRun({ text: 'Grand Projet Kinshasa Kia Mona, commune de Maluku, Ville de Kinshasa', font: FONT, size: 22 })] }),
  ...T(['Rubrique', 'Information'], [
    ['Livrable', 'L0 : plan de travail et dispositifs de contrôle'],
    ['Version', '0.2 du 17 décembre 2026, soumise à discussion'],
    ['Destinataires', 'Comité d’investissement de VIPRO S.A et Comité de Suivi CSSPEVK-VIPRO S.A'],
    ['Base', 'TdR V3.0 du 13 novembre 2026 ; dossier de démarrage et note de travaux n° 1 du 17 décembre 2026. La version 0.1 se référait à une V4.0 des TdR qui n’a pas été communiquée : à réconcilier avant G0.'],
    ['Direction d’étude', 'Tranche T1 votée. Nom du Directeur d’étude à inscrire : ........................................'],
    ['Classeur associé', 'Kia_Mona_II_L0_Registres_v0.2.xlsx (registre unique de l’étude)'],
    ['Diffusion', 'Restreinte aux Parties et aux intervenants autorisés'],
  ], [2400, 7200]),
  BR(),
);

// ---------- 1. Synthèse
const s1 = lst();
add(
  H1('1. Synthèse décisionnelle'),
  P('**Objet.** Arrêter le périmètre de recherche, organiser l’accès aux données et décider au jalon G0 si les conditions de lancement de la préfaisabilité sont réunies. La tranche T1 est votée ; ce rapport en organise l’exécution.'),
  P('**Ce que l’on sait déjà.** Les travaux sur sources publiques (note de travaux n° 1) ont fait apparaître trois motifs d’arrêt possibles. Le plan de travail est construit pour les traiter en premier, parce qu’ils peuvent rendre inutile une partie des dépenses suivantes :'),
  N('**Le payeur (X6).** Aucun texte consulté ne fait du CSSPEVK un acheteur d’électricité ni le titulaire du gisement de déchets.', s1),
  N('**La technologie (X5).** Le seul « Biodrum » documenté publiquement est un équipement de prétraitement, sans production d’électricité ; aucune référence de 16 MW sur ordures ménagères n’a été trouvée chez les partenaires cités.', s1),
  N('**Le pouvoir calorifique (X2).** Il n’a jamais été mesuré à Kinshasa, pour des déchets organiques à environ 65 % et très humides.', s1),
  P('**Recommandation au Comité.** Lancer dès la première semaine les démarches à long délai (avocat, fournisseur, ACE, SNEL, REGEDEK, Banque mondiale), tenir G0 la semaine du 25 janvier 2027, et réserver la campagne pilote à l’obtention des autorisations d’accès.'),
  ...T(['Décision à prendre', 'Pièce attendue', 'Échéance', 'Pilote'], [
    ['Nommer le Directeur d’étude et les points focaux', 'Lettres de désignation', 'S1 (8 janvier 2027)', 'Parties'],
    ['Délimiter la recherche de sites', 'Plan directeur daté et polygone numérique du CSSPEVK', 'S2', 'CSSPEVK'],
    ['Acter le choix d’implantation dans Kia Mona et sa variante de comparaison', 'Relevé de décision du Comité de Suivi', 'G0', 'Comité de Suivi'],
    ['Autoriser la collecte de terrain', 'Accords d’accès, assurance, consignes locales', 'S3', 'Directeur d’étude'],
    ['Cadrer l’étude d’impact', 'Réponse écrite de l’ACE ; choix du bureau agréé', 'S3 puis G0', 'Référent environnement'],
    ['Sécuriser les échanges', 'Accord écrit des Parties sur les outils et les droits de diffusion', 'G0', 'VIPRO S.A et Parties'],
  ], [3000, 3300, 1500, 1800]),
);

// ---------- 2. Changements
add(
  H1('2. Ce qui change par rapport à la version 0.1'),
  ...T(['N°', 'Constat sur la version 0.1', 'Correction apportée'], [
    ['1', 'Les trois motifs d’arrêt déjà apparus n’étaient pas priorisés ; le payeur était un risque « à évaluer »', 'Ils deviennent l’axe du plan de travail et de L1 ; criticité élevée au registre des risques'],
    ['2', 'L’auteur de l’étude d’impact restait « à confirmer »', 'Le décret n° 14/019 (art. 21) impose un bureau agréé : consultation dès S2, coût à chiffrer sur devis'],
    ['3', 'Le titre de production n’était pas abordé', 'La concession relève du Gouvernement central à partir de 5 MW (ordonnance-loi n° 25/025) : question inscrite au diagnostic juridique'],
    ['4', 'L’implantation exclusive dans Kia Mona était présentée comme une hypothèse', 'Elle devient une décision à acter, avec une variante de comparaison pour le coût du transport'],
    ['5', 'Les démarches à long délai démarraient en S5 ou S6', 'Elles partent en S1'],
    ['6', 'La campagne pilote ne ciblait pas le pouvoir calorifique', 'Mesure du pouvoir calorifique du résidu après tri en priorité ; logistique du laboratoire préparée en S3'],
    ['7', 'Le classeur était vide et doublait le registre de l’étude', 'Classeur unique prérempli : 25 variables sourcées, budget de T1 détaillé, décisions et observations'],
  ], [500, 4300, 4800]),
  P('Le calendrier est désormais daté, et les éléments de contexte connus (poste 220 kV de Maluku, distance aux communes productrices, aires protégées, programme Kin la Belle) sont intégrés.'),
);

// ---------- 3. Périmètre
add(
  H1('3. Périmètre et stratégie d’implantation'),
  P('Le CSSPEVK présente un périmètre urbain d’environ 43 300 ha à Maluku ; un arrêté foncier du 20 avril 2026 déclare d’utilité publique un peu plus de 43 000 ha. Aucune carte de ces limites n’est publiée. Cette superficie décrit le projet urbain dans son ensemble : la surface utile de l’installation reste à déterminer, et la localisation dans Kia Mona ne confère aucun droit sur une parcelle.'),
  ...T(['Échelle', 'Délimitation retenue', 'Analyse à conduire'], [
    ['Implantation', 'À l’intérieur de Kinshasa Kia Mona, sous réserve de la décision du Comité de Suivi', 'Croiser zonage, parcellaire, occupations, droits, relief et drainage'],
    ['Variante de comparaison', 'Une implantation ou une station de transfert plus proche des communes productrices (secteur de Mpasa, par exemple)', 'Comparer le coût complet livré par tonne ; le protocole autorise « toute autre localisation convenue »'],
    ['Approvisionnement', 'Maluku et communes de Kinshasa accessibles à un coût raisonnable', 'Tonnages livrables, rotations, saisonnalité, transfert'],
    ['Raccordement', 'Corridors vers le poste 220 kV de Maluku', 'Capacité disponible sur les deux transformateurs de 75 MVA, servitudes'],
  ], [2000, 3900, 3700]),
  P('**Éléments connus à intégrer** (sources publiques, à confirmer) : Maluku est à environ 77 km de la Gombe et à 55 à 62 km de Masina, Kimbanseke et N’djili par la route ; le seul poste de transport cartographié dans la commune est le poste 220 kV de Maluku ; les aires protégées de Bombo-Lumene et de la vallée de la N’sele couvrent environ 30 % de la commune ; un aérodrome se trouve à 2,6 km du poste.'),
  P('**Méthode de présélection.** Obtenir le fichier géoréférencé officiel et contrôler sa projection ; délimiter au moins huit emprises candidates dans les cinq zones de recherche identifiées ; écarter les incompatibilités établies (aires protégées et zone tampon, zones inondables, servitudes des lignes, abords de l’aérodrome, habitat futur, captages du réseau d’eau prévu à Maluku) ; remettre à G1 les fiches, la carte et la grille ; reconnaître au moins trois emprises en T2 et présenter à G2 un site préférentiel et un site de repli.'),
);

// ---------- 4. Pilotage
add(
  H1('4. Organisation et décisions à instruire'),
  P('Le Comité d’investissement approuve les engagements financiers. Le Comité de Suivi examine les résultats et arbitre entre les Parties. Le Directeur d’étude tient le planning, prépare les décisions, signe les livrables et organise les contrôles indépendants. Point hebdomadaire avec les responsables de volets, relevé d’actions sous deux jours ouvrés, Comité de Suivi à chaque jalon et au moins une fois par trimestre.'),
  ...T(['Point', 'Décision ou instruction proposée', 'Pilote'], [
    ['Payeur', 'Établir quelle personne publique peut signer et payer le contrat d’achat d’électricité et le contrat de traitement des déchets, avec quelles ressources', 'Juriste'],
    ['Titre de production', 'Déterminer la voie d’accès à la concession : appel d’offres ou entente directe après Conseil des ministres', 'Juriste'],
    ['Déchets', 'Identifier fournisseur, payeur, garantie de tonnage et débiteur en cas de déficit ; rôle de la REGEDEK', 'Juriste'],
    ['Étude d’impact', 'Obtenir la séquence de la procédure et retenir un bureau agréé', 'Référent environnement'],
    ['Volumes', 'Faire mesurer les flux : les deux chiffres du protocole reposent sur des ratios différents', 'Statisticien'],
    ['Durées', 'Tester 25 ans depuis le bouclage financier et depuis la mise en service', 'Financier'],
    ['Réception', 'Harmoniser par écrit les articles 9.1 et 10', 'Parties'],
    ['Ingénierie', 'Confirmer l’APS dans l’étude et l’APD en option après G4', 'Comité de Suivi'],
    ['Validité', 'Couvrir par écrit les 14 mois d’étude au-delà des 12 mois initiaux du protocole', 'Parties'],
    ['Accès des tiers', 'Obtenir les droits de revue des experts, prêteurs, assureurs et de l’ACE', 'VIPRO S.A'],
    ['Renvois', 'Corriger les renvois des articles 2 et 5 sur l’original signé', 'Juriste'],
    ['Entité signataire', 'Confirmer l’entité VIPRO partie au protocole et au NCNDA (le communiqué évoque une société belge)', 'Juriste'],
  ], [1900, 5900, 1800]),
);

// ---------- 5. Plan de travail
add(
  H1('5. Plan de travail daté'),
  P('Hypothèse : mobilisation le 4 janvier 2027. Les dates sont des objectifs ; les jalons restent soumis aux décisions des comités.'),
  ...T(['Semaine', 'Dates', 'Travail prévu', 'Preuve attendue'], [
    ['S0', '17 au 31 décembre 2026', 'Lettre au CSSPEVK (Comité de Suivi, points focaux) ; désignation du Directeur d’étude', 'Lettre envoyée'],
    ['S1', '4 au 8 janvier 2027', 'Réunion de lancement ; mandat de l’avocat ; demande de dossier au fournisseur de technologie ; lettres à l’ACE et à la SNEL ; prises de contact REGEDEK et Banque mondiale (Kin la Belle) ; demandes de données', 'Compte rendu ; courriers datés'],
    ['S2', '11 au 15 janvier', 'Réception du périmètre ; consultation de bureaux agréés pour l’étude d’impact ; visite de démarrage autorisée', 'Fiche de visite ; écarts cartographiques'],
    ['S3', '18 au 22 janvier', 'Devis (trois au-delà de 20 000 €), contrat de laboratoire et autorisations d’envoi d’échantillons, plans qualité et HSE, règles de diffusion', 'Dossier G0 et réserves'],
    ['S4, G0', '25 au 29 janvier', 'Examen de L0, décision d’implantation, périmètre des travaux autorisés', 'Procès-verbal ou report motivé'],
    ['S5 et S6', '1 au 12 février', 'Entretiens institutionnels, analyse du dossier fournisseur, présélection cartographique, protocole pilote', 'Protocole visé ; fiches de sites'],
    ['S7 et S8', '15 au 26 février', 'Campagne pilote (saison des pluies) : pesées, tris, prélèvements pour pouvoir calorifique', 'Données brutes ; chaîne de garde'],
    ['S9 et S10', '1 au 12 mars', 'Résultats de laboratoire, recalcul des effectifs, comparaison des scénarios, TdR de l’étude d’impact déposés à l’ACE', 'Avis du statisticien ; accusé de dépôt'],
    ['S11', '15 au 19 mars', 'Revue croisée de L1 et L2, avis juridique', 'L1 et L2 pour examen'],
    ['S12, G1', '22 au 26 mars', 'Réserves, budget de T2, calendrier des saisons', 'Décision de passage ou travaux correctifs'],
  ], [1100, 1700, 4600, 2200]),
  P('**Chemin critique** : périmètre officiel et accès, avis juridique sur le payeur, résultats de laboratoire. Si les analyses arrivent en retard, G1 est reporté dans la fenêtre du protocole qui court jusqu’au 28 avril 2027, sans arrêter les travaux documentaires.'),
);

// ---------- 6. Données
add(
  H1('6. Plan de collecte des données'),
  ...T(['Interlocuteur', 'Données à demander', 'Date cible', 'Contrôle'], [
    ['CSSPEVK', 'Plan directeur géoréférencé, phasage urbain, réserves foncières, études antérieures, arrêté n° 043/2026, textes fixant ses attributions', 'S1', 'Version officielle, projection, limites'],
    ['Avocat congolais', 'Avis sur le payeur, le titre de production, le contrat de traitement et la REGEDEK', 'Mandat S1, avis S11', 'Avis signé'],
    ['Fournisseur de technologie', 'Schéma du procédé complet, références en exploitation, données d’exploitation sur douze mois, garanties, états financiers', 'S1, réponse S5', 'Confirmation par les exploitants'],
    ['ACE', 'Procédure, contenu des TdR, conditions d’agrément des bureaux, consultations, délais et frais', 'S1', 'Réponse écrite datée'],
    ['SNEL', 'Capacité disponible au poste 220 kV de Maluku, renforcements prévus', 'S1, réponse S6', 'Avis du gestionnaire'],
    ['REGEDEK et Ville', 'Tonnages, circuits, dépôts, flotte, coûts et contrats', 'S1', 'Dates, tare, couverture'],
    ['Banque mondiale (Kin la Belle)', 'Zones et calendrier de collecte, destination prévue des déchets', 'S1', 'Compte rendu de réunion'],
    ['Services fonciers', 'Titres, servitudes, litiges, texte des arrêtés du 20 avril 2026', 'S2', 'Concordance spatiale'],
    ['INS, commune, météorologie', 'Population par zone ; pluies et crues', 'S5', 'Millésime et séries'],
    ['Prêteurs', 'Ratios exigés, maturité technologique, exigences environnementales et sociales', 'S6', 'Source datée'],
  ], [2200, 4100, 1300, 2000]),
  P('Chaque demande reçoit un identifiant dans le classeur, avec date d’envoi, date de réception, droits d’usage et écart restant. Relance après cinq jours ouvrés, arbitrage en réunion hebdomadaire en cas de blocage.'),
);

// ---------- 7. Terrain
add(
  H1('7. Visite de démarrage et campagne pilote'),
  P('**Visite de démarrage (S2).** Itinéraire convenu avec le CSSPEVK. Relever les voies accessibles aux poids lourds, les points bas, les occupations, les cours d’eau, les équipements sensibles et les réseaux visibles, sans conclure sur les droits fonciers. Aucun sondage.'),
  P('**Campagne pilote (S7 et S8, saison des pluies).** Elle teste les instruments et la variabilité des flux ; elle ne permet pas d’extrapoler un tonnage annuel. Sa priorité est la mesure du pouvoir calorifique : prélever séparément le déchet brut et le résidu après tri simulé des recyclables, puis mesurer humidité, cendres et pouvoir calorifique supérieur en laboratoire accrédité, avec calcul du pouvoir calorifique inférieur sur brut.'),
  P('**Logistique du laboratoire.** L’envoi d’échantillons de déchets vers un laboratoire étranger exige des autorisations et un délai. Le contrat de laboratoire, les autorisations d’exportation et le conditionnement sont donc préparés dès S3 ; la possibilité d’un laboratoire en RDC sera examinée au même moment.'),
  P('**Après le pilote.** Pour chaque fraction déterminante et pour le pouvoir calorifique, recalculer n = (t × s / (e × moyenne))², arrondi au supérieur, pour viser ±10 % à 90 % de confiance. Les campagnes complètes de saison sèche et de saison des pluies relèvent de T2, après avis du statisticien.'),
);

// ---------- 8. Préfaisabilité
add(
  H1('8. Méthode de préfaisabilité (livrable L1)'),
  P('L1 commence par les trois motifs d’arrêt, puis compare les scénarios.'),
  ...T(['Annexe de L1', 'Contenu et critère de contrôle avant G1'], [
    ['L1-A Emprises', 'Carte, surfaces, usages, contraintes et justificatifs ; notation de 0 à 5 ; un zéro sur le foncier ou l’inondabilité élimine le candidat'],
    ['L1-B Technologie', 'Dossier du fournisseur confronté aux exigences des prêteurs (technologie éprouvée, pouvoir calorifique d’au moins 7 MJ/kg en moyenne, données d’exploitation continues) ; variante de référence éprouvée'],
    ['L1-C Financement', 'Exigences des prêteurs, chaîne de paiement, scénario sans recette garantie, coût du transport, déficit de tonnage'],
    ['L1-D Étude d’impact', 'TdR datés, bureau agréé retenu, preuve de dépôt à l’ACE'],
  ], [2000, 7600]),
  P('**Scénarios.** Sur 25 ans : A sans production électrique, B 16 MW, C 32 MW, D capacité ajustée au gisement, avec une montée modulaire et une technologie alternative. Pour chaque origine de déchets, distinguer production, collecte, livraison et fraction résiduelle ; comparer le coût complet livré par tonne, pour le site de Kia Mona et pour la variante de comparaison.'),
  P('**Pondérations indicatives de la grille de sites**, à valider à G1 : foncier 20 %, transport 15 %, accès 10 %, raccordement 15 %, géotechnique et hydrologie 10 %, sensibilité environnementale et sociale 15 %, eau et exutoires 5 %, urbanisme et extension 10 %.'),
);

// ---------- 9. Qualité
add(
  H1('9. Assurance qualité'),
  P('Chaque donnée est classée A (mesure selon protocole validé, laboratoire accrédité, document officiel vérifié), B (source secondaire recoupée et datée) ou C (hypothèse ou déclaration non étayée, réservée aux scénarios). Les chiffres du protocole sur le gisement sont classés C.'),
  ...T(['Niveau de contrôle', 'Contenu', 'Trace'], [
    ['N1, production', 'Sources, unités, dates, conversions, doublons, cohérence des flux ; recalcul des résultats clés', 'Fiche de contrôle, fichiers, tests'],
    ['N2, revue croisée', 'Relecture contradictoire par un analyste ou un outil distinct du producteur, comparée aux pièces originales', 'Rapport de revue, décisions motivées'],
    ['N3, expertise', 'Avis du professionnel compétent sur les points critiques', 'Avis signé et périmètre'],
  ], [2000, 5200, 2400]),
  P('Contrôles bloquants : masses sans tare vérifiable, échantillons sans identifiant, cartes sans référentiel connu. Les sources brutes sont conservées en lecture seule ; traitements, cartes, modèles et avis sont versionnés.'),
);

// ---------- 10. HSE
add(
  H1('10. Santé, sécurité et environnement'),
  P('Une fiche par sortie : accès écrits, assurance, conditions locales, moyens d’alerte, centre de soins, itinéraire de repli. Mesures préalables et motifs d’arrêt pour la circulation, la manipulation des déchets (protections, avis du médecin du travail sur les vaccinations), la pluie et les crues, le milieu naturel et les relations locales. Aucun travail intrusif sans droit écrit du détenteur légal. Briefing sur la prévention du harcèlement, des abus et de la corruption, avec un canal de signalement confidentiel. Aucune promesse d’emploi ni de compensation.'),
);

// ---------- 11. Confidentialité
add(
  H1('11. Confidentialité et outils de traitement'),
  P('Les informations reçues des Parties relèvent de l’article 16 du protocole et du NCNDA. L’usage d’outils de traitement hébergés par des tiers, dont des services en ligne d’intelligence artificielle, suppose l’accord écrit préalable des Parties sur les outils, les offres et les catégories de données admises.'),
  ...T(['Classe', 'Règle'], [
    ['Publique', 'Outils approuvés ; vérification du document d’origine'],
    ['Interne', 'Comptes nominatifs, offres excluant l’usage des données pour l’entraînement'],
    ['Confidentielle', 'Accord écrit des Parties, accès restreint, extraits limités au besoin'],
    ['Protégée', 'Savoir-faire et données du fournisseur de technologie exclus des outils externes sans accord du titulaire'],
    ['Personnelle', 'Pseudonymisation avant traitement, clé de correspondance séparée'],
  ], [2000, 7600]),
  P('Tout usage est consigné dans le journal des outils du classeur. En cas de divulgation potentielle : suspension de l’accès, signalement au Directeur d’étude sous 24 heures, information des Parties, mesures correctives.'),
);

// ---------- 12. Risques et budget
add(
  H1('12. Risques et budget'),
  ...T(['Risque', 'Criticité', 'Réponse', 'Pilote'], [
    ['Payeur sans capacité juridique ou financière (X6)', 'Élevée', 'Avis juridique en S1 à S11 ; scénario sans recette garantie', 'Juriste'],
    ['Technologie non éprouvée à l’échelle visée (X5)', 'Élevée', 'Dossier fournisseur en S1 ; variante de référence éprouvée', 'Ingénieur procédés'],
    ['Pouvoir calorifique insuffisant (X2)', 'Élevée', 'Mesure dès le pilote sur le résidu après tri', 'Expert déchets'],
    ['Périmètre officiel absent', 'Moyenne', 'Demande en S1 ; classement des sites suspendu sans fichier opposable', 'SIG'],
    ['Résultats de laboratoire tardifs', 'Moyenne', 'Contrat et autorisations en S3 ; report de G1 avant le 28 avril 2027', 'Statisticien'],
    ['Concurrence ou dépendance vis-à-vis de Kin la Belle', 'Moyenne', 'Contact en S1 ; coordination des zones et des flux', 'Directeur d’étude'],
    ['Coût du bureau agréé non budgété', 'Moyenne', 'Trois devis en S3 ; arbitrage du Comité d’investissement', 'Directeur d’étude'],
  ], [3000, 1100, 3800, 1700]),
  ...T(['Tranche', 'Décision préalable', 'EUR HT'], [
    ['T1, cadrage', 'Votée', '199 600'],
    ['T2, campagnes', 'G1', '571 600'],
    ['T3, études techniques', 'G2', '841 800'],
    ['T4, audit et structuration', 'G3', '294 500'],
    ['Total T1 à T4', 'Estimation avec aléas', '1 907 500'],
    ['T5, option APD', 'G4 favorable, hors total', '170 500'],
  ], [3000, 4100, 2500]),
  P('Le détail de T1 figure dans l’onglet Budget du classeur, ligne par ligne, avec le contrôle des trois devis pour toute sous-traitance de plus de 20 000 €. Le coût du bureau agréé et les frais de l’ACE ne sont pas encore compris.'),
);

// ---------- Annexes
add(
  H1('Annexe A. Matrice des livrables'),
  ...T(['Livrable', 'Échéance', 'Terrain', 'Validation'], [
    ['L0 Rapport de démarrage', 'G0 (S4)', 'Visite de démarrage', 'Comité d’investissement, Comité de Suivi'],
    ['L1 Préfaisabilité et diagnostic juridique, avec L1-A à L1-D', 'G1 (S12)', 'Entretiens, dépôt des TdR de l’étude d’impact', 'Avocat congolais, Comité de Suivi'],
    ['L2 Protocole et rapport de campagne pilote', 'G1 (S12)', 'Campagne pilote', 'Statisticien'],
    ['L3 Gisement et logistique', 'M5 et M8', 'Déterminant', 'Laboratoire, statisticien'],
    ['L4 Sélection du site', 'G2', 'Déterminant', 'Comité de Suivi, services fonciers'],
    ['L5 Vérification technologique', 'M8', 'Visites, essais', 'Ingénieur indépendant'],
    ['L6 APS et raccordement', 'M10', 'Relevés', 'Ingénieur indépendant, SNEL'],
    ['L7 Étude d’impact et PGES', 'Selon l’ACE', 'Déterminant', 'ACE, bureau agréé'],
    ['L8 Étude de marché actualisée', 'M9', 'Enquêtes', 'Triangulation'],
    ['L9 Modèle financier et audit', 'M11 et M13', 'Devis', 'Auditeur de modèle'],
    ['L10 Analyse économique', 'M10', 'Enquêtes ciblées', 'Économiste indépendant'],
    ['L11 Structuration BOT, PPA, WSA', 'M12', 'Consultations', 'Conseils des Parties'],
    ['L12 Note d’investissement et rapport final', 'G4', '-', 'Comité d’investissement, auditeur'],
  ], [3600, 1500, 2100, 2400]),
  H1('Annexe B. Fiche de décision G0'),
  P('Réunion du .................... Référence du procès-verbal .................... Présidence ....................'),
  ...T(['N°', 'Contrôle', 'Pièce, visa ou réserve'], [
    ['01', 'Directeur d’étude, points focaux et comités en place', ''],
    ['02', 'Plan directeur géoréférencé et périmètre de recherche reçus', ''],
    ['03', 'Décision d’implantation dans Kia Mona et variante de comparaison actées', ''],
    ['04', 'Visite de démarrage faite et autorisations de collecte obtenues', ''],
    ['05', 'Réponse de l’ACE reçue ; bureau agréé consulté', ''],
    ['06', 'Avocat mandaté ; dossier demandé au fournisseur de technologie', ''],
    ['07', 'Assurance, plans qualité et HSE visés', ''],
    ['08', 'Accord écrit des Parties sur les outils et les droits de diffusion', ''],
    ['09', 'Budget de T1 recalé sur devis ; laboratoire retenu', ''],
    ['10', 'Clarifications du protocole consignées avec responsables et dates', ''],
  ], [700, 5900, 3000]),
  P('Décision : lancement autorisé / décision reportée / arrêt. Périmètre autorisé, réserves et date de réexamen : ........................................'),
  P('Signatures : Directeur d’étude ; Comité de Suivi ; Comité d’investissement.'),
  H1('Annexe C. Références'),
  B('CSSPEVK-VIPRO S.A, termes de référence de l’étude, V3.0 du 13 novembre 2026.'),
  B('VIPRO S.A, dossier de démarrage et note de travaux n° 1, 17 décembre 2026, avec leurs sources.'),
  B('CSSPEVK, présentation institutionnelle de Kinshasa Kia Mona : csspevk.cd/contact-2/'),
  B('Ministère du Plan, édition 2026, entretien avec le Coordonnateur principal du CSSPEVK, p. 162 et 163 : plan.gouv.cd/wp-content/uploads/2026/11/RDC-2026-DIGITAL-PP.pdf'),
  B('CSSPEVK, atelier sur l’approvisionnement en eau potable de Maluku, 28 août 2026 (site csspevk.cd).'),
  B('Décret n° 14/019 du 2 août 2014 sur les mécanismes procéduraux de protection de l’environnement ; ordonnance-loi n° 25/025 du 5 février 2025 modifiant la loi n° 14/011 sur l’électricité.'),
);
const doc = new Document({
  creator: 'VIPRO S.A',
  title: 'Kia Mona II, livrable L0, rapport de démarrage, version 0.2',
  styles: {
    default: { document: { run: { font: FONT, size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: FONT, color: ACCENT }, paragraph: { spacing: { before: 360, after: 160 }, outlineLevel: 0, keepNext: true } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 23, bold: true, font: FONT, color: ACCENT }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1, keepNext: true } },
    ],
  },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 280 } } } }] },
    ...numRefs.map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] })),
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Kia Mona II, L0 rapport de démarrage, version 0.2', font: FONT, size: 16, color: '808080' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      new TextRun({ text: 'VIPRO S.A, document interne. Page ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '808080' }),
      new TextRun({ text: ' / ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '808080' }) ] })] }) },
    children: C,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('written', process.argv[2]); });
