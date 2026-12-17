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

// Lettre type : en-tête expéditeur, destinataire, objet, corps, signature
function letter({ to, objet, ref, body }) {
  return [
    R('**VIPRO S.A**'),
    R('Avenue Roi Baudouin n° 2931, appartement 48, Kinshasa/Gombe'),
    R('RCCM CD/KNG/RCCM/26-B-01211'),
    Blank(),
    ...to.map(l => R(l, AlignmentType.RIGHT)),
    Blank(),
    R('Kinshasa, le ....................................', AlignmentType.RIGHT),
    Blank(),
    R(`**N/Réf.** : ${ref}`),
    R(`**Objet** : ${objet}`),
    Blank(),
    ...body,
    Blank(),
    R('Pour VIPRO S.A', AlignmentType.RIGHT),
    R('Jordi VOLUZOLO', AlignmentType.RIGHT),
    R('Président-Directeur Général', AlignmentType.RIGHT),
  ];
}
const TO_CSSPEVK = ['Monsieur Thierry KATEMBWE MBALA', 'Coordonnateur Principal', 'Comité Stratégique pour la Supervision du', 'Projet d’Extension de la Ville de Kinshasa (CSSPEVK)', 'Hôtel du Gouvernement, Boulevard du 30 juin', 'Kinshasa/Gombe'];

const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));

// ---------- Couverture
add(
  new Paragraph({ spacing: { before: 1600, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'VIPRO S.A', font: FONT, size: 24, bold: true, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: 'Projet Kia Mona II, Commune de Maluku, Kinshasa', font: FONT, size: 22, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'DOSSIER DE DÉMARRAGE', font: FONT, size: 44, bold: true, color: ACCENT })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 800 }, children: [new TextRun({ text: 'Étude de faisabilité détaillée : point de situation, calendrier recalé et actions du jalon G0', font: FONT, size: 26 })] }),
  ...T(['Rubrique', 'Information'], [
    ['Date', '17 décembre 2026'],
    ['Statut', 'Version 1, document de travail interne à VIPRO S.A'],
    ['Base', 'Protocole d’accord signé le 28 octobre 2026 ; TdR V3.0 du 13 novembre 2026 ; communiqué du CSSPEVK sur la signature'],
    ['Diffusion', 'Interne. Les annexes A, B et C sont des projets de lettres destinées au CSSPEVK et à l’ACE.'],
  ], [2400, 7200]),
  BR(),
);

// ---------- 1. Où en sommes-nous
add(
  H1('1. Où en sommes-nous'),
  P('Le protocole d’accord a été signé le 28 octobre 2026. Cette date fixe le mois M0 du calendrier indicatif de l’article 5. Au 17 décembre 2026, nous sommes au milieu du deuxième mois, dans la période M0 à M2 réservée à trois actions : la mise en place du Comité de Suivi, la désignation des coordonnateurs et le lancement de la due diligence. **Aucune de ces trois actions n’a encore été formalisée à notre connaissance**, et la période M0 à M2 se termine le 28 décembre 2026.'),
  P('L’étude de faisabilité proprement dite ne peut pas démarrer de façon utile tant que ces préalables ne sont pas réglés : sans Comité de Suivi, aucun livrable ne peut être examiné ; sans points focaux, aucune donnée ne peut être obtenue du CSSPEVK ; sans accord sur les outils, aucune donnée confidentielle ne peut être traitée. Le présent dossier organise donc le jalon G0 et prépare les courriers nécessaires.'),
  ...T(['Échéance du protocole', 'Date', 'État au 17 décembre 2026'], [
    ['Fin de la période M0 à M2 (Comité de Suivi, coordonnateurs, due diligence)', '28 décembre 2026', 'À engager immédiatement'],
    ['Fin de la période M2 à M6 (prospections, identification du site, préfaisabilité, TdR de l’EIES)', '28 avril 2027', 'À préparer'],
    ['Fin de la période M6 à M12 (faisabilité et étude d’impact)', '28 octobre 2027', 'À venir'],
    ['Fin de la durée initiale du protocole (article 17)', '28 octobre 2027', 'Renouvellement automatique à confirmer par écrit'],
    ['Fin de la période M12 à M15 (IEE, APD, validation par le CSSPEVK)', '28 janvier 2028', 'À venir'],
    ['Fin de la période M21 à M27 (preuves de bouclage financier)', '28 janvier 2029', 'À venir'],
  ], [5200, 1800, 2600]),
);

// ---------- 2. Lecture du communiqué
add(
  H1('2. Ce que le communiqué du CSSPEVK change, et ce qu’il ne change pas'),
  P('Le communiqué publié par le CSSPEVK confirme la signature, les signataires et l’existence d’une feuille de route à établir. Il contient aussi trois formulations qui s’écartent du texte signé. Elles ne modifient pas le protocole, qui seul engage les Parties (article 24), mais elles peuvent créer des attentes qu’il faudra gérer.'),
  ...T(['Communiqué', 'Protocole signé', 'Conséquence pour l’étude'], [
    ['Une capacité « pouvant atteindre 32 MW »', 'Une unité de 16 MW au titre du Jalon 1 ; la seconde unité de 16 MW reste une faculté, subordonnée aux études (articles 2 et 4)', 'L’étude compare 16 MW, 32 MW, une capacité ajustée et une option sans électricité. Il faut éviter que 32 MW soit perçu comme un engagement.'],
    ['Une production « à partir de la biomasse »', 'Une valorisation énergétique de la seule fraction résiduelle non recyclable des déchets solides municipaux', 'Le terme « biomasse » ne décrit qu’une partie du gisement. Le pouvoir calorifique réel des déchets sera mesuré.'],
    ['VIPRO S.A présentée comme une « société belge »', 'VIPRO S.A immatriculée au RCCM de Kinshasa (CD/KNG/RCCM/26-B-01211)', 'Vérifier quelle entité est partie au protocole et au NCNDA, et laquelle détiendra les études (article 12).'],
  ], [2700, 3400, 3500]),
  P('Le communiqué indique aussi qu’une séance de travail a porté sur une feuille de route. L’article 8 du protocole oblige VIPRO S.A à établir un chronogramme et à le porter à la connaissance du CSSPEVK : le calendrier de la section 3 peut servir de base à ce chronogramme.'),
  Note('Le communiqué a été transmis par la direction de VIPRO S.A. Son texte n’a pas été vérifié sur le site du CSSPEVK.'),
);

// ---------- 3. Calendrier recalé
add(
  H1('3. Calendrier de l’étude recalé sur la date de signature'),
  P('Hypothèse de travail : vote de la tranche T1 par le Comité d’investissement et premier Comité de Suivi au plus tard mi-janvier 2027, mois 1 de l’étude en janvier 2027. Les saisons indiquées pour Kinshasa (pluies d’octobre-novembre à mai, saison sèche de juin à septembre) sont à confirmer avec les données de l’Agence nationale de météorologie.'),
  ...T(['Jalon', 'Fenêtre visée', 'Période du protocole', 'Contenu principal', 'Tranche débloquée'], [
    ['G0', 'Janvier 2027', 'M2 à M3', 'Comité de Suivi installé, Directeur d’étude nommé, accès aux données, outils approuvés, procédure de l’ACE connue', 'T1 (199 600 € HT), si le Comité d’investissement l’a votée'],
    ['G1', 'Mars à avril 2027', 'M4 à M6', 'Diagnostic juridique, campagne pilote en saison des pluies, plan d’échantillonnage, premiers sites, seuils des banques, TdR de l’EIES soumis à l’ACE', 'T2 (571 600 € HT)'],
    ['G2', 'Mai à juillet 2027', 'M6 à M9', 'Site et site de repli validés, campagne de saison des pluies exploitée, preuves technologiques', 'T3 (841 800 € HT)'],
    ['G3', 'Juillet à novembre 2027', 'M9 à M13', 'Campagne de saison sèche, avant-projet, raccordement, étude de marché, modèle financier, étude d’impact', 'T4 (294 500 € HT)'],
    ['G4', 'Novembre 2027 à février 2028', 'M13 à M16', 'Audit indépendant, rapport final, décision', 'T5 optionnelle (APD, 170 500 € HT)'],
  ], [800, 1700, 1300, 3800, 2000]),
  P('**Écart à signaler au CSSPEVK** : le protocole prévoit la validation des études entre M12 et M15, soit au plus tard le 28 janvier 2028. Avec deux saisons de mesures, la décision G4 tombe vers février 2028, environ un mois plus tard. Il est préférable de le dire dès le premier Comité de Suivi que de le constater en fin d’étude.'),
);

// ---------- 4. Actions
add(
  H1('4. Les actions des trente prochains jours'),
  ...T(['N°', 'Action', 'Responsable', 'Échéance', 'Pièce'], [
    ['1', 'Faire voter la tranche T1 et nommer le Directeur d’étude', 'Comité d’investissement de VIPRO S.A', '15 janvier 2027 au plus tard', 'Support de décision des actionnaires'],
    ['2', 'Proposer au CSSPEVK l’installation du Comité de Suivi et la désignation des points focaux', 'Direction générale', 'Envoi avant le 23 décembre 2026', 'Annexe A'],
    ['3', 'Transmettre le chronogramme prévu à l’article 8', 'Directeur d’étude', 'Avec le courrier n° 2', 'Section 3'],
    ['4', 'Demander les données disponibles (article 7)', 'Directeur d’étude', 'Premier Comité de Suivi', 'Annexe B'],
    ['5', 'Interroger l’ACE sur la procédure applicable', 'Directeur d’étude, avec l’appui du CSSPEVK', 'Janvier 2027', 'Annexe C'],
    ['6', 'Confirmer la signature du NCNDA et l’entité signataire de VIPRO', 'Direction juridique', 'Janvier 2027', 'Protocole, article 16 et annexe B'],
    ['7', 'Obtenir l’accord écrit des Parties sur les outils de traitement des données', 'Directeur d’étude', 'Premier Comité de Suivi', 'Annexe A, point 5'],
    ['8', 'Lancer les consultations de prix des sous-traitants de terrain (trois devis au-delà de 20 000 €)', 'Directeur d’étude', 'Fin janvier 2027', 'TdR V3.0, annexe D'],
    ['9', 'Ouvrir le registre des données et des hypothèses', 'Directeur d’étude', 'Fait le 17 décembre 2026', 'Dossier etudes/kia-mona-ii'],
  ], [500, 3600, 2200, 1700, 1600]),
);

// ---------- 5. Ce qui peut commencer tout de suite
add(
  H1('5. Ce qui peut commencer dès maintenant'),
  P('Certains travaux n’exigent ni données confidentielles ni accord du CSSPEVK, car ils reposent sur des sources publiques. Ils peuvent démarrer avant G0, à condition d’être imputés sur la tranche T1 une fois celle-ci votée :'),
  B('revue des textes juridiques cités par le protocole, dans leur version en vigueur (volet V1) ;'),
  B('inventaire des données publiques sur les déchets de Kinshasa et sur leur composition, chacune classée selon sa fiabilité (volet V2) ;'),
  B('cartographie de la Commune de Maluku à partir de données ouvertes : relief, zones inondables, routes, réseau électrique connu (volet V3) ;'),
  B('liste des références industrielles publiques des technologies comparables (volet V4).'),
  P('Les travaux de terrain, l’accès aux données du CSSPEVK et toute dépense de sous-traitance restent subordonnés au jalon G0.'),
  BR(),
);

// ---------- Annexe A
const lA = newList();
add(
  H1('Annexe A. Projet de lettre au CSSPEVK : installation du Comité de Suivi'),
  ...letter({
    to: TO_CSSPEVK,
    ref: 'VIPRO/KM2/2026/....',
    objet: 'Protocole d’accord du 28 octobre 2026, installation du Comité de Suivi et désignation des points focaux',
    body: [
      P('Monsieur le Coordonnateur Principal,'),
      P('Faisant suite à la signature, le 28 octobre 2026, du protocole d’accord relatif au projet Kia Mona II, et conformément à son article 10, nous avons l’honneur de vous proposer les modalités d’installation du Comité de Suivi.'),
      P('Le calendrier indicatif de l’article 5 prévoit la mise en place du Comité et la désignation des coordonnateurs au cours des deux premiers mois. Nous vous proposons :'),
      N('la désignation, par échange de courriers avant le 28 décembre 2026, d’un point focal permanent pour chaque Partie ; VIPRO S.A désignera son Directeur d’étude ;', lA),
      N('la tenue de la première réunion du Comité de Suivi dans la première quinzaine de janvier 2027, à une date qui vous conviendra ;', lA),
      N('l’examen, lors de cette réunion, du chronogramme joint, que l’article 8 nous charge de porter à votre connaissance ;', lA),
      N('l’adoption d’une liste des données et documents utiles aux études, que nous vous adresserons séparément au titre de l’article 7 ;', lA),
      N('l’accord des Parties sur les outils de traitement et d’hébergement des données que VIPRO S.A utilisera, dont des services en ligne d’analyse et d’intelligence artificielle, dans le respect de l’article 16 et de l’accord de non-divulgation ;', lA),
      N('la fixation, conformément à l’article 10, du plafond annuel du budget de fonctionnement du Comité pris en charge par VIPRO S.A.', lA),
      P('Nous souhaiterions également inscrire à l’ordre du jour quelques points de lecture du protocole qui conditionnent la conduite des études, notamment l’articulation entre la durée de la concession et celle du contrat d’achat d’électricité, l’identification de la personne chargée de l’approvisionnement en déchets, et la procédure de réception des livrables prévue aux articles 9.1 et 10.'),
      P('Nous restons à votre disposition pour arrêter ensemble la date de cette première réunion et vous prions d’agréer, Monsieur le Coordonnateur Principal, l’expression de notre haute considération.'),
      P('**Pièce jointe** : chronogramme indicatif des études.'),
    ],
  }),
  BR(),
);

// ---------- Annexe B
const lB = newList();
add(
  H1('Annexe B. Projet de lettre au CSSPEVK : demande de données'),
  ...letter({
    to: TO_CSSPEVK,
    ref: 'VIPRO/KM2/2027/....',
    objet: 'Protocole d’accord du 28 octobre 2026, article 7 : informations utiles à la conduite des études',
    body: [
      P('Monsieur le Coordonnateur Principal,'),
      P('L’article 7 du protocole prévoit que le CSSPEVK fournisse, dans la mesure du raisonnable, les informations disponibles utiles à la conduite des études. Afin d’engager les premiers travaux, nous vous serions reconnaissants de bien vouloir nous communiquer, ou nous indiquer où obtenir, les éléments suivants :'),
      N('le plan directeur géoréférencé de Kinshasa Kia Mona et le périmètre dans lequel un terrain pourrait être mis à disposition à Maluku ;', lB),
      N('toute étude antérieure relative à la gestion des déchets ou à l’énergie sur le périmètre du projet, dont l’existence est évoquée à l’article 2 ;', lB),
      N('les données disponibles sur les tonnages collectés et les sites de dépôt, en lien avec la Ville-Province et la Régie de Gestion des Déchets de Kinshasa ;', lB),
      N('les coordonnées des services compétents pour le réseau électrique de la zone et pour le raccordement prévu à l’article 13 ;', lB),
      N('les textes qui fixent les attributions du CSSPEVK en matière d’achat d’électricité, de redevances de traitement et de mise à disposition foncière ;', lB),
      N('le nom des correspondants de la Commission Permanente sur l’Électricité instituée par l’arrêté n° 043/CAB-MIN/RHE/ASM/2026.', lB),
      P('Ces informations seront traitées conformément à l’article 16 et à l’accord de non-divulgation. Nous vous prions d’agréer, Monsieur le Coordonnateur Principal, l’expression de notre haute considération.'),
    ],
  }),
  BR(),
);

// ---------- Annexe C
const lC = newList();
add(
  H1('Annexe C. Projet de lettre à l’Agence Congolaise de l’Environnement'),
  ...letter({
    to: ['Monsieur le Directeur Général', 'Agence Congolaise de l’Environnement (ACE)', 'Kinshasa'],
    ref: 'VIPRO/KM2/2027/....',
    objet: 'Projet Kia Mona II, Commune de Maluku : procédure d’étude d’impact environnemental et social applicable',
    body: [
      P('Monsieur le Directeur Général,'),
      P('VIPRO S.A conduit, dans le cadre d’un protocole d’accord signé le 28 octobre 2026 avec le Comité Stratégique pour la Supervision du Projet d’Extension de la Ville de Kinshasa, les études de faisabilité d’une installation de tri, de recyclage et de valorisation énergétique des déchets solides municipaux dans la Commune de Maluku. Le site n’est pas encore arrêté.'),
      P('Afin de préparer l’étude d’impact environnemental et social dans les règles, nous souhaiterions connaître :'),
      N('la catégorie dans laquelle un projet de cette nature serait classé et la procédure qui en découle ;', lC),
      N('les modalités d’approbation des termes de référence de l’étude d’impact, et le modèle éventuel à suivre ;', lC),
      N('les conditions exigées des auteurs de l’étude, notamment l’éventuel agrément des bureaux d’études ;', lC),
      N('les exigences en matière de consultation du public ;', lC),
      N('les délais d’instruction et les frais applicables.', lC),
      P('Nous nous tenons à la disposition de vos services pour une réunion de présentation du projet. Nous vous prions d’agréer, Monsieur le Directeur Général, l’expression de notre haute considération.'),
    ],
  }),
);

const doc = new Document({
  creator: 'VIPRO S.A',
  title: 'Kia Mona II, dossier de démarrage',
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
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Kia Mona II, dossier de démarrage, 17 décembre 2026', font: FONT, size: 16, color: '808080' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      new TextRun({ text: 'VIPRO S.A, document interne. Page ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '808080' }),
      new TextRun({ text: ' / ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '808080' }) ] })] }) },
    children: C,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('written', process.argv[2]); });
