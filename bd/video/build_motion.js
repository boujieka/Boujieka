// Adaptation motion comic : découpage technique généré depuis le scénario V1.3 (bd/planches.json).
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, PageOrientation, HeadingLevel, BorderStyle, LevelFormat, Footer, PageNumber, PageBreak } = require('docx');
const ROOT = path.join(__dirname, '..', '..');
const PL = JSON.parse(fs.readFileSync(path.join(ROOT, 'bd/planches.json')));
const PR = JSON.parse(fs.readFileSync(path.join(ROOT, 'bd/prompts.json')));
const RESERVE = new Set(PR.filter(p => p.mode === 'reserve').map(p => p.id));
const AVAIL = new Set(fs.readdirSync(path.join(ROOT, 'bd/kdp/src')).map(f => f.replace('.png', '')));
const FIX = { '076_3': 'Chepsi dessiné en femme : redessiner en homme.',
  '078_1': 'Tableau : ligne « Qaou / Tenehem » fausse, lignes 4 à 6 non sourcées. Recopier le tableau de Miniaci 2016.',
  '078_2': 'Nebetitef dessinée en homme, hiéroglyphes inventés : photo autorisée de la stèle (Emory) ou dessin validé.',
  '078_3': 'Ligne « Tenehem » fausse : corriger avec le tableau.' };

// ---- règles de découpage
const VOICE = { LEG: 'NARRATEUR', 'CART-D': 'NARRATEUR', 'CART-H': 'NARRATEUR', 'CART-F': 'NARRATEUR', CIT: 'LECTEUR DE CITATIONS', RECIT: 'AMANI (voix off)' };
const CPS = 14; // caractères prononcés par seconde (français posé)
function camera(cadre) {
  const c = cadre.toLowerCase();
  if (/ensemble|large|panorama/.test(c)) return 'Panoramique lent ou zoom arrière, parallaxe 2 à 3 plans';
  if (/très gros plan|gros plan/.test(c)) return 'Poussée lente vers le sujet (zoom avant 8 à 12 %)';
  if (/insert|vignette|objet/.test(c)) return 'Glissement latéral sur l’objet, mise au point progressive';
  if (/schéma|tableau|coupe|carte|frise|panneau|planche-inventaire/.test(c)) return 'Plan fixe, éléments révélés un par un (apparition des étiquettes)';
  if (/cartouche|titre/.test(c)) return 'Plan fixe sur fond papier, texte en fondu';
  if (/plongée/.test(c)) return 'Descente verticale lente (tilt)';
  if (/fondu|transition|rideau|souvenir/.test(c)) return 'Fondu enchaîné, 1 s';
  if (/rapproché|moyen/.test(c)) return 'Zoom avant léger, animation des bulles au rythme de la voix';
  return 'Plan fixe, léger mouvement de respiration (zoom 3 %)';
}
function base(cadre) {
  const c = cadre.toLowerCase();
  if (/ensemble|large/.test(c)) return 4.0;
  if (/schéma|tableau|panneau|frise|coupe/.test(c)) return 4.5;
  return 3.0;
}
const fmt = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const strip = s => s.replace(/\s*\[[^\]]*\]\s*/g, ' ').trim();

// ---- construction des épisodes
const CH = ['P', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'E'];
const LABEL = c => ({ P: 'Prologue', E: 'Épilogue' }[c] || 'Chapitre ' + c);
const episodes = []; const csv = [['episode', 'plan', 'tc_debut', 'duree_s', 'statut', 'cadre', 'camera', 'voix', 'texte_ecran', 'son', 'alerte']];
const cast = {};
let total = 0;
CH.forEach((ch, ei) => {
  const ps = PL.filter(p => p.chapitre === ch);
  const ep = { n: ei, ch, titre: ps[0].chapitre_titre, planches: ps, shots: [], dur: 0 };
  const push = sh => { sh.tc = ep.dur; ep.dur += sh.d; ep.shots.push(sh); };
  push({ id: 'générique', d: 8, cadre: 'Carton', img: 'Logo BANA ! puis titre de la série', cam: 'Logo animé, fondu', voix: '', ecran: 'BANA ! Les Pisteurs du Temps\nLES LETTRES AUX ANCÊTRES', son: 'Thème (8 s)', st: '', alert: '' });
  push({ id: 'titre', d: 5, cadre: 'Carton', img: 'Fond papier', cam: 'Texte en fondu', voix: '', ecran: `${LABEL(ch)}\n${ch === 'P' || ch === 'E' ? ps[0].titre : ep.titre}`, son: 'Note tenue', st: '', alert: '' });
  ps.forEach(p => {
    p.cases.forEach(c => {
      const id = `${p.id}_${c.k}`;
      const voix = [], ecran = [], son = [];
      let spoken = 0;
      c.textes.forEach(t => {
        const who = t.qui;
        if (who === 'SON') { son.push(t.texte); return; }
        if (who === 'TITRE') { ecran.push(t.texte); return; }
        const role = VOICE[who] || who;
        const txt = strip(t.texte);
        voix.push(`${role} : ${txt}`);
        spoken += txt.length;
        { const k = role.replace(/ \(.*\)/, ''); cast[k] = (cast[k] || 0) + 1; }
        const src = (t.texte.match(/\[[^\]]+\]/g) || []).join(' ');
        if (src) ecran.push('Source : ' + src);
      });
      const d = Math.max(base(c.cadre), spoken / CPS + 1.2 * Math.max(1, voix.length));
      const alerts = [];
      if (RESERVE.has(id)) alerts.push('RÉSERVE : photo autorisée ou dessin validé requis ; ne pas montrer d’inscription inventée.');
      if (FIX[id]) alerts.push('À CORRIGER : ' + FIX[id]);
      if (!AVAIL.has(p.id)) alerts.push('Planche non reçue.');
      push({ id: id.replace('_', '.'), d: Math.round(d * 2) / 2, cadre: c.cadre, img: c.desc.join(' ').slice(0, 220), cam: camera(c.cadre),
        voix: voix.join('\n'), ecran: ['[' + c.statut + ']'].concat(ecran.filter(Boolean)).join('\n'), son: son.join(' ; '), st: c.statut, alert: alerts.join(' ') });
    });
    // respiration entre planches
    ep.dur += 0.5;
  });
  push({ id: 'fin', d: 6, cadre: 'Carton', img: 'Fond bleu nuit', cam: 'Fondu', voix: ei < CH.length - 1 ? 'AMANI (voix off) : À suivre.' : 'AMANI (voix off) : À nous de garder les noms.', ecran: ei < CH.length - 1 ? `Prochain épisode : ${LABEL(CH[ei + 1])}` : 'Fin. Les sources sont dans l’album.', son: 'Thème', st: '', alert: '' });
  ep.shots.forEach(s => csv.push([LABEL(ch), s.id, fmt(s.tc), s.d, s.st, s.cadre, s.cam, s.voix.replace(/\n/g, ' / '), s.ecran.replace(/\n/g, ' / '), s.son, s.alert]));
  total += ep.dur; episodes.push(ep);
});
fs.writeFileSync(path.join(ROOT, 'BANA_Motion_Comic_Decoupage_V0_1.csv'), '﻿' + csv.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\n'));

// ---- document
const NAVY = '0E2A5C', RED = '7A1A14', GREY = 'F2F2F2', ALERT = 'FCE4E4';
const W = 16838 - 2 * 800;
const t = (s, o = {}) => new TextRun({ text: s, font: 'Arial', size: 17, ...o });
const parse = s => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => x.startsWith('**') ? t(x.slice(2, -2), { bold: true }) : t(x));
const P = (s, o = {}) => new Paragraph({ children: typeof s === 'string' ? parse(s) : s, spacing: { after: 80 }, ...o });
const H1 = s => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(s)] });
const H2 = s => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(s)] });
const B = s => new Paragraph({ numbering: { reference: 'b', level: 0 }, children: parse(s), spacing: { after: 50 } });
const bd = { style: BorderStyle.SINGLE, size: 4, color: 'BBBBBB' };
function table(cols, rows, shadeFn) {
  const tot = cols.reduce((a, c) => a + c[1], 0);
  const w = cols.map(c => Math.round(c[1] / tot * W)); w[w.length - 1] += W - w.reduce((a, b) => a + b, 0);
  const cell = (txt, i, head, fill) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: { top: bd, bottom: bd, left: bd, right: bd },
    shading: { fill: head ? NAVY : fill, type: ShadingType.CLEAR, color: 'auto' }, margins: { top: 40, bottom: 40, left: 70, right: 70 },
    children: String(txt).split('\n').map(l => new Paragraph({ spacing: { after: 20 }, children: head ? [t(l, { bold: true, color: 'FFFFFF', size: 16 })] : parse(l).map(r => r) })) });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: w,
    rows: [new TableRow({ tableHeader: true, children: cols.map((c, i) => cell(c[0], i, true)) }),
      ...rows.map((r, k) => new TableRow({ cantSplit: true, children: r.map((x, i) => cell(x, i, false, shadeFn ? shadeFn(k) : (k % 2 ? GREY : 'FFFFFF'))) }))] });
}
const nShots = episodes.reduce((a, e) => a + e.shots.length, 0);
const children = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('BANA ! LES PISTEURS DU TEMPS', { bold: true, color: NAVY, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [t('Les Lettres aux Ancêtres', { bold: true, color: RED, size: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [t('Adaptation en motion comic · Découpage technique intégral · V0.1', { italics: true, size: 22 })] }),
  H1('1. Principe'),
  P(`L’adaptation suit le scénario V1.3 case par case : 116 planches, 464 cases, ${nShots} plans en comptant les cartons. Les sous-titres reprennent toutes les voix ; la colonne « À l’écran » ne note que la pastille de statut et la source. Elle est découpée en **10 épisodes**, un par partie du livre. Durée totale estimée : **${fmt(total)}** (environ ${Math.round(total / 60)} minutes).`),
  P('Chaque case devient un plan. L’image reste celle de la planche (case isolée, recadrée en 16:9), animée en 2,5D : séparation en calques (fond, personnages, bulles), mouvements de caméra, apparition des bulles au rythme des voix. Les cartouches et légendes sont lus par un narrateur et restent affichés en sous-titre avec leur source.'),
  H2('Comment les durées sont calculées'),
  B(`Durée d’un plan = le plus long entre une durée de base selon le cadrage (3 s ; 4 s pour un plan large ; 4,5 s pour un schéma) et le temps de parole (${CPS} caractères par seconde) plus 1,2 s par réplique.`),
  B('0,5 s de respiration entre deux planches ; générique de 8 s, carton titre de 5 s et carton de fin de 6 s par épisode.'),
  B('Ces durées sont des estimations : le montage final se cale sur les voix enregistrées.'),
  H1('2. Épisodes'),
  table([['Épisode', 12], ['Titre', 26], ['Planches', 10], ['Plans', 6], ['Durée', 7], ['État des images', 39]], episodes.map(e => {
    const miss = e.planches.filter(p => !AVAIL.has(p.id)).map(p => p.id);
    return [LABEL(e.ch), e.ch === 'P' || e.ch === 'E' ? e.planches.map(p => p.titre).join(' / ') : e.titre, `${e.planches[0].id} à ${e.planches[e.planches.length - 1].id}`, String(e.shots.length), fmt(e.dur),
      miss.length === 0 ? 'Toutes les planches reçues' : miss.length === e.planches.length ? 'Aucune planche reçue' : 'Manquent : ' + miss.join(', ')];
  }).concat([['**Total**', '', '116 planches', String(nShots), '**' + fmt(total) + '**', '']])),
  H1('3. Distribution des voix'),
  P('Nombre de répliques par rôle (hors bruitages). Les rôles « narrateur » et « lecteur de citations » lisent les cartouches, légendes et citations.'),
  table([['Rôle', 20], ['Répliques', 8], ['Indication de jeu', 72]], Object.entries(cast).sort((a, b) => b[1] - a[1]).map(([r, n]) => [r, String(n), ({
    'NARRATEUR': 'Voix adulte, posée, documentaire. Ne dramatise pas : c’est elle qui porte les sources.',
    'LECTEUR DE CITATIONS': 'Voix distincte du narrateur, légèrement plus lente, pour marquer qu’on cite un texte ancien ou un savant.',
    'AMANI': 'Adolescente, curieuse, vive ; personnage principal. Joue aussi le récit en voix off et les pensées, sur un ton plus intime.',
    'MARIAM': 'Adulte, chercheuse, précise, chaleureuse.', 'NÉO': 'Jeune adulte, enthousiaste, parfois trop sûr de lui.',
    'NAYA': 'Femme âgée, grave et tendre ; gardienne de ce qui se dit et ne se dit pas.', 'CHEPSI': 'Homme jeune de l’Égypte ancienne ; scènes de fiction [F].'
  })[r] || 'Rôle secondaire'])),
  H1('4. Règles de production'),
  B('**Statut D / H / F.** Une pastille permanente en haut à droite de l’image affiche le statut de chaque plan ([D], [H], [F], [D/H]…), comme dans l’album. Elle change à chaque plan.'),
  B('**Sources.** Le sous-titre d’un cartouche affiche sa source entre crochets, même si le narrateur ne la lit pas.'),
  B(`**Cases en réserve (${RESERVE.size}).** Elles doivent montrer un vrai objet inscrit : photographie autorisée par le musée ou dessin validé. Dans les planches actuelles, ces cases montrent des inscriptions générées : ne pas les animer en gros plan, les remplacer avant diffusion. Elles sont signalées en rouge dans le découpage.`),
  B('**Cases à corriger** : 076.3, 078.1, 078.2 et 078.3, signalées en rouge.'),
  B('**Aucun fantôme, aucune apparition, aucun rite réservé** : pas d’effet surnaturel ajouté par l’animation (pas de lueurs, de silhouettes qui bougent, de voix d’outre-tombe pour les morts).'),
  B('**Bangangté (chapitre VII).** Un lieu n’est montré qu’avec l’accord de la famille consultée.'),
  B('**Format.** Master 16:9, 1920 × 1080, 25 i/s. Déclinaison 9:16 possible par épisode (case par case, sans la planche entière). Sous-titres français incrustés et fichier .srt séparé.'),
  B('**Images.** Les planches reçues font 1448 × 1086 pixels : une case isolée fait environ 700 pixels de large, moins que le 1920 d’un master HD. Il faut les fichiers sources en haute définition, ou accepter un agrandissement visible.'),
  H1('5. Chaîne de fabrication'),
  B('**1. Images** : extraire chaque case, nettoyer les bulles dessinées (le texte sera animé à part), séparer les calques pour la parallaxe.'),
  B('**2. Voix** : enregistrer à partir des colonnes « Voix » ; le fichier CSV joint sert de feuille de service.'),
  B('**3. Montage animatique** : caler chaque plan sur la voix enregistrée, avec les mouvements de la colonne « Caméra ».'),
  B('**4. Son** : thème musical, ambiances (vent du désert, bibliothèque, cour de village), bruitages de la colonne « Son ».'),
  B('**5. Contrôle** : vérification des sources affichées, des pastilles de statut et des cases en réserve, épisode par épisode.'),
  P('Fichier joint : **BANA_Motion_Comic_Decoupage_V0_1.csv** (un plan par ligne, séparateur point-virgule, ouvrable dans Excel ou un logiciel de montage).'),
  H1('6. Découpage technique'),
];
const COLS = [['Plan', 5], ['TC', 4], ['Durée', 4], ['Image (scénario)', 22], ['Caméra / animation', 15], ['Voix', 30], ['À l’écran', 11], ['Son · alerte', 9]];
episodes.forEach((e, i) => {
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(H2(`Épisode ${i + 1} · ${LABEL(e.ch)}${e.ch === 'P' || e.ch === 'E' ? '' : ' · ' + e.titre} (${fmt(e.dur)})`));
  children.push(table(COLS, e.shots.map(s => [s.id, fmt(s.tc), s.d + ' s', s.cadre + (s.img ? ' : ' + s.img : ''), s.cam, s.voix || '(silence)', s.ecran, [s.son, s.alert ? '**' + s.alert + '**' : ''].filter(Boolean).join('\n')]),
    k => e.shots[k].alert && !e.shots[k].alert.startsWith('Planche non') ? ALERT : (k % 2 ? GREY : 'FFFFFF')));
});
const doc = new Document({
  styles: { default: { document: { run: { font: 'Arial', size: 17 } } }, paragraphStyles: [
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 28, bold: true, color: NAVY }, paragraph: { spacing: { before: 260, after: 120 }, keepNext: true, outlineLevel: 0 } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 23, bold: true, color: RED }, paragraph: { spacing: { before: 160, after: 100 }, keepNext: true, outlineLevel: 1 } }] },
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 800, bottom: 800, left: 800, right: 800 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t('Motion comic · découpage V0.1 · page ', { size: 15, color: '777777' }), new TextRun({ children: [PageNumber.CURRENT], size: 15, color: '777777', font: 'Arial' })] })] }) },
    children }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(ROOT, 'BANA_Motion_Comic_Decoupage_Integral_V0_1.docx'), b);
  console.log('plans', nShots, 'durée', fmt(total)); episodes.forEach(e => console.log(LABEL(e.ch), e.shots.length, fmt(e.dur))); console.log(cast); });
