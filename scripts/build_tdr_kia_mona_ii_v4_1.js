const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel,
  AlignmentType, WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak,
  Header, Footer, PageNumber, TableOfContents, PageOrientation,
} = require('docx');

const FONT = 'Arial';
const W = 9638; // largeur utile A4 avec marges 2 cm (11906 - 2*1134)
const ACCENT = '1F4E79';
const LIGHT = 'DCE6F1';
const GREY = 'F2F2F2';

// ---------- helpers ----------
function runs(text, opts = {}) {
  // **gras** en ligne
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map(p => p.startsWith('**')
    ? new TextRun({ text: p.slice(2, -2), bold: true, font: FONT, size: opts.size || 20, color: opts.color })
    : new TextRun({ text: p, font: FONT, size: opts.size || 20, italics: opts.italics, color: opts.color, bold: opts.bold }));
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o), spacing: { after: 120, line: 276 }, alignment: o.align || AlignmentType.JUSTIFIED });
const Note = t => new Paragraph({ children: runs(t, { italics: true, size: 18, color: '404040' }), spacing: { after: 120 },
  border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 6 } }, indent: { left: 200 } });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t })], pageBreakBefore: false });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: t })] });
const B = (t, lvl = 0) => new Paragraph({ numbering: { reference: 'bul', level: lvl }, children: runs(t), spacing: { after: 60 } });
const N = (t, ref = 'num') => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { after: 60 } });
const BR = () => new Paragraph({ children: [new PageBreak()] });

const border = { style: BorderStyle.SINGLE, size: 4, color: 'A6A6A6' };
const borders = { top: border, bottom: border, left: border, right: border };

function T(header, rows, widths, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = W / total;
  const cw = widths.map(w => Math.floor(w * scale));
  cw[cw.length - 1] += W - cw.reduce((a, b) => a + b, 0);
  const mk = (txt, i, head, shade) => new TableCell({
    width: { size: cw[i], type: WidthType.DXA }, borders,
    shading: head ? { fill: ACCENT, type: ShadingType.CLEAR, color: 'auto' } : (shade ? { fill: shade, type: ShadingType.CLEAR, color: 'auto' } : undefined),
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: String(txt).split('\n').map(line => new Paragraph({ children: runs(line, { size: 17, color: head ? 'FFFFFF' : undefined, bold: head }), spacing: { after: 20 } })),
  });
  const trs = [new TableRow({ tableHeader: true, children: header.map((h, i) => mk(h, i, true)) })];
  rows.forEach((r, ri) => {
    const isTotal = o.totalLast && ri === rows.length - 1;
    trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => mk(isTotal ? `**${c}**` : c, i, false, isTotal ? LIGHT : (ri % 2 ? GREY : undefined))) }));
  });
  return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: trs }), new Paragraph({ spacing: { after: 120 }, children: [] })];
}

// ---------- budget ----------
const J = 20; // jours facturables par homme-mois
const RATE = { c1: 1000, c2: 750, c3: 350, c4: 220 }; // EUR par jour, hors taxes
const HM = (hm, cat) => hm * J * RATE[cat];
const S = (t1, t2, t3, t4, t5 = 0) => ({ T1: t1, T2: t2, T3: t3, T4: t4, T5: t5 });
const SP = { all: S(.2, .2, .35, .25), t1: S(1, 0, 0, 0), t2: S(0, 1, 0, 0), t3: S(0, 0, 1, 0), t4: S(0, 0, 0, 1), t5: S(0, 0, 0, 0, 1),
  t23: S(0, .5, .5, 0), t34: S(0, 0, .6, .4), t123: S(.3, .4, .3, 0), t234: S(0, .3, .4, .3), t14: S(.5, 0, 0, .5), t13: S(.5, 0, .5, 0) };
// [code, lot, désignation, quantité affichée, quantité, prix unitaire, travail d’analyse au bureau, répartition par tranche]
const BUD = [
  ['A1', 'A', 'Direction d’étude (H1), expert international principal', '6 h-m', 6, J * RATE.c1, false, SP.all],
  ['A2', 'A', 'Coordination de terrain, qualité et HSE à Kinshasa (H10)', '6 h-m', 6, J * RATE.c4, false, SP.all],
  ['A3', 'A', 'Intégration, rédaction, revue contradictoire des livrables (travaux d’analyse au bureau, équivalent chef de mission)', '7 h-m éq.', 7, J * RATE.c1, true, SP.all],
  ['A4', 'A', 'Gestion des données, SIG et data room (travaux d’analyse au bureau, équivalent expert SIG)', '6 h-m éq.', 6, J * RATE.c2, true, SP.all],
  ['B1', 'B', 'Expert déchets, signataire du plan d’échantillonnage (H2)', '3 h-m', 3, J * RATE.c2, false, SP.t123],
  ['B2', 'B', 'Analyse du gisement, projections, logistique de collecte (travaux d’analyse au bureau)', '5 h-m éq.', 5, J * RATE.c2, true, SP.t123],
  ['B3', 'B', 'Campagne pilote', 'forfait', 1, 15000, false, SP.t1],
  ['B4', 'B', 'Panels de pesée des ménages (8 jours)', '400 ménages-campagnes', 400, 45, false, SP.t2],
  ['B5', 'B', 'Pesées des producteurs non ménagers', '60 producteurs-campagnes', 60, 60, false, SP.t2],
  ['B6', 'B', 'Comptage et pesée des camions sur les sites d’apport', 'forfait', 1, 6000, false, SP.t2],
  ['B7', 'B', 'Tris de composition (au moins 100 kg)', '140 échantillons', 140, 120, false, SP.t2],
  ['B8', 'B', 'Analyses de laboratoire accrédité, envoi compris', '47 échantillons', 47, 700, false, SP.t2],
  ['C1', 'C', 'Géotechnicien signataire (H5)', '1 h-m', 1, J * RATE.c3, false, SP.t23],
  ['C2', 'C', 'Interprétation géotechnique, hydrologie, traitement topographique (travaux d’analyse au bureau)', '3 h-m éq.', 3, 41000 / 3, true, SP.t23],
  ['C3', 'C', 'Reconnaissance des sites de la short-list (sondages, essais, fosses)', '3 sites', 3, 25000, false, SP.t2],
  ['C4', 'C', 'Levé topographique du site retenu et des corridors', 'forfait', 1, 35000, false, SP.t3],
  ['C5', 'C', 'Mobilisation et repli de l’atelier de sondage', 'forfait', 1, 25000, false, SP.t3],
  ['C6', 'C', 'Sondages carottés du site retenu', '240 m', 240, 150, false, SP.t3],
  ['C7', 'C', 'Essais in situ (CPT ou SPT)', '20 essais', 20, 400, false, SP.t3],
  ['C8', 'C', 'Essais de laboratoire sur sols et géophysique', 'forfait', 1, 21000, false, SP.t3],
  ['C9', 'C', 'Piézomètres et suivi sur deux saisons', '6 unités', 6, 3000, false, SP.t23],
  ['C10', 'C', 'Relevés hydrologiques de terrain', 'forfait', 1, 10000, false, SP.t3],
  ['D1', 'D', 'Ingénieur procédés, signataire de l’analyse technologique (H3)', '3 h-m', 3, J * RATE.c1, false, SP.t23],
  ['D2', 'D', 'Analyse technologique, bilans masse-énergie, comparaison des options (travaux d’analyse au bureau)', '2 h-m éq.', 2, J * RATE.c1, true, SP.t23],
  ['D3', 'D', 'Essais de traitement sur déchets représentatifs (Annexe J)', '2 essais', 2, 60000, false, SP.t23],
  ['D4', 'D', 'Visites de références industrielles', '2 visites', 2, 15000, false, SP.t2],
  ['E1', 'E', 'Ingénieur électricien, interface avec le gestionnaire de réseau (H4)', '1,5 h-m', 1.5, J * RATE.c2, false, SP.t3],
  ['E2', 'E', 'Études de raccordement (travaux d’analyse au bureau)', '1,5 h-m éq.', 1.5, J * RATE.c2, true, SP.t3],
  ['E3', 'E', 'Avant-projet sommaire : procédés, génie civil, électricité (travaux d’analyse au bureau)', '6 h-m éq.', 6, J * RATE.c2, true, SP.t3],
  ['F1', 'F', 'Spécialiste environnement (H7) et spécialiste social (H8)', '6 h-m', 6, J * RATE.c3, false, SP.t234],
  ['F2', 'F', 'Rédaction de l’EIES, modélisations, PGES (travaux d’analyse au bureau)', '5 h-m éq.', 5, 59000 / 5, true, SP.t234],
  ['F3', 'F', 'Campagnes d’état initial (air, bruit, eaux, sols, biodiversité)', '2 campagnes', 2, 45000, false, SP.t23],
  ['F4', 'F', 'Recensement des personnes affectées et enquêtes socio-économiques', 'forfait', 1, 60000, false, SP.t3],
  ['F5', 'F', 'Consultations publiques', '8 réunions', 8, 3000, false, SP.t3],
  ['G1', 'G', 'Expert financement (H6) et juriste congolais (H9)', '4 h-m', 4, (2 * J * RATE.c1 + 2 * J * RATE.c3) / 4, false, SP.t14],
  ['G2', 'G', 'Modèle financier, analyse économique, structuration juridique (travaux d’analyse au bureau)', '13,5 h-m éq.', 13.5, 204500 / 13.5, true, SP.t34],
  ['G3', 'G', 'Consultations des prêteurs (déplacements)', 'forfait', 1, 10000, false, SP.t13],
  ['H1', 'H', 'Ingénieur indépendant (technologie, essais, APS)', 'forfait', 1, 75000, false, SP.t234],
  ['H2', 'H', 'Audit du modèle financier', 'forfait', 1, 35000, false, SP.t4],
  ['H3', 'H', 'Statisticien, économiste et revue environnementale et sociale indépendants', 'forfait', 1, 30000, false, SP.t123],
  ['H4', 'H', 'Avis juridique formel d’un cabinet congolais', 'forfait', 1, 40000, false, SP.t14],
  ['I1', 'I', 'Missions internationales (billets, hébergement, indemnités)', '15 missions', 15, 3200, false, SP.all],
  ['I2', 'I', 'Véhicules et transport local', '28 véhicules-mois', 28, 2500, false, SP.all],
  ['I3', 'I', 'Équipements de protection, santé au travail, assurances', 'forfait', 1, 18000, false, SP.all],
  ['I4', 'I', 'Hébergement sécurisé des données et data room', 'forfait', 1, 6000, false, SP.all],
  ['T5a', 'J', 'APD : direction et signatures (H1, H3)', '3 h-m', 3, J * RATE.c1, false, SP.t5],
  ['T5b', 'J', 'APD : production des études et plans (travaux d’analyse au bureau)', '10 h-m éq.', 10, J * RATE.c2, true, SP.t5],
  ['T5c', 'J', 'APD : revue de l’ingénieur indépendant', 'forfait', 1, 20000, false, SP.t5],
];
const LOTS = { A: 'Direction, coordination et données', B: 'Gisement et laboratoires', C: 'Sites, topographie, géotechnique, hydrologie', D: 'Technologie et essais',
  E: 'Ingénierie et raccordement', F: 'Environnement et social', G: 'Finance, économie, juridique', H: 'Validation indépendante (contrats distincts)', I: 'Logistique, HSE, assurances', J: 'Tranche optionnelle T5 : APD' };
const PROV = 0.10; // provision pour aléas
const r0 = x => Math.round(x / 100) * 100;
const lineCalc = l => { const mv = r0(l[4] * l[5]); const dec = l[6] ? r0(mv * 0.5) : 0; return { mv, dec, net: mv - dec }; };
const fmt = n => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');
const sum = (arr, f) => arr.reduce((a, l) => a + f(l), 0);
const firm = BUD.filter(l => l[1] !== 'J'), opt = BUD.filter(l => l[1] === 'J');
const MV = sum(firm, l => lineCalc(l).mv), DEC = sum(firm, l => lineCalc(l).dec), NET = MV - DEC;
const PRV = r0(NET * PROV), TOT = NET + PRV;
const OPT = sum(opt, l => lineCalc(l).net), OPTP = r0(OPT * PROV), OPTT = OPT + OPTP;
const AI_MV = sum(firm.filter(l => l[6]), l => lineCalc(l).mv);
const byTr = tr => r0(sum(BUD, l => lineCalc(l).net * (l[7][tr] || 0)) * (1 + PROV));
const TR = ['T1', 'T2', 'T3', 'T4', 'T5'].map(t => [t, byTr(t)]);
TR[3][1] = TOT - TR[0][1] - TR[1][1] - TR[2][1]; TR[4][1] = OPTT;
const LOW = 0.75, HIGH = 1.35;

// ---------- contenu ----------
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));

// Page de garde
add(
  new Paragraph({ spacing: { before: 1800, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'RÉPUBLIQUE DÉMOCRATIQUE DU CONGO', font: FONT, size: 22, bold: true, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: 'Protocole d’accord CSSPEVK-VIPRO S.A (version de juillet 2026)', font: FONT, size: 20, color: '595959' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'TERMES DE RÉFÉRENCE', font: FONT, size: 44, bold: true, color: ACCENT })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: 'Étude de faisabilité détaillée technique, financière, économique, environnementale et sociale', font: FONT, size: 28, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 800 }, children: [new TextRun({ text: 'Système intégré de gestion des déchets solides municipaux et de valorisation énergétique « Kia Mona II », Commune de Maluku, Ville de Kinshasa', font: FONT, size: 24 })] }),
  ...T(['Rubrique', 'Information'], [
    ['Statut du document', 'Version V4.1, budget chiffré et annexes obligatoires de L1. À approuver par le Comité d’investissement de VIPRO S.A, puis à valider par le Comité de Suivi CSSPEVK-VIPRO S.A'],
    ['Date', '17 décembre 2026 (révision rédactionnelle de la V4.0 du même jour)'],
    ['Base documentaire', 'Protocole d’accord CSSPEVK-VIPRO S.A, juillet 2026 ; TdR V1.0 à V4.0 ; note « TdR Kia Mona II V2 Actionnaires »'],
    ['Mode de réalisation', 'Travaux d’analyse au bureau confiés à la cellule d’analyse du Consultant ; travaux de terrain, signatures et validations indépendantes assurés par des personnes et organismes qualifiés (chapitres 6 et 18)'],
    ['Confidentialité', 'Document soumis aux articles 12 et 16 du Protocole et au NCNDA (Annexe B)'],
  ], [2600, 7000]),
  BR(),
);

// Mode d'emploi
add(
  H1('Mode de lecture et conventions'),
  P('Les présents Termes de Référence (TdR) distinguent systématiquement l’origine et le niveau de certitude de chaque élément. Les marqueurs suivants sont utilisés dans l’ensemble du document :'),
  ...T(['Marqueur', 'Signification', 'Conséquence pour l’étude'], [
    ['[P]', 'Élément tiré du Protocole d’accord (déclaratif, indicatif et non engageant selon l’article 4)', 'Doit être vérifié ; ne vaut pas donnée observée'],
    ['[TdR]', 'Exigence ou proposition introduite par les présents TdR', 'Opposable au Consultant une fois les TdR validés'],
    ['[Q]', 'Quantité minimale indicative (échantillons, sondages, hommes-mois)', 'À confirmer ou ajuster par le Consultant dans son offre technique, avec justification'],
    ['[V]', 'Point devant faire l’objet d’une validation indépendante', 'Ne peut être réceptionné sur la seule base du rapport du Consultant ni de la revue croisée interne'],
  ], [1200, 5000, 3400]),
  P('Dans les présents TdR, le terme « **Consultant** » désigne l’entité contractuellement responsable de l’étude, à savoir VIPRO S.A ou le bureau d’études qu’elle mandate, représentée par le **Directeur d’étude**, une personne physique. La cellule d’analyse décrite au chapitre 6 est un moyen de production du Consultant : elle ne signe ni ne valide aucun livrable.'),
  P('Trois modes d’exécution sont distingués pour chaque tâche :'),
  B('**Mode D, à distance** : travaux de bureau réalisables sans présence sur site (revue documentaire, SIG, modélisation, rédaction), exécutés par la cellule d’analyse du Consultant.'),
  B('**Mode T, terrain obligatoire** : mesures, prélèvements, enquêtes, levés, sondages, consultations et entretiens qui ne peuvent être remplacés par une source secondaire ni par une estimation.'),
  B('**Mode V, validation indépendante** : contrôle par une entité distincte de l’auteur (laboratoire accrédité, ingénieur indépendant, auditeur de modèle, autorité compétente, gestionnaire de réseau).'),
  Note('Avertissement : les textes juridiques, statistiques de déchets, capacités et caractéristiques technologiques cités proviennent du Protocole et n’ont pas été vérifiés de manière indépendante pour la rédaction des présents TdR. Les ordres de grandeur numériques présentés au chapitre 11 sont des calculs illustratifs fondés sur des paramètres hypothétiques, non des données de conception.'),
  BR(),
  new Paragraph({ children: [new TextRun({ text: 'Sommaire', font: FONT, size: 28, bold: true, color: ACCENT })], spacing: { after: 200 } }),
  new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-2' }),
  Note('Mettre à jour le sommaire dans Word : clic droit > Mettre à jour les champs.'),
  BR(),
);

// Note actionnaires
add(
  H1('Note de décision à l’attention des actionnaires de VIPRO S.A'),
  Note('Section interne à VIPRO S.A. À retirer avant toute transmission des TdR au CSSPEVK ou à des tiers. Elle ne modifie pas le Protocole sans accord des Parties.'),
  P('**Objet** : approuver le principe d’une étude progressive par tranches, les plafonds budgétaires de chaque tranche et les critères de passage, sans préjuger de la décision finale d’investissement.'),
  P(`**Budget proposé** : ${fmt(TOT)} EUR hors taxes pour les tranches T1 à T4, provision pour aléas de 10 % comprise, auxquels s’ajoutent ${fmt(OPTT)} EUR pour la tranche optionnelle T5 (APD). La fourchette d’estimation va de ${fmt(r0(TOT * LOW))} à ${fmt(r0(TOT * HIGH))} EUR. Le détail figure au § 16.5 et à l’Annexe D.`),
  H2('Décisions proposées'),
  N('Autoriser la tranche T1 : cadrage et préfaisabilité (jalons G0 à G1).', 'num3'),
  N('Désigner le Directeur d’étude et constituer le Comité d’investissement.', 'num3'),
  N('Autoriser sous conditions les campagnes de terrain (tranche T2), à déclencher au jalon G1.', 'num3'),
  N('Mandater une revue indépendante (ingénieur indépendant, auditeur de modèle) sous contrats distincts.', 'num3'),
  N('Interdire tout engagement EPC, tout endettement et toute garantie avant la décision du jalon G4.', 'num3'),
  H2('Matrice de décision'),
  ...T(['À approuver maintenant', 'À ne pas approuver à ce stade'], [
    ['Mandat de cadrage (tranche T1)', 'Capacité installée définitive'],
    ['Directeur d’étude', 'Prix du PPA'],
    [`Plafond de T1 : ${fmt(TR[0][1])} EUR`, 'Montant de la redevance de traitement'],
    ['Budget et calendrier des campagnes (T2), sous condition du G1', 'Investissement EPC'],
    ['Critères de passage G1 à G4 et critères éliminatoires X1 à X7', 'Endettement'],
    ['Politique des outils et confidentialité (Annexe L)', 'Demande de garantie souveraine'],
    ['Choix des valideurs indépendants', 'Attribution foncière non documentée'],
    ['Conditions de divulgation aux financeurs', '-'],
  ], [4800, 4800]),
  H2('Tranches et plafonds'),
  ...T(['Tranche', 'Contenu', 'Déclenchement', 'Plafond HT (EUR)'], [
    ['T1, ferme', 'Cadrage, préfaisabilité, campagne pilote, diagnostic juridique', 'Approbation de la présente note', fmt(TR[0][1])],
    ['T2, conditionnelle', 'Campagnes complètes, reconnaissance des sites, essais technologiques', 'G1', fmt(TR[1][1])],
    ['T3, conditionnelle', 'Investigations du site, APS, raccordement, EIES, modèle', 'G2', fmt(TR[2][1])],
    ['T4, conditionnelle', 'Audit, structuration, note d’investissement', 'G3', fmt(TR[3][1])],
    ['Total T1 à T4', '', '', fmt(TOT)],
  ], [1800, 4200, 2000, 1600], { totalLast: true }),
  P(`Tranche optionnelle T5 (APD et appui à la transaction), déclenchée par un GO au jalon G4 : ${fmt(OPTT)} EUR.`),
  P('Deux points méritent l’attention du Comité. D’abord, les travaux d’analyse au bureau sont valorisés à 50 % du prix de marché, conformément à la règle retenue par la direction ; ce montant ne correspond pas à leurs coûts directs, qui sont nettement inférieurs. Ensuite, si VIPRO S.A devait un jour demander le remboursement de ses frais d’études au titre de l’article 12 du Protocole ou de l’article B.6 du NCNDA, seuls les coûts réellement engagés et justifiés seraient recevables. Il convient donc de conserver dès maintenant les factures et les feuilles de temps.'),
  H2('Modifications apportées depuis la V1.0'),
  ...T(['Amélioration', 'Origine', 'Emplacement'], [
    ['Note de décision et matrice actionnariale', 'Note V2', 'Présente section'],
    ['Distinction entre le Consultant responsable (Directeur d’étude) et la cellule d’analyse', 'Note V2', 'Mode de lecture, chapitres 6, 16, 17'],
    ['Tranches fermes et conditionnelles, jalons G0 à G4', 'Note V2', 'Chapitre 14'],
    ['Critères éliminatoires X1 à X7 ; seuils financiers fixés avec les prêteurs au G1', 'Note V2', 'Chapitre 13'],
    ['Définitions des flux de tonnages', 'Note V2', '§ 4.3'],
    ['Scénarios A à D, variante modulaire et variante technologique', 'Note V2', 'Chapitre 11'],
    ['Livrables L0 à L12 et contenu obligatoire de chaque livrable', 'Note V2', 'Chapitre 15'],
    ['Bordereau par lots avec tranche déclenchante', 'Note V2', 'Annexe D'],
    ['Data room à accès gradué ; droits après transfert BOT', 'Note V2', 'Chapitre 19'],
    ['Annexes RACI, essais technologiques, tests du modèle, politique des outils, fiche GO/NO-GO', 'Note V2', 'Annexes I à M'],
    ['Organisation de la production et contrôle qualité à trois niveaux', 'Instruction du 28 octobre 2026, maintenue', 'Chapitre 6'],
    ['Quantités minimales [Q] et analyse des incohérences du Protocole', 'V1.0, maintenues', 'Chapitres 2 et 9, Annexe C'],
    ['Budget chiffré aux prix de marché, décote de 50 % sur les travaux d’analyse au bureau', 'Demande du 13 novembre 2026', '§ 16.5 et Annexe D'],
    ['Contenu des annexes obligatoires du rapport L1 (L1-A à L1-D)', 'V4.0 du 17 décembre 2026', 'Chapitre 15'],
  ], [4600, 2200, 2800]),
  Note('Ajustement apporté à la note V2. Celle-ci admettait qu’une condition non satisfaite donne lieu à un GO conditionnel. La présente version distingue un critère dont l’échec est démontré (NO-GO) d’un critère dont la satisfaction n’est pas encore démontrée (GO conditionnel possible).'),
  BR(),
);

// 1 Contexte
add(
  H1('1. Contexte et fondement documentaire'),
  P('Le Protocole d’accord conclu entre le Comité Stratégique pour la Supervision du Projet d’Extension de la Ville de Kinshasa (CSSPEVK) et la société VIPRO S.A établit un cadre de collaboration non engageant financièrement pour la préparation d’une Solution Intégrée de Gestion des Déchets couvrant la sensibilisation, la pré-collecte, le tri mécanique, le recyclage des matières valorisables et la Valorisation Énergétique de la seule fraction résiduelle non recyclable, au moyen de la technologie Biodrum [P].'),
  P('Les hypothèses de structuration retenues par le Protocole (article 4) sont reprises ci-dessous avec leur statut. Aucune n’est considérée comme acquise par les présents TdR.'),
  ...T(['Paramètre', 'Hypothèse du Protocole [P]', 'Statut [P]', 'Traitement par l’étude [TdR]'], [
    ['Capacité', '1 unité Biodrum de 16 MW (Jalon 1) ; 2e unité facultative de 16 MW (32 MW cumulés)', 'Provisoire, à valider en Phase 2', 'Quatre scénarios, de A (sans électricité) à D (capacité optimisée) (chapitre 11)'],
    ['Structure juridique', 'Concession BOT, loi n° 14/011 du 17 juin 2014', 'À confirmer en Phase 3', 'Volet 12 : vérification juridique et montage'],
    ['Acheteur d’énergie', 'CSSPEVK, contrepartie unique (PPA)', 'Hypothèse de travail', 'Vérification de capacité juridique et financière (volets 1, 8, 12)'],
    ['Redevances déchets', 'Tipping fees payées par le CSSPEVK', 'Hypothèse de travail', 'Analyse de solvabilité et de source de paiement'],
    ['Monnaie', 'Contrats libellés en euros', 'Principe directeur', 'Modèle en EUR avec analyse du risque CDF/convertibilité'],
    ['Financement', 'Fonds propres et dette senior VIPRO S.A et investisseurs, sans budget de l’État', 'Sous réserve du bouclage financier', 'Plan de financement et tests de bancabilité (volet 9)'],
    ['Durée', '25 ans à compter du bouclage financier, construction incluse', 'Ferme, à préciser', 'Voir incohérence n° 3 (chapitre 2)'],
    ['Site', 'Commune de Maluku ; site non encore alloué', '-', 'Identification et validation : préalable à l’ingénierie détaillée (volet 3)'],
  ], [1500, 3100, 1700, 3300]),
  P('Le Protocole prévoit également qu’une **étude de marché actualisée** soit réalisée et soumise au CSSPEVK et qu’elle conditionne le passage à la Phase 3 (article 3.1) [P]. Elle est intégrée au volet 8 des présents TdR.'),
);

// 2 Incohérences
add(
  H1('2. Points du Protocole à clarifier avant ou au démarrage'),
  P('La lecture du Protocole fait apparaître des points qui affectent directement la conception de l’étude. Ils ne remettent pas en cause le Protocole mais doivent être tranchés par le Comité de Suivi, faute de quoi certains résultats de l’étude ne seraient pas interprétables.'),
  ...T(['N°', 'Constat (référence)', 'Effet sur l’étude', 'Décision attendue'], [
    ['1', 'Le préambule mentionne « environ 4 millions de tonnes » par an et « entre 7 000 et 9 000 tonnes par jour ». Or 7 000 à 9 000 t/j correspondent à environ 2,6 à 3,3 Mt/an, et 4 Mt/an à environ 11 000 t/j.', 'Le gisement de référence ne peut pas être tiré du Protocole.', 'Traiter ces chiffres comme non vérifiés ; le volet 2 établit le gisement par mesure.'],
    ['2', 'Le Protocole place l’IEE (M12-M15) après les études d’impact (M6-M12), alors qu’un examen initial précède usuellement une EIES.', 'Risque de séquence réglementaire inadaptée.', 'Faire confirmer la procédure et la séquence par l’ACE avant le jalon G0.'],
    ['3', 'Article 4 : concession de 25 ans à compter du bouclage financier, construction incluse. Annexe C : PPA de 25 ans à compter de la mise en service commerciale (COD).', 'La durée d’exploitation rémunérée diffère de la durée de la construction (environ 2 à 3 ans, à confirmer).', 'Arrêter une hypothèse de base ; le modèle testera les deux.'],
    ['4', 'Annexe C.2 : fourniture des déchets « par VIPRO S.A », contrat entre SPV et CSSPEVK, redevance payée par le CSSPEVK ; article 8 : VIPRO S.A assure l’approvisionnement.', 'Le débiteur de l’obligation de volume (put-or-pay) n’est pas identifiable ; le risque de volume ne peut pas être alloué.', 'Clarifier fournisseur, payeur et porteur du risque de volume.'],
    ['5', 'Article 9.1 (30 j, puis 8 j et 15 j d’escalade avant acceptation réputée) et article 10 (acceptation réputée à défaut d’observations sous 30 j) prévoient deux mécanismes différents.', 'Ambiguïté sur la date de réception des livrables.', 'Retenir un mécanisme unique (chapitre 17).'],
    ['6', 'L’APD figure à l’article 3.1 (études de faisabilité) et à la Phase 3 de l’article 6 (sous réserve de conclusions positives).', 'Ambiguïté sur le niveau d’ingénierie attendu de l’étude.', 'Proposition [TdR] : avant-projet sommaire dans l’étude ; APD en tranche conditionnelle après le jalon G4.'],
    ['7', 'Le Protocole a une durée de 12 mois, renouvelable automatiquement « conformément à la Loi Applicable » (article 17) ; l’étude dure environ 14 mois après mobilisation.', 'L’étude dépasse la durée initiale du Protocole.', 'Confirmer le renouvellement par écrit (article 24).'],
    ['8', 'L’étude est la propriété exclusive de VIPRO S.A, confidentielle et connue des seules Parties (article 12).', 'Un ingénieur indépendant, des prêteurs ou l’ACE doivent y accéder ; l’indépendance de l’étude n’est pas garantie par sa seule commande.', 'Autorisation écrite de VIPRO S.A définissant les droits d’accès des valideurs (chapitre 19).'],
    ['9', 'L’article 2 renvoie aux « Études visées à l’Article 2 » et l’article 5 au « chronogramme détaillé visé à l’Article 9 », que l’article 9 ne contient pas.', 'Renvois internes imprécis.', 'Correction de forme par avenant si nécessaire.'],
  ], [500, 3700, 2700, 2700]),
);

// 3 Objectifs
add(
  H1('3. Objectifs de l’étude et décisions attendues'),
  H2('3.1 Objectif général'),
  P('Établir, sur la base de données vérifiées, si la Solution Intégrée de Gestion des Déchets et sa composante de Valorisation Énergétique sont techniquement réalisables, juridiquement structurables, environnementalement et socialement acceptables, économiquement justifiées et finançables. L’étude doit permettre de déterminer la configuration, le site, le phasage et les conditions contractuelles qui offrent le meilleur rapport coût-bénéfice, conformément à l’article 8 du Protocole.'),
  H2('3.2 Objectifs spécifiques'),
  N('Quantifier et caractériser le gisement de déchets mobilisable, par saison et par origine, sur un horizon de 25 ans.'),
  N('Identifier, comparer et faire valider un site préférentiel et un site de repli dans la Commune de Maluku.'),
  N('Vérifier de manière indépendante la maturité, les performances et les garanties de la technologie Biodrum, et la comparer à des alternatives crédibles.'),
  N('Comparer quatre scénarios : A sans production électrique, B 16 MW, C 32 MW, D capacité supérieure optimisée, avec une variante de montée en puissance modulaire et une variante technologique.'),
  N('Concevoir la chaîne complète : pré-collecte, collecte, transfert, tri, recyclage, traitement de la fraction organique, valorisation énergétique, gestion des résidus.'),
  N('Définir le raccordement électrique et sa faisabilité avec le gestionnaire de réseau.'),
  N('Produire un modèle financier ouvert et audité, une analyse économique coûts-avantages et une évaluation de la bancabilité.'),
  N('Préparer l’EIES et ses instruments selon la procédure de l’ACE.'),
  N('Proposer la structuration BOT/PPA/WSA, la matrice des risques et le plan de mise en œuvre.'),
  H2('3.3 Décision finale attendue'),
  P('L’étude se conclut par une recommandation motivée **GO / GO conditionnel / NO-GO** fondée sur les critères du chapitre 22, et non sur la seule rentabilité financière.'),
);

// 4 Périmètre
add(
  H1('4. Périmètre de l’étude'),
  H2('4.1 Périmètre fonctionnel : la chaîne complète'),
  ...T(['Maillon', 'Contenu minimal', 'Liens avec les autres maillons'], [
    ['1. Sensibilisation et pré-collecte', 'Tri à la source, conteneurisation, pré-collecte de proximité, intégration du secteur informel', 'Qualité du gisement, taux de captage'],
    ['2. Collecte et transport', 'Circuits, flotte, fréquences, coûts, stations de transfert', 'Coût à la tonne livrée, distance au site'],
    ['3. Réception et tri', 'Pesée, tri mécanique et manuel, refus', 'Bilan matière, fraction résiduelle'],
    ['4. Recyclage', 'Plastiques, métaux, verre, papier-carton : filières, débouchés et prix', 'Revenus matières, réduction du PCI résiduel'],
    ['5. Traitement de la fraction organique', 'Compostage, digestion anaérobie ou séchage : options à comparer', 'Humidité et PCI de la fraction énergétique'],
    ['6. Valorisation énergétique', 'Chaîne Biodrum complète : préparation, conversion, récupération d’énergie, épuration des fumées', 'Puissance nette, émissions'],
    ['7. Résidus et rejets', 'Mâchefers, cendres volantes, résidus d’épuration, lixiviats, effluents ; exutoires', 'Coûts, conformité, besoin de CET'],
    ['8. Évacuation de l’énergie', 'Poste de livraison, ligne, point de raccordement', 'Production livrable, revenus PPA'],
  ], [2300, 4300, 3000]),
  H2('4.2 Périmètre géographique'),
  B('Zone d’implantation : Commune de Maluku, périmètre du Projet d’Extension de la Ville de Kinshasa (Kia Mona) [P].'),
  B('Zone de gisement : communes de Kinshasa et zones de Kia Mona susceptibles d’alimenter l’Installation ; leur délimitation est un résultat du volet 2, fondé sur les coûts de transport.'),
  B('Corridors : accès routiers et couloirs de raccordement électrique.'),
  H2('4.3 Définitions des flux de déchets'),
  P('Les tonnages ne sont jamais assimilés entre eux. Chaque livrable précise de quel flux il parle :'),
  ...T(['Flux', 'Définition', 'Source de mesure'], [
    ['Tonnes générées', 'Déchets produits par les ménages et les autres producteurs', 'Panels de pesée (chapitre 9)'],
    ['Tonnes collectées', 'Déchets pris en charge par un service de collecte formel ou informel', 'Données des opérateurs, comptages'],
    ['Tonnes livrées', 'Déchets réellement réceptionnés et pesés sur le site de l’Installation', 'Pont-bascule (projection)'],
    ['Tonnes recyclables', 'Fraction livrée pouvant être triée et vendue à une filière identifiée', 'Composition et étude de marché'],
    ['Tonnes énergétiquement exploitables', 'Fraction résiduelle conforme à la spécification d’entrée du procédé', 'Composition, laboratoire, essais'],
    ['Refus et rejets', 'Inertes, refus de tri, résidus de procédé à éliminer', 'Bilan matière'],
  ], [2600, 4400, 2600]),
  H2('4.4 Hors périmètre'),
  B('Déchets dangereux, médicaux non traités, radioactifs ou explosifs, sauf pour définir leur exclusion et leur gestion séparée.'),
  B('Les capacités supérieures à 32 MW sont étudiées comme variante analytique ; leur mise en œuvre sort du cadre contractuel actuel et nécessiterait un accord des Parties par avenant (article 24) [TdR].'),
  B('La négociation juridique des Documents Contractuels Définitifs (Phase 3 du Protocole) : l’étude prépare des term sheets indicatifs, elle ne négocie pas.'),
);

// 5 Modes
add(
  H1('5. Répartition des travaux : à distance, terrain, validation indépendante'),
  P('Le tableau suivant constitue la matrice de référence. Le Consultant la reprend dans son offre en précisant, pour chaque tâche, les moyens, les responsables et la durée.'),
  ...T(['Volet', 'Mode D, analyse à distance', 'Mode T, terrain (prestataires humains)', 'Mode V, validation indépendante (humaine)'], [
    ['V1 Institutionnel et juridique', 'Revue des textes, cartographie des compétences, matrice des autorisations', 'Entretiens institutionnels, collecte des actes officiels', 'Avis juridique d’un cabinet congolais inscrit au barreau'],
    ['V2 Gisement et collecte', 'Revue des données existantes, SIG, modèle de projection, optimisation des circuits', 'Pesées, caractérisation, échantillonnage, comptages, enquêtes opérateurs', 'Laboratoire accrédité ISO/IEC 17025 ; revue statistique du plan'],
    ['V3 Site et foncier', 'Long-list SIG, contraintes, analyse multicritère préliminaire', 'Visites, topographie, géotechnique, hydrologie, enquête foncière, consultations', 'Vérification foncière auprès des services compétents ; rapport géotechnique signé'],
    ['V4 Technologie', 'Revue des références, comparaison des options, bilans', 'Visites de références, essais sur échantillons représentatifs', 'Ingénieur procédés indépendant du fournisseur'],
    ['V5 Dimensionnement', 'Bilans masse-énergie, simulations, P50/P90', '- (dépend des mesures V2 et V4)', 'Ingénieur indépendant'],
    ['V6 Ingénierie', 'Plans de principe, PFD, plan masse, estimation des coûts', 'Relevés des réseaux d’eau et routes, accès, utilités', 'Revue d’ingénierie indépendante'],
    ['V7 Raccordement', 'Études de répartition de charge et de court-circuit sur données fournies', 'Inspection des postes et lignes, réunions techniques', 'Avis écrit du gestionnaire de réseau'],
    ['V8 Marché et revenus', 'Analyse de prix, de la demande et de la concurrence', 'Entretiens recycleurs et acheteurs, relevés de prix, lettres d’intérêt', 'Triangulation des sources'],
    ['V9 Coûts et finance', 'Modèle financier, sensibilités, code de recalcul', 'Collecte de devis et de prix locaux', 'Audit du modèle par un auditeur indépendant'],
    ['V10 Économie', 'Analyse coûts-avantages, contrefactuel', 'Enquêtes ciblées ménages et entreprises', 'Revue par un économiste indépendant'],
    ['V11 Environnement et social', 'Cadrage, revue, modélisation de dispersion', 'État initial, recensement, consultations publiques', 'Approbation par l’ACE ; conformité aux normes des prêteurs'],
    ['V12 Structuration et mise en œuvre', 'Matrice des risques, term sheets, plan de mise en œuvre', 'Consultations prêteurs, assureurs, autorités', 'Revue par les conseils juridiques des Parties'],
  ], [1700, 2700, 2700, 2500]),
);

// 6 Organisation
add(
  H1('6. Organisation de la production et contrôle qualité'),
  P('Les travaux de mode D sont réalisés par une **cellule d’analyse** du Consultant, qui s’appuie sur des outils numériques de calcul, de cartographie, de modélisation et de rédaction. Les travaux de mode T et les validations de mode V restent confiés à des personnes et à des organismes qualifiés, parce qu’ils exigent une présence physique, une accréditation, une responsabilité professionnelle ou une compétence réglementaire.'),
  H2('6.1 Organisation de la cellule d’analyse'),
  ...T(['Fonction', 'Rôle', 'Produits'], [
    ['Coordination de la production', 'Planifie les tâches, répartit le travail, intègre les résultats, tient le dépôt, le registre des variables et le journal', 'Plan de travail, dépôt versionné, livrables consolidés'],
    ['Analystes de volet (V1 à V12)', 'Recherche documentaire, analyse, calculs, modélisation et rédaction pour leur volet', 'Notes, données traitées, code, chapitres de livrables'],
    ['Données et SIG', 'Intégration des données de terrain, contrôles de cohérence, traitements spatiaux', 'Bases de données, cartes, contrôles automatiques'],
    ['Modélisation', 'Bilans masse-énergie, modèle financier en code, sensibilités, tests', 'Code, résultats reproductibles, tests'],
    ['Rédaction', 'Mise en forme des livrables en français, tableaux des réserves', 'Livrables L0 à L12'],
    ['Revue contradictoire', 'Relecture de chaque livrable par une personne distincte du producteur : cohérence, sources, calculs, conformité aux TdR', 'Rapports de revue'],
  ], [2400, 4400, 2800]),
  H2('6.2 Trois niveaux de contrôle qualité'),
  ...T(['Niveau', 'Contrôleur', 'Contenu', 'Portée'], [
    ['N1, automatique', 'Tests du dépôt', 'Tests unitaires, bouclage masse, énergie et trésorerie, contrôle des unités, comparaison tableur et code', 'Erreurs de calcul et d’intégrité'],
    ['N2, revue croisée', 'Relecteurs distincts des producteurs', 'Relecture contradictoire, vérification des sources citées, recalculs indépendants, recherche des contradictions', 'Contrôle qualité interne ; ne vaut pas validation'],
    ['N3, validation indépendante', 'Personnes et organismes qualifiés (chapitre 18)', 'Validation technique, scientifique, juridique et réglementaire', 'Seul niveau opposable aux autorités, aux prêteurs et au Comité de Suivi'],
  ], [1700, 2200, 3700, 2000]),
  Note('Pourquoi le niveau N2 ne remplace pas le niveau N3 : une revue interne, même croisée, s’appuie sur les mêmes sources que les producteurs. Elle ne constate aucun fait sur le terrain et n’engage aucune responsabilité professionnelle.'),
  H2('6.3 Ce qui relève obligatoirement du terrain et de professionnels signataires'),
  B('Peser, trier ou prélever des déchets, réaliser des sondages, des levés, des mesures environnementales ou des essais : ces travaux sont confiés à des prestataires de terrain, dont les données brutes alimentent la cellule d’analyse.'),
  B('Conduire les consultations publiques et le recensement des personnes affectées, qui exigent des enquêteurs et le consentement éclairé des personnes.'),
  B('Signer un rapport géotechnique, un avis juridique, une EIES ou un avis d’ingénieur indépendant, et en répondre professionnellement.'),
  B('Obtenir des données non publiques (réseau, foncier, tonnages), ce qui suppose une demande formelle d’une personne habilitée.'),
  B('Rédiger l’EIES : le statut exigé de son auteur (bureau d’études agréé) est à confirmer auprès de l’ACE avant le jalon G0.'),
  H2('6.4 Règles non négociables'),
  B('Toute donnée issue d’un calcul, d’une estimation ou d’un outil, sans source primaire ni mesure, est de niveau C (chapitre 7) tant qu’elle n’est pas vérifiée.'),
  B('Il est interdit de créer, compléter ou « estimer » des résultats de laboratoire, des devis, des coordonnées de parcelles, des références industrielles, des citations ou des textes juridiques.'),
  B('Chaque référence citée est vérifiée sur la source primaire (lien, page, date de consultation), puis contrôlée en revue N2.'),
  B('Tout calcul clé (puissance nette, CAPEX, TRI, DSCR) est recalculé par une seconde méthode, tableur et code, et relu par une personne distincte.'),
  B('Un relecteur ne révise jamais son propre travail ; les désaccords sont consignés et tranchés par le Directeur d’étude.'),
  B('Le **Directeur d’étude**, désigné par VIPRO S.A, signe les livrables et en répond devant le Comité d’investissement et le Comité de Suivi (chapitres 16 et 17).'),
  B('L’usage des outils numériques respecte la politique de sécurité de l’Annexe L.'),
  H2('6.5 Confidentialité et données'),
  P('Les informations échangées sont protégées par l’article 16 et le NCNDA (Annexe B), qui limite la divulgation aux dirigeants, employés, conseils, affiliés et partenaires liés par une confidentialité équivalente. L’envoi de documents vers des outils ou des services hébergés par des tiers peut constituer une telle divulgation. En conséquence [TdR] :'),
  B('les Parties approuvent par écrit, avant le démarrage, la liste des outils, les offres utilisées (conservation et réutilisation des données par le prestataire) et les catégories d’informations autorisées pour chacun ;'),
  B('les données personnelles (enquêtes, recensement) sont pseudonymisées avant tout traitement numérique ;'),
  B('les informations protégées au titre de l’article 12 (technologie Biodrum, savoir-faire) ne sont pas transmises aux outils hébergés par des tiers sans l’accord écrit de leur titulaire ; à défaut, la revue N2 de ces éléments est faite sur des extraits autorisés.'),
  H2('6.6 Traçabilité et reproductibilité'),
  B('Dépôt versionné (Git) : /data_raw (lecture seule, empreintes de contrôle), /data_processed, /src, /models, /tests, /gis, /reports, /docs, /journal, /reviews.'),
  B('Journal d’utilisation des outils (/journal) : date, outil et version, objet, résumé de la demande, résultat retenu, vérification, contrôleur (gabarit en Annexe G).'),
  B('Rapports de revue N2 archivés (/reviews) avec le statut de chaque observation : acceptée, rejetée avec motif, ou transmise au niveau N3.'),
  B('Environnement figé, scripts exécutables de bout en bout ; toute figure ou tout tableau de livrable est régénérable à partir du dépôt.'),
);

// 7 Données
add(
  H1('7. Qualité et provenance des données'),
  ...T(['Niveau', 'Définition', 'Usage autorisé'], [
    ['A', 'Mesure de terrain selon protocole validé ; analyse de laboratoire accrédité ; document officiel vérifié', 'Cas de base, après contrôle qualité'],
    ['B', 'Source secondaire corroborée, dont la date, le périmètre et la méthode sont connus', 'Cas de base avec sensibilité explicite'],
    ['C', 'Hypothèse non vérifiée, déclaration non documentée, résultat de calcul ou d’outil non vérifié', 'Scénarios uniquement ; interdite comme donnée observée'],
  ], [900, 5500, 3200]),
  P('Le registre des variables (Annexe F) indique pour chaque variable : identifiant, libellé, unité, valeur, plage d’incertitude, date, géographie, source, droit d’usage, méthode, niveau A/B/C, responsable et version. **Seuil de réception [TdR]** : au jalon G3, les variables qui déterminent plus de 80 % de la variance du TRI projet doivent être de niveau A ou B.'),
);

// 8 Volets
add(H1('8. Description détaillée des volets d’études'));
const volets = [
  ['V1. Cadre institutionnel, juridique et réglementaire', 'Établir les compétences, autorisations et conditions juridiques préalables.', [
    'Cartographier les compétences effectives du CSSPEVK, de la Ville-Province, de la REGEDEK, de la Commission Permanente sur l’Électricité, de l’ARE, de l’ACE, de l’ANAPI, de la DGI et de la DGDA.',
    'Vérifier les textes cités par le Protocole (Code des investissements, loi n° 14/011, décrets relatifs au CSSPEVK, arrêté n° 043/CAB-MIN/RHE/ASM/2026) dans leur version en vigueur.',
    'Analyser la capacité juridique du CSSPEVK à conclure un PPA, à payer des redevances et à consentir des droits fonciers ; identifier la source de ses ressources.',
    'Établir le calendrier et le chemin critique des autorisations (EIES, licence ou concession de production, foncier, construction).',
    'Examiner l’éligibilité au régime du Code des investissements et les incidences fiscales.',
  ], 'Matrice de conformité ; calendrier des autorisations ; avis juridique ; liste des conditions préalables contractuelles.', 'Avis signé par un cabinet d’avocats congolais ; copies certifiées des actes.'],
  ['V2. Gisement de déchets et chaîne de collecte', 'Mesurer le gisement mobilisable et concevoir la chaîne de collecte.', [
    'Revue des données disponibles (REGEDEK, programmes provinciaux, études antérieures dont celle de VIPRO S.A).',
    'Campagnes de mesure selon le plan d’échantillonnage du chapitre 9 et de l’Annexe B.',
    'Bilan matière : déchets générés, collectés, captables, recyclables, organiques, résiduels, refus.',
    'Projection sur 25 ans : démographie, urbanisation de Kia Mona, revenu, effets des programmes de tri.',
    'Conception de la chaîne : pré-collecte, circuits, flotte, stations de transfert ; coût complet à la tonne livrée.',
    'Analyse du secteur informel (récupérateurs) : effectifs, revenus, risques de déplacement économique.',
  ], 'Base de données géoréférencée ; rapport de caractérisation ; bilan matière ; prévisions P50/P90 ; plan de collecte.', 'Laboratoire accrédité ; revue statistique indépendante de la représentativité.'],
  ['V3. Identification, sélection et validation du site (préalable)', 'Sécuriser un site préférentiel et un site de repli avant toute ingénierie détaillée.', [
    'Procédure en quatre étapes décrite au chapitre 10 : long-list, exclusions, short-list, validation.',
    'Investigations de terrain sur la short-list (topographie, géotechnique de reconnaissance, hydrologie, foncier).',
    'Investigations complètes sur le site retenu (Annexe C).',
    'Aucun travail intrusif (sondage, fosse, piézomètre) sans autorisation écrite d’accès du détenteur légal du terrain.',
  ], 'Carte SIG ; analyse multicritère ; note de sélection ; dossier foncier ; plan de sécurisation.', 'Vérification foncière auprès des services compétents ; validation du site par le Comité de Suivi (jalon G2).'],
  ['V4. Technologie Biodrum et alternatives', 'Vérifier que la technologie est adaptée aux déchets caractérisés et capable d’atteindre les performances annoncées.', [
    'Décrire la chaîne Biodrum complète et le principe de conversion (à documenter par le fournisseur : nature du procédé, étapes, conditions de fonctionnement).',
    'Établir la liste des références commerciales : capacité, type de déchet, date de mise en service, heures de fonctionnement, disponibilité mesurée, contact de l’exploitant.',
    'Visiter au moins deux références en exploitation [Q], dont une traitant des déchets de composition proche.',
    'Réaliser des essais de traitement sur échantillons représentatifs de Kinshasa (saison sèche et saison des pluies).',
    'Comparer avec au moins trois alternatives : incinération à grille, production de CSR, digestion anaérobie et compostage, et une option sans valorisation énergétique (tri et compostage avec enfouissement contrôlé).',
    'Examiner les garanties constructeur, la disponibilité des pièces, les besoins de formation et les conditions de la propriété intellectuelle (article 12), y compris la licence technologique nécessaire après le transfert BOT.',
    'Vérifier selon le protocole de l’Annexe J les performances qui feront l’objet de garanties : débit traité, disponibilité, rendement net, consommation auxiliaire, émissions et qualité des résidus.',
    'Consulter les exploitants de référence et au moins un assureur sur l’assurabilité de la technologie.',
  ], 'Rapport technologique ; matrice de maturité technologique (TRL) ; bilans masse-énergie ; comparaison des options.', 'Ingénieur procédés indépendant du fournisseur ; données d’exploitation certifiées par les exploitants de référence.'],
  ['V5. Dimensionnement et production électrique', 'Déterminer la puissance nette soutenable et comparer les scénarios.', [
    'Calculer la production nette à partir du flux résiduel garanti, du PCI mesuré, du rendement, de la disponibilité, de l’autoconsommation et de la saisonnalité.',
    'Appliquer la méthode des scénarios de puissance du chapitre 11.',
    'Établir les bilans mensuels et annuels, P50/P90 si les données le justifient.',
  ], 'Note de dimensionnement ; enveloppes de conception ; seuils de viabilité.', 'Ingénieur indépendant.'],
  ['V6. Ingénierie des infrastructures', 'Définir les ouvrages au niveau avant-projet sommaire (APS).', [
    'Schémas de procédé (PFD), principes de P&ID, liste des équipements principaux.',
    'Plan masse, voiries, stockage, fosse de réception, gestion des eaux pluviales et des effluents, sécurité incendie.',
    'Utilités : eau de process et de refroidissement, électricité de chantier, carburants.',
    'Estimation CAPEX par lot (classe de précision à déclarer, par exemple selon la classification AACE) et OPEX ; calendrier EPC ; stratégie O&M.',
  ], 'Dossier APS ; nomenclatures ; estimation des coûts ; matrice des interfaces.', 'Revue d’ingénierie indépendante.'],
  ['V7. Raccordement électrique', 'Démontrer la faisabilité de l’évacuation de l’énergie.', [
    'Demande formelle de données au gestionnaire de réseau concerné (SNEL ou autre entité compétente, à confirmer en V1).',
    'Étude d’au moins deux points de raccordement [Q] : tension, longueur, capacité d’accueil, contraintes.',
    'Études de répartition de charge, de court-circuit et de stabilité selon les données fournies ; examen du mode îloté.',
    'Estimation du coût, du délai et du porteur du raccordement.',
    'Étudier l’alternative ou le complément d’une fourniture directe à des consommateurs de Kia Mona, sous réserve du cadre juridique (V1).',
  ], 'Dossier de raccordement ; schéma unifilaire ; coûts et calendrier.', 'Avis technique écrit du gestionnaire de réseau.'],
  ['V8. Étude de marché actualisée et revenus', 'Satisfaire l’exigence de l’article 3.1 et fonder les revenus.', [
    'Actualiser l’étude de marché antérieure de VIPRO S.A : collecte, tri, recyclage, valorisation énergétique, demande d’électricité.',
    'Revenus : redevances de traitement, électricité, matières recyclées, compost, crédits carbone (en scénario séparé).',
    'Éviter le double comptage entre matières recyclées et combustible.',
    'Analyser la solvabilité des contreparties et valider la chaîne de paiement : qui paie, à partir de quelles ressources, par quel circuit, avec quelle sûreté.',
  ], 'Étude de marché actualisée ; projections prix et volumes ; stratégie commerciale.', 'Triangulation d’au moins trois sources par prix clé lorsque c’est possible.'],
  ['V9. Coûts, modèle financier et bancabilité', 'Évaluer la rentabilité et la finançabilité de la SPV.', [
    'CAPEX et OPEX ascendants, renouvellements, fonds de roulement, fiscalité, inflation, change.',
    'Modèle financier conforme au chapitre 12.',
    'Plan de financement, tests de ratios et de liquidité, tarifs d’équilibre.',
  ], 'Modèle financier tableur et code de recalcul ; rapport financier ; analyse de bancabilité.', 'Audit du modèle par un auditeur indépendant.'],
  ['V10. Analyse économique coûts-avantages', 'Mesurer la valeur du projet pour la collectivité.', [
    'Contrefactuel réaliste sans projet.',
    'Avantages : salubrité, santé, drainage et inondations, émissions évitées, matériaux, énergie ; coûts économiques complets.',
    'Prix de référence, taux d’actualisation social justifié, analyse distributive et impacts budgétaires.',
  ], 'VAN économique, TRE, ratio avantages-coûts, analyse distributive.', 'Revue par un économiste indépendant.'],
  ['V11. Environnement, social, climat, santé et sécurité', 'Produire l’EIES et ses instruments selon la procédure de l’ACE.', [
    'Faire approuver les TdR de l’EIES par l’ACE (article 8) avant les campagnes d’état initial.',
    'État initial sur deux saisons (Annexe C), modélisation de la dispersion atmosphérique, du bruit et des odeurs.',
    'Analyse sociale : recensement des personnes affectées, secteur informel, genre, groupes vulnérables.',
    'Plan de mobilisation des parties prenantes, mécanisme de gestion des plaintes, PGES ; plan de réinstallation si requis.',
    'Conformité au droit congolais et aux normes de performance de la SFI, habituellement exigées par les prêteurs (Annexe D du Protocole).',
  ], 'EIES, PGES, PAR le cas échéant, plan de mobilisation des parties prenantes.', 'Approbation de l’ACE ; revue environnementale et sociale indépendante.'],
  ['V12. Structuration BOT/PPA/WSA, risques et mise en œuvre', 'Préparer la Phase 3 du Protocole.', [
    'Tester le montage et l’allocation des risques sur la base des Annexes C et D du Protocole.',
    'Proposer des term sheets indicatifs (concession, PPA, WSA) et une stratégie graduée de garanties (Annexe C.3 du Protocole).',
    'Plan de mise en œuvre : EPC, O&M, contenu local, formation, chemin critique, transfert en fin de concession.',
  ], 'Matrice des risques ; term sheets indicatifs ; plan de mise en œuvre et de passation des marchés.', 'Revue par les conseils juridiques des deux Parties.'],
];
volets.forEach(([title, obj, tasks, deliv, valid]) => {
  add(H2(title), P(`**Objectif** : ${obj}`), P('**Tâches minimales** :'));
  tasks.forEach(t => add(B(t)));
  add(P(`**Livrables** : ${deliv}`), P(`**Validation indépendante [V]** : ${valid}`));
});

// 9 Echantillonnage
add(
  H1('9. Protocole de caractérisation des déchets (plan d’échantillonnage)'),
  P('Le plan ci-dessous fixe des **minimums [Q]**. Le Consultant le complète, recalcule les effectifs à partir de la variance observée lors de la campagne pilote et le fait valider par le statisticien indépendant et par le Comité de Suivi avant les campagnes principales (jalon G1).'),
  H2('9.1 Méthode de référence'),
  B('Tri et composition : méthode inspirée de la norme ASTM D5231 (composition des déchets municipaux non traités) ou méthode équivalente justifiée.'),
  B('Analyses de combustible : normes ISO/EN applicables aux combustibles solides de récupération, à préciser par le laboratoire.'),
  B('Laboratoire accrédité ISO/IEC 17025 pour les paramètres concernés ; chaîne de garde documentée pour chaque échantillon.'),
  H2('9.2 Stratification'),
  ...T(['Strate', 'Description', 'Unité d’échantillonnage'], [
    ['S1', 'Ménages, quartiers à revenu élevé', 'Ménage'],
    ['S2', 'Ménages, quartiers à revenu intermédiaire', 'Ménage'],
    ['S3', 'Ménages, quartiers populaires', 'Ménage'],
    ['S4', 'Marchés', 'Marché / benne'],
    ['S5', 'Commerces, bureaux, institutions, hôtellerie', 'Établissement'],
    ['S6', 'Flux collectés existants (points de transfert, dépôts, décharge)', 'Camion entrant'],
    ['S7', 'Zone de Kia Mona et Maluku (gisement local actuel et futur)', 'Ménage / établissement'],
  ], [900, 6000, 2700]),
  P('Les communes échantillonnées (au moins six [Q], plus Maluku) sont choisies selon des critères explicites : population, niveau de revenu, distance au site et existence de collecte.'),
  H2('9.3 Quantités minimales par campagne saisonnière'),
  ...T(['Mesure', 'Minimum par saison [Q]', 'Total (2 saisons)'], [
    ['Panel de pesée des ménages (S1, S2, S3, S7)', '50 ménages par strate, 8 jours consécutifs (le 1er jour n’est pas exploité)', '400 ménages-campagnes'],
    ['Pesée des producteurs non ménagers (S4, S5)', '15 producteurs par strate, 7 jours', '60 producteurs-campagnes'],
    ['Comptage et pesée des camions entrants (S6)', '14 jours consécutifs sur chaque site d’apport principal', '28 jours par site'],
    ['Tris de composition (≥ 100 kg par échantillon)', '10 échantillons par strate (7 strates)', '140 échantillons'],
    ['Échantillons composites pour laboratoire', '3 par strate', '42 + 10 % de doublons'],
    ['Essais de traitement sur échantillons représentatifs (V4)', '1 essai par saison sur un mélange représentatif de la fraction résiduelle', '2 essais'],
  ], [3400, 4100, 2100]),
  P('Effectif statistique : pour chaque fraction principale, n = (t × s / (e × x̄))², avec t la valeur de Student au niveau de confiance retenu, s l’écart-type, x̄ la moyenne et e la précision relative visée. **Objectif [TdR]** : précision de ±10 % à 90 % de confiance sur les fractions déterminantes (organique, plastiques, fines, inertes) et sur le PCI.'),
  H2('9.4 Paramètres à analyser'),
  B('Composition : organiques, papier-carton, plastiques (films, rigides), textiles, bois, verre, métaux, inertes, fines (< 10 mm ou maille à justifier), déchets dangereux ménagers.'),
  B('Physico-chimie : masse volumique, humidité totale, cendres, matières volatiles, carbone fixe, PCS et PCI (sur brut et sur sec), C, H, N, S, O, chlore, fluor.'),
  B('Métaux et contaminants : Hg, Cd, Pb, As, Cr, Ni, Cu, Zn et tout autre paramètre exigé par le fournisseur de technologie ou par l’EIES.'),
  H2('9.5 Saisons et contrôle qualité'),
  B('Au moins une campagne en saison sèche et une en saison des pluies, dates justifiées par les données climatiques ; une campagne pilote de quelques jours précède la première campagne.'),
  B('Étalonnage quotidien des balances, doublons de tri et de laboratoire (≥ 10 %), échantillons de contrôle, photographies datées et géolocalisées.'),
  B('Aucune campagne n’est réputée complète si la représentativité n’est pas démontrée statistiquement. Les effectifs fixés ci-dessus sont des hypothèses de consultation : ils ne prouvent pas la représentativité.'),
  B('Chaque campagne donne lieu à un protocole, des autorisations, un responsable désigné, un plan HSE, des fichiers bruts archivés, une note statistique et un rapport signé.'),
  B('**Règle des données manquantes** : une mesure critique manquante déclenche une réserve explicite et une analyse de sensibilité. Elle n’est jamais remplacée par une valeur estimée présentée comme mesurée.'),
);

// 10 Site
add(
  H1('10. Procédure d’identification et de validation du site'),
  P('Le site n’étant pas attribué, sa validation est une **condition préalable à l’ingénierie détaillée** : aucun travail d’ingénierie au niveau APS ne commence avant le jalon G2, hormis les études génériques indépendantes du site.'),
  ...T(['Étape', 'Contenu', 'Résultat'], [
    ['1. Long-list (mode D)', 'Identification SIG d’au moins 8 sites candidats [Q] sur la base du plan directeur de Kia Mona, du cadastre disponible et des contraintes', 'Liste et fiches sommaires'],
    ['2. Exclusions', 'Zones inondables (crue de référence à définir), zones protégées, habitat dense, servitudes, pentes excessives, conflits fonciers connus, distance excessive au réseau', 'Sites éliminés et motifs'],
    ['3. Short-list (modes D et T)', 'Visites et reconnaissance sur au moins 3 sites [Q] ; analyse multicritère pondérée', 'Classement et analyse de sensibilité des pondérations'],
    ['4. Validation (modes T et V)', 'Investigations complètes du site préférentiel ; reconnaissance du site de repli ; vérification foncière ; consultation des riverains', 'Note de sélection validée au jalon G2'],
  ], [2200, 5000, 2400]),
  H2('10.1 Critères de l’analyse multicritère (pondérations indicatives à valider)'),
  P('Chaque critère est noté de 0 à 5 selon une grille écrite remise au jalon G1. Un critère noté 0 sur le foncier ou sur l’inondabilité est éliminatoire, quelle que soit la note globale. Une analyse de sensibilité des pondérations accompagne le classement.'),
  ...T(['Critère', 'Pondération indicative [TdR]'], [
    ['Disponibilité et sécurité foncière', '20 %'],
    ['Distance et coût de transport depuis le gisement', '15 %'],
    ['Accès routier et logistique', '10 %'],
    ['Distance et capacité du point de raccordement électrique', '15 %'],
    ['Conditions géotechniques et hydrologiques', '10 %'],
    ['Sensibilité environnementale et sociale (riverains, réinstallation)', '15 %'],
    ['Accès à l’eau et exutoires des effluents et résidus', '5 %'],
    ['Compatibilité urbanistique et potentiel d’extension (32 MW et plus)', '10 %'],
  ], [7000, 2600], {}),
);

// 11 Puissance
add(
  H1('11. Scénarios de puissance et exigences de modélisation technique'),
  H2('11.1 Ordre de grandeur illustratif'),
  P('Pour situer l’enjeu du gisement, le débit de fraction résiduelle entrant au procédé, en fonctionnement, se déduit de : débit (t/j) = P (MW) ÷ [η × PCI (MJ/kg)] × 86,4, où η est le rendement électrique net. Le tableau ci-dessous applique cette formule à des valeurs **hypothétiques** de PCI et de rendement, qui devront être remplacées par les mesures (V2, V4).'),
  ...T(['Puissance nette', 'PCI 5 MJ/kg, η 20 %', 'PCI 7 MJ/kg, η 20 %', 'PCI 9 MJ/kg, η 20 %', 'PCI 7 MJ/kg, η 15 %', 'PCI 7 MJ/kg, η 25 %'], [
    ['16 MW', '≈ 1 380 t/j', '≈ 990 t/j', '≈ 770 t/j', '≈ 1 320 t/j', '≈ 790 t/j'],
    ['32 MW', '≈ 2 760 t/j', '≈ 1 980 t/j', '≈ 1 540 t/j', '≈ 2 630 t/j', '≈ 1 580 t/j'],
    ['48 MW (exemple > 32 MW)', '≈ 4 150 t/j', '≈ 2 960 t/j', '≈ 2 300 t/j', '≈ 3 950 t/j', '≈ 2 370 t/j'],
  ], [2000, 1520, 1520, 1520, 1520, 1520]),
  Note('Lecture : ces débits portent sur la seule fraction résiduelle après tri et recyclage, pendant les heures de fonctionnement. Le gisement brut à collecter est donc supérieur. Ces valeurs ne constituent ni une hypothèse de conception ni une donnée sur la technologie Biodrum.'),
  H2('11.2 Définition des scénarios'),
  ...T(['Scénario', 'Définition', 'Conditions d’examen'], [
    ['A. Sans production électrique', 'Tri, recyclage, compostage et enfouissement contrôlé des refus', 'Scénario obligatoire ; contrefactuel technique et économique'],
    ['B. 16 MW', 'Unité du Jalon 1 [P]', 'Cas de base contractuel'],
    ['C. 32 MW', 'Deux unités, en une phase ou en deux phases', 'Phasage et déclencheurs de la 2e unité à définir'],
    ['D. Capacité supérieure optimisée', 'Étudiée seulement si le gisement et les débouchés sont démontrés ; capacité maximisant la VAN économique et la VAN projet sous contraintes', 'Contraintes : gisement résiduel P90 contractualisable, capacité d’accueil du réseau, emprise du site, DSCR minimal, acceptabilité environnementale et sociale ; si la capacité optimale est inférieure à 16 MW, le signaler explicitement'],
  ], [2300, 3300, 4000]),
  P('Deux variantes transversales sont testées : une **montée en puissance modulaire** (modules installés selon l’évolution mesurée du gisement) et une **variante technologique** (meilleure alternative à Biodrum issue du volet V4).'),
  H2('11.3 Exigences de modélisation technique'),
  B('Bilan matière et bilan énergétique mensuels, bouclés à ±2 % [TdR], du gisement brut jusqu’aux résidus ultimes.'),
  B('Paramètres explicites : PCI par saison, rendement brut et net, autoconsommation, disponibilité (heures par an), arrêts programmés, dégradation, capacité de stockage tampon.'),
  B('Simulation au pas horaire ou au minimum mensuel, avec variabilité saisonnière et interruptions d’approvisionnement ; P50 et P90 uniquement si la justification statistique est fournie.'),
  B('Modélisation de la dispersion atmosphérique et de l’impact sonore pour les scénarios retenus.'),
  B('Code documenté et testé dans le dépôt ; résultats reproduits par l’ingénieur indépendant sur un échantillon de cas.'),
);

// 12 Finance
add(
  H1('12. Exigences de modélisation financière et économique'),
  H2('12.1 Structure du modèle financier'),
  B('Feuilles séparées : hypothèses (une seule source par entrée, avec niveau A/B/C), calculs, construction, exploitation, financement, fiscalité, états financiers, ratios, sensibilités, contrôles.'),
  B('Pas de formules masquées, de macros indispensables ni de valeurs saisies dans les calculs ; contrôles d’équilibre (bilan, trésorerie, sources et emplois) visibles.'),
  B('Pas de temps : trimestriel en construction et semestriel ou annuel en exploitation ; monnaie de référence EUR ; CDF traité pour les coûts locaux et le risque de change.'),
  B('Deux hypothèses de durée testées : 25 ans depuis le bouclage financier (construction incluse) et 25 ans d’exploitation depuis la COD (voir chapitre 2).'),
  B('Modèle de recalcul indépendant en code reproduisant les flux de trésorerie et les ratios avec une tolérance définie.'),
  H2('12.2 Indicateurs obligatoires'),
  B('VAN et TRI du projet et des fonds propres ; délai de récupération.'),
  B('DSCR annuel, moyen et minimal ; LLCR ; PLCR ; besoins de comptes de réserve.'),
  B('Tarif d’équilibre de l’électricité et redevance d’équilibre à la tonne pour un TRI fonds propres cible et un DSCR cible.'),
  B('Coût actualisé de l’électricité (LCOE) et coût net de traitement par tonne.'),
  H2('12.3 Sensibilités obligatoires'),
  ...T(['Famille', 'Variations minimales [TdR]'], [
    ['Gisement', 'Volumes mobilisables −20 % et −40 % ; saisonnalité ; PCI ±20 %'],
    ['Technique', 'Rendement net, disponibilité, autoconsommation ; retard de mise en service de 6 et 12 mois'],
    ['Coûts', 'CAPEX +20 % et +40 % ; OPEX +20 % et +40 % ; coût de collecte et de transport'],
    ['Revenus', 'Tarif PPA et redevance ±20 % ; impayés et retards de paiement de 90 et 180 jours ; arrêt de l’indexation'],
    ['Réseau', 'Coût et délai du raccordement ; écrêtement (curtailment)'],
    ['Financier', 'Taux d’intérêt +200 points de base ; maturité de la dette ; ratio dette/fonds propres ; change EUR/CDF'],
    ['Carbone', 'Cas de base sans revenus carbone ; revenus carbone en scénario séparé uniquement'],
    ['Combinés', 'Au moins deux scénarios défavorables combinés ; seuils de rupture (DSCR = 1,0) par variable'],
  ], [2000, 7600]),
  H2('12.4 Analyse économique'),
  B('Conversion des prix financiers en prix économiques (taxes, transferts, prix de référence) ; taux d’actualisation social justifié par une source citée.'),
  B('Pas de double comptage entre avantages sanitaires, avantages liés au drainage et coûts évités de collecte.'),
);

// 13 Bancabilité
add(
  H1('13. Critères de bancabilité'),
  P('Les seuils financiers (DSCR minimal et moyen, TRI fonds propres, ratio d’endettement, provisions pour aléas) ne sont pas fixés par les présents TdR. Ils sont proposés à partir de la consultation d’au moins deux prêteurs ou IFD potentiels et approuvés au jalon G1 par le Comité d’investissement [TdR].'),
  H2('13.1 Critères éliminatoires'),
  P('Un critère éliminatoire dont l’échec est **démontré** entraîne un NO-GO ou l’arrêt des dépenses de la tranche suivante. Un critère dont la satisfaction n’est **pas encore démontrée** mais reste plausible peut seulement conduire à un GO conditionnel, assorti d’un plan, d’un coût, d’un responsable et d’une échéance antérieure au bouclage financier.'),
  ...T(['Code', 'Critère éliminatoire', 'Preuve exigée', 'Jalon de vérification'], [
    ['X1', 'Absence de droit foncier sécurisé ou de possibilité crédible de l’obtenir', 'Titre, engagement écrit de l’autorité foncière, absence de litige', 'G2'],
    ['X2', 'Gisement mobilisable insuffisant pour le scénario considéré', 'Caractérisation saisonnière ; bilan P90 ; engagement de volume', 'G2 (provisoire), G3'],
    ['X3', 'Impossibilité démontrée de respecter les exigences environnementales et sociales', 'Cadrage EIES, modélisation, avis de l’ACE', 'G3'],
    ['X4', 'Absence de débouché électrique ou de raccordement viable', 'Avis écrit du gestionnaire de réseau ; acheteur identifié', 'G3'],
    ['X5', 'Technologie sans garanties vérifiables ou à risque non acceptable', 'Références auditées, essais (Annexe J), avis de l’ingénieur indépendant', 'G2 (preuves), G3'],
    ['X6', 'Incapacité juridique ou financière du payeur, sans dispositif de sécurisation crédible', 'Avis juridique ; analyse de la chaîne de paiement', 'G3'],
    ['X7', 'Économie non viable dans les sensibilités critiques', 'Modèle audité ; seuils approuvés au G1', 'G3, G4'],
  ], [700, 3500, 3700, 1700]),
  H2('13.2 Critères de bancabilité'),
  P('Au-delà des critères éliminatoires, l’étude évalue chaque critère ci-dessous comme **satisfait / satisfait sous conditions / non satisfait**, avec les preuves correspondantes.'),
  ...T(['N°', 'Critère', 'Preuve attendue'], [
    ['B1', 'Gisement résiduel P90 couvrant le besoin nominal avec une marge sur la durée du contrat', 'Rapport V2 ; WSA indicatif avec engagement de volume et contrepartie identifiée'],
    ['B2', 'Technologie éprouvée à l’échelle commerciale sur des déchets comparables', 'Références auditées ; rapport de l’ingénieur indépendant'],
    ['B3', 'Contrat EPC clé en main à prix forfaitaire, garanties de performance et pénalités', 'Offre ou lettre d’engagement d’un contractant qualifié'],
    ['B4', 'Opérateur O&M expérimenté', 'Références et proposition d’O&M'],
    ['B5', 'PPA avec production réputée en cas d’indisponibilité du réseau et acheteur solvable ou garanti', 'Analyse de solvabilité ; instruments de l’Annexe C.3 du Protocole'],
    ['B6', 'Sécurité de paiement des redevances de traitement', 'Source de paiement identifiée ; compte séquestre ou équivalent'],
    ['B7', 'Droits fonciers sécurisés pour la durée de la concession', 'Titre ou engagement foncier ; absence de litige'],
    ['B8', 'EIES approuvée et conformité aux normes des prêteurs', 'Certificat ou avis de l’ACE ; revue E&S indépendante'],
    ['B9', 'Raccordement faisable, financé et planifié', 'Avis du gestionnaire de réseau'],
    ['B10', 'Ratios financiers robustes en cas défavorable', 'Modèle audité ; sensibilités du chapitre 12'],
    ['B11', 'Risques de change, de convertibilité et de transfert traités', 'Mécanisme contractuel ; assurance risque politique'],
    ['B12', 'Stabilisation juridique, droits de substitution des prêteurs, accord direct, arbitrage', 'Term sheets V12'],
    ['B13', 'Capacité du promoteur à apporter les fonds propres et références des partenaires', 'Preuves de capacité financière et d’expérience de VIPRO S.A et de ses partenaires'],
  ], [700, 4900, 4000]),
);

// 14 Calendrier
add(
  H1('14. Jalons de décision, tranches et calendrier indicatif'),
  P('L’étude est découpée en **tranches** dont chacune est déclenchée par une décision de jalon. Aucune tranche n’est engagée sans la décision du jalon précédent. Les mois sont comptés depuis le lancement de l’étude ; le mois 1 de l’étude est supposé correspondre au mois M2 du Protocole (à confirmer). Les délais sont des objectifs de planification et non des engagements réglementaires.'),
  ...T(['Jalon', 'Mois (étude)', 'Contenu à présenter', 'Décision', 'Tranche déclenchée'], [
    ['G0', '0-1', 'Cadrage, autorisations de collecte de données, plan de données, politique des outils et confidentialité, budget par tranche, exigences de l’ACE', 'Lancer ou arrêter', 'T1 (ferme) : cadrage et préfaisabilité'],
    ['G1', '2-4', 'Préfaisabilité, diagnostic juridique, campagne pilote, plan d’échantillonnage recalculé, long-list des sites, revue documentaire Biodrum, seuils financiers des prêteurs, TdR de l’EIES soumis', 'Financer les campagnes complètes', 'T2 (conditionnelle) : campagnes, reconnaissance des sites, preuves technologiques'],
    ['G2', '4-7', 'Site préférentiel et site de repli validés, premières campagnes saisonnières, preuves technologiques et essais, cadrage de l’EIES', 'Engager l’APS spécifique au site', 'T3 (conditionnelle) : investigations du site, APS, raccordement, EIES, modèle'],
    ['G3', '7-11', 'APS, raccordement, étude de marché, modèle financier, analyse économique, EIES selon procédure, critères X1 à X7', 'Revue de bancabilité', 'T4 (conditionnelle) : audit, structuration, note d’investissement'],
    ['G4', '11-14 (ajustable)', 'Audit indépendant, rapport final, recommandation', 'GO / GO conditionnel / NO-GO', 'T5 (optionnelle) : APD et appui à la transaction'],
  ], [700, 1100, 3600, 1800, 2400]),
  Note('La seconde campagne saisonnière et les délais de l’ACE peuvent décaler G3 et G4. La tranche optionnelle APD correspond à la fenêtre M12-M15 du Protocole.'),
);

// 15 Livrables
add(
  H1('15. Livrables contractuels et réception'),
  ...T(['Code', 'Livrable', 'Échéance', 'Critères d’acceptation minimaux'], [
    ['L0', 'Plan de travail, matrice des données, plans qualité, HSE et outils', 'G0 (M1)', 'Matrice D/T/V complète ; politique des outils approuvée'],
    ['L1', 'Préfaisabilité, diagnostic juridique et quatre annexes obligatoires (L1-A à L1-D)', 'G1 (M3)', 'Avis juridique préliminaire, registre des variables initialisé et quatre annexes conformes aux critères ci-dessous.'],
    ['L2', 'Protocole de terrain et rapport de la campagne pilote', 'G1 (M3)', 'Effectifs recalculés ; avis du statisticien'],
    ['L3', 'Caractérisation du gisement et logistique', 'M5 (saison 1), M8 (consolidé)', 'Représentativité démontrée ; rapports de laboratoire originaux'],
    ['L4', 'Sélection du site', 'G2 (M6)', 'Site et repli validés ; dossier foncier'],
    ['L5', 'Vérification technologique', 'M8', 'Essais selon l’Annexe J ; avis de l’ingénieur indépendant'],
    ['L6', 'APS et raccordement', 'M10', 'Avis du gestionnaire de réseau ; revue d’ingénierie'],
    ['L7', 'EIES, PGES et instruments connexes', 'Selon procédure ACE', 'Conformité aux TdR approuvés par l’ACE'],
    ['L8', 'Étude de marché actualisée (article 3.1 du Protocole)', 'M9', 'Triangulation des prix ; chaîne de paiement validée'],
    ['L9', 'Modèle financier ouvert, code de recalcul et audit', 'M11 (audit M13)', 'Tests de l’Annexe K réussis ; rapport d’audit'],
    ['L10', 'Analyse économique', 'M10', 'Revue de l’économiste indépendant'],
    ['L11', 'Structuration BOT/PPA/WSA et matrice des risques', 'M12', 'Revue des conseils des Parties'],
    ['L12', 'Note d’investissement pour les actionnaires, rapport final consolidé, data room', 'G4 (M14)', 'Fiche GO/NO-GO (Annexe M) ; réponses à toutes les observations de l’audit'],
  ], [700, 4200, 1800, 2900]),
  P('**Réception de L1 au jalon G1 (M3).** Le Consultant joint les quatre annexes suivantes au rapport L1. Le Comité de Suivi vérifie chacune d’elles lors de la réception du rapport.'),
  P('**L1-A. Liste élargie des sites potentiels.** Présenter une carte et une fiche par site indiquant sa localisation, sa superficie estimée, les accès, la situation foncière connue et les contraintes identifiées. Préciser les sources et les vérifications à conduire en T2.'),
  P('**L1-B. Revue documentaire de la technologie Biodrum.** Comparer les performances annoncées aux résultats documentés des installations de référence. Indiquer les caractéristiques des déchets traités, les écarts avec les données pilotes de Kia Mona II et les essais à réaliser en T2.'),
  P('**L1-C. Seuils financiers des prêteurs.** Fournir un tableau précisant, pour chaque indicateur, sa définition, son mode de calcul, le seuil, la source et la date. Distinguer les exigences confirmées des hypothèses de travail et signaler les seuils restant à confirmer.'),
  P('**L1-D. Termes de référence de l’EIES.** Joindre la version datée soumise à l’ACE, la preuve de dépôt et les éventuelles observations reçues. La réception de cette annexe atteste la soumission des TdR et ne vaut pas approbation par l’ACE.'),
  H2('15.1 Contenu obligatoire de chaque livrable'),
  B('Résumé décisionnel en une page : conclusions, décision demandée, réserves.'),
  B('Méthode, sources, hypothèses avec leur niveau A/B/C, limites.'),
  B('Données brutes autorisées, code et résultats des tests.'),
  B('Rapport de revue croisée (N2) et avis des valideurs (N3) concernés.'),
  B('Tableau des réserves et tableau de levée des commentaires.'),
  B('Signature du Directeur d’étude et, le cas échéant, des experts signataires.'),
  P('Chaque livrable est remis en français (articles 22 et 25 du Protocole), en version éditable et PDF. Une validation tacite prévue au Protocole ne remplace jamais l’avis d’une autorité, d’un valideur indépendant ou d’un prêteur.'),
);

// 16 Équipe
const team = [
  ['H1', 'Directeur d’étude (ingénieur déchets-énergie)', 'Signe les livrables ; contrôle les hypothèses ; arbitre les désaccords entre modèles ; 15 ans d’expérience', 6],
  ['H2', 'Expert déchets, signataire du plan d’échantillonnage', 'Supervise les campagnes de terrain ; 10 ans', 3],
  ['H3', 'Ingénieur procédés WtE, indépendant du fournisseur', 'Signe l’analyse technologique ; 12 ans', 3],
  ['H4', 'Ingénieur électricien, réseaux', 'Interface avec le gestionnaire de réseau ; 10 ans', 1.5],
  ['H5', 'Géotechnicien signataire', 'Signe le rapport géotechnique ; 10 ans', 1],
  ['H6', 'Expert financement de projets', 'Revue du modèle et contacts prêteurs ; 12 ans', 2],
  ['H7', 'Spécialiste environnement (statut requis par l’ACE)', 'Signe l’EIES si la procédure l’exige ; 10 ans', 3],
  ['H8', 'Spécialiste social et réinstallation', 'Supervise le recensement et les consultations ; 10 ans', 3],
  ['H9', 'Juriste PPP, énergie et déchets (droit congolais)', 'Avis juridique ; inscrit au barreau en RDC', 2],
  ['H10', 'Coordinateur terrain, qualité et HSE (Kinshasa)', 'Logistique, sécurité, chaîne de garde ; 8 ans', 6],
];
const tot = team.reduce((a, r) => a + r[3], 0);
add(
  H1('16. Dispositif de réalisation, hommes-mois et budget'),
  H2('16.1 Cellule d’analyse'),
  P('La cellule d’analyse décrite au chapitre 6 réalise les travaux de mode D. Ces travaux sont valorisés au § 16.5 selon la règle de la décote de 50 %.'),
  H2('16.2 Responsables humains (hommes-mois indicatifs)'),
  P('Les hommes-mois ci-dessous sont une **estimation de travail [Q]**. Ils couvrent la supervision, les signatures, les interfaces avec les autorités et l’arbitrage, et non la production courante, confiée à la cellule d’analyse. Ils sont recalculés après validation du plan d’échantillonnage, du nombre de sites et des exigences de l’ACE.'),
  ...T(['Code', 'Poste', 'Rôle et expérience minimale [TdR]', 'H-m [Q]'],
    [...team.map(r => [r[0], r[1], r[2], String(r[3]).replace('.', ',')]), ['', 'Total responsables humains', '', String(tot).replace('.', ',')]],
    [700, 3600, 4300, 1000], { totalLast: true }),
  H2('16.3 Prestataires de terrain sous-traités'),
  B('Équipes de pesée et de tri, enquêteurs (chiffrés en hommes-jours).'),
  B('Laboratoire accrédité ISO/IEC 17025.'),
  B('Entreprise de sondages géotechniques et topographe.'),
  B('Bureau de mesures environnementales (air, bruit, eau, sols) et inventaires de biodiversité.'),
  P('Les prestataires remettent leurs données brutes dans les formats définis par la cellule d’analyse (gabarits de l’Annexe B) ; ces données ne sont jamais modifiées.'),
  H2('16.4 Valideurs indépendants'),
  P('L’ingénieur indépendant, l’auditeur du modèle financier et les autres valideurs du chapitre 18 font l’objet de contrats distincts, non soumis au dispositif de réalisation, afin de préserver leur indépendance.'),
);

// 16.5 Budget
add(
  H2('16.5 Budget de réalisation'),
  H3('Méthode'),
  P('Chaque poste est d’abord chiffré au prix qu’en demanderait un bureau d’études sur le marché. Les travaux d’analyse au bureau sont ensuite décotés de 50 %, selon la règle fixée par la direction de VIPRO S.A. Les travaux de terrain, les signatures, les sous-traitances et la validation indépendante restent au prix de marché. Une provision pour aléas de 10 % s’applique aux tranches T1 à T4. Les montants sont exprimés en euros, hors taxes, droits de douane et redevances administratives.'),
  P('Pour les travaux d’analyse au bureau, la valeur de marché est obtenue en estimant le temps qu’un expert y consacrerait (en hommes-mois équivalents) au tarif de sa catégorie. Le tableau ci-dessous donne ces tarifs.'),
  ...T(['Catégorie', 'Profil', 'Tarif journalier (EUR HT)', 'Repère'], [
    ['1', 'Expert international principal', fmt(RATE.c1), 'Barème ONU des consultants internationaux 2025 : niveaux D et E, de 660 à 1 100 USD par jour'],
    ['2', 'Expert international', fmt(RATE.c2), 'Même barème : niveaux C et D, de 430 à 890 USD par jour'],
    ['3', 'Expert national senior (RDC)', fmt(RATE.c3), 'Estimation de l’auteur, sans référence publique trouvée'],
    ['4', 'Coordinateur national', fmt(RATE.c4), 'Estimation de l’auteur, sans référence publique trouvée'],
  ], [1100, 2600, 1700, 4200]),
  P('Le mois est compté à 20 jours facturables. Les grands bureaux d’ingénierie privés facturent souvent davantage que le barème des Nations unies, qui sert ici de plancher prudent. Le prix des analyses de laboratoire s’appuie sur un tarif public de 450 EUR par échantillon pour un ensemble complet d’analyses de combustible solide de récupération, auquel s’ajoutent la préparation, l’envoi et les autorisations d’exportation des échantillons.'),
  H3('Synthèse par lot'),
  ...T(['Lot', 'Intitulé', 'Valeur de marché', 'Décote', 'Montant retenu'], [
    ...Object.keys(LOTS).filter(k => k !== 'J').map(k => { const ls = firm.filter(l => l[1] === k); return [k, LOTS[k], fmt(sum(ls, l => lineCalc(l).mv)), (sum(ls, l => lineCalc(l).dec) ? fmt(-sum(ls, l => lineCalc(l).dec)) : ''), fmt(sum(ls, l => lineCalc(l).net))]; }),
    ['', 'Sous-total', fmt(MV), fmt(-DEC), fmt(NET)],
    ['', 'Provision pour aléas (10 %)', '', '', fmt(PRV)],
    ['', 'Total des tranches T1 à T4', '', '', fmt(TOT)],
  ], [700, 3900, 1700, 1500, 1800], { totalLast: true }),
  P(`La décote de 50 % réduit le budget de ${fmt(DEC)} EUR. Sans elle, l’étude coûterait ${fmt(r0(MV * (1 + PROV)))} EUR, provision comprise. Les travaux d’analyse au bureau représentent ${fmt(AI_MV)} EUR en valeur de marché, soit ${Math.round(AI_MV / MV * 100)} % de la valeur totale.`),
  H3('Échéancier par tranche'),
  ...T(['Tranche', 'Jalon de déclenchement', 'Montant HT, aléas compris (EUR)', 'Part du total T1 à T4'], [
    ...TR.slice(0, 4).map(([t, v], i) => [t, ['Approbation de la note', 'G1', 'G2', 'G3'][i], fmt(v), Math.round(v / TOT * 100) + ' %']),
    ['T5 (optionnelle)', 'G4, si GO', fmt(OPTT), 'Hors total'],
  ], [1800, 2800, 2800, 2200]),
  H3('Fiabilité de l’estimation'),
  P(`Il s’agit d’une estimation d’ordre de grandeur, établie sans devis. La fourchette raisonnable va de ${fmt(r0(TOT * LOW))} EUR (−25 %) à ${fmt(r0(TOT * HIGH))} EUR (+35 %) pour les tranches T1 à T4. L’écart est volontairement asymétrique : en République démocratique du Congo, les coûts de terrain dépassent plus souvent les prévisions qu’ils ne restent en deçà.`),
  P('Les postes les plus incertains sont les essais technologiques (D3), que le fournisseur de technologie pourrait prendre en charge en partie, le recensement des personnes affectées (F4), qui dépend de l’occupation réelle du site, et les sondages (C5 à C8), sensibles à l’accès et à la nature du sol. Ne sont pas compris : les redevances et frais d’instruction de l’ACE et des autres administrations, la TVA, les droits de douane sur le matériel et l’éventuelle sécurisation des équipes sur le terrain.'),
  P('Le budget sera recalé au jalon G0 sur la base d’au moins trois devis pour chaque sous-traitance de plus de 20 000 EUR.'),
  H3('Références de prix'),
  B('Nations unies, « Fee ranges for international consultants and individual contractors », OHR/PG/2025/2, 17 janvier 2025.'),
  B('Measurlabs, « Solid recovered fuels (SRF) elements and basic properties package », tarif indicatif de 450 EUR HT par échantillon, consulté en novembre 2026.'),
  B('EUAA, « Annex 2, Daily fees experts », barème d’honoraires journaliers d’experts d’une agence européenne (450 EUR pour un expert senior), cité à titre de comparaison.'),
);

// 17 Gouvernance
add(
  H1('17. Gouvernance, revue et réception'),
  ...T(['Instance', 'Composition', 'Rôle'], [
    ['Comité d’investissement', 'Actionnaires de VIPRO S.A et représentants habilités', 'Approuve les tranches, les plafonds budgétaires, les seuils financiers, les valideurs indépendants et la décision finale de VIPRO S.A'],
    ['Comité de Suivi (article 10)', 'CSSPEVK et VIPRO S.A, sous la supervision de la Commission Permanente', 'Examine les livrables, valide le plan d’échantillonnage et le site, suit les autorisations'],
    ['Maître de développement', 'VIPRO S.A, dans les limites du Protocole', 'Finance et commande l’étude (articles 8 et 11)'],
    ['Directeur d’étude', 'Personne physique désignée par VIPRO S.A', 'Intègre, contrôle et signe les livrables ; arbitre les revues'],
    ['Valideurs indépendants', 'Voir chapitre 18', 'Validation de niveau N3'],
  ], [2300, 3300, 4000]),
  B('Le Comité de Suivi se réunit au moins une fois par trimestre et à chaque jalon G0 à G4.'),
  B('Registre des observations : chaque commentaire reçoit un numéro, une réponse, une modification tracée et un statut.'),
  B('Les responsabilités détaillées figurent dans la matrice RACI de l’Annexe I.'),
  P('**Procédure de réception proposée [TdR]** : observations écrites et motivées du CSSPEVK sous 30 jours calendaires (articles 9.1 et 10) ; à défaut, escalade aux instances dirigeantes (8 jours puis 15 jours, article 9.1) avant toute acceptation réputée. L’acceptation réputée vaut uniquement autorisation de poursuivre l’étape suivante. Elle ne vaut ni validation scientifique, ni approbation réglementaire, ni avis de l’ingénieur indépendant, conformément à la réserve de l’article 10 (« sans préjudice des vérifications pouvant être requises par les autorités compétentes »).'),
);

// 18 Validation indépendante
add(
  H1('18. Dispositif de validation indépendante'),
  ...T(['Valideur', 'Objet', 'Moment'], [
    ['Laboratoire accrédité ISO/IEC 17025', 'Analyses des déchets, de l’air, de l’eau et des sols', 'Campagnes G1-G2'],
    ['Ingénieur indépendant (profil de conseiller technique des prêteurs)', 'Technologie, essais, dimensionnement, APS, coûts', 'G2, G3, G4'],
    ['Auditeur de modèle financier', 'Intégrité arithmétique, logique, conformité aux hypothèses (Annexe K)', 'G3-G4'],
    ['Gestionnaire de réseau', 'Faisabilité et conditions du raccordement', 'G3'],
    ['ACE', 'TdR de l’EIES puis EIES et PGES', 'G1, puis selon la procédure'],
    ['Cabinet d’avocats congolais', 'Avis juridique sur les compétences, le foncier et la structuration', 'G1, G4'],
    ['Statisticien', 'Plan d’échantillonnage et représentativité', 'G1, G2'],
  ], [3200, 4400, 2000]),
  P('La revue croisée interne relève du contrôle qualité de niveau N2 et ne figure pas dans ce tableau : elle ne remplace aucun des valideurs ci-dessus.'),
  P('Les valideurs déclarent l’absence de conflit d’intérêts avec VIPRO S.A, le fournisseur de la technologie et le Consultant. Leurs droits d’accès aux études sont accordés par écrit par VIPRO S.A conformément à l’article 12.'),
);

// 19 Confidentialité
add(
  H1('19. Propriété intellectuelle, confidentialité et données'),
  B('Les Études sont la propriété de VIPRO S.A ; le CSSPEVK dispose d’une licence d’utilisation limitée (article 12) [P].'),
  B('Avant G0, VIPRO S.A remet une autorisation écrite précisant l’accès des valideurs, de l’ACE, des prêteurs et des assureurs [TdR].'),
  B('Les données de terrain brutes, les jeux de données SIG et le code sont livrés avec la licence et les conditions d’usage applicables.'),
  B('Protection des données personnelles : consentement éclairé, pseudonymisation, accès restreint et durée de conservation définie.'),
  B('**Data room à accès gradué** : niveaux distincts pour les experts, les valideurs, les autorités, les prêteurs et les investisseurs, chacun sous accord de confidentialité, avec journal des accès.'),
  B('Vérification préalable des droits de partage des rapports, scripts, données et éléments propriétaires du fournisseur de technologie avant toute ouverture aux financeurs.'),
  B('Identification des droits de maintenance et d’exploitation nécessaires après le transfert BOT (article 12 du Protocole).'),
);

// 20 HSE
add(
  H1('20. Hygiène, sécurité, assurances et éthique de terrain'),
  B('Plan HSE soumis à G0 : manipulation des déchets (équipements de protection, vaccinations recommandées par un médecin du travail), sécurité routière, sondages, sécurité des équipes.'),
  B('Assurance responsabilité civile couvrant les prospections et les relevés (article 19.3).'),
  B('Code de conduite des enquêteurs ; prévention des abus et du harcèlement ; respect des engagements anticorruption (articles 3.2 et 26).'),
  B('Aucune promesse d’emploi, d’indemnisation ou de réinstallation n’est faite aux populations pendant l’étude.'),
);

// 21 Risques étude
add(
  H1('21. Risques de l’étude et mesures d’atténuation'),
  ...T(['Risque', 'Effet', 'Mesure'], [
    ['Retard d’attribution du site', 'Blocage de l’ingénierie', 'Travaux génériques en parallèle ; jalon G2 ferme ; site de repli'],
    ['Accès limité aux données de l’opérateur de réseau ou de la REGEDEK', 'Hypothèses de niveau C', 'Demandes formelles via le CSSPEVK (article 7) ; scénarios'],
    ['Accès refusé aux références Biodrum', 'Technologie non démontrée', 'Critère B2 non satisfait ; option alternative évaluée'],
    ['Campagne saisonnière décalée', 'Allongement du calendrier', 'Campagne pilote ; planification sur le calendrier climatique'],
    ['Délais de l’ACE', 'Report de L7', 'TdR de l’EIES soumis avant le jalon G1'],
    ['Conflit d’intérêts perçu (étude financée par le promoteur)', 'Faible crédibilité auprès des prêteurs', 'Valideurs indépendants sous contrats distincts ; accès complet des valideurs aux hypothèses'],
    ['Erreurs ou sources inventées dans un travail de bureau', 'Données fausses dans les livrables', 'Règles du chapitre 6 ; vérification sur source primaire ; revue N2 ; journal des outils'],
    ['Erreurs partagées par les producteurs et les relecteurs', 'Fausse assurance donnée par la revue croisée', 'Niveau N3 indépendant ; priorité aux mesures de terrain'],
    ['Refus d’une EIES dont l’auteur n’a pas le statut requis', 'Report de L7 ou rejet par les prêteurs', 'Vérifier les exigences de l’ACE avant G0 ; signataires humains (H5, H7)'],
    ['Fuite d’informations vers des outils hébergés par des tiers', 'Manquement au NCNDA', 'Outils approuvés par écrit ; pseudonymisation ; informations protégées exclues'],
  ], [3000, 2600, 4000]),
);

// 22 Décision
add(
  H1('22. Critères de décision'),
  ...T(['Décision', 'Conditions'], [
    ['GO', 'Aucun critère éliminatoire X1 à X7 en échec ; critères B1 à B13 satisfaits ou satisfaits sous des conditions mineures et datées ; EIES sans impact résiduel majeur non maîtrisé ; VAN économique positive'],
    ['GO conditionnel', 'Lacunes limitées, mesurables et remédiables avant le bouclage financier, avec un plan, un coût et un responsable pour chacune'],
    ['NO-GO', 'Au moins un critère éliminatoire en échec démontré, notamment : gisement non soutenable ou non contractualisable ; technologie non démontrée sans alternative viable ; impacts non maîtrisables ; risque de paiement non finançable ; VAN économique négative dans le cas de base'],
  ], [2000, 7600]),
  P('La recommandation peut porter sur une configuration différente de celle du Protocole (par exemple une capacité inférieure à 16 MW, un phasage différent ou une option sans valorisation énergétique). Toute modification de cette nature exige un accord écrit des Parties (article 24).'),
);

// 23 Questions ouvertes
add(
  H1('23. Questions à résoudre au démarrage'),
  N('Les décisions sur les neuf points du chapitre 2.', 'num2'),
  N('L’identité du maître d’ouvrage de l’étude et du Consultant, et son mode de sélection.', 'num2'),
  N('La mise à disposition du plan directeur géoréférencé de Kia Mona et du périmètre foncier de recherche.', 'num2'),
  N('La communication de l’étude de marché antérieure de VIPRO S.A et de toute étude antérieure du CSSPEVK.', 'num2'),
  N('L’accès aux références industrielles et aux données d’exploitation de la technologie Biodrum, ainsi que l’identité du fournisseur ou du partenaire technologique (article 14).', 'num2'),
  N('La personne morale habilitée à signer et à honorer le PPA et le WSA, et la source de ses paiements.', 'num2'),
  N('La procédure de l’ACE applicable (catégorie du projet, séquence IEE/EIES, consultations).', 'num2'),
  N('Le budget de l’étude et les plafonds par tranche, à établir sur devis à partir du bordereau des prix (Annexe D) et à approuver par le Comité d’investissement.', 'num2'),
  N('La désignation du Directeur d’étude et la composition du Comité d’investissement.', 'num2'),
  BR(),
);

// Annexes
add(
  H1('Annexe A. Matrice D/T/V par livrable'),
  ...T(['Livrable', 'Analyse au bureau (D)', 'Terrain (T)', 'Validation (V)'], [
    ['L0', 'Oui', 'Visite de démarrage', 'Comité d’investissement, Comité de Suivi'],
    ['L1 et annexes A à D', 'Oui', 'Entretiens institutionnels, collecte des références et dépôt des TdR de l’EIES', 'Avocat congolais pour le diagnostic juridique. Comité de Suivi pour la réception des annexes.'],
    ['L2', 'Analyse statistique', 'Campagne pilote', 'Statisticien'],
    ['L3', 'Analyse et modélisation', 'Oui, déterminant', 'Laboratoire, statisticien'],
    ['L4', 'SIG, analyse multicritère', 'Oui, déterminant', 'Comité de Suivi, services fonciers'],
    ['L5', 'Comparaisons, bilans', 'Visites de références, essais', 'Ingénieur indépendant'],
    ['L6', 'Conception, estimations', 'Relevés complémentaires', 'Ingénieur indépendant, gestionnaire de réseau'],
    ['L7', 'Rédaction, modélisation', 'Oui, déterminant', 'ACE, bureau habilité si requis'],
    ['L8', 'Analyse de prix et de demande', 'Enquêtes acheteurs et recycleurs', 'Triangulation'],
    ['L9', 'Modèles et code', 'Devis et prix locaux', 'Auditeur de modèle'],
    ['L10', 'Oui', 'Enquêtes ciblées', 'Économiste indépendant'],
    ['L11', 'Oui', 'Consultations prêteurs et autorités', 'Conseils des Parties'],
    ['L12', 'Oui', '-', 'Comité d’investissement, auditeur indépendant'],
  ], [1000, 3000, 2800, 2800]),

  H1('Annexe B. Fiche de terrain type pour les tris de composition'),
  ...T(['Champ', 'Contenu'], [
    ['Identifiant', 'Code unique : saison-strate-commune-date-numéro'],
    ['Localisation', 'Coordonnées GPS (WGS84), adresse, photographie datée'],
    ['Origine', 'Strate, type de producteur, mode de collecte'],
    ['Masse', 'Masse brute, tare, masse nette ; numéro et date d’étalonnage de la balance'],
    ['Fractions', 'Masse par fraction (liste du § 9.4), refus, fines'],
    ['Conditions', 'Météo du jour et de la veille (pluie), heure, durée de stockage avant tri'],
    ['Prélèvement laboratoire', 'Numéro d’échantillon, masse, conditionnement, signature de la chaîne de garde'],
    ['Contrôle', 'Nom du trieur, nom du superviseur, doublon (oui ou non)'],
  ], [2600, 7000]),

  H1('Annexe C. Quantités minimales indicatives des investigations de terrain'),
  P('Les quantités ci-dessous sont des **minimums [Q]** à confirmer par le géotechnicien, l’hydrologue et le spécialiste environnement en fonction de l’implantation des ouvrages et des premiers résultats (approche progressive de l’Eurocode 7 ou d’un référentiel équivalent).'),
  ...T(['Investigation', 'Sites de la short-list (chacun)', 'Site préférentiel'], [
    ['Levé topographique', 'Levé de reconnaissance, MNT à partir de données disponibles', 'Levé à l’échelle 1/500 de l’emprise et de ses abords ; corridors de raccordement et d’accès à l’échelle 1/2 000 (bande de 100 m)'],
    ['Sondages', '3 sondages de reconnaissance d’au moins 15 m', 'Au moins 1 sondage carotté par ouvrage lourd (chaudière ou four, turbine, cheminée, fosse), d’au moins 25 m ou jusqu’au substratum'],
    ['Essais in situ', '3 essais pénétrométriques', 'Essais CPT ou SPT selon un maillage de 30 à 50 m sur les zones bâties'],
    ['Fosses de reconnaissance', '4', '10'],
    ['Piézomètres', '1', '3 au moins, suivis sur deux saisons'],
    ['Essais de laboratoire sur sols', 'Identification', 'Granulométrie, limites d’Atterberg, compressibilité, cisaillement, agressivité chimique'],
    ['Géophysique (résistivité)', '-', '2 profils au moins (mise à la terre, hétérogénéités)'],
    ['Hydrologie', 'Repérage des zones inondables', 'Étude de crue et de drainage ; niveau de la plateforme'],
    ['Qualité de l’air', '-', '4 stations au moins, 2 campagnes saisonnières (PM10, PM2,5, NO2, SO2, CO et autres paramètres de l’EIES)'],
    ['Bruit', '-', '6 points au moins, de jour et de nuit'],
    ['Eaux de surface et souterraines', '-', '4 points de surface et les piézomètres, 2 campagnes'],
    ['Sols (pollution)', '-', 'Échantillons composites sur l’emprise'],
    ['Biodiversité', 'Reconnaissance', 'Inventaires sur 2 saisons'],
    ['Social', 'Entretiens avec les autorités locales et coutumières', 'Recensement exhaustif des personnes affectées par l’emprise et les corridors ; enquête socio-économique par échantillon'],
  ], [2200, 3000, 4400]),

  H1('Annexe D. Bordereau des prix chiffré'),
  P('Montants en euros hors taxes. La colonne « Décote » signale les travaux d’analyse au bureau, valorisés à 50 % du tarif du marché. Les tranches de rattachement figurent au § 16.5. Les quantités renvoient aux minimums [Q] des chapitres 9 et 16 et de l’Annexe C.'),
  ...T(['N°', 'Désignation', 'Quantité', 'Prix unitaire', 'Valeur de marché', 'Décote', 'Montant retenu'], [
    ...Object.keys(LOTS).flatMap(k => [
      [k, `**Lot ${k}. ${LOTS[k]}**`, '', '', '', '', ''],
      ...BUD.filter(l => l[1] === k).map(l => { const c = lineCalc(l); return [l[0], l[2], l[3], ['C2', 'F2', 'G1', 'G2'].includes(l[0]) ? 'taux mixte' : fmt(l[5]), fmt(c.mv), l[6] ? '-50 %' : '', fmt(c.net)]; }),
    ]),
    ['', 'Sous-total T1 à T4', '', '', fmt(MV), fmt(-DEC), fmt(NET)],
    ['', 'Provision pour aléas T1 à T4 (10 %)', '', '', '', '', fmt(PRV)],
    ['', 'Tranche T5 optionnelle, provision comprise', '', '', '', '', fmt(OPTT)],
    ['', 'Total T1 à T4, provision comprise', '', '', '', '', fmt(TOT)],
  ], [650, 3500, 1350, 1000, 1150, 700, 1250], { totalLast: true }),

  H1('Annexe E. Liste initiale des données à demander'),
  B('CSSPEVK : plan directeur géoréférencé de Kia Mona, périmètre foncier, études antérieures, documents institutionnels.'),
  B('Ville-Province et REGEDEK : tonnages collectés, sites de dépôt, contrats de collecte, flotte, coûts.'),
  B('Gestionnaire de réseau : schéma du réseau, postes, charges, projets de renforcement, conditions de raccordement.'),
  B('ACE : procédure, catégorie du projet, modèle de TdR de l’EIES.'),
  B('VIPRO S.A : étude de marché antérieure, données sur la technologie, références, partenaires.'),
  B('Services météorologiques : précipitations et températures pluriannuelles.'),
  B('Institut national de la statistique et autres sources : démographie par commune.'),

  H1('Annexe F. Gabarit du registre des variables'),
  ...T(['ID', 'Libellé', 'Unité', 'Valeur', 'Plage', 'Source', 'Date', 'Niveau', 'Responsable', 'Version'], [
    ['G-001', 'Production de déchets ménagers, strate S2', 'kg/hab/j', '', '', '', '', 'A/B/C', '', ''],
    ['T-010', 'PCI de la fraction résiduelle, saison des pluies', 'MJ/kg brut', '', '', '', '', 'A/B/C', '', ''],
  ], [700, 2000, 900, 700, 700, 1100, 700, 700, 1100, 800]),

  H1('Annexe G. Gabarit du journal d’utilisation des outils'),
  ...T(['Date', 'Outil et version', 'Livrable', 'Objet de la demande', 'Sortie retenue', 'Vérification', 'Vérificateur'], [
    ['', 'Outil de calcul (version)', 'L2', '', '', 'Source primaire, test N1', ''],
    ['', 'Relecture croisée (N2)', 'L2', '', '', 'Observation acceptée, rejetée ou transmise au N3', ''],
  ], [900, 1400, 900, 1800, 1700, 1700, 1200]),

  H1('Annexe I. Matrice RACI'),
  P('R : réalise ; A : approuve et répond ; C : consulté ; I : informé.'),
  ...T(['Activité', 'Comité d’invest.', 'Comité de Suivi', 'Directeur d’étude', 'Cellule d’analyse', 'Revue N2', 'Terrain', 'Valideurs N3'], [
    ['Tranches et budget', 'A', 'I', 'R', '-', '-', '-', '-'],
    ['Politique des outils et confidentialité', 'A', 'C', 'R', 'I', 'I', '-', '-'],
    ['Plan d’échantillonnage', 'I', 'A', 'R', 'R', 'C', 'C', 'C'],
    ['Campagnes de terrain', 'I', 'I', 'A', 'C', '-', 'R', 'C'],
    ['Sélection du site', 'C', 'A', 'R', 'R', 'C', 'R', 'C'],
    ['Vérification technologique', 'I', 'I', 'A', 'R', 'C', 'R', 'R'],
    ['Modèle financier', 'C', 'I', 'A', 'R', 'C', '-', 'R'],
    ['EIES', 'I', 'C', 'A', 'R', 'C', 'R', 'R'],
    ['Décision GO / NO-GO', 'A', 'C', 'R', 'C', 'C', '-', 'C'],
  ], [2200, 1000, 1000, 1000, 900, 900, 900, 1000]),

  H1('Annexe J. Protocole d’essais et de garanties de la technologie'),
  B('**Objet** : vérifier, sur des déchets représentatifs de Kinshasa, les performances qui feront l’objet de garanties contractuelles.'),
  B('**Échantillon** : fraction résiduelle reconstituée à partir de la composition mesurée de chaque saison ; masse et préparation fixées avec le fournisseur et l’ingénieur indépendant.'),
  B('**Durée** : fonctionnement continu suffisant pour atteindre et documenter un régime stabilisé, proposée par le fournisseur et approuvée par l’ingénieur indépendant.'),
  B('**Mesures** : débit entrant, humidité et PCI à l’entrée, production brute et nette, consommation auxiliaire, émissions atmosphériques, quantités et analyses des résidus, incidents et arrêts.'),
  B('**Conditions** : essais réalisés en présence de l’ingénieur indépendant ; données brutes remises au Consultant ; instruments étalonnés.'),
  B('**Extrapolation** : écart d’échelle entre l’essai et l’unité commerciale explicité et justifié par des références.'),
  B('**Garanties à obtenir dans l’offre EPC** : débit nominal, disponibilité, production nette ou rendement net, consommation auxiliaire, émissions, qualité des résidus ; pénalités et plafonds associés.'),

  H1('Annexe K. Tests du modèle financier'),
  ...T(['N°', 'Test', 'Critère de réussite'], [
    ['K1', 'Équilibre du bilan à chaque période', 'Écart nul'],
    ['K2', 'Sources = emplois en construction', 'Écart nul'],
    ['K3', 'Trésorerie jamais négative sans financement identifié', 'Aucune occurrence'],
    ['K4', 'Amortissements cumulés égaux aux immobilisations amortissables', 'Écart nul'],
    ['K5', 'Ratios (DSCR, LLCR) recalculés manuellement sur 3 périodes', 'Concordance'],
    ['K6', 'Aucune valeur saisie dans les feuilles de calcul', 'Aucune occurrence'],
    ['K7', 'Conversion EUR/CDF et indexation cohérentes', 'Concordance avec les hypothèses'],
    ['K8', 'Reproduction des flux par le code de recalcul', 'Écart inférieur à la tolérance fixée au G1'],
    ['K9', 'Fonctionnement des commutateurs de scénarios et de sensibilités', 'Résultats attendus sur cas tests'],
  ], [700, 5600, 3300]),

  H1('Annexe L. Politique de sécurité des outils numériques'),
  ...T(['Classe d’information', 'Exemples', 'Outils autorisés'], [
    ['Publique', 'Textes de loi, publications', 'Tous les outils approuvés'],
    ['Interne', 'Notes de travail, code', 'Outils approuvés, offres sans entraînement sur les données'],
    ['Confidentielle (article 16, NCNDA)', 'Données du CSSPEVK, contacts, modèle financier', 'Outils approuvés par écrit par les Parties, accès restreint'],
    ['Protégée (article 12)', 'Savoir-faire Biodrum, données du fournisseur', 'Aucun outil externe sans accord écrit du titulaire'],
    ['Personnelle', 'Enquêtes, recensement', 'Uniquement après pseudonymisation'],
  ], [2600, 3400, 3600]),
  B('Comptes nominatifs, authentification forte, journal des accès et des demandes (/journal).'),
  B('Durée de conservation des données chez chaque fournisseur vérifiée et documentée.'),
  B('Procédure d’incident : signalement au Directeur d’étude sous 24 heures, information des Parties, mesures correctives.'),

  H1('Annexe M. Fiche de décision GO / NO-GO'),
  ...T(['Rubrique', 'À renseigner'], [
    ['Jalon et date', ''],
    ['Décision demandée', ''],
    ['Statut des critères éliminatoires X1 à X7', 'Satisfait / non démontré / échec démontré, avec preuve'],
    ['Statut des critères B1 à B13', ''],
    ['Réserves et plan de levée', 'Action, coût, responsable, échéance'],
    ['Budget consommé et plafond de la tranche', ''],
    ['Recommandation du Directeur d’étude', ''],
    ['Avis des valideurs indépendants', ''],
    ['Décision du Comité d’investissement', 'GO / GO conditionnel / NO-GO, signatures'],
  ], [3600, 6000]),

  H1('Annexe N. Abréviations'),
  ...T(['Sigle', 'Signification'], [
    ['ACE', 'Agence Congolaise de l’Environnement'], ['APD / APS', 'Avant-projet détaillé / sommaire'],
    ['ARE', 'Autorité de Régulation de l’Électricité'], ['BOT', 'Construction-exploitation-transfert'],
    ['COD', 'Date de mise en service commerciale'], ['CSR', 'Combustible solide de récupération'],
    ['DSCR', 'Ratio de couverture du service de la dette'], ['EIES', 'Étude d’impact environnemental et social'],
    ['IEE', 'Évaluation environnementale initiale'], ['IFD', 'Institution financière de développement'],
    ['LLCR / PLCR', 'Ratio de couverture sur la durée du prêt / du projet'], ['PAR', 'Plan d’action de réinstallation'],
    ['PCI / PCS', 'Pouvoir calorifique inférieur / supérieur'], ['PGES', 'Plan de gestion environnementale et sociale'],
    ['PPA', 'Contrat d’achat d’électricité'], ['SFI', 'Société financière internationale'],
    ['SPV', 'Société de projet'], ['TRE / TRI', 'Taux de rentabilité économique / interne'],
    ['VAN', 'Valeur actuelle nette'], ['WSA', 'Contrat d’approvisionnement en déchets'],
  ], [2000, 7600]),
);

const doc = new Document({
  creator: 'CSSPEVK-VIPRO S.A (projet de TdR)',
  lastModifiedBy: 'VIPRO S.A',
  title: 'TdR-Étude de faisabilité détaillée Kia Mona II',
  styles: {
    default: { document: { run: { font: FONT, size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: FONT, color: ACCENT }, paragraph: { spacing: { before: 360, after: 160 }, outlineLevel: 0, keepNext: true } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 23, bold: true, font: FONT, color: '2E75B6' }, paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1, keepNext: true } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 21, bold: true, font: FONT }, paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 2, keepNext: true } },
    ],
  },
  numbering: { config: [
    { reference: 'bul', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 280 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '-', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 280 } } } } ] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] },
    { reference: 'num3', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] },
    { reference: 'num2', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] },
  ] },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'TdR, étude de faisabilité détaillée Kia Mona II, version V4.1', font: FONT, size: 16, color: '808080' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      new TextRun({ text: 'Confidentiel. Protocole CSSPEVK-VIPRO S.A, articles 12 et 16. Page ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: '808080' }),
      new TextRun({ text: ' / ', font: FONT, size: 16, color: '808080' }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: '808080' }) ] })] }) },
    children: C,
  }],
});

Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('written', process.argv[2]); });
