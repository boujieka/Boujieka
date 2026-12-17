// Présentation : point d'étape de la tranche T1, premiers livrables et éléments manquants.
// Usage : node build_deck_point_etape_T1.js sortie.pptx   (pptxgenjs, react, react-icons, sharp requis)
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const md = require('react-icons/md');
const { applyTheme } = require(process.env.APPLY_THEME || './apply_theme.js');

const OUT = process.argv[2] || 'Kia_Mona_II_Point_Etape_T1.pptx';
const THEME = {
  name: 'Kia Mona II livrables',
  headFontFace: 'Calibri',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1F2A30', lt1: 'FFFFFF', dk2: '14344B', lt2: 'E9F2F2',
    accent1: '007369', accent2: 'C98A0E', accent3: 'A63D33', accent4: '5B6770', accent5: '9FC9C4', accent6: 'F6F8FA',
    hlink: '007369', folHlink: '5B6770',
  },
};
const HEX = THEME.colors;
const nb = t => typeof t === 'string'
  ? t.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/ (k€|M€|€\/t|€\/MWh|€|%|t\/an|t\/j|MW|MJ\/kg|jours|km)\b/g, '\u00a0$1').replace(/ (€\/t|€\/MWh|€|%)/g, '\u00a0$1')
  : Array.isArray(t) ? t.map(r => Object.assign({}, r, { text: nb(r.text) })) : t;

async function icon(Comp, color) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()).toString('base64');
}

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'VIPRO S.A';
  pres.company = 'VIPRO S.A';
  pres.title = 'Kia Mona II, point d’étape de la tranche T1';
  pres.subject = 'Premiers livrables de l’étude de faisabilité et éléments manquants';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const _add = pres.addSlide.bind(pres);
  pres.addSlide = o => { const sl = _add(o); const at = sl.addText.bind(sl); sl.addText = (t, op) => at(nb(t), op); return sl; };

  const FOOT = 'CSSPEVK  /  VIPRO S.A   •   Point d’étape de la tranche T1   •   17 décembre 2026   •   Diffusion restreinte';
  pres.defineSlideMaster({
    title: 'COUVERTURE', background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: 'eyebrow', type: 'body', x: 0.8, y: 1.55, w: 11.7, h: 0.4, fontSize: 14, bold: true, color: C.accent5, charSpacing: 3, margin: 0, valign: 'bottom' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.0, w: 11.7, h: 1.0, fontSize: 48, bold: true, color: C.background1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.15, w: 11.7, h: 1.0, fontSize: 22, color: C.accent5, valign: 'top', align: 'left', margin: 0 }, text: '' } },
      { text: { text: 'CSSPEVK  /  VIPRO S.A   •   Étude de faisabilité   •   Document de travail, diffusion restreinte', options: { x: 0.8, y: 6.6, w: 11.7, h: 0.3, fontSize: 12, color: C.accent5, margin: 0 } } },
    ],
  });
  pres.defineSlideMaster({
    title: 'CONTENU', background: { color: C.background1 }, margin: [0.5, 0.6, 0.6, 0.6],
    objects: [
      { placeholder: { options: { name: 'eyebrow', type: 'body', x: 0.6, y: 0.32, w: 12.1, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 3, margin: 0, valign: 'middle' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.62, w: 12.1, h: 0.8, fontSize: 32, bold: true, color: C.text2, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
      { text: { text: FOOT, options: { x: 0.6, y: 7.0, w: 11.0, h: 0.25, fontSize: 10, color: C.accent4, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.25, fontSize: 10, color: C.accent4, align: 'right' },
  });
  pres.defineSlideMaster({
    title: 'CLOTURE', background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: 'eyebrow', type: 'body', x: 0.6, y: 0.32, w: 12.1, h: 0.3, fontSize: 12, bold: true, color: C.accent5, charSpacing: 3, margin: 0, valign: 'middle' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.62, w: 12.1, h: 0.8, fontSize: 32, bold: true, color: C.background1, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
      { text: { text: FOOT, options: { x: 0.6, y: 7.0, w: 11.0, h: 0.25, fontSize: 10, color: C.accent5, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.25, fontSize: 10, color: C.accent5, align: 'right' },
  });

  const I = {};
  for (const [k, c] of Object.entries({
    check: md.MdTaskAlt, euro: md.MdEuro, search: md.MdManageSearch, map: md.MdPlace, recycle: md.MdRecycling, payer: md.MdAccountBalance,
    truck: md.MdLocalShipping, tech: md.MdPrecisionManufacturing, grid: md.MdElectricalServices, bank: md.MdSavings, leaf: md.MdEco, gavel: md.MdGavel,
    science: md.MdScience, flag: md.MdFlag, layers: md.MdLayers, scale: md.MdScale, calendar: md.MdEventAvailable, warn: md.MdReportProblem,
  })) I[k] = await icon(c, 'FFFFFF');

  const content = (sec, eyebrow, title) => {
    const s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: sec });
    s.addText(eyebrow.toUpperCase(), { placeholder: 'eyebrow' });
    s.addText(title, { placeholder: 'title' });
    return s;
  };
  const badge = (s, x, y, img, fill = C.accent1, d = 0.6) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: 'pastille' });
    s.addImage({ data: img, x: x + d * 0.2, y: y + d * 0.2, w: d * 0.6, h: d * 0.6, altText: 'icône' });
  };
  const card = (s, x, y, w, h, fill = C.background2) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: 'carte' });
  const tx = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: C.text1, valign: 'top' }, o));
  const chip = (s, x, y, label, fill) => s.addText(label, { isTextBox: true, x, y, w: 1.45, h: 0.32, fontSize: 11, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.16, fill: { color: fill } });
  const cell = (t, o = {}) => ({ text: nb(t), options: Object.assign({ fontSize: 13, color: C.text1, valign: 'middle', margin: [0.06, 0.1, 0.06, 0.1] }, o) });
  const head = t => cell(t, { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13 });

  // 1. Couverture
  pres.addSection({ title: 'Ouverture' });
  let s = pres.addSlide({ masterName: 'COUVERTURE', sectionTitle: 'Ouverture' });
  s.addText('KIA MONA II   •   ÉTUDE DE FAISABILITÉ   •   TRANCHE T1', { placeholder: 'eyebrow' });
  s.addText('Premiers livrables et éléments manquants', { placeholder: 'title' });
  s.addText('Point d’étape au 17 décembre 2026, avant le jalon G0', { placeholder: 'body' });
  s.addNotes('Objet : faire le point sur ce qui a été produit, ce que montrent les premiers calculs, et ce qu’il manque pour réceptionner les livrables au jalon G1.');

  // 2. L'essentiel
  s = content('Ouverture', 'Synthèse', 'Le cadre est posé, les preuves restent à réunir');
  const ess = [
    [I.check, C.accent1, 'Cadre de l’étude prêt', '5', 'livrables en version de travail', 'TdR V4.1, rapport de démarrage L0, note de travaux n° 1, préfaisabilité L1 et protocole pilote L2, avec leurs classeurs.'],
    [I.euro, C.accent2, 'Économie à démontrer', '−25 M€', 'valeur actuelle nette à 16 MW', 'Aux prix testés. L’équilibre demande environ 18,5 €/t de redevance ou 132 €/MWh.'],
    [I.warn, C.accent3, 'Preuves manquantes', '8', 'domaines sans pièce probante', 'Site, gisement, payeur, collecte, technologie, réseau, prêteurs et étude d’impact.'],
  ];
  ess.forEach(([img, col, h, big, lab, body], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.75, 3.85, 3.9);
    badge(s, x + 0.3, 2.0, img, col);
    tx(s, h, { x: x + 1.05, y: 2.05, w: 2.6, h: 0.5, fontSize: 18, bold: true, color: C.text2, valign: 'middle' });
    tx(s, big, { x: x + 0.3, y: 2.8, w: 3.3, h: 0.9, fontSize: 44, bold: true, color: col, valign: 'middle' });
    tx(s, lab, { x: x + 0.3, y: 3.7, w: 3.3, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    tx(s, body, { x: x + 0.3, y: 4.15, w: 3.3, h: 1.3, fontSize: 14 });
  });
  s.addText([{ text: 'Décision proposée   ', options: { bold: true, color: C.accent1 } },
    { text: 'garder 16 MW comme référence à vérifier, lancer les demandes de données et préparer la campagne pilote de février 2027.' }],
  { isTextBox: true, x: 0.6, y: 5.95, w: 12.1, h: 0.7, fontSize: 16, color: C.text2, margin: [0, 0.25, 0, 0.25], valign: 'middle', fill: { color: C.accent6 } });
  s.addNotes('Les chiffres économiques sont des valeurs de test de niveau C, sans devis ni offre. Ils servent à trouver les seuils, pas à prévoir.');

  // 3. Calendrier
  pres.addSection({ title: 'Livrables' });
  s = content('Livrables', 'Calendrier', 'Du démarrage au jalon G1 en douze semaines');
  const steps = [
    ['S0', '17 au 31 déc.', 'Lettre au CSSPEVK, désignation du Directeur d’étude'],
    ['S1 à S3', '4 au 22 janv.', 'Demandes de données, devis, laboratoire, plans qualité et HSE'],
    ['G0', '25 au 29 janv.', 'Examen du L0, périmètre des travaux autorisés'],
    ['Pilote', '15 au 26 févr.', 'Terrain du 15 au 19 février, puis analyses'],
    ['G1', '22 au 26 mars', 'Réception du L1 et du L2, budget de la T2'],
  ];
  s.addShape(pres.shapes.LINE, { x: 1.8, y: 2.75, w: 9.7, h: 0, line: { color: C.accent5, width: 3 }, objectName: 'frise' });
  steps.forEach(([k, d, t], i) => {
    const cx = 1.8 + i * (9.7 / 4);
    const gate = k === 'G0' || k === 'G1';
    s.addShape(pres.shapes.OVAL, { x: cx - 0.32, y: 2.43, w: 0.64, h: 0.64, fill: { color: gate ? C.text2 : C.accent1 }, line: { color: C.background1, width: 2 }, objectName: 'jalon' });
    tx(s, k, { x: cx - 1.2, y: 1.7, w: 2.4, h: 0.5, fontSize: 20, bold: true, color: gate ? C.text2 : C.accent1, align: 'center', valign: 'bottom' });
    tx(s, d, { x: cx - 1.2, y: 3.25, w: 2.4, h: 0.4, fontSize: 15, bold: true, color: C.text2, align: 'center' });
    tx(s, t, { x: cx - 1.2, y: 3.7, w: 2.4, h: 1.2, fontSize: 14, color: C.text1, align: 'center' });
  });
  card(s, 0.6, 5.35, 12.1, 1.2);
  badge(s, 0.85, 5.65, I.calendar, C.accent2);
  tx(s, [{ text: 'Marge prévue au L0. ', options: { bold: true } }, { text: 'Si les résultats de laboratoire tardent, G1 peut glisser jusqu’au 28 avril 2027, fin de la période M2 à M6 du protocole, sans arrêter le travail documentaire.' }],
    { x: 1.65, y: 5.45, w: 10.8, h: 1.0, valign: 'middle', fontSize: 15 });
  s.addNotes('Hypothèse du L0 : mobilisation le lundi 4 janvier 2027. Les dates sont des objectifs ; les jalons restent soumis aux décisions des comités.');

  // 4. Livrables produits
  s = content('Livrables', 'Livrables', 'Cinq livrables en version de travail, un gabarit commun');
  const st = (t, col) => cell(t, { bold: true, color: col });
  const rows = [
    [head('Livrable'), head('Contenu'), head('Format'), head('État')],
    [cell('TdR V4.1', { bold: true }), cell('Termes de référence de la faisabilité détaillée : méthode, budget, jalons G0 à G4'), cell('Word, 54 pages'), st('Projet pour validation', C.accent2)],
    [cell('Note de travaux n° 1', { bold: true }), cell('Sources publiques : cadre juridique, gisement, cartographie de Maluku, technologie'), cell('Word, 7 pages'), st('Version de travail', C.accent1)],
    [cell('L0 v0.2', { bold: true }), cell('Rapport de démarrage : plan de douze semaines, plan de données, organisation'), cell('Word, 16 pages ; classeur de 14 onglets'), st('Version de travail', C.accent1)],
    [cell('L1 v0.2', { bold: true }), cell('Préfaisabilité, diagnostic juridique et annexes L1-A à L1-D'), cell('Word, 11 pages ; modèle Excel'), st('Version de travail', C.accent1)],
    [cell('L2 v0.2', { bold: true }), cell('Protocole de terrain du pilote, fiches de saisie, cadre du rapport'), cell('Word, 11 pages ; registres de 19 onglets'), st('Avant terrain', C.accent1)],
    [cell('Gabarit', { bold: true }), cell('Modèle Word commun à tous les livrables'), cell('Modèle .dotx'), st('Disponible', C.accent1)],
  ];
  rows.slice(1).forEach((r, i) => r.forEach(c => { c.options.fill = { color: i % 2 ? HEX.accent6 : HEX.lt2 }; }));
  s.addTable(rows, { x: 0.6, y: 1.7, w: 12.1, colW: [2.1, 5.6, 2.6, 1.8], border: { type: 'solid', pt: 1, color: 'FFFFFF' }, rowH: 0.62 });
  tx(s, 'Aucun livrable n’est encore réceptionné : la réception du L1 et du L2 est prévue au jalon G1, avec les pièces externes listées plus loin.', { x: 0.6, y: 6.35, w: 12.1, h: 0.4, fontSize: 13, italic: true, color: C.accent4 });

  // 5. L1 résultats
  pres.addSection({ title: 'Résultats' });
  s = content('Résultats', 'L1  •  Préfaisabilité', 'À 16 MW, le projet ne s’équilibre pas aux prix testés');
  [['557 000 t/an', 'de déchets à recevoir, soit 1 526 t par jour'], ['290 000 t/an', 'de refus et de cendres à éliminer en site autorisé'], ['90 M€', 'd’investissement pour le scénario de 16 MW']].forEach(([b, l], i) => {
    const y = 1.75 + i * 1.6;
    card(s, 0.6, y, 4.6, 1.4);
    tx(s, b, { x: 0.85, y: y + 0.12, w: 4.2, h: 0.75, fontSize: 36, bold: true, color: C.accent1, valign: 'middle' });
    tx(s, l, { x: 0.85, y: y + 0.88, w: 4.2, h: 0.45, fontSize: 14, color: C.text1 });
  });
  s.addChart(pres.charts.BAR, [{ name: 'VAN', labels: ['A  sans électricité', 'B  16 MW', 'C  32 MW', 'D  48 MW'], values: [-70.9, -25.0, -31.5, -32.3] }], {
    x: 5.6, y: 1.65, w: 7.1, h: 4.6, barDir: 'col', chartColors: [HEX.accent1], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0', dataLabelFontSize: 14, dataLabelColor: HEX.dk1, dataLabelFontFace: '+mn-lt',
    showTitle: true, title: 'Valeur actuelle nette à 10 % réel, M€', titleFontSize: 15, titleColor: HEX.dk2, titleFontFace: '+mn-lt',
    catAxisLabelColor: HEX.accent4, catAxisLabelFontSize: 13, catAxisLabelFontFace: '+mn-lt', catAxisLabelPos: 'high',
    valAxisLabelColor: HEX.accent4, valAxisLabelFontSize: 12, valAxisLabelFontFace: '+mn-lt', valAxisMinVal: -80, valAxisMaxVal: 0, valAxisMajorUnit: 20,
    valGridLine: { color: 'DDE5E8', size: 0.5 }, catGridLine: { style: 'none' }, showLegend: false,
  });
  tx(s, 'Valeurs de test de niveau C : PCI 7 MJ/kg, tarif 109 €/MWh, redevance 13,6 €/t, élimination 10 €/t, collecte nulle. Plus de puissance n’améliore pas la valeur et demande deux à trois fois plus de déchets.',
    { x: 5.6, y: 6.3, w: 7.1, h: 0.55, fontSize: 12, color: C.accent4 });
  s.addNotes('Le scénario A traite le même tonnage sans produire d’électricité. Il demande environ 27,6 €/t pour s’équilibrer contre 18,5 €/t pour B : l’électricité vaut environ 9 €/t dans ces hypothèses.');

  // 6. Sensibilités
  s = content('Résultats', 'L1  •  Sensibilités', 'Collecte, élimination et prix pèsent plus que la technologie');
  const sens = [
    ['Collecte à 10 €/t', -75.5], ['Élimination à 20 €/t', -51.3], ['Investissements +20 %', -48.0], ['Tarif 90 €/MWh', -45.5], ['PCI 5 MJ/kg', -44.7],
    ['Distance 77 km', -40.6], ['Disponibilité 75 %', -33.1], ['Cas de base', -25.0], ['PCI 9 MJ/kg', -14.1], ['Matières vendues 50 €/t', -12.3],
    ['Tarif 130 €/MWh', -2.3], ['Investissements −20 %', -2.0], ['Élimination gratuite', 1.4], ['Redevance 20 €/t', 7.4],
  ];
  s.addChart(pres.charts.BAR, [{ name: 'VAN', labels: sens.map(x => nb(x[0])), values: sens.map(x => x[1]) }], {
    x: 0.6, y: 1.6, w: 7.9, h: 5.25, barDir: 'bar', chartColors: [HEX.accent1], barGapWidthPct: 45,
    showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0', dataLabelFontSize: 12, dataLabelColor: HEX.dk1, dataLabelFontFace: '+mn-lt',
    showTitle: true, title: 'VAN du scénario B, une hypothèse modifiée à la fois, M€', titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: '+mn-lt',
    catAxisOrientation: 'maxMin', catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 12, catAxisLabelFontFace: '+mn-lt', catAxisLabelPos: 'low',
    valAxisLabelColor: HEX.accent4, valAxisLabelFontSize: 11, valAxisLabelFontFace: '+mn-lt', valAxisMinVal: -80, valAxisMaxVal: 20, valAxisMajorUnit: 20,
    valGridLine: { color: 'DDE5E8', size: 0.5 }, catGridLine: { style: 'none' }, showLegend: false,
  });
  card(s, 8.9, 1.7, 3.8, 4.9);
  tx(s, 'Pour une VAN nulle', { x: 9.15, y: 1.9, w: 3.3, h: 0.4, fontSize: 18, bold: true, color: C.text2 });
  tx(s, '18,5 €/t', { x: 9.15, y: 2.4, w: 3.3, h: 0.8, fontSize: 40, bold: true, color: C.accent1, valign: 'middle' });
  tx(s, 'de redevance, contre 13,6 testés', { x: 9.15, y: 3.2, w: 3.3, h: 0.35, fontSize: 14, color: C.accent4 });
  tx(s, 'ou', { x: 9.15, y: 3.65, w: 3.3, h: 0.3, fontSize: 14, bold: true, color: C.accent4 });
  tx(s, '132 €/MWh', { x: 9.15, y: 3.95, w: 3.3, h: 0.6, fontSize: 34, bold: true, color: C.accent1, valign: 'middle' });
  tx(s, 'de tarif, contre 109 testés', { x: 9.15, y: 4.6, w: 3.3, h: 0.35, fontSize: 14, color: C.accent4 });
  tx(s, 'Cas combiné défavorable (PCI 6, investissements +20 %, 77 km, élimination 20 €/t) : −106 M€.', { x: 9.15, y: 5.15, w: 3.3, h: 1.3, fontSize: 14, color: C.text1 });

  // 7. Juridique et technologie
  s = content('Résultats', 'L1  •  Diagnostic', 'Les questions juridiques et technologiques restent ouvertes');
  const col = (x, title, img, items) => {
    badge(s, x, 1.7, img, C.text2, 0.55);
    tx(s, title, { x: x + 0.75, y: 1.7, w: 5.0, h: 0.55, fontSize: 20, bold: true, color: C.text2, valign: 'middle' });
    items.forEach(([h, b], i) => {
      const y = 2.5 + i * 1.08;
      card(s, x, y, 5.8, 0.95, i % 2 ? C.accent6 : C.background2);
      tx(s, [{ text: h + '   ', options: { bold: true, color: C.accent1 } }, { text: b }], { x: x + 0.2, y: y + 0.06, w: 5.4, h: 0.83, fontSize: 14, valign: 'middle' });
    });
  };
  col(0.6, 'Droit et contrats', I.gavel, [
    ['Titre', 'Concession du Gouvernement central à partir de 5 MW (ordonnance-loi du 5 février 2025)'],
    ['Acheteur', 'Le rôle du CSSPEVK ne suffit pas à établir une obligation d’achat'],
    ['Déchets', 'L’article 8 confie l’approvisionnement à VIPRO S.A ; payeur à préciser'],
    ['Durées', 'Concession dès le bouclage financier, achat dès la mise en service'],
  ]);
  col(6.9, 'Technologie', I.tech, [
    ['Biodrum', 'Tambour de préparation de 23 à 130 t/j, sans production d’électricité'],
    ['Références', 'Aucune référence publiée de 16 MW sur ordures ménagères'],
    ['Biocrude', 'Aucun chiffre d’affaires d’exploitation, doute sur la continuité (rapport du 12 novembre 2026)'],
    ['Prêteurs', 'Technologie éprouvée et PCI d’au moins 7 MJ/kg en moyenne exigés'],
  ]);
  s.addNotes('Lecture documentaire à faire confirmer par un avocat inscrit en RDC. La durée : si la concession court dès le bouclage, trois années de construction ramènent les recettes à 22 ans (VAN de −25 à −27 M€).');

  // 8. L2 pilote
  s = content('Résultats', 'L2  •  Campagne pilote', 'Le pilote est prêt, sous réserve des accès et des devis');
  [['7', 'strates, dont Maluku'], ['21', 'lots primaires d’au moins 100 kg'], ['3', 'contrôles sur lot scindé'], ['5 jours', 'de terrain, du 15 au 19 février']].forEach(([b, l], i) => {
    const x = 0.6 + i * 3.08;
    card(s, x, 1.7, 2.85, 1.55);
    tx(s, b, { x: x + 0.25, y: 1.82, w: 2.4, h: 0.8, fontSize: 40, bold: true, color: C.accent1, valign: 'middle' });
    tx(s, l, { x: x + 0.25, y: 2.62, w: 2.4, h: 0.55, fontSize: 14, color: C.text1 });
  });
  const two = (x, img, title, lines) => {
    badge(s, x, 3.6, img, C.accent1, 0.5);
    tx(s, title, { x: x + 0.7, y: 3.6, w: 5.0, h: 0.5, fontSize: 18, bold: true, color: C.text2, valign: 'middle' });
    s.addText(lines.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < lines.length - 1 } })), { isTextBox: true, x, y: 4.25, w: 5.8, h: 2.4, fontSize: 14, color: C.text1, paraSpaceAfter: 6, valign: 'top', margin: 0 });
  };
  two(0.6, I.science, 'Ce que le pilote mesure', [
    'PCI et humidité du résidu, ramenés à l’état collecté',
    'Fraction résiduelle selon une règle de préparation écrite',
    'Variance par strate, pour fixer les effectifs de la T2',
    'Rapprochement des tickets ; il ne donne pas un tonnage annuel',
  ]);
  two(6.9, I.scale, 'Corrections de la version 0.2', [
    'Effectifs : 70 tris par strate au lieu de 214 pour une variabilité de 50 %',
    'Précision de ±10 % aussi calculée à l’échelle de la ville',
    'Humidité mesurée au prélèvement, perte en transit contrôlée',
    'Contrôles sur lots scindés avant tout tri',
  ]);
  s.addText([{ text: 'Budget   ', options: { bold: true, color: C.accent1 } }, { text: 'forfait de 15 000 EUR au poste B3 des TdR V4.1, à confirmer par les devis du laboratoire et du transport.' }],
    { isTextBox: true, x: 0.6, y: 6.15, w: 12.1, h: 0.55, fontSize: 15, color: C.text2, margin: [0, 0.25, 0, 0.25], valign: 'middle', fill: { color: C.accent6 } });

  // 9. Annexes
  pres.addSection({ title: 'Éléments manquants' });
  s = content('Éléments manquants', 'Réception au jalon G1', 'Les annexes du L1 attendent des pièces externes');
  const R = C.accent3, A = C.accent2, G = C.accent1;
  const ann = [
    ['L1  •  Diagnostic', 'Analyse documentaire faite', 'Avis juridique signé, pouvoirs des parties', A, 'Partiel'],
    ['L1-A  •  Sites', 'Cinq zones et grille de notation', 'Périmètre officiel, puis carte et fiche par site', R, 'Bloqué'],
    ['L1-B  •  Technologie', 'Revue des sources publiques', 'Dossier du fournisseur, données pilotes', A, 'Partiel'],
    ['L1-C  •  Seuils', 'Hypothèses de test', 'Courriers d’au moins deux prêteurs, devis', R, 'Manquant'],
    ['L1-D  •  EIES', 'Projet de TdR prêt', 'Bureau agréé, dépôt et observations de l’ACE', A, 'Partiel'],
    ['L2  •  Pilote', 'Protocole et registres prêts', 'Terrain, analyses, avis du statisticien', A, 'Avant terrain'],
  ];
  const trows = [[head('Pièce'), head('Fait'), head('Manquant'), head('État')]];
  ann.forEach(([p, f, m], i) => trows.push([cell(p, { bold: true }), cell(f), cell(m), cell('')].map(c => (c.options.fill = { color: i % 2 ? HEX.accent6 : HEX.lt2 }, c))));
  s.addTable(trows, { x: 0.6, y: 1.7, w: 12.1, colW: [2.6, 3.6, 4.3, 1.6], border: { type: 'solid', pt: 1, color: 'FFFFFF' }, rowH: 0.66 });
  ann.forEach((a, i) => chip(s, 11.12, 1.7 + 0.66 * (i + 1) + 0.17, a[4], a[3]));

  // 10. Matrice des éléments manquants
  s = content('Éléments manquants', 'Éléments manquants', 'Huit domaines sans pièce probante');
  const miss = [
    [I.map, 'Site', 'Polygone officiel de Kia Mona, titres et servitudes', 'CSSPEVK, services fonciers', 'Bloquant'],
    [I.recycle, 'Gisement', 'Tonnages réels et contrats ; le protocole donne 4 Mt/an et 7 000 à 9 000 t/j', 'REGEDEK, Ville, opérateurs', 'Bloquant'],
    [I.payer, 'Payeur', 'Payeur de la redevance, acheteur de l’électricité, budget', 'Avocat, CSSPEVK', 'Bloquant'],
    [I.truck, 'Collecte', 'Portée de l’article 8 : 10 €/t de collecte coûtent 50 M€ de VAN', 'Parties, avocat', 'Bloquant'],
    [I.tech, 'Technologie', 'Dossier du fournisseur, références en service, garanties', 'Fournisseur', 'Important'],
    [I.grid, 'Réseau', 'Capacité libre au poste 220 kV de Maluku', 'SNEL', 'Important'],
    [I.bank, 'Prêteurs', 'Seuils de couverture, part de dette, sûretés', 'Prêteurs et IFD', 'Important'],
    [I.leaf, 'Étude d’impact', 'Bureau agréé, dépôt des TdR, position de l’ACE', 'ACE', 'Important'],
  ];
  const cw = (12.1 - 3 * 0.25) / 4;
  miss.forEach(([img, h, b, who, lvl], i) => {
    const x = 0.6 + (i % 4) * (cw + 0.25), y = 1.7 + Math.floor(i / 4) * 2.5;
    const colr = lvl === 'Bloquant' ? R : A;
    card(s, x, y, cw, 2.3);
    badge(s, x + 0.2, y + 0.2, img, colr, 0.5);
    tx(s, h, { x: x + 0.85, y: y + 0.2, w: cw - 1.0, h: 0.5, fontSize: 17, bold: true, color: C.text2, valign: 'middle' });
    tx(s, b, { x: x + 0.2, y: y + 0.85, w: cw - 0.4, h: 1.05, fontSize: 14 });
    tx(s, who, { x: x + 0.2, y: y + 1.85, w: cw - 0.4, h: 0.35, fontSize: 12, italic: true, color: C.accent4 });
  });
  tx(s, [{ text: 'Rouge : bloquant pour la décision.   ', options: { color: R, bold: true } }, { text: 'Ambre : nécessaire à la réception au jalon G1.', options: { color: A, bold: true } }],
    { x: 0.6, y: 6.62, w: 12.1, h: 0.3, fontSize: 12 });

  // 11. Qui fournit quoi
  s = content('Éléments manquants', 'Plan de collecte', 'Qui doit fournir quoi, et quand');
  const plan = [
    ['Plan directeur géoréférencé, périmètre, réserves foncières', 'CSSPEVK', 'S1 (4 au 8 janv.)', 'S2'],
    ['Avis sur le payeur, le titre de production, le contrat de traitement', 'Avocat congolais', 'S1', 'S11 (15 au 19 mars)'],
    ['Procédé, références, douze mois de données, garanties, comptes', 'Fournisseur', 'S1', 'S5 (1er au 5 févr.)'],
    ['Procédure, contenu des TdR, agrément des bureaux', 'ACE', 'S1', 'Réponse écrite datée'],
    ['Capacité libre au poste 220 kV de Maluku', 'SNEL', 'S1', 'S6 (8 au 12 févr.)'],
    ['Tonnages, circuits, flotte, coûts, contrats', 'REGEDEK et Ville', 'S1', 'Avant le pilote'],
    ['Ratios exigés, exigences environnementales et sociales', 'Prêteurs', 'S6', 'Avant G1'],
    ['Laboratoire accrédité, statisticien, trois devis par sous-traitance', 'VIPRO S.A', 'S3 (18 au 22 janv.)', 'Dossier G0'],
  ];
  const prow = [[head('Demande'), head('Destinataire'), head('Envoi'), head('Réponse attendue')]];
  plan.forEach((r, i) => prow.push(r.map((t, j) => cell(t, { bold: j === 1, fill: { color: i % 2 ? HEX.accent6 : HEX.lt2 } }))));
  s.addTable(prow, { x: 0.6, y: 1.7, w: 12.1, colW: [5.6, 2.3, 2.1, 2.1], border: { type: 'solid', pt: 1, color: 'FFFFFF' }, rowH: 0.52 });
  tx(s, 'Chaque demande porte un identifiant dans le classeur L0 ; relance après cinq jours ouvrés, arbitrage en réunion hebdomadaire.', { x: 0.6, y: 6.55, w: 12.1, h: 0.35, fontSize: 12, italic: true, color: C.accent4 });

  // 12. Chemin critique
  s = content('Éléments manquants', 'Chemin critique', 'Trois dépendances fixent la date de G1');
  const crit = [
    ['1', 'Périmètre officiel et accès', 'Sans lui, ni notation des sites (L1-A) ni campagne pilote.', 'Lettre au CSSPEVK dès S0, visite de démarrage en S2.'],
    ['2', 'Avis juridique sur le payeur', 'Conditionne la redevance, l’achat de l’électricité et la structure du projet.', 'Mandat de l’avocat en S1, avis signé en S11.'],
    ['3', 'Résultats de laboratoire', 'PCI et humidité décident du dimensionnement et des effectifs de la T2.', 'Contrat et autorisations d’envoi dès S3, humidité mesurée sur place.'],
  ];
  crit.forEach(([n, h, why, how], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.75, 3.85, 4.15);
    s.addText(n, { isTextBox: true, x: x + 0.3, y: 2.0, w: 0.7, h: 0.7, fontSize: 24, bold: true, color: C.background1, align: 'center', valign: 'middle', margin: 0, shape: pres.shapes.OVAL, fill: { color: C.text2 } });
    tx(s, h, { x: x + 1.15, y: 2.0, w: 2.5, h: 0.75, fontSize: 18, bold: true, color: C.text2, valign: 'middle' });
    tx(s, 'Pourquoi', { x: x + 0.3, y: 3.0, w: 3.3, h: 0.3, fontSize: 12, bold: true, color: C.accent3 });
    tx(s, why, { x: x + 0.3, y: 3.3, w: 3.3, h: 1.05, fontSize: 14 });
    tx(s, 'Parade', { x: x + 0.3, y: 4.45, w: 3.3, h: 0.3, fontSize: 12, bold: true, color: C.accent1 });
    tx(s, how, { x: x + 0.3, y: 4.75, w: 3.3, h: 1.0, fontSize: 14 });
  });
  tx(s, 'Repli prévu au L0 : G1 peut glisser jusqu’au 28 avril 2027 sans arrêter le travail documentaire.', { x: 0.6, y: 6.2, w: 12.1, h: 0.4, fontSize: 15, bold: true, color: C.text2 });

  // 13. Décisions
  pres.addSection({ title: 'Décisions' });
  s = pres.addSlide({ masterName: 'CLOTURE', sectionTitle: 'Décisions' });
  s.addText('DÉCISIONS DEMANDÉES', { placeholder: 'eyebrow' });
  s.addText('Quatre décisions pour tenir le calendrier', { placeholder: 'title' });
  const dec = [
    'Prendre acte des versions 0.2 du L1 et du L2 comme versions de travail, avant leur réception au jalon G1.',
    'Autoriser l’envoi des demandes de données de S1 : CSSPEVK, avocat, fournisseur, ACE, SNEL, REGEDEK et Banque mondiale.',
    'Installer le Comité de Suivi et désigner le Directeur d’étude.',
    'Valider le principe de la campagne pilote du 15 au 26 février 2027, sous réserve des accès, des devis et du visa du statisticien.',
  ];
  dec.forEach((t, i) => {
    const y = 1.75 + i * 1.22;
    s.addText(String(i + 1), { isTextBox: true, x: 0.6, y, w: 0.75, h: 0.75, fontSize: 26, bold: true, color: C.text2, align: 'center', valign: 'middle', margin: 0, shape: pres.shapes.OVAL, fill: { color: C.accent5 } });
    tx(s, t, { x: 1.65, y: y - 0.05, w: 11.0, h: 0.85, fontSize: 18, color: C.background1, valign: 'middle' });
  });
  s.addNotes('Les décisions 2 et 3 conditionnent le chemin critique : sans lettre au CSSPEVK ni Directeur d’étude, aucune demande de données ne part en S1.');

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('écrit', OUT);
})();
