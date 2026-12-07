const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, PageOrientation, HeadingLevel, BorderStyle, LevelFormat, Footer, PageNumber } = require('docx');

const NAVY = '0E2A5C', RED = '7A1A14', GOLD = 'F3E3B5', GREY = 'F2F2F2';
const W = 15398 - 2 * 1000; // A4 paysage, marges 1000
const t = (s, o = {}) => new TextRun({ text: s, font: 'Arial', size: 19, ...o });
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 80 }, ...o });
const H1 = s => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(s)] });
const H2 = s => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(s)] });
const B = s => new Paragraph({ numbering: { reference: 'b', level: 0 }, children: parse(s), spacing: { after: 60 } });
function parse(s) { // **gras**
  return s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => x.startsWith('**') ? t(x.slice(2, -2), { bold: true }) : t(x));
}
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BBBBBB' };
const borders = { top: border, bottom: border, left: border, right: border };
function table(cols, rows) {
  const tot = cols.reduce((a, c) => a + c[1], 0);
  const widths = cols.map(c => Math.round(c[1] / tot * W));
  widths[widths.length - 1] += W - widths.reduce((a, b) => a + b, 0);
  const cell = (txt, i, head, shade) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, borders,
    shading: { fill: head ? NAVY : (shade || 'FFFFFF'), type: ShadingType.CLEAR, color: 'auto' },
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: String(txt).split('\n').map(l => new Paragraph({ children: head ? [t(l, { bold: true, color: 'FFFFFF', size: 18 })] : parse(l).map(r => r), spacing: { after: 30 } })),
  });
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: cols.map((c, i) => cell(c[0], i, true)) }),
      ...rows.map((r, k) => new TableRow({ cantSplit: true, children: r.map((x, i) => cell(x, i, false, k % 2 ? GREY : null)) }))],
  });
}
const COLS = [['#', 4], ['Temps', 7], ['Image (planche · case)', 27], ['Voix off / dialogue', 30], ['Texte à l’écran', 18], ['Son', 14]];


const PRES = [
  ['1', '0:00 à 0:10', 'P01.1 : le plateau de Qaou, les ouvriers. Zoom lent.', 'VOIX OFF (Amani) : Qaou, Haute-Égypte, 1924. Une équipe dégage une tombe : un puits, une chambre, un seul corps.', 'Qaou, 1924 [D]', 'Vent, pelles.'],
  ['2', '0:10 à 0:20', 'P01.3 puis P01.4 : le bol (note A).', 'VOIX OFF (Amani) : Derrière la tête, un bol. Sur le bol, une lettre. Elle est adressée à un père et à une mère.', '', 'Note grave.'],
  ['3', '0:20 à 0:32', '014 : Néo, Mariam, Amani autour du bol.', 'NÉO : Deux destinataires.\nMARIAM : Mais on n’a trouvé qu’un seul corps dans cette tombe. Un homme.\nAMANI : Alors… à qui l’avait-on confié ?', 'Tombe 7695. La question reste ouverte.', 'Tension, percussion.'],
  ['4', '0:32 à 0:45', 'Titre animé sur fond bleu nuit, puis la couverture.', 'VOIX OFF (narrateur adulte) : Les Lettres aux Ancêtres est une bande dessinée documentaire. Un récit, et une encyclopédie.', 'BANA ! LES LETTRES AUX ANCÊTRES\nQuand les vivants écrivaient aux morts', 'Thème.'],
  ['5', '0:45 à 1:05', 'Portraits successifs : Amani (P02.3), Naya (001.3), Néo (058.3), Mariam (062.2).', 'NARRATEUR : Amani vit à Bangangté, au Cameroun. Une photographie de son arrière-grand-père, dont le nom s’efface, lui pose une question : que devons-nous à ceux qui nous ont précédés ? Avec son cousin Néo et Mariam, elle remonte la piste des lettres aux morts.', 'Amani · Naya · Néo · Mariam\n(personnages de fiction [F])', 'Thème, balafon ou kora.'],
  ['6', '1:05 à 1:25', 'Montage : 018 (Chepsi), 030 (Hou), 044 (lin), 049 (stèle, si 078.2 corrigée), 057 (bol de Berlin), 064 (le mari), 069 (Brooklyn).', 'NARRATEUR : Un fils qui rappelle à ses parents ce qu’il a fait pour eux. Une veuve qui défend sa fille. Un mari qui se plaint de sa défunte épouse. Sur un bol, du lin, un papyrus, une stèle.', 'Chepsi · Hou · Meru · Nebetitef · Merti · Iretiru', 'Accélération.'],
  ['7', '1:25 à 1:45', 'P02.2 : le carnet aux trois pastilles, animées une à une. Puis une case de cartouche (058.4).', 'NARRATEUR : Chaque case dit ce qu’elle sait. D : documenté. H : hypothèse ou restitution. F : fiction. Et chaque information porte sa source entre crochets.\nAMANI : Si vous doutez, regardez la lettre.', 'D · H · F\n[Troche 2018] [Miniaci 2016]…', 'Trois tampons.'],
  ['8', '1:45 à 2:05', 'Planches 076 et 077 : les cartouches « Hypothèse 1 » et « Hypothèse 2 » (pas la case 076.3 tant qu’elle n’est pas corrigée).', 'NARRATEUR : Le livre ne tranche pas quand les savants ne tranchent pas. Pour la tombe 7695, il expose les hypothèses, et dit qu’aucune n’est certaine.\nNÉO : Il faut faire parler les deux ensemble.', 'Hypothèse 1 · Hypothèse 2 · …', 'Tension douce.'],
  ['9', '2:05 à 2:25', 'Planches 085 à 094 (à recevoir) : retour à Bangangté, Naya.', 'NARRATEUR : De retour au Cameroun, Amani apprend aussi ce qu’on ne compare pas : les Égyptiens écrivaient à des morts récents, pas à des ancêtres lointains.\nNAYA : Ici, il y a des choses qu’on montre, et d’autres qu’on garde pour la famille.', 'Comparer n’est pas assimiler.', 'Retour du thème, intime.'],
  ['10', '2:25 à 2:45', 'E02 et pages de l’encyclopédie (à mettre en page) : fiches d’objets, dossiers, sources.', 'NARRATEUR : Après le récit, l’encyclopédie : les objets, les dossiers thématiques, les comparaisons, la bibliographie.\nAMANI : Les sources sont à la fin. Vérifiez-moi.', 'Fin du récit. Début de l’encyclopédie.', 'Tourne-pages.'],
  ['11', '2:45 à 3:00', 'Planche 110 (liste des noms, à recevoir) puis couverture et carton final.', 'NARRATEUR : Chepsi. Meru. Nebetitef. Merti. Et tous ceux dont le nom ne nous est pas parvenu.\nAMANI : À nous de garder les noms.', 'Pour les lecteurs à partir de [âge à définir]\n[date] · [lien Amazon]', 'Final.'],
];

const EPS = [
  ['Prologue', 'P01, P02', 'Prêtes', 'Qaou 1924 : un bol sort de terre. Les ouvriers dont on ignore les noms.', '« Les noms des ouvriers qui ont dégagé la tombe 7695 ne sont pas connus. » [Horn 2024]'],
  ['I. La question qui traverse le temps', '001 à 014', 'Prêtes', 'La photo d’Amani ; deux bols ; deux destinataires, un seul corps.', 'MARIAM : Mais on n’a trouvé qu’un seul corps dans cette tombe. Un homme.'],
  ['II. Chepsi et la dette des vivants', '015 à 028', 'Prêtes', 'Chepsi rappelle à ses parents l’inhumation de son frère, les dettes payées, les cailles offertes à sa mère.', 'CHEPSI : Je vais le chercher. Il reposera ici, avec les siens.'],
  ['III. La mère de Hou', '029 à 042', '031 manquante', 'Une veuve écrit pour défendre sa fille.', 'LA FILLE : Il me manque. / LA MÈRE : À moi aussi.'],
  ['IV. Le lin, le papyrus, la pierre', '043 à 056', 'Prêtes', 'Londres 1914 : la lettre sur lin fonde la discipline ; Meru, Nebetitef, Chicago.', 'AMANI : « Provenance ≠ certitude. »'],
  ['V. L’époux et le silence', '057 à 070', '063 manquante', 'De Berlin à Brooklyn ; aucune réponse des morts.', 'MARIAM : Aucune lettre écrite par un mort à un vivant. C’est une correspondance à sens unique.'],
  ['VI. La tombe au seul occupant', '071 à 084', '079 à 084 manquantes ; 076.3 et 078 à corriger', 'L’enquête de 1924 à 2018 ; les hypothèses sur l’occupant de la tombe 7695.', 'NÉO : Le fouilleur dit : un seul homme. Le texte dit : un père et une mère.'],
  ['VII. Les mémoires en dialogue', '085 à 098', 'À recevoir', 'Retour à Bangangté ; ressemblance n’est pas continuité ; le consentement.', 'MARIAM : Une ressemblance n’est pas une continuité prouvée. Quatre mille ans, c’est long. / NÉO : Mais la question, elle, n’a pas vieilli.'],
  ['VIII. Ce que les lettres nous laissent', '099 à 112', 'À recevoir', 'L’exposition sourcée ; la lettre d’Amani à son arrière-grand-père.', 'AMANI : Non. C’est permis, à condition de le dire.'],
  ['Épilogue', 'E01, E02', 'À recevoir', 'Les ouvriers de Qaou ; le passage à l’encyclopédie.', 'AMANI : Le récit s’arrête ici. L’enquête, non.'],
];

const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('BANA ! LES PISTEURS DU TEMPS', { bold: true, color: NAVY, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('Les Lettres aux Ancêtres', { bold: true, color: RED, size: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [t('Scripts vidéo complémentaires · V0.1', { italics: true, size: 22 })] }),
  P('Ce document complète le script d’annonce (V0.1). Il contient la vidéo de présentation de l’ouvrage et une série de dix capsules, une par partie du livre. Toutes les répliques des personnages sont reprises des planches ou du scénario V1.3 ; seules les phrases « VOIX OFF » et « NARRATEUR » sont nouvelles.'),
  H1('1. Vidéo de présentation (3 min, 16:9)'),
  P([t('But : expliquer ce qu’est le livre (récit + encyclopédie, méthode D / H / F), pour les libraires, enseignants, médiathèques et la page Amazon. Deux voix : Amani (personnage) et un narrateur adulte.', { italics: true })]),
  table(COLS, PRES),
  H1('2. Série « Une partie, une lettre » (10 capsules de 45 à 60 s, 9:16)'),
  P('Une capsule par partie du livre, publiée chaque semaine avant ou après la sortie. Même gabarit pour toutes :'),
  B('**0 à 5 s** : accroche, la question de la partie en texte à l’écran.'),
  B('**5 à 35 s** : 4 à 6 cases de la partie, une réplique clé, la pastille D / H / F visible en coin.'),
  B('**35 à 45 s** : « Ce que l’on sait / ce que l’on ne sait pas », une phrase chacun, avec la source.'),
  B('**45 à 50 s** : carton « Les Lettres aux Ancêtres · partie X · [lien] ».'),
  table([['Capsule', 14], ['Planches', 8], ['État des planches', 11], ['Sujet', 25], ['Réplique clé (reprise du scénario)', 30]], EPS),
  H1('3. Notes'),
  B('Les notes de production du script d’annonce s’appliquent (inscriptions générées, cases à corriger, recadrage 9:16, mention IA).'),
  B('Les capsules VII, VIII et l’épilogue, ainsi que les plans 9 à 11 de la présentation, dépendent des planches 085 à 112, E01 et E02, que je n’ai pas encore vues. Les répliques viennent du scénario V1.3 : à contrôler sur les planches dessinées.'),
  B('Planche 087 : le lieu de Bangangté n’est montré qu’avec l’accord de la famille consultée (règle du scénario). La vidéo suit la même règle.'),
  B('Âge du public, date, prix et lien Amazon : à fournir.'),
];
const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 19 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 28, bold: true, color: NAVY }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 23, bold: true, color: RED }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t('Scripts vidéo complémentaires · V0.1 · page ', { size: 16, color: '777777' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '777777', font: 'Arial' })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('ok'); });
