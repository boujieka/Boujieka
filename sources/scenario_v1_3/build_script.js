const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  HeadingLevel, AlignmentType, Header, Footer, PageNumber, LevelFormat, TableOfContents, BorderStyle } = require('docx');

const SRC = __dirname;
const files = ['s0.txt', 's1.txt', 's2.txt', 's3.txt', 's4.txt', 's5.txt'];
const C = { ardoise: '42616C', laterite: 'A95E42', sombre: '24343A', lin: 'E6D9BC' };
const STF = { D: 'DCE8E3', H: 'F5E9CC', F: 'F3E1DA' };
const W = 9638, FONT = 'Arial';

// ---------- parse ----------
const chaps = []; let ch = null, pl = null, cs = null; const errs = [];
for (const f of files) {
  fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').forEach((raw, i) => {
    const l = raw.replace(/\s+$/, ''); if (!l.trim()) return;
    let m;
    if ((m = l.match(/^## (\S+) \| (.+?) \| (.+)$/))) { ch = { num: m[1], titre: m[2], plages: m[3], pl: [] }; chaps.push(ch); return; }
    if ((m = l.match(/^### ([PE]\d{2}|\d{3}) \| (.+)$/))) { pl = { n: m[1], titre: m[2], cases: [] }; ch.pl.push(pl); return; }
    if ((m = l.match(/^C(\d) \| (.+?) \| ([DHF\/*]+)$/))) { cs = { k: +m[1], cadre: m[2], st: m[3], desc: [], lines: [] }; pl.cases.push(cs); return; }
    if (l.startsWith('> ')) { cs.desc.push(l.slice(2)); return; }
    if ((m = l.match(/^([A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 \-]*?(?: \([^)]+\))?) : (.+)$/))) { cs.lines.push({ who: m[1], txt: m[2] }); return; }
    errs.push(`${f}:${i + 1}: ${l}`);
  });
}
// ---------- checks ----------
const allPlX = chaps.flatMap(c => c.pl);
const allPl = allPlX.filter(p => /^\d{3}$/.test(p.n)); const extra = allPlX.filter(p => !/^\d{3}$/.test(p.n));
const nums = allPl.map(p => +p.n);
const nCases = allPl.reduce((a, p) => a + p.cases.length, 0);
const bad = allPl.filter(p => p.cases.length !== 4 || p.cases.some((c, i) => c.k !== i + 1)).map(p => p.n);
const seqOk = nums.every((n, i) => n === i + 1);
const stCount = {}; allPl.forEach(p => p.cases.forEach(c => stCount[c.st] = (stCount[c.st] || 0) + 1));
const words = allPl.reduce((a, p) => a + p.cases.reduce((b, c) => b + c.lines.reduce((d, l) => d + l.txt.split(/\s+/).length, 0), 0), 0);
console.log(JSON.stringify({ horsSerie: extra.map(p => p.n), chapitres: chaps.length, planches: allPl.length, cases: nCases, seqOk, bad, unparsed: errs.length, stCount, motsTexteEnBulles: words }));
if (errs.length) console.log(errs.slice(0, 20).join('\n'));
if (allPl.length !== 112 || nCases !== 448 || !seqOk || bad.length || errs.length) process.exit(1);

// ---------- helpers ----------
const sh = fill => ({ fill, type: ShadingType.CLEAR, color: 'auto' });
const P = (children, o = {}) => new Paragraph({ children, spacing: { after: o.after ?? 60 }, keepNext: o.keepNext, keepLines: true, indent: o.indent, shading: o.fill ? sh(o.fill) : undefined, alignment: o.align });
const T = (text, o = {}) => new TextRun({ text, ...o });
const brd = { style: BorderStyle.SINGLE, size: 4, color: 'BFB8A8' };
function cell(t, w, o = {}) { return new TableCell({ width: { size: w, type: WidthType.DXA }, borders: { top: brd, bottom: brd, left: brd, right: brd }, shading: o.fill ? sh(o.fill) : undefined, margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: [new Paragraph({ children: [T(t, { size: 18, bold: o.bold, color: o.color })] })] }); }
function table(widths, rows) { return new Table({ width: { size: widths.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((c, j) => cell(c, widths[j], i === 0 ? { bold: true, fill: C.ardoise, color: 'FFFFFF' } : (j === 0 ? { bold: true, fill: C.lin } : {}))) })) }); }
const stFill = st => STF[st[0]] || STF.F;
const CARTLAB = { 'CART-D': ['CARTOUCHE · DOCUMENT', STF.D], 'CART-H': ['CARTOUCHE · HYPOTHÈSE / RESTITUTION', STF.H], 'CART-F': ['CARTOUCHE · FICTION', STF.F] };

function lineP(l, keepNext) {
  const ind = { left: 340 };
  if (CARTLAB[l.who]) { const [lab, fill] = CARTLAB[l.who]; return P([T(lab + ' : ', { bold: true, size: 17, color: C.sombre }), T(l.txt, { size: 19 })], { fill, indent: ind, keepNext }); }
  if (l.who === 'CIT') {
    const m = l.txt.match(/^(.*?)\s*\[([^\]]+)\]\s*$/); const body = m ? m[1] : l.txt, src = m ? m[2] : null;
    const ch = [T('CITATION (paraphrase) : ', { bold: true, size: 17, color: C.laterite }), T(body, { italics: true })];
    if (src) ch.push(T('  [' + src + ']', { size: 16, color: '666666' }));
    return P(ch, { indent: ind, keepNext });
  }
  if (l.who === 'LEG') { const m = l.txt.match(/^(.*?)\s*\[([^\]]+)\]\s*$/); const ch = [T('LÉGENDE : ', { bold: true, size: 17, color: C.ardoise }), T(m ? m[1] : l.txt)]; if (m) ch.push(T('  [' + m[2] + ']', { size: 16, color: '666666' })); return P(ch, { indent: ind, keepNext }); }
  if (l.who === 'RECIT') return P([T('RÉCIT (Amani) : ', { bold: true, size: 17, color: C.ardoise }), T(l.txt, { italics: true })], { indent: ind, keepNext });
  if (l.who === 'SON') return P([T('SON : ', { bold: true, size: 17, color: '777777' }), T(l.txt, { bold: true, color: '777777' })], { indent: ind, keepNext });
  if (l.who === 'TITRE') return P([T('TITRE : ', { bold: true, size: 17, color: C.laterite }), T(l.txt, { bold: true, size: 22 })], { indent: ind, keepNext });
  return P([T(l.who + ' : ', { bold: true }), T(l.txt)], { indent: ind, keepNext });
}

// ---------- body ----------
const body = [];
body.push(
  P([T('BANA ! Les Pisteurs du Temps', { size: 28, bold: true, color: C.laterite })], { align: AlignmentType.CENTER, after: 200 }),
  new Paragraph({ spacing: { before: 1400, after: 160 }, alignment: AlignmentType.CENTER, children: [T('LES LETTRES AUX ANCÊTRES', { size: 56, bold: true, color: C.sombre })] }),
  P([T('Quand les vivants écrivaient aux morts', { size: 30, italics: true, color: C.ardoise })], { align: AlignmentType.CENTER, after: 600 }),
  P([T('Scénario dialogué : prologue, 112 planches, épilogue (464 cases). Version 1.3', { size: 26, bold: true })], { align: AlignmentType.CENTER, after: 120 }),
  P([T('Mis à jour d’après la Bible encyclopédique V3.3.1, 7 décembre 2026. Document de travail soumis à validation', { size: 20, color: '555555' })], { align: AlignmentType.CENTER, after: 800 }),
  P([T('« À nous de garder les noms. »', { italics: true, size: 26, color: C.laterite })], { align: AlignmentType.CENTER })
);
body.push(
  new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [T('Avertissement et mode d’emploi')] }),
  P([T('Ce scénario découpe les 112 planches de l’album en 448 cases (4 par planche). Pour chaque case, il donne le cadrage, le statut, la description de l’image, puis les textes à lettrer dans l’ordre de lecture.')], { after: 120 }),
  P([T('Citations anciennes. ', { bold: true }), T('Les lignes CITATION sont des paraphrases françaises rédigées d’après des traductions publiées en anglais ou en allemand. Elles ne sont pas des traductions de l’égyptien. Avant impression, chacune doit être retraduite ou validée par un égyptologue philologue, selon le protocole 11.1 de la bible. La source entre crochets renvoie à la publication qui a servi de base.')], { after: 120 }),
  P([T('Statuts. ', { bold: true }), T('D = documenté ; H = hypothèse ou restitution ; F = fiction ; D* = documenté mais pas encore collationné sur l’édition (ne pas citer littéralement avant vérification). Un statut mixte (D/F, H/F…) signale une case qui superpose un fait et une mise en scène.')], { after: 120 }),
  table([2300, W - 2300], [
    ['Code de ligne', 'Usage au lettrage'],
    ['NOM : texte', 'Bulle de dialogue. (off) = voix hors champ ; (pensée) = bulle de pensée.'],
    ['RÉCIT (Amani)', 'Cartouche de narration à la première personne, voix d’Amani.'],
    ['CARTOUCHE · DOCUMENT / HYPOTHÈSE / FICTION', 'Encadré de statut, avec la couleur de la charte (vert, ocre, rose).'],
    ['CITATION (paraphrase)', 'Texte ancien, en italique, avec sa source.'],
    ['LÉGENDE', 'Texte documentaire ou panneau lisible dans l’image ; source entre crochets si indiquée.'],
    ['SON', 'Onomatopée ou bruit.'],
    ['TITRE', 'Titre lettré dans l’image (banderole, couverture de carnet…).']
  ]),
  new Paragraph({ spacing: { before: 200, after: 120 }, children: [T('Points de vigilance reportés de la bible : ', { bold: true }), T('les noms et l’âge des personnages contemporains restent des propositions ; le nom de l’arrière-grand-père d’Amani n’est jamais montré ; aucune scène de Bangangté ne montre un rite réel sans enquête locale et consentement écrit ; les lectures concurrentes (Henou, Merirtyfy, occupant de la tombe 7695, position des pots) restent visibles là où le récit les aborde.')] }),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [T('Sommaire')] }),
  new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-1' })
);

for (const c of chaps) {
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [T(c.num === 'P' ? 'Prologue' : c.num === 'E' ? 'Épilogue' : `Chapitre ${c.num}. ${c.titre}`)] }),
    P([T(`Planches ${c.plages}`, { italics: true, color: '666666' })], { after: 200 }));
  for (const p of c.pl) {
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [T(`Planche ${p.n}. ${p.titre}`)] }));
    for (const k of p.cases) {
      const items = [];
      items.push(P([T(`Case ${p.n}.${k.k}`, { bold: true, color: C.sombre }), T('   ' + k.cadre, { color: '444444' }), T('   [' + k.st + ']', { bold: true, color: C.laterite })], { fill: stFill(k.st), after: 40, keepNext: true }));
      k.desc.forEach(d => items.push(P([T(d, { italics: true, size: 19, color: '444444' })], { indent: { left: 340 }, after: 40, keepNext: true })));
      k.lines.forEach((l, i) => items.push(lineP(l, i < k.lines.length - 1)));
      if (!k.lines.length) items.push(P([T('(case muette)', { size: 17, color: '888888' })], { indent: { left: 340 } }));
      body.push(...items);
      body.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
    }
  }
}

const doc = new Document({
  creator: 'Emma B.', title: 'BANA ! Les Lettres aux Ancêtres, scénario V1.3', features: { updateFields: true },
  styles: { default: { document: { run: { font: FONT, size: 20 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: C.sombre }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true, color: C.ardoise }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, outlineLevel: 1 } }
    ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [T('BANA ! Les Lettres aux Ancêtres, scénario dialogué V1.3', { size: 16, color: '888888' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '888888' })] })] }) },
    children: body }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2] || 'out.docx', b); console.log('ok', b.length); });
