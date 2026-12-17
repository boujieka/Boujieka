// Gabarit Word des livrables de l'étude Kia Mona II (charte de la version 0 du L0).
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType,
  ShadingType, BorderStyle, LevelFormat, Header, Footer, PageNumber, TabStopType, HeadingLevel,
} = require('docx');

const FONT = 'Calibri';
const NAVY = '14344B';
const TEAL = '007369';
const ROW1 = 'E9F2F2';
const ROW2 = 'F6F8FA';
const INK = '1F2A30';
const MUTED = '5B6770';
const W = 9638; // largeur utile, A4 avec marges de 2 cm

function inline(text, o = {}) {
  return String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map(p => new TextRun({
    text: p.startsWith('**') ? p.slice(2, -2) : p,
    bold: p.startsWith('**') || o.bold, italics: o.italics, font: FONT,
    size: o.size || 20, color: o.color || INK, allCaps: o.caps, characterSpacing: o.spacing,
  }));
}

function createKit({ code, footerLeft = 'CSSPEVK  /  VIPRO S.A.', status = 'PROJET POUR EXAMEN', dateShort }) {
  const lists = [];
  const kit = {};
  kit.P = (t, o = {}) => new Paragraph({ children: inline(t, o), spacing: { after: 140, line: 288 }, alignment: o.align || AlignmentType.LEFT });
  kit.Lead = t => new Paragraph({ children: inline(t, { size: 22, color: INK }), spacing: { after: 160, line: 300 } });
  kit.Small = t => new Paragraph({ children: inline(t, { size: 17, color: MUTED }), spacing: { after: 100 } });
  kit.Eyebrow = (num, label, newPage = true) => new Paragraph({
    pageBreakBefore: newPage, spacing: { after: 80 },
    children: [new TextRun({ text: `${num}  /  ${label}`.toUpperCase(), font: FONT, size: 16, bold: true, color: TEAL, characterSpacing: 30 })],
  });
  kit.Title = t => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { after: 160 }, children: [new TextRun({ text: t, font: FONT, size: 44, bold: true, color: NAVY })] });
  kit.Subtitle = t => new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: t, font: FONT, size: 30, bold: true, color: TEAL })] });
  kit.H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 100 }, keepNext: true, children: [new TextRun({ text: t, font: FONT, size: 24, bold: true, color: TEAL })] });
  kit.Section = (num, label, title) => [kit.Eyebrow(num, label), kit.Title(title)];
  kit.list = () => { const r = 'l' + (lists.length + 1); lists.push(r); return r; };
  kit.N = (t, ref) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: inline(t), spacing: { after: 80, line: 276 } });
  kit.B = t => new Paragraph({ numbering: { reference: 'puce', level: 0 }, children: inline(t), spacing: { after: 80, line: 276 } });
  kit.Callout = t => new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [W],
    rows: [new TableRow({ children: [new TableCell({
      width: { size: W, type: WidthType.DXA }, shading: { fill: ROW1, type: ShadingType.CLEAR, color: 'auto' },
      borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.SINGLE, size: 18, color: TEAL }, right: { style: BorderStyle.NONE } },
      margins: { top: 120, bottom: 120, left: 200, right: 200 },
      children: [new Paragraph({ children: inline(t, { size: 19 }), spacing: { after: 0, line: 276 } })],
    })] })],
  });
  kit.Gap = (after = 160) => new Paragraph({ children: [], spacing: { after } });

  // Tableau : en-tête marine, lignes alternées, première colonne en gras
  kit.T = (header, rows, widths, o = {}) => {
    const total = widths.reduce((a, b) => a + b, 0);
    const cw = widths.map(w => Math.floor(w * W / total));
    cw[cw.length - 1] += W - cw.reduce((a, b) => a + b, 0);
    const white = { style: BorderStyle.SINGLE, size: 6, color: 'FFFFFF' };
    const borders = { top: white, bottom: white, left: white, right: white };
    const cell = (t, i, head, fill, bold) => new TableCell({
      width: { size: cw[i], type: WidthType.DXA }, borders,
      shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
      margins: { top: 70, bottom: 70, left: 100, right: 100 },
      children: String(t).split('\n').map(line => new Paragraph({ spacing: { after: 20 }, children: inline(line, { size: head ? 18 : 18, color: head ? 'FFFFFF' : INK, bold: head || bold }) })),
    });
    const trs = [new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, i, true, NAVY)) })];
    rows.forEach((r, ri) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, o.totalLast && ri === rows.length - 1 ? 'D5E6E6' : (ri % 2 ? ROW2 : ROW1), (i === 0 && !o.plainFirst) || (o.totalLast && ri === rows.length - 1))) })));
    return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: trs }), kit.Gap(140)];
  };

  kit.build = (children, meta) => new Document({
    creator: 'VIPRO S.A',
    lastModifiedBy: 'VIPRO S.A',
    title: meta.title,
    description: meta.description || '',
    features: meta.updateFields ? { updateFields: true } : undefined,
    styles: {
      default: { document: { run: { font: FONT, size: 20, color: INK } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 44, bold: true, color: NAVY }, paragraph: { outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true, color: TEAL }, paragraph: { outlineLevel: 1 } },
      ],
    },
    numbering: { config: [
      { reference: 'puce', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: TEAL } } }] },
      ...lists.map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } }, run: { color: TEAL, bold: true } } }] })),
    ] },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1200, left: 1134, right: 1134, header: 560, footer: 560 } } },
      headers: { default: new Header({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: W }],
        children: [
          new TextRun({ text: 'KIA MONA II  /  KINSHASA  •  RDC', font: FONT, size: 16, bold: true, color: TEAL, characterSpacing: 20 }),
          new TextRun({ text: `\tÉTUDE DE FAISABILITÉ  /  ${code}`, font: FONT, size: 16, bold: true, color: TEAL, characterSpacing: 20 }),
        ] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.CENTER, position: Math.round(W / 2) }, { type: TabStopType.RIGHT, position: W }],
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'C9D6DA', space: 6 } },
        children: [
          new TextRun({ text: footerLeft, font: FONT, size: 15, bold: true, color: MUTED, characterSpacing: 15 }),
          new TextRun({ text: `\t${status}  •  ${dateShort}`, font: FONT, size: 15, bold: true, color: MUTED, characterSpacing: 15 }),
          new TextRun({ text: `\t${code}  /  `, font: FONT, size: 15, bold: true, color: MUTED }),
          new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, bold: true, color: MUTED }),
        ] })] }) },
      children,
    }],
  });
  kit.save = async (doc, file) => { require('fs').writeFileSync(file, await Packer.toBuffer(doc)); console.log('written', file); };
  return kit;
}

module.exports = { createKit, FONT, NAVY, TEAL, ROW1, ROW2, INK, MUTED, W };
