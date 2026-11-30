// Génère le rapport Word RES-000 à partir des résultats des agents.
// Usage : node build_docx.js pass1.json pass2.json synth.json out.docx
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, PageOrientation, TableOfContents, Footer, Header,
  PageNumber, LevelFormat, ExternalHyperlink, BorderStyle, PageBreak, TabStopType,
} = require('docx');

const [, , P1, P2, SYN, OUT] = process.argv;
const p1 = JSON.parse(fs.readFileSync(P1, 'utf8'));
const p2 = P2 && fs.existsSync(P2) ? JSON.parse(fs.readFileSync(P2, 'utf8')) : { pass2: [], dedup: { merge_groups: [], contradictions_resolved: [] } };
const syn = JSON.parse(fs.readFileSync(SYN, 'utf8'));

const FONT = 'Calibri';
const C = { ink: '1F2A30', gold: '9C7A2E', teal: '1B3A3F', muted: '5F6B70', line: 'C9CED1', head: 'E8E2D3', zebra: 'F7F5F0' };
const VERDICT = { 'confirmé': 'D8EED8', 'infirmé': 'F6D5D2', 'nuancé': 'FBEBC8', 'non vérifiable': 'E4E6E8' };
const PRIO = { 'critique': 0, 'élevée': 1, 'moyenne': 2, 'faible': 3 };

// ---------- helpers ----------
const t = (text, o = {}) => new TextRun({ text: String(text ?? ''), font: FONT, ...o });
const para = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [t(children)], spacing: { after: 120, line: 276 }, ...o });
const h1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(s)] });
const h2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(s)] });
const h3 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [t(s)] });
const bullet = (children) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 80, line: 264 }, children: Array.isArray(children) ? children : [t(children)] });
const numbered = (children) => new Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 80, line: 264 }, children: Array.isArray(children) ? children : [t(children)] });
// "**gras** normal" -> runs
const rich = (s, o = {}) => String(s).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x => x.startsWith('**') ? t(x.slice(2, -2), { ...o, bold: true }) : t(x, o));

const border = { style: BorderStyle.SINGLE, size: 4, color: C.line };
const borders = { top: border, bottom: border, left: border, right: border };
function cell(content, width, o = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map(c =>
    c instanceof Paragraph ? c : new Paragraph({ spacing: { after: 40 }, children: Array.isArray(c) ? c : [t(c, { size: o.size || 17, bold: o.bold, color: o.color })] }));
  return new TableCell({
    width: { size: width, type: WidthType.DXA }, borders,
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: paras,
  });
}
function table(widths, header, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, widths[i], { bold: true, fill: C.head, size: 17 })) }),
      ...rows.map((r, ri) => new TableRow({ cantSplit: false, children: r.map((c, i) => {
        const boxed = c && typeof c === 'object' && !Array.isArray(c) && 'content' in c;
        const fill = boxed && c.fill ? c.fill : (ri % 2 ? C.zebra : undefined);
        return cell(boxed ? c.content : c, widths[i], { fill });
      }) })),
    ],
  });
}
const link = (label, url) => new ExternalHyperlink({ link: url, children: [t(label, { style: 'Hyperlink', size: 17 })] });
const small = (s, o = {}) => t(s, { size: 16, color: C.muted, ...o });
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();

// ---------- data merge ----------
const groups = [...p1.corpora.map(c => ({ label: c.label, sources: c.sources, gaps: c.gaps, facts: c.fact_checks, pass: 1 })),
  { label: 'Ajouts de la critique de complétude', sources: p1.critic.sources, gaps: p1.critic.gaps, facts: p1.critic.fact_checks, pass: 1 },
  ...(p2.pass2 || []).map(c => ({ label: 'Deuxième passe : ' + c.label, sources: c.sources, gaps: c.gaps, facts: c.fact_checks, pass: 2 }))];

// dédoublonnage
const norm = s => clean(s).toLowerCase();
const dupToCanon = new Map();
for (const g of (p2.dedup?.merge_groups || [])) for (const d of g.duplicate_titles || []) dupToCanon.set(norm(d), g);
const keptCanon = new Set();
let removed = 0;
for (const g of groups) {
  g.sources = g.sources.filter(s => {
    const grp = dupToCanon.get(norm(s.title));
    if (!grp) return true;
    if (keptCanon.has(grp)) { removed++; return false; }
    keptCanon.add(grp);
    if (grp.best_url && !s.url) s.url = grp.best_url;
    return true;
  });
}
const all = groups.flatMap(g => g.sources);
const nVer = all.filter(s => s.verified).length;
const facts = groups.flatMap(g => (g.facts || []).map(f => ({ ...f, corpus: g.label, pass: g.pass })));
const countV = v => facts.filter(f => f.verdict === v).length;

// ---------- content ----------
const portrait = { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } };
const landscape = { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1100, bottom: 1100, left: 1000, right: 1000 } } };
const PW = 11906 - 2600;      // largeur utile portrait
const LW = 16838 - 2000;      // largeur utile paysage

const header = new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [small('RESOUT · RES-000 · Inventaire documentaire · Document de travail')] })] });
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [small('Page '), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: C.muted }), small(' / '), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: C.muted })] })] });

// Couverture
const cover = [
  new Paragraph({ spacing: { before: 2600, after: 200 }, alignment: AlignmentType.LEFT, children: [t('R E S O U T', { size: 56, bold: true, color: C.gold })] }),
  new Paragraph({ spacing: { after: 600 }, children: [t('La sagesse des songes — Bibliothèque des rêves de l’Égypte antique', { size: 24, color: C.muted, italics: true })] }),
  new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.gold, space: 8 } }, spacing: { after: 300 }, children: [t('RES-000 — Inventaire documentaire et vérification des sources', { size: 40, bold: true, color: C.teal })] }),
  para([t('Corpus antiques, éditions, études, traditions comparées, outils linguistiques et statut juridique', { size: 24, color: C.ink })]),
  new Paragraph({ spacing: { before: 1200, after: 80 }, children: [t('Version : ', { bold: true }), t(syn.version)] }),
  new Paragraph({ spacing: { after: 80 }, children: [t('Date : ', { bold: true }), t(syn.date)] }),
  new Paragraph({ spacing: { after: 80 }, children: [t('Statut : ', { bold: true }), t('Document de travail — non relu par un égyptologue')] }),
  new Paragraph({ spacing: { after: 80 }, children: [t('Périmètre : ', { bold: true }), t(`${all.length} sources inventoriées, dont ${nVer} vérifiées en ligne ; ${facts.length} affirmations contrôlées`)] }),
  new Paragraph({ children: [new PageBreak()] }),
  h1('Sommaire'),
  new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-2' }),
  para([small('Si le sommaire est vide, faites clic droit puis « Mettre à jour les champs » dans Word.', { italics: true })]),
];

// Synthèse
const synthese = [
  new Paragraph({ children: [new PageBreak()] }), h1('1. Synthèse'),
  ...syn.summary.map(s => para(rich(s))),
  h2('1.1 Constats principaux'),
  ...syn.key_findings.map(s => bullet(rich(s))),
  h2('1.2 Chiffres de la collecte'),
  table([PW * 0.6, PW * 0.4].map(Math.round), ['Indicateur', 'Valeur'], [
    ['Sources inventoriées (après fusion des doublons)', String(all.length)],
    ['Sources vérifiées en ligne', `${nVer} (${Math.round(100 * nVer / all.length)} %)`],
    ['Sources priorité « critique »', String(all.filter(s => s.priority === 'critique').length)],
    ['Doublons fusionnés', String(removed)],
    ['Affirmations contrôlées', String(facts.length)],
    ['… confirmées / nuancées', `${countV('confirmé')} / ${countV('nuancé')}`],
    ['… infirmées / non vérifiables', `${countV('infirmé')} / ${countV('non vérifiable')}`],
  ]),
];

// Méthode
const methode = [
  h1('2. Méthode'),
  ...syn.method.map(s => para(rich(s))),
  h2('2.1 Règles imposées aux agents'),
  ...syn.rules.map(s => bullet(rich(s))),
  h2('2.2 Limites'),
  ...syn.limits.map(s => bullet(rich(s))),
  h2('2.3 Légende'),
  table([Math.round(PW * 0.25), Math.round(PW * 0.75)], ['Code', 'Signification'], [
    ['✅ Vérifiée', 'Existence confirmée par un outil pendant la collecte (page ouverte ou résultat de recherche explicite).'],
    ['⚠️ Non vérifiée', 'Référence connue mais non confirmée en ligne : à contrôler avant toute citation.'],
    [{ content: 'confirmé', fill: VERDICT['confirmé'] }, 'L’affirmation est étayée par une source fiable.'],
    [{ content: 'nuancé', fill: VERDICT['nuancé'] }, 'Partiellement exact, ou exact sous conditions.'],
    [{ content: 'infirmé', fill: VERDICT['infirmé'] }, 'Contredit par les sources.'],
    [{ content: 'non vérifiable', fill: VERDICT['non vérifiable'] }, 'Aucune source accessible ne permet de trancher.'],
  ]),
];

// Droits
const droits = [
  new Paragraph({ children: [new PageBreak()] }), h1('3. Droits d’auteur et licences'),
  para(rich(syn.rights_intro)),
  table([0.26, 0.2, 0.18, 0.36].map(x => Math.round(PW * x)), ['Ressource', 'Licence / statut', 'Usage commercial', 'Conséquence pour RESOUT'],
    syn.rights.map(r => [r[0], r[1], { content: r[2], fill: r[2].startsWith('Oui') ? VERDICT['confirmé'] : r[2].startsWith('Non') ? VERDICT['infirmé'] : VERDICT['nuancé'] }, r[3]])),
  para([small('Les dates de fin de protection reposent sur la règle européenne (vie de l’auteur + 70 ans). Elles ne constituent pas un avis juridique.', { italics: true })], { spacing: { before: 120 } }),
];

// Recommandations
const reco = [
  h1('4. Recommandations et prochaines étapes'),
  ...syn.recommendations.map(s => numbered(rich(s))),
];

// Section paysage : faits + inventaire + lacunes
const factRows = facts.map(f => [
  clean(f.corpus).replace('Deuxième passe : ', '2ᵉ passe — '),
  clean(f.claim),
  { content: f.verdict, fill: VERDICT[f.verdict] },
  [[t(clean(f.evidence), { size: 16 })], ...(f.source_url ? [[link(clean(f.source_url).slice(0, 90), f.source_url)]] : [])],
]);
const faitsSec = [
  h1('5. Vérification des affirmations'),
  para('Chaque affirmation du concept RESOUT ou soulevée pendant la collecte a été confrontée aux sources. Les résultats de la deuxième passe complètent ou corrigent ceux de la première.'),
  table([0.14, 0.26, 0.09, 0.51].map(x => Math.round(LW * x)), ['Corpus', 'Affirmation', 'Verdict', 'Éléments de preuve'], factRows),
];

const W = [0.07, 0.33, 0.1, 0.1, 0.15, 0.05, 0.2].map(x => Math.round(LW * x));
const invSec = [new Paragraph({ children: [new PageBreak()] }), h1('6. Inventaire des sources par corpus')];
groups.forEach((g, i) => {
  if (!g.sources.length) return;
  invSec.push(h2(`6.${i + 1} ${g.label}`));
  invSec.push(para([small(`${g.sources.length} sources, dont ${g.sources.filter(s => s.verified).length} vérifiées.`)]));
  const rows = [...g.sources].sort((a, b) => (PRIO[a.priority] ?? 9) - (PRIO[b.priority] ?? 9)).map(s => {
    const meta = [s.authors_or_editors, s.publication_year, s.holding_or_publisher].map(clean).filter(x => x && x !== 'n/a').join(' · ');
    const titleCell = [[t(clean(s.title), { size: 17, bold: true })]];
    if (meta) titleCell.push([t(meta, { size: 16, italics: true, color: C.muted })]);
    if (s.url) titleCell.push([link(clean(s.url).length > 80 ? clean(s.url).slice(0, 80) + '…' : clean(s.url), s.url)]);
    const acc = [[t(clean(s.access), { size: 16, bold: true })]];
    if (s.license_note) acc.push([t(clean(s.license_note), { size: 15 })]);
    return [clean(s.priority), titleCell, clean(s.kind), clean(s.original_date) || '—', acc, s.verified ? '✅' : '⚠️', [[t(clean(s.relevance), { size: 16 })]]];
  });
  invSec.push(table(W, ['Priorité', 'Source', 'Type', 'Date antique', 'Accès / droits', 'Vérif.', 'Utilité pour RESOUT'], rows));
});

const gapsSec = [new Paragraph({ children: [new PageBreak()] }), h1('7. Lacunes restantes')];
const lastGaps = groups.filter(g => g.pass === 2 && g.gaps?.length);
const gapSrc = lastGaps.length ? lastGaps : groups.filter(g => g.gaps?.length);
gapsSec.push(para(lastGaps.length ? 'Points encore non résolus après la deuxième passe :' : 'Points non résolus :'));
for (const g of gapSrc) { gapsSec.push(h3(g.label)); g.gaps.forEach(x => gapsSec.push(bullet([t(clean(x), { size: 19 })]))); }
if (p2.dedup?.contradictions_resolved?.length) {
  gapsSec.push(h2('7.1 Contradictions arbitrées'));
  p2.dedup.contradictions_resolved.forEach(x => gapsSec.push(bullet([t(clean(x), { size: 19 })])));
}
if (p2.dedup?.merge_groups?.length) {
  gapsSec.push(h2('7.2 Annexe — doublons fusionnés'));
  gapsSec.push(table([0.4, 0.6].map(x => Math.round(LW * x)), ['Titre retenu', 'Entrées fusionnées'],
    p2.dedup.merge_groups.map(g => [clean(g.canonical_title), (g.duplicate_titles || []).map(d => [t('– ' + clean(d), { size: 16 })])])));
}

// ---------- document ----------
const H = (size, color, before, after) => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true, keepLines: true } });
const doc = new Document({
  creator: 'RESOUT', title: 'RES-000 — Inventaire documentaire', description: 'Inventaire des sources du projet RESOUT',
  styles: {
    default: { document: { run: { font: FONT, size: 21, color: C.ink } },
      title: H(48, C.teal, 0, 200), heading1: H(32, C.teal, 360, 160), heading2: H(25, C.gold, 260, 120), heading3: H(21, C.ink, 200, 80) },
    characterStyles: [{ id: 'Hyperlink', name: 'Hyperlink', run: { color: '1F5F99', underline: {} } }],
  },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
  ] },
  features: { updateFields: true },
  sections: [
    { properties: portrait, headers: { default: header }, footers: { default: footer }, children: [...cover, ...synthese, ...methode, ...droits, ...reco] },
    { properties: landscape, headers: { default: header }, footers: { default: footer }, children: [...faitsSec, ...invSec, ...gapsSec] },
  ],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('ok', OUT, all.length, 'sources', removed, 'doublons retirés', facts.length, 'faits'); });
