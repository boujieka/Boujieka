const fs = require('fs');
const D = require('docx');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, PageOrientation, Header, Footer, PageNumber, TableOfContents,
  LevelFormat, PageBreak, VerticalAlign, TabStopType,
} = D;

const SRC = process.argv[2], OUT = process.argv[3];
const md = fs.readFileSync(SRC, 'utf8').split('\n');

const FONT = 'Times New Roman';
const SANS = 'Arial';
const OCHRE = '8A5A1C', DARK = '2B2B2B', HEAD_FILL = 'EADBC0', ALT_FILL = 'FAF6EE', RULE = 'B89B6A';

// ---------- inline parsing: **bold**, *italic* ----------
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith('**')) out.push(new TextRun({ text: t.slice(2, -2), ...base, bold: true }));
    else out.push(new TextRun({ text: t.slice(1, -1), ...base, italics: true }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}

// ---------- block parsing ----------
const blocks = [];
for (let i = 0; i < md.length; i++) {
  const l = md[i];
  if (!l.trim()) continue;
  if (l.startsWith('# ')) blocks.push({ t: 'h1', s: l.slice(2) });
  else if (l.startsWith('## ')) blocks.push({ t: 'h2', s: l.slice(3) });
  else if (l.startsWith('|')) {
    const rows = [];
    while (i < md.length && md[i].startsWith('|')) {
      const cells = md[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      if (!cells.every(c => /^-+$/.test(c))) rows.push(cells);
      i++;
    }
    i--;
    blocks.push({ t: 'table', rows });
  } else if (l.startsWith('- ')) {
    const items = [];
    while (i < md.length && md[i].startsWith('- ')) { items.push(md[i].slice(2)); i++; }
    i--;
    blocks.push({ t: 'ul', items });
  } else if (/^\d+\. /.test(l)) {
    const items = [];
    while (i < md.length && /^\d+\. /.test(md[i])) { items.push(md[i].replace(/^\d+\. /, '')); i++; }
    i--;
    blocks.push({ t: 'ol', items });
  } else blocks.push({ t: 'p', s: l });
}

// ---------- table builder ----------
const border = { style: BorderStyle.SINGLE, size: 4, color: RULE };
const borders = { top: border, bottom: border, left: border, right: border };

// column weight presets by header signature
function weights(header) {
  const h = header.join('|');
  if (h.startsWith('Planche|Case|Remède')) return [6, 6, 24, 14, 14, 36];
  if (h.startsWith('Cas|Titre|Verdict')) return [4, 14, 11, 31, 17, 16, 7];
  if (h.startsWith('Unité|Colonnes')) return [9, 10, 13, 18, 22, 16, 12];
  if (h.startsWith('Papyrus|Ce que')) return [14, 56, 30];
  if (h === 'Rubrique|Contenu') return [20, 80];
  if (h.startsWith('Terme|')) return [22, 62, 16];
  if (h.startsWith('Case|Image')) return [5, 46, 32, 17];
  if (h.startsWith('Registre|Usage')) return [18, 32, 50];
  if (h.startsWith('Personnage|Statut')) return [16, 34, 36, 14];
  if (h.startsWith('Jour|')) return [12, 40, 16, 32];
  if (h === 'Séquence|Planches') return [70, 30];
  if (h.startsWith('§|Nom')) return [4, 11, 19, 22, 19, 9, 16];
  if (h.startsWith('Personnage|Rôle')) return [16, 50, 18, 16];
  if (h.startsWith('Source primaire')) return [30, 35, 35];
  if (h.startsWith('Source|Raison')) return [38, 42, 20];
  if (h.startsWith('Document|Datation')) return [26, 44, 30];
  if (h.startsWith('Donnée|Valeur|Source')) return [18, 57, 25];
  if (h.startsWith('Geste')) return [32, 28, 20, 20];
  if (h.startsWith('Substance')) return [22, 30, 18, 30];
  if (h.startsWith('Séquence|Source')) return [11, 15, 10, 50, 14];
  if (h.startsWith('Personnage')) return [16, 34, 34, 16];
  if (h.startsWith('Élément')) return [17, 16, 32, 15, 20];
  if (h.startsWith('Remède')) return [22, 32, 20, 26];
  if (h.startsWith('Séquence')) return [11, 22, 8, 47, 12];
  if (h.startsWith('Tome')) return [28, 44, 28];
  if (h.startsWith('Donnée')) return [25, 75];
  if (h.startsWith('Texte du verso')) return [45, 55];
  return header.map(() => 1);
}

function table(rows, width, fontSize) {
  const w = weights(rows[0]);
  const sum = w.reduce((a, b) => a + b, 0);
  const cols = w.map(x => Math.floor(width * x / sum));
  cols[cols.length - 1] += width - cols.reduce((a, b) => a + b, 0);
  const centerCols = new Set();
  if (rows[0][0] === 'Cas' && rows[0][1] !== 'Titre') { centerCols.add(0); centerCols.add(2); centerCols.add(3); }
  if (rows[0][0] === 'Cas' && rows[0][1] === 'Titre') { centerCols.add(0); }
  if (rows[0][0] === 'Séquence') { centerCols.add(4); }
  if (rows[0][0] === '§' || rows[0][0] === 'Case') { centerCols.add(0); }
  return new Table({
    width: { size: width, type: WidthType.DXA },
    columnWidths: cols,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      cantSplit: true,
      children: r.map((c, ci) => new TableCell({
        borders,
        width: { size: cols[ci], type: WidthType.DXA },
        shading: ri === 0 ? { fill: HEAD_FILL, type: ShadingType.CLEAR, color: 'auto' }
          : (ri % 2 === 0 ? { fill: ALT_FILL, type: ShadingType.CLEAR, color: 'auto' } : undefined),
        margins: { top: 60, bottom: 60, left: 90, right: 90 },
        verticalAlign: VerticalAlign.TOP,
        children: [new Paragraph({
          alignment: centerCols.has(ci) ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { before: 0, after: 0, line: 252 },
          children: runs(c, ri === 0 ? { bold: true, font: SANS, size: fontSize, color: DARK } : { size: fontSize, font: FONT }),
        })],
      })),
    })),
  });
}

// ---------- render blocks into section children ----------
const PORTRAIT_W = 11906 - 2 * 1247;           // A4 width minus 2.2cm margins
const LAND_W = 16838 - 2 * 1134;               // landscape width minus 2cm margins
let olCount = 0;

function render(list, width, small) {
  const out = [];
  for (const b of list) {
    if (b.t === 'h1') out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(b.s)] }));
    else if (b.t === 'h2') out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(b.s)] }));
    else if (b.t === 'p') out.push(new Paragraph({ style: 'Body', children: runs(b.s) }));
    else if (b.t === 'ul') b.items.forEach(it => out.push(new Paragraph({ style: 'Body', numbering: { reference: 'bul', level: 0 }, children: runs(it) })));
    else if (b.t === 'ol') {
      olCount++;
      b.items.forEach(it => out.push(new Paragraph({ style: 'Body', numbering: { reference: 'num', level: 0, instance: olCount }, children: runs(it) })));
    } else if (b.t === 'table') {
      out.push(table(b.rows, width, small ? 17 : 19));
      out.push(new Paragraph({ spacing: { before: 0, after: 120 }, children: [] }));
    }
  }
  return out;
}

// split by H1 into groups; the 48-case chapter goes landscape
const groups = [];
for (const b of blocks) {
  if (b.t === 'h1' || !groups.length) groups.push([]);
  groups[groups.length - 1].push(b);
}

const TITLE = 'Les Maîtres de la Vie. Bible de scénario, tome III';
const header = new Header({ children: [new Paragraph({
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
  tabStops: [{ type: TabStopType.RIGHT, position: PORTRAIT_W }],
  children: [
    new TextRun({ text: 'BANA ! Les Pisteurs du Temps', font: SANS, size: 16, color: OCHRE }),
    new TextRun({ text: '\t' + TITLE, font: SANS, size: 16, color: '6B6B6B' }),
  ],
})] });
const headerLand = new Header({ children: [new Paragraph({
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
  tabStops: [{ type: TabStopType.RIGHT, position: LAND_W }],
  children: [
    new TextRun({ text: 'BANA ! Les Pisteurs du Temps', font: SANS, size: 16, color: OCHRE }),
    new TextRun({ text: '\t' + TITLE, font: SANS, size: 16, color: '6B6B6B' }),
  ],
})] });
const footer = new Footer({ children: [new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [
    new TextRun({ text: 'Document de travail, page ', font: SANS, size: 16, color: '6B6B6B' }),
    new TextRun({ children: [PageNumber.CURRENT], font: SANS, size: 16, color: '6B6B6B' }),
  ],
})] });

const portraitPage = { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1200, left: 1247, right: 1247, header: 600, footer: 600 } };
const landPage = { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1100, bottom: 1000, left: 1134, right: 1134, header: 500, footer: 500 } };

// ---------- cover ----------
const cover = [
  new Paragraph({ spacing: { before: 2400, after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'BANA ! LES PISTEURS DU TEMPS', font: SANS, size: 22, color: OCHRE, characterSpacing: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: RULE, space: 1 } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 200 },
    children: [new TextRun({ text: 'Les Maîtres de la Vie', font: FONT, size: 72, bold: true, color: DARK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
    children: [new TextRun({ text: 'La médecine de l’Égypte ancienne restituée par ses papyrus', font: FONT, size: 28, italics: true, color: '555555' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200, after: 120 },
    children: [new TextRun({ text: 'BIBLE DE SCÉNARIO', font: SANS, size: 32, bold: true, color: OCHRE, characterSpacing: 60 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
    children: [new TextRun({ text: 'Tome III. Le Médecin et le Corps blessé', font: FONT, size: 30, color: DARK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 0 },
    children: [new TextRun({ text: 'Découpage planche par planche et case par case. 96 planches, édition de production et d\'usage pédagogique', font: FONT, size: 26, italics: true, color: DARK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 2600, after: 60 },
    children: [new TextRun({ text: 'Source : Breasted, The Edwin Smith Surgical Papyrus, vol. I, Oriental Institute Publications 3 (Chicago, 1930)', font: FONT, size: 20, color: '555555' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: 'Version 1.1. Document de travail, 9 décembre 2026', font: FONT, size: 20, color: '555555' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
    children: [new TextRun({ text: 'Citations : traductions de travail faites sur l\'anglais de Breasted, à contrôler sur le texte égyptien avant publication', font: FONT, size: 18, italics: true, color: '8A1C1C' })] }),
];

const tocPage = [
  new Paragraph({ style: 'TocTitle', children: [new TextRun('Sommaire')] }),
  new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-2' }),
];

// ---------- sections ----------
const sections = [{ properties: { page: portraitPage, titlePage: true }, headers: { default: header }, footers: { default: footer }, children: [...cover, new Paragraph({ children: [new PageBreak()] }), ...tocPage] }];

let buffer = [];
const flush = () => { if (buffer.length) { sections.push({ properties: { page: portraitPage }, headers: { default: header }, footers: { default: footer }, children: buffer }); buffer = []; } };
for (const g of groups) {
  if (true) {
    flush();
    sections.push({ properties: { page: landPage }, headers: { default: headerLand }, footers: { default: footer }, children: render(g, LAND_W, true) });
  } else {
    if (buffer.length) buffer.push(new Paragraph({ children: [new PageBreak()] }));
    buffer.push(...render(g, PORTRAIT_W, false));
  }
}
flush();

const doc = new Document({
  creator: 'BANA ! Les Pisteurs du Temps',
  title: 'Les Maîtres de la Vie. Bible de scénario, tome III',
  description: 'Bible de scénario du tome III',
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Body', quickFormat: true,
        run: { font: FONT, size: 36, bold: true, color: OCHRE },
        paragraph: { spacing: { before: 120, after: 200 }, keepNext: true, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RULE, space: 4 } } } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Body', quickFormat: true,
        run: { font: SANS, size: 24, bold: true, color: DARK },
        paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Body', name: 'Body', basedOn: 'Normal', quickFormat: true,
        run: { font: FONT, size: 22 },
        paragraph: { spacing: { before: 0, after: 120, line: 288 }, alignment: AlignmentType.JUSTIFIED } },
      { id: 'TocTitle', name: 'TOC Title', basedOn: 'Normal',
        run: { font: FONT, size: 36, bold: true, color: OCHRE },
        paragraph: { spacing: { before: 0, after: 300 } } },
    ],
  },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 500, hanging: 280 } } } }] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 500, hanging: 360 } } } }] },
  ] },
  sections,
});

Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('ok', OUT); });
