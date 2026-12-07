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

const LONG = [
  ['1', '0:00 à 0:05', 'Noir. Lent fondu sur P01.1 : le plateau de Qaou, les ouvriers, les paniers de déblais. Léger zoom avant (effet Ken Burns).', '(silence)', 'Qaou, Haute-Égypte. 1924.', 'Vent du désert. Pelles au loin.'],
  ['2', '0:05 à 0:11', 'P01.3 : deux mains dégagent un bol rouge de la terre. Puis P01.4 : le bol dans le panier, étiquette de fouille.', 'VOIX OFF (Amani) : Un jour de 1924, des ouvriers sortent de terre un bol rouge.', '', 'Un pinceau sur la terre. Une note grave tenue.'],
  ['3', '0:11 à 0:17', 'Gros plan du bol, mouvement lent le long du bord (sans arrêt sur les signes : voir note A).', 'VOIX OFF (Amani) : Dessus, quelqu’un a écrit. Pas à un vivant. À un mort.', '', 'Battement sourd (percussion).'],
  ['4', '0:17 à 0:24', 'Coupe nette vers le présent : 001.1 puis 001.2, Amani et Naya à Bangangté, la photographie de l’arrière-grand-père.', 'NAYA : Doucement. Le papier est plus vieux que toi.\nAMANI : Il y a un nom derrière. Je n’arrive pas à le lire.', 'Bangangté, Ouest-Cameroun. Aujourd’hui.', 'Oiseaux, cour de village. Le thème musical démarre (balafon ou kora, à confirmer).'],
  ['5', '0:24 à 0:31', '001.4 : Amani écrit dans son carnet vert.', 'VOIX OFF (Amani) : Ce matin-là, je me suis demandé ce qu’on doit à ceux qui sont partis.', 'Que devons-nous à ceux qui nous ont précédés ?', 'Thème.'],
  ['6', '0:31 à 0:38', 'Montage rapide, une planche par seconde : 018.3 (Chepsi), 030.4 (la mère et la fille de Hou), 043 (Londres, 1914), 049 (stèle de Nebetitef, seulement si la case 078.2 est corrigée), 069.1 (Brooklyn).', 'VOIX OFF (Amani) : Un fils. Une veuve. Une mère. Pendant des siècles, des Égyptiens ont écrit à leurs morts.', 'Sur un bol. Du lin. Un papyrus. Une stèle.', 'Le rythme accélère.'],
  ['7', '0:38 à 0:44', '030.4 en plein cadre, lent zoom sur les deux visages.', 'LA FILLE : Il me manque.\nLA MÈRE : À moi aussi.', 'Scène inventée [F]', 'La musique retombe. Une seule note.'],
  ['8', '0:44 à 0:52', 'Néo, puis Mariam en visio : 075.4 puis 069.4.', 'NÉO : Le fouilleur dit : un seul homme. Le texte dit : un père et une mère.\nMARIAM : Voilà la preuve qu’au moins une lettre devait être lue à voix haute devant la tombe.', '', 'Retour de la percussion, tension.'],
  ['9', '0:52 à 1:00', 'P02.2 : la page du carnet avec les pastilles D, H et F. Animer l’apparition des trois pastilles l’une après l’autre.', 'AMANI : Chaque case de ce livre porte une de ces lettres. Si vous doutez, regardez la lettre.', 'D · Documenté\nH · Hypothèse\nF · Fiction', 'Trois sons de tampon, un par lettre.'],
  ['10', '1:00 à 1:08', '070.2, 070.3 puis 070.4 : la table couverte d’objets, puis la table vide sous la lampe.', 'AMANI : Et les réponses ? Il n’y a jamais de réponse ?\nMARIAM : Aucune lettre écrite par un mort à un vivant.\nVOIX OFF (Amani) : Le silence fait partie du dossier.', '', 'Silence presque complet. Flamme de lampe.'],
  ['11', '1:08 à 1:15', 'Couverture de l’album, révélée de gauche à droite.', 'VOIX OFF (Amani) : À nous de garder les noms.', 'BANA ! Les Pisteurs du Temps\nLES LETTRES AUX ANCÊTRES\nQuand les vivants écrivaient aux morts', 'Thème complet, final.'],
  ['12', '1:15 à 1:20', 'Carton final sur fond bleu nuit, logos Courant Continental et BANA !.', '(silence)', 'Bientôt disponible\n[date de sortie] · [lien Amazon]', 'Dernière note, extinction.'],
];
const SHORT = [
  ['1', '0:00 à 0:03', 'P01.3 recadré en vertical : les mains et le bol.', 'VOIX OFF : 1924. Un bol sort de terre.', 'Qaou, Égypte, 1924', 'Pinceau, percussion.'],
  ['2', '0:03 à 0:08', 'Gros plan du bol (note A).', 'VOIX OFF : Dessus, une lettre. Adressée à un mort.', 'Une lettre… à un mort ?', 'Battement.'],
  ['3', '0:08 à 0:14', '001.2 : Amani et la photographie.', 'AMANI : Il y a un nom derrière. Je n’arrive pas à le lire.', 'Bangangté, aujourd’hui', 'Thème.'],
  ['4', '0:14 à 0:20', '030.4 puis 070.3.', 'LA FILLE : Il me manque.\nMARIAM : Aucune lettre écrite par un mort à un vivant.', '', 'Note tenue.'],
  ['5', '0:20 à 0:25', 'P02.2 : pastilles D, H, F.', 'AMANI : Si vous doutez, regardez la lettre.', 'D documenté · H hypothèse · F fiction', 'Trois tampons.'],
  ['6', '0:25 à 0:30', 'Couverture, puis carton.', 'AMANI : À nous de garder les noms.', 'LES LETTRES AUX ANCÊTRES\n[date] · [lien]', 'Final.'],
];
const MINI = [
  ['1', '0:00 à 0:05', 'P01.3 puis gros plan du bol.', 'VOIX OFF : Il y a environ quatre mille ans, on écrivait aux morts.', 'Une lettre à un mort.', 'Percussion.'],
  ['2', '0:05 à 0:10', '070.3 (Mariam).', 'MARIAM : Aucune lettre écrite par un mort à un vivant.', '', 'Silence.'],
  ['3', '0:10 à 0:15', 'Couverture.', 'AMANI : À nous de garder les noms.', 'LES LETTRES AUX ANCÊTRES · [date]', 'Final.'],
];

const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('BANA ! LES PISTEURS DU TEMPS', { bold: true, color: NAVY, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('Les Lettres aux Ancêtres', { bold: true, color: RED, size: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [t('Script de la vidéo d’annonce · V0.1', { italics: true, size: 22 })] }),
  H1('1. Fiche'),
  table([['Élément', 10], ['Choix proposé', 40]], [
    ['Objet', 'Annoncer la parution de l’album sur Amazon (KDP) et les réseaux.'],
    ['Versions', '**Longue** 1 min 20 (YouTube, site, 16:9). **Courte** 30 s (Reels, TikTok, Shorts, 9:16). **Flash** 15 s (publicité, 9:16 et 1:1).'],
    ['Matière', 'Uniquement des cases déjà dessinées, animées en mouvements lents (zoom, panoramique, parallaxe simple). Aucune nouvelle image n’est nécessaire.'],
    ['Voix', 'Amani en voix off (jeune voix féminine, ton posé). Naya, Néo, Mariam, la mère et la fille de Hou : voix distinctes, sinon sous-titres seuls.'],
    ['Ton', 'Enquête et émotion, sans effet d’horreur : ni fantômes, ni apparitions (règle de la bible).'],
    ['Musique', 'Thème court sur instrument d’Afrique de l’Ouest ou centrale (balafon ou kora, à choisir), percussions sourdes. Musique libre de droits ou composée : licence à conserver.'],
    ['Sous-titres', 'Obligatoires (lecture sans le son sur mobile). Police de l’entête du livre : Oswald pour les noms, Merriweather pour les répliques.'],
  ]),
  H1('2. Version longue (1 min 20, 16:9)'),
  P([t('Toutes les répliques sont reprises mot pour mot des planches. Seules les phrases de voix off marquées « VOIX OFF » sont nouvelles.', { italics: true })]),
  table(COLS, LONG),
  H1('3. Version courte (30 s, 9:16)'),
  table(COLS, SHORT),
  H1('4. Version flash (15 s)'),
  table(COLS, MINI),
  H1('5. Notes de production'),
  B('**Note A, inscriptions.** Les signes peints sur les bols et les stèles des planches sont des imitations générées, pas les vrais textes. La bible interdit de présenter une inscription inventée comme authentique. Dans la vidéo, ne jamais faire d’arrêt sur ces signes : mouvement continu, flou ou contre-jour. Pour montrer le vrai bol de Qaou, il faut une photographie autorisée par son musée détenteur.'),
  B('**Cases à éviter tant qu’elles ne sont pas corrigées** : 078.1 et 078.3 (ligne « Tenehem » fausse), 078.2 (Nebetitef dessinée en homme), 076.3 (Chepsi dessiné en femme).'),
  B('**Mention D / H / F.** Pour rester fidèle au livre, afficher la pastille de statut en coin d’écran sur chaque plan du passé : [D] pour le bol, [F] pour la scène de Hou.'),
  B('**Recadrage 9:16.** Les planches sont en 4:3 : pour le vertical, utiliser une case à la fois, pas la planche entière.'),
  B('**Carton final.** Date de sortie, lien Amazon et prix restent à fournir. Ne pas annoncer de nombre de pages tant que l’album n’est pas complet : la couverture actuelle affiche « 224 pages / 72 planches », ce qui ne correspond pas au livre en cours (116 planches prévues).'),
  B('**Images générées par IA.** Si la vidéo est diffusée en publicité, vérifier les règles de chaque plateforme sur la mention des contenus générés.'),
  H1('6. Texte d’accompagnement (publication)'),
  P('Qaou, Haute-Égypte, 1924. Un bol rouge sort de terre. Dessus, quelqu’un a écrit à ses parents morts.'),
  P('Amani, Néo et Mariam remontent la piste des « lettres aux morts » : un bol, une bande de lin, un papyrus, une stèle. Chaque case dit ce que l’on sait [D], ce que l’on suppose [H] et ce que l’on invente [F].'),
  P('BANA ! Les Lettres aux Ancêtres. Bientôt disponible : [lien].'),
  P([t('#BandeDessinée #ÉgypteAncienne #BDdocumentaire #Histoire #Afrique', { color: '555555' })]),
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
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t('Script vidéo d’annonce · V0.1 · page ', { size: 16, color: '777777' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '777777', font: 'Arial' })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log('ok'); });
