// Bible encyclopédique V3.3.2 : V3.3.1 + harmonisation Gef. V3.3.1 : V3.3 + correctifs de synchronisation et classement du corpus. V3.3 = V3.2 + second réseau de six agents (traductions, corpus, objets, dossiers, anthropologie, images).
// Usage : node build_bible_v3_1.js SORTIE.docx
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  HeadingLevel, AlignmentType, Header, Footer, PageNumber, LevelFormat, TableOfContents, BorderStyle } = require('docx');

// ---------- typographie : aucun tiret cadratin ni demi-cadratin ----------
const clean = s => String(s)
  .replace(/\s+—\s+/g, ', ').replace(/^—$/, 'néant').replace(/—/g, ', ')
  .replace(/(\d)\s*–\s*(\d)/g, '$1-$2').replace(/\s+–\s+/g, ', ').replace(/–/g, '-');

const C = { ardoise: '42616C', laterite: 'A95E42', or: 'C6A45E', sombre: '24343A', lin: 'E6D9BC', papier: 'F0EEE8', sable: 'D8C39E', vert: '526A45' };
const ST = { D: 'DCE8E3', H: 'F5E9CC', F: 'F3E1DA' };
const W = 9638, FONT = 'Arial';

function runs(str, base = {}) {
  str = clean(str);
  const out = []; const re = /(\*\*[^*]+\*\*|(?<![\w\/.-])_[^_]+_(?![\w\/-]|\.\w))/g; let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push(new TextRun({ text: str.slice(last, m.index), ...base }));
    const t = m[0];
    out.push(t.startsWith('**') ? new TextRun({ text: t.slice(2, -2), bold: true, ...base }) : new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < str.length) out.push(new TextRun({ text: str.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o.run || {}), spacing: { after: 120 }, alignment: o.align, ...(o.p || {}) });
const SEC = (num, kicker, titre) => [
  new Paragraph({ pageBreakBefore: true, spacing: { after: 40 }, children: [new TextRun({ text: `${num} / ${kicker}`, bold: true, size: 18, color: C.laterite })] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(titre) })];
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(t) });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: runs(t) });
const B = (t, lvl = 0) => new Paragraph({ numbering: { reference: 'puces', level: lvl }, children: runs(t), spacing: { after: 60 } });
const N = (t, ref = 'nums') => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { after: 60 } });
const NOTE = t => new Paragraph({ children: runs(t, { size: 18, italics: true, color: '555555' }), spacing: { after: 160 } });
const sp = () => new Paragraph({ children: [], spacing: { after: 80 } });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFB8A8' };
const borders = { top: border, bottom: border, left: border, right: border };
function cell(text, width, opt = {}) {
  const paras = (Array.isArray(text) ? text : [text]).map(t => new Paragraph({ keepNext: !!opt.keepNext, children: runs(String(t), { size: opt.size || 18, bold: opt.bold, color: opt.color }), spacing: { after: 40 } }));
  return new TableCell({ children: paras, width: { size: width, type: WidthType.DXA }, borders,
    shading: opt.fill ? { fill: opt.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 } });
}
function table(widths, rows, opt = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, i) => {
    const isHead = opt.header !== false && i === 0;
    return new TableRow({ tableHeader: isHead, cantSplit: true, children: r.map((c, j) => {
      let o = isHead ? { bold: true, fill: C.ardoise, color: 'FFFFFF' } : (opt.firstColFill !== false && j === 0 ? { bold: true, fill: C.lin } : {});
      if (!isHead && opt.statusCol === j) o = { bold: true, fill: ST[String(c).charAt(0)] };
      return cell(c, widths[j], o);
    }) });
  }) });
}
const kv = rows => table([2500, W - 2500], rows, { header: false });

// ---------- scénario dialogué : lecture des sources ----------
const SCEN = path.join(__dirname, '..', 'scenario_v1_2');
const chaps = []; let ch = null, pl = null, cs = null;
['s1.txt', 's2.txt', 's3.txt', 's4.txt'].forEach(f => fs.readFileSync(path.join(SCEN, f), 'utf8').split('\n').forEach(raw => {
  const l = raw.replace(/\s+$/, ''); if (!l.trim()) return; let m;
  if ((m = l.match(/^## (\S+) \| (.+?) \| (.+)$/))) { ch = { num: m[1], titre: m[2], plages: m[3], pl: [] }; chaps.push(ch); return; }
  if ((m = l.match(/^### (\d{3}) \| (.+)$/))) { pl = { n: m[1], titre: m[2], cases: [] }; ch.pl.push(pl); return; }
  if ((m = l.match(/^C(\d) \| (.+?) \| ([DHF\/*]+)$/))) { cs = { st: m[3], desc: [], lines: [] }; pl.cases.push(cs); return; }
  if (l.startsWith('> ')) { cs.desc.push(l.slice(2)); return; }
  if ((m = l.match(/^([A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 \-]*?(?: \([^)]+\))?) : (.+)$/))) cs.lines.push({ who: m[1], txt: m[2] });
}));
const nPl = chaps.reduce((a, c) => a + c.pl.length, 0), nCs = chaps.reduce((a, c) => a + c.pl.reduce((b, p) => b + p.cases.length, 0), 0);
if (nPl !== 112 || nCs !== 448) { console.error('Scénario incomplet', nPl, nCs); process.exit(1); }

// Contenu documentaire d'une planche = ses cartouches, légendes et citations, avec leurs sources.
function docContent(p) {
  const items = [];
  p.cases.forEach(c => c.lines.forEach(l => {
    if (['CART-D', 'CART-H', 'LEG', 'CIT'].includes(l.who)) {
      const pre = l.who === 'CIT' ? 'Citation : ' : l.who === 'CART-H' ? 'Hypothèse : ' : '';
      items.push(pre + l.txt);
    }
  }));
  if (!items.length) return 'Scène sans texte documentaire. ' + p.cases[0].desc[0];
  let s = items.join(' / ');
  return s.length > 420 ? s.slice(0, 417).replace(/\s\S*$/, '') + '…' : s;
}

const CHMETA = {
  I: { lieu: 'Bangangté, puis Londres (Petrie Museum).', fonction: 'Installer le lien affectif (une photographie de famille), puis le mystère matériel (deux bols du Petrie Museum) et la règle de méthode D / H / F. Indice structurant à la planche 014 : deux destinataires, un seul corps.', renvois: 'A01, A02 ; T01, T02, T03, T13' },
  II: { lieu: 'Qaou, Première Période intermédiaire (restitution).', fonction: 'Faire exister le conflit humain des deux lettres de Qaou en suivant leur texte, sans inventer de dénouement. Montrer les deux lectures du rôle de Henou et de Sobekhotep.', renvois: 'A02, A03, A04 ; T09, T10, T11, T14' },
  III: { lieu: 'Londres ; Hou (Diospolis Parva) ; Saqqara ; Naga ed-Deir.', fonction: 'Passer de l’héritage à la protection et à la maladie : la veuve de Hou, puis le bol du Caire et le papyrus N 3500. Montrer le « contrat » entre vivants et morts.', renvois: 'A05, A06, A07 ; T08, T10, T12' },
  IV: { lieu: 'Londres en 1914 ; Saqqara ; Naga ed-Deir ; Chicago ; Atlanta.', fonction: 'Élargir l’enquête aux autres supports (lin, papyrus, stèle, support de jarre, figurines). Aborder l’incubation et la provenance des objets.', renvois: 'A08 à A15 ; T02, T12, T15' },
  V: { lieu: 'Berlin ; Paris ; Oxford ; Leyde ; Deir el-Médineh ; New York.', fonction: 'Couvrir les lettres entre époux et la fin du corpus, jusqu’à la Basse Époque. Montrer les intermédiaires (cercueil, image) et la lecture à voix haute. Constat : aucune réponse des morts ne nous est parvenue.', renvois: 'A16 à A23 ; T07, T12, T15' },
  VI: { lieu: 'Qaou en 1924 ; Londres et Oxford en 1927-1928 ; Londres aujourd’hui.', fonction: 'Résoudre intellectuellement l’énigme de Qaou sans la clore : 1924, 1927, 1928, 2014, 2016, 2018. Trois hypothèses à égalité de forme.', renvois: 'A02, A03, A04 ; T13, T14, T16' },
  VII: { lieu: 'Bangangté (fiction validée localement) ; références à l’Égypte.', fonction: 'Comparer sans assimiler. Les Égyptiens écrivaient à des morts récents qu’ils avaient connus, non à des ancêtres lointains : le titre de l’album est mis en question (planche 088).', renvois: 'C01, C07, C08 ; T04, T16' },
  VIII: { lieu: 'Bangangté (centre culturel, fiction) ; Londres (visioconférence).', fonction: 'Synthèse encyclopédique en mise en abyme : les Pisteurs conçoivent une exposition sourcée. Clôture : « À nous de garder les noms. »', renvois: 'A24 ; T16 ; annexes' }
};

// ---------- catalogue du corpus (repris de la V2.0, corrigé) ----------
const CAT = {
  'CAT-01': ['Lettre sur lin du Caire', 'Le Caire, JE 25975', 'Lin', 'Saqqara, mastaba du destinataire (Miniaci 2016)', 'Fin de l’Ancien Empire', 'Irti et Iy → Seankhenptah', 'Héritage', 'Gardiner et Sethe 1928, 1-3, 13-16 ; Donnat 2014, 29-35', 'D (inventaire, noms) ; contenu D*'],
  'CAT-02': ['Papyrus de Naga ed-Deir N 3500', 'Boston, MFA 47.1705', 'Papyrus', 'Naga ed-Deir, cimetière N 3500 ; tombe exacte non identifiable ; trouvaille de surface possible (Simpson 1970)', 'Fin de l’Ancien Empire', '? → Pepyseneb (et Hetepnebi ?)', 'Aide, protection, maladie', 'Simpson 1970 ; Goedicke 1972', 'D ; nombre de destinataires discuté'],
  'CAT-03': ['Support de jarre de Chicago', 'ISAC Museum E13945', 'Céramique (support de jarre), hiératique', 'Acheté au Caire en 1929 (J. H. Breasted) ; « Girgah » selon le vendeur (Gardiner 1930) ; h. 23 cm, diam. 9 cm ; exposé (notice ISAC)', 'Première Période intermédiaire ; 2199-1976 av. J.-C. (notice ISAC)', 'Un homme → son père défunt. « Ta mère », la grand-mère paternelle, est seulement mentionnée : elle doit plaider dans l’au-delà (Gardiner 1930)', 'Naissance d’un fils ; protection de l’épouse contre deux servantes (ARCE)', 'Gardiner 1930 ; Wente 1990 ; Janák 2003 (non lu)', 'D ; la notice ISAC dit « père et grand-mère » : simplification, ou reprise de l’hypothèse de Janák 2003 (lettre perdue à la grand-mère)'],
  'CAT-04': ['Bol de Hou', 'Petrie Museum UC16244', 'Bol, hiératique', 'Hou (Diospolis Parva), cimetière Y', 'Première Période intermédiaire', 'Une veuve anonyme → Nefersefkhi, son époux', 'Protection de leur fille', 'Gardiner et Sethe 1928, 5, 20-21 ; Wente 1990, n° 348', 'D (traduction UCL)'],
  'CAT-05': ['Papyrus à Meru', 'Boston, MFA 38.2121', 'Papyrus', 'Naga ed-Deir, puits de la cour de la tombe N 3737, avec deux inhumations peut-être intrusives', 'Première Période intermédiaire', 'Heni → Meru', 'Aide et protection ; rêve (incubation)', 'Simpson 1966', 'D'],
  'CAT-06': ['Bol de Qaou', 'Petrie Museum UC16163', 'Bol rouge, h. 6 cm, diam. 19,5 cm ; 10 colonnes à l’intérieur, 5 à l’extérieur', 'Qaou, tombe 7695 ; trouvé en 1924, contexte non perturbé, un seul défunt masculin', 'Fin de l’Ancien Empire ou Moyen Empire selon la paléographie ; Première Période intermédiaire chez Troche', 'Chepsi → Iinekhenmout (intérieur) et Iy (extérieur)', 'Héritage ; aide', 'Gardiner et Sethe 1928, 3-5, 17-19, pl. II-IIIA ; Wente 1990, n° 341-342 ; Miniaci 2016', 'D'],
  'CAT-07': ['Stèle de Nebetitef', 'Michael C. Carlos Museum 2014.033.001', 'Calcaire peint, 26,4 × 14 × 3,2 cm. Recto : une femme tenant le signe ankh et un lotus, trois formules d’offrande, « Nebetitef, née d’Inetkaou ». Verso : 7 colonnes (Nyord 2021)', 'Probablement Naga ed-Deir (notice ; Nyord 2021). Copiée par Wente au Caire en 1958, lors d’une demande d’exportation ; repérée en 2008 dans la collection Harer ; donnée à Emory en 2014 (Nyord 2021)', 'Fin de la Première Période intermédiaire ; vers 2118-1980 av. J.-C. (notice)', 'Merirtyfy, une femme, puis Khuaw → Nebetitef', 'Guérison de Merirtyfy, avec rêve ; protection de « ma femme » et des enfants de Khuaw', 'Wente 1975-1976 ; Donnat 2014, 53-57 ; Nyord 2021, JEA 107, 3-19 ; Hsieh 2022 [2021] ; Schiavo 2024, 214-217', 'D ; liens de parenté discutés (voir partie 04)'],
  'CAT-08': ['Bol de Berlin', 'Berlin 22573', 'Bol ; image d’une femme assise', 'Inconnue', 'Première Période intermédiaire', 'Époux anonyme → épouse anonyme', 'Aide, maladie (?)', 'Gardiner et Sethe 1928, 5-7, 21', 'D*'],
  'CAT-09': ['Bol du Louvre', 'Louvre E 6134', 'Bol en terre cuite engobée, h. 7,4 cm, diam. 13,7 cm ; texte à l’extérieur', 'Inconnue ; don de W. Froehner en 1869 (notice du Louvre)', 'Première Période intermédiaire (Louvre, 2250-2045 av. J.-C.) ; Moyen Empire (Troche)', 'Merti, sa mère → Mereri, son fils défunt (Piankoff et Clère 1934)', 'Protection contre une accusation : que le fils accuse à son tour la mère de l’accusateur', 'Piankoff et Clère 1934', 'D'],
  'CAT-10': ['Bol du Caire', 'Le Caire, CG 25375', 'Bol', 'Saqqara (Miniaci 2016)', 'Moyen Empire', 'Dedi → le prêtre Intef', 'Maladie de la servante Imau', 'Gardiner et Sethe 1928, 7-9, 22', 'D (résumé) ; contenu D*'],
  'CAT-11': ['Papyrus de Berlin', 'Berlin P. 10482 (verso) ; P. 10481', 'Papyrus palimpseste, 26,5 × 82 cm', 'Assiout selon le marchand (Grapow 1915) ; mention de la tombe de Sedekh', 'Moyen Empire ; XIIe dynastie (notice de Berlin) ; vers 2050 av. J.-C. (Grapow 1915)', '? → Sedekh, fils de Meret-ites', 'Une descendance qui héritera des demeures de l’auteur', 'Grapow 1915 ; Jürgens 1990 ; Regulski 2015 ; Schiavo 2024', 'D* ; Grapow n’y voyait pas une lettre, Jürgens si ; pour Regulski, P. 10482 est une dédicace et la lettre serait P. 10481, très lacunaire. La notice du musée ne mentionne pas de lettre'],
  'CAT-12': ['Figurine du Louvre', 'Louvre E 8000', 'Figurine en calcaire d’une femme nue portant un enfant, h. 14,6 cm ; deux lignes à l’encre sur les jambes', 'Inconnue ; achetée en 1886 ; déposée au MuCEM, Marseille (notice)', 'Moyen Empire, 2045-1680 av. J.-C. (notice)', '? → le ka de Khonsou, défunt', '« Un enfantement pour Tita » (Desroches-Noblecourt 1953, 39)', 'Desroches-Noblecourt 1953, 37-40 ; Donnat 2002', 'D ; formule d’offrande détournée en requête, sans forme de lettre ; la notice indique seulement « formule d’offrande »'],
  'CAT-13': ['Figurine de Berlin', 'Berlin ÄM 14517', 'Figurine de femme portant un enfant, h. 11,7 cm, hiéroglyphes', 'Inconnue', 'XIe dynastie (notice de Berlin)', '? → le père défunt', 'Qu’une naissance soit accordée à sa fille Seh (notice de Berlin)', 'Schott 1930', 'D (notice) ; vœu plutôt que lettre'],
  'CAT-14': ['Bol de Qoubbet el-Hawa', 'Le Caire, JE 91740', 'Bol', 'Assouan, Qoubbet el-Hawa, chambre funéraire de la tombe 30b', 'Moyen Empire (Troche)', 'Sobekhotep et Ouaemmout → le père de Sobekhotep', 'Offrandes liées à un accord pour inhumer le père dans une tombe déjà possédée', 'Edel 1987, 2008 ; Seidlmayer 2006 ; Goedicke 1988', 'D* ; acte juridique sur la réutilisation de la tombe plutôt que lettre (Goedicke ; Schiavo 2024)'],
  'CAT-15': ['Coupe d’Oxford', 'Pitt Rivers Museum 1887.27.1', 'Coupe étroite ; cercueil dessiné sous le texte', 'Inconnue', 'Deuxième Période intermédiaire ou Nouvel Empire', 'Teti-a, fils de Neni. Meniupu, un fugitif, a été enterré par Teti, mère de Teti-a', 'Revendiquer l’héritage de Meniupu (« bury him and inherit from him », Schiavo 2024)', 'Gardiner et Sethe 1928, 26, pl. IX.1 ; Schiavo 2024', 'D ; déclaration plutôt que lettre (Schiavo 2024)'],
  'CAT-16': ['Papyrus de Leyde', 'Leyde, RMO AMS 64 (I 371)', 'Papyrus, 38 × 22 cm (D*)', 'Saqqara (?) ; collection Anastasi, 1828-1829 (D*, extraits de recherche seulement)', 'Nouvel Empire, XIXe dynastie', 'Un veuf → Ankhiry, « esprit akh efficace »', 'Plainte et demande de cessation d’un tourment', 'Gardiner et Sethe 1928, 8-9, 23-25 ; Wente 1990 ; Troy 2015', 'D ; détails D*'],
  'CAT-17': ['Ostracon Louvre N 698', 'Louvre N 698', 'Ostracon en calcaire, h. 20,5 cm, encre rouge ; non exposé', 'Deir el-Médineh (?) (notice)', 'XXe dynastie, 1188-1069 av. J.-C. (notice)', 'Butehamon → le cercueil d’Ikhtay (« Akhtay » sur la notice du Louvre)', 'Plainte (Frandsen 1992) ou lamentation (Donnat 2014)', 'Frandsen 1992 ; Goldwasser 1995 ; Wente 1990', 'D (notice) ; texte D*'],
  'CAT-18': ['Statue d’Ahmès-Sapaïr', 'Louvre E 15682', 'Statue assise, h. 103,5 cm ; jambes acquises en 1937 ; ex-collection Daninos ; exposée (Sully, salle 637)', 'Inconnue', 'Début du Nouvel Empire', 'Taâ, Iâhhotep et deux princesses Iâhmès → le prince défunt (Rizzo 2024)', 'Cinq formules sꜥnḫ rn : perpétuer son nom contre une « parfaite assistance » (Rizzo 2024)', 'Barbotin 2005, 2007, 2008 ; Rizzo 2024 (CENiM 39)', 'D* ; « lettre aux morts » chez Barbotin, contesté ; la notice ne mentionne pas de lettre'],
  'CAT-19': ['Papyrus Brooklyn', 'Brooklyn Museum 37.1799E', 'Papyrus, hiératique anormal, 17,9 × 23,2 cm, 19 lignes au recto ; non exposé', 'Thèbes « selon les rapports » (notice) ; le verso prescrit la lecture à la tombe de Tenehem', 'Basse Époque ; 664-525 av. J.-C. (notice)', 'Iretiru → Tenehem, probablement son mari défunt (Schiavo 2024, d’après Jasnow et Vittmann)', 'Protection contre les vols de Nes-her, fils de Hersaiset ; le verso confie la lecture à Hersaiset, fils de Tenehem', 'Jasnow et Vittmann 1992-1993 ; Schiavo 2024', 'D ; le résumé du musée (« pétition à Amon ») ne correspond pas à l’édition']
};
const catKV = (code, extra = []) => {
  const c = CAT[code];
  return kv([['Code catalogue', code], ['Inventaire', c[1]], ['Support', c[2]], ['Provenance, contexte', c[3]], ['Datation', c[4]], ['Expéditeur → destinataire', c[5]], ['Objet de la demande', c[6]], ['Éditions de référence', c[7]], ['Statut de vérification', c[8]], ...extra]);
};

// ================= CONTENU =================
const body = []; const add = (...x) => body.push(...x.flat());

// ----- Couverture -----
add(
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1400, after: 200 }, children: [new TextRun({ text: 'BANA ! Les Pisteurs du Temps', size: 28, bold: true, color: C.laterite })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: 'LES LETTRES AUX ANCÊTRES', size: 56, bold: true, color: C.sombre })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 500 }, children: [new TextRun({ text: 'Quand les vivants écrivaient aux morts', size: 30, italics: true, color: C.ardoise })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: 'Bible encyclopédique de production, version 3.3.2', size: 26, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: 'Emma B. | Courant Continental | 7 décembre 2026 | document de travail soumis à validation', size: 20, color: '555555' })] }),
  P('Deux bols d’argile, trois lettres, une tombe et une question qui demeure. En suivant les traces laissées par des familles égyptiennes, les Pisteurs découvrent une autre manière de penser la mort, la justice et le devoir de mémoire.', { align: AlignmentType.CENTER, run: { italics: true } }),
  sp(),
  table([W / 2, W / 2], [
    ['Le récit', 'L’encyclopédie'],
    ['112 planches, 448 cases, 8 chapitres', '108 pages documentaires et annexes ; 224 pages au total'],
    ['Scénario dialogué V1.2, mis en conformité', 'Corpus de 19 objets, 24 fiches, 16 dossiers, 8 dossiers comparatifs']
  ], { firstColFill: false }),
  sp(),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300 }, children: [new TextRun({ text: '« À nous de garder les noms. »', italics: true, size: 26, color: C.laterite })] })
);

// ----- 00 Note de version -----
add(SEC('00', 'VERSION', 'Ce que changent les versions 3.1 à 3.3.2'),
  H2('Journal des corrections V3.3.1 → V3.3.2'),
  table([3000, W - 3000], [
    ['Point relevé', 'Correction en V3.3.2'],
    ['Lettre à Gef : « Donnat et Troche restent prudentes » (A23) contre « écartée par Donnat et Troche » (A24)', '**Harmonisé** d’après le rapport de concordance : Donnat l’écarte (émendations) ; Troche la classe parmi les cas contestés (Tab. 2), sans l’écarter.'],
    ['Nombre de lettres éditées en 1928 (A01)', '**Précisé** : sept chez Troche, neuf documents chez Miniaci ; écart signalé, non tranché.']
  ]),
  P('La **V3.3.1** est une révision de synchronisation : elle ne change aucune donnée savante de la V3.3. Elle aligne le scénario sur la bible (V1.2), classe le corpus en quatre catégories (A24) et supprime les tirets restants du scénario.'),
  H2('Journal des corrections V3.3 → V3.3.1'),
  table([3000, W - 3000], [
    ['Point relevé', 'Correction en V3.3.1 et scénario V1.2'],
    ['Pl. 055, case 1 : P. Berlin 10482 présenté comme « une lettre à Sedekh »', '**Aligné sur la bible.** La légende présente 10481 et 10482 ensemble : pour Regulski, 10482 serait une dédicace et 10481, très lacunaire, la lettre (Schiavo 2024). Statut D → D/H.'],
    ['Pl. 058, case 1 : le bol E 6134 « dans une petite vitrine »', '**Retiré.** L’exposition actuelle du bol n’a pas été vérifiée (notice du Louvre non lue, partie 20). Néo consulte la fiche d’inventaire à l’écran.'],
    ['Pl. 061, case 2 : « sous la lettre »', '**Harmonisé** avec la case 3 : « sous l’inscription » (déclaration de Teti-a, pas une lettre).'],
    ['Scénario : tirets cadratins et demi-cadratins', 'Supprimés dans le texte et la mise en page (titres, étiquettes, page de garde) : 0 restant.'],
    ['Scénario : page de garde « d’après la V3.2 »', 'Mise à jour : « d’après la Bible encyclopédique V3.3.1 ».'],
    ['Corpus : statut des documents discutés', 'Classement en quatre catégories ajouté à A24, avec la position de chaque corpus savant.']
  ]),
  NOTE('Le sommaire est un champ Word : il se met à jour à l’ouverture du fichier (accepter la mise à jour des champs) ou par clic droit, « Mettre à jour le champ ».'),
  P('La **V3.3** intègre un second réseau de six agents de recherche : traductions de travail, concordance des corpus savants, contenu des objets A13 à A23, dossiers thématiques, anthropologie comparée, droits des images. Les corrections décisives ont été recontrôlées dans les sources téléchargées : Gardiner 1930, Piankoff et Clère 1934, la thèse de R. Schiavo (Leyde, 2024), Desroches-Noblecourt 1953 et le Code de déontologie de l’ICOM de 2026.'),
  H2('Journal des corrections V3.2 → V3.3'),
  table([3000, W - 3000], [
    ['Point de la V3.2', 'Correction en V3.3 et source'],
    ['Chicago : « père et grand-mère » (notice ISAC)', '**Rectifié.** Le texte s’adresse au seul père. « Ta mère », la grand-mère paternelle, y est mentionnée : elle doit plaider dans l’au-delà (Gardiner 1930, JEA 16, l. 3). La formule de l’ISAC simplifie, ou reprend l’hypothèse de Janák 2003 (une lettre perdue à la grand-mère).'],
    ['Merirtyfy : « très probablement la fille »', '**Nuancé.** Merirtyfy est une femme : ce point fait consensus depuis Donnat 2014. Sa relation reste discutée : fille ou sœur de Nebetitef (Nyord 2021) ; seconde épouse de Khuaw, Nebetitef étant sa première épouse défunte (Donnat 2014 ; Schiavo 2024). Le mot qui lie Khuaw à Nebetitef peut se lire « sœur » ou « épouse ».'],
    ['Bol du Louvre : « ? → Mereri »', 'La mère, **Merti**, écrit à son fils défunt Mereri (Piankoff et Clère 1934).'],
    ['Papyrus Brooklyn : « Iruru → Penhy »', '**Rectifié.** **Iretiru** écrit à **Tenehem**, probablement son mari défunt, contre les vols de Nes-her, fils de Hersaiset ; le verso confie la lecture à Hersaiset, fils de Tenehem (Schiavo 2024, d’après Jasnow et Vittmann). C’est bien une lettre à un mort ; le résumé du musée (« pétition à Amon ») est écarté.'],
    ['Coupe d’Oxford : « Teti-aa → Meniupu »', '**Rectifié.** Déclaration de Teti-a, fils de Neni : Meniupu, un fugitif, a été enterré par Teti, mère de Teti-a, qui réclame son héritage. Plutôt un acte qu’une lettre (Schiavo 2024).'],
    ['Figurine Louvre E 8000', 'Inscription : « un enfantement pour Tita », offrande au ka de Khonsou (Desroches-Noblecourt 1953, 39). Formule d’offrande détournée en requête, pas une lettre.'],
    ['Papyrus Berlin 10482', 'Pour Regulski, c’est une dédicace à Sedekh, fils de Meret-ites ; la lettre serait le papyrus 10481, très lacunaire (Schiavo 2024).'],
    ['Corpus', 'Concordance établie avec Gardiner et Sethe, Wente, Donnat, Miniaci, Troche et Hsieh (A24). Hors catalogue : ostracon de Horhotep, Caire JE 49911 (Hsieh) ; support Berlin ÄM 22574 (Gardiner et Sethe ; Hsieh).'],
    ['Anthropologie C01 à C08', 'Contenus sourcés ajoutés ; le Code de déontologie de l’ICOM révisé le 25 juin 2026 remplace celui de 2004 comme texte de référence (C08).'],
    ['Production', 'Inventaire des droits d’image par musée (partie 20).'],
    ['Dossiers T01, T09, T11, T15, T16', 'Géographie, prt-ḫrw (« sortie à la voix », Herbin 2019), héritage et sépulture (Lippert 2013), chronologie de travail, ouvriers de Qaou (Horn 2024) : enrichis à partir d’articles lus en texte intégral.'],
    ['Scénario', 'Corrections appliquées dans le scénario V1.1 (partie 21), complétées en V1.2 (V3.3.1).']
  ]),
  H2('Ce qui n’a pas pu être vérifié en V3.3'),
  B('Gardiner et Sethe 1928 (copie HathiTrust bloquée), Donnat 2014, Hsieh 2022 [2021], Wente 1990, Nyord 2021, Janák 2003, Jasnow et Vittmann 1992-1993 : non lus directement ; leurs données viennent de citations savantes.'),
  B('Pages UCL Digital Egypt de Qaou et de Hou : inaccessibles depuis l’environnement de travail lors de cette passe.'),
  B('Kuipou 2015, MacGaffey 1986 et 2000, Sarpong 1971, ʻUways 1965 : non lus (voir partie 17).'),

  P('La **V3.2** reprend la V3.1 et y intègre les résultats de six chantiers de vérification confiés à des agents de recherche IA : bibliographie (deux chantiers), notices des musées, tombe 7695 et stèle de Nebetitef, notions funéraires (T04 à T08), bibliographie anthropologique (C01 à C07). Chaque agent devait citer une page de preuve. Les citations décisives ont été recontrôlées dans les PDF téléchargés. Ce qui n’a pas pu être vu reste marqué D* ou figure dans la liste des points non vérifiés.'),
  H2('Journal des corrections V3.1 → V3.2'),
  table([3000, W - 3000], [
    ['Point de la V3.1', 'Correction en V3.2 et source'],
    ['Position des trois pots : « devant la tête » (UCL) ou « angle nord-est » (Brunton) ?', '**Divergence résolue.** Brunton 1927, p. 37, cité par Miniaci 2016 : « In the north-east corner of the room three pots… Behind the head, red pottery bowl ». La fiche de tombe reproduite par Miniaci montre la tête au nord, le visage tourné vers l’est : l’angle nord-est est donc devant le visage. Les deux descriptions désignent la même position.'],
    ['Merirtyfy : fille (Emory) ou époux (Troche) ?', '(Nuancé en V3.3.) Nyord 2021 (JEA 107, 3-19) montre que Merirtyfy est une **femme**, très probablement la **fille** de Nebetitef, et rejette la lecture « veuf » de Wente, que suivent encore Troche 2018 et Miniaci 2016. Lecture « fille » privilégiée ; l’autre est mentionnée.'],
    ['Hsieh 2021', 'Page de copyright : **© 2022** ; mise en ligne en 2021. Citer « Hsieh 2022 [2021] », Harvard Egyptological Studies 15, ISBN 978-90-04-47231-0 (relié).'],
    ['Support de Chicago : « un fils → son père »', '(Rectifié en V3.3.) La notice de l’ISAC dit qu’un homme écrit à son **père et à sa grand-mère** défunts ; 2199-1976 av. J.-C. ; h. 23 cm ; exposé. Second destinataire à collationner sur Gardiner 1930.'],
    ['Ostracon « Louvre 698 »', 'Inventaire exact : **N 698**. XXe dynastie (1188-1069 av. J.-C.), calcaire, h. 20,5 cm, Deir el-Médineh (?), non exposé. La notice écrit « Akhtay » ; la littérature, « Ikhtay ».'],
    ['Papyrus Brooklyn', 'Notice : 664-525 av. J.-C., Thèbes « selon les rapports », 17,9 × 23,2 cm. Elle résume le texte comme la « pétition d’un employé du temple à Amon » : écart à confronter à Jasnow et Vittmann.'],
    ['Objets D* (P. Berlin 10482, Louvre E 8000, E 15682)', 'Leurs notices en ligne **ne mentionnent pas la lettre** : leur rattachement au corpus repose sur la littérature savante (Regulski, Desroches-Noblecourt, Barbotin). Signalé sur chaque fiche.'],
    ['Figurine Berlin 14517', 'Confirmée par la notice : souhait qu’une naissance soit accordée à sa fille Seh ; h. 11,7 cm ; XIe dynastie.'],
    ['Wente 1990 sans pagination', 'Chapitre XII « Letters to the Dead and to Gods », p. 210-220 ; éd. E. S. Meltzer, Writings from the Ancient World 1.'],
    ['Nyord 2021 : « titre à vérifier »', '« The Letter to Nebetitef on Her First Intermediate Period Stela in the Michael C. Carlos Museum », JEA 107, 3-19, DOI 10.1177/03075133211035402.'],
    ['T04 à T08 : « définitions de départ »', 'Réécrits d’après l’UCLA Encyclopedia of Egyptology (Janák, Riggs, Vittmann, Stadler, Hays, Lazaridis, Schiavo) et Ritner 1993. L’étymologie « sortie de la voix » pour prt-ḫrw est retirée (en V3.3 : forme savante « sortie à la voix », Herbin 2019).'],
    ['C01 à C06 : « pas de bibliographie »', 'Bibliographie de départ vérifiée pour C01 à C07, avec une mise en garde par référence (partie 17).'],
    ['Bibliographie de travail', 'Titres complets, éditeurs scientifiques, collections et DOI ajoutés ou corrigés (partie 21) ; Miniaci 2014 est éditeur (« a cura di ») du volume.']
  ]),
  H2('Ce qui n’a pas pu être vérifié en V3.2'),
  B('Brunton 1928 (_Qau and Badari II_) : le registre des tombes occupe les planches I à LXIX ; la planche LXIII annoncée pour la tombe 7695 n’est pas confirmée.'),
  B('Troy 2015 : pagination 403-418 non vérifiée. Regulski 2015 : page de début (299 ou 301) incertaine.'),
  B('Notices introuvables ou inaccessibles en ligne : Le Caire CG 25375, JE 91740, JE 25975 ; Berlin 22573 ; Boston MFA 13.3791, 38.2121, 47.1705 (accès automatisé bloqué) ; Pitt Rivers 1887.27.1. Leyde I 371 : extraits de moteur de recherche seulement. Page d’Emory : accès refusé (403) lors de la seconde vérification ; données reprises de Nyord 2021.'),
  B('Schiavo 2026 (« Ancestor Veneration », UEE, mise en ligne le 14 octobre 2026) : vu et cité, à relire en entier.'),
  H2('Rappel : de la V3.0 à la V3.1'),
  P('La V3.0 a fixé l’architecture encyclopédique (224 pages, 24 fiches, 16 dossiers, 8 dossiers comparatifs) et une rédaction plus fluide. Elle avait été établie sans la bible V2.0, que l’outil de rédaction n’avait pas retrouvée. Cette V3.0 décrivait donc ce qu’il fallait documenter, sans le contenu déjà vérifié.'),
  P('La **V3.1** garde cette architecture et ce style, et la remplit. Elle réintègre le contenu vérifié de la V2.0 (catalogue des 19 objets, historiographie, tombe 7695, divergences, lexique, bibliographie). Elle corrige aussi les points relevés à la relecture et revérifie en ligne les onze sources de la V3.0.'),
  H2('Journal des corrections V3.0 → V3.1'),
  table([3000, W - 3000], [
    ['Point de la V3.0', 'Correction en V3.1'],
    ['« La bible V2.0 n’a pas été retrouvée »', 'Elle existe (52 pages, dépôt du projet). Son contenu est intégré aux parties 03, 04, 13 à 16, 18, 19 et 21.'],
    ['« Les dix champs de connaissance » : 5 lignes', 'Tableau complété : 10 champs, chacun avec sa question directrice, ses fiches et ses dossiers.'],
    ['Concordance : premières phrases tronquées (« Midi », « Silence »…)', 'Chaque planche porte désormais son contenu documentaire (cartouches, légendes, citations, sources) et la suite de ses 4 statuts.'],
    ['Fiches A01 à A24 : « contenu à documenter »', 'Chaque fiche est remplie : inventaire, support, provenance, datation, correspondants, demande, éditions, statut et points ouverts.'],
    ['A12 : « identité à collationner »', 'La notice d’Emory nomme le second rédacteur : **Khuaw**, frère de Nebetitef (titre de la notice : « Letter to the Dead from Merirtyfy and Khuaw »).'],
    ['Henou : « personnage cité dans le litige »', 'Les deux lectures sont rétablies : Henou mort et « dans la même ville » que le père (UCL), ou Henou cherchant à prendre les biens de Chepsi (Miniaci 2016).'],
    ['Hsieh, 2022', 'La page de l’éditeur indique une mise en ligne le 15 novembre 2021 ; la V3.1 citait « Hsieh 2021 ». **Rectifié en V3.2** : « Hsieh 2022 [2021] », d’après la date de copyright.'],
    ['S7 présenté comme le livre de Donnat', 'Le lien Persée renvoie au **compte rendu** du livre par L. Coulon, _Vita Latina_ 191 (2015), p. 218-219.'],
    ['Storyboard test : 014, 028, 038, 080, 112', 'La planche **088** est rétablie : c’est elle qui justifie le titre de l’album.'],
    ['Format de 224 pages', 'Conservé comme gabarit de travail. Il remplace les 128 pages de la V1.0 et de la V2.0 : décision à confirmer par l’auteur et l’éditeur (partie 21).']
  ]),
  H2('Sources revérifiées en ligne le 7 décembre 2026'),
  table([900, 3600, W - 4500], [
    ['Réf.', 'Source', 'Ce qu’elle confirme'],
    ['S1', 'UCL, Digital Egypt, « Letters to the Dead »', 'Environ quinze lettres ; destinataires morts récemment et non ancêtres ; bols, lin, papyrus ; Gardiner et Sethe 1928 ; deux objets au Petrie Museum. Fourchette indiquée : fin de l’Ancien Empire à fin du Nouvel Empire (Troche va jusqu’à la Basse Époque).'],
    ['S2', 'UCL, « Qau tomb 7695 »', 'Tombe à puits, chambre au sud, corps d’un homme ; trois pots devant la tête (soit l’angle nord-est chez Brunton), le bol derrière la tête ; Gardiner et Sethe 1928, 3-5, 17-19, pl. II-IIIA.'],
    ['S3', 'UCL, traduction de la lettre de Chepsi', 'Lettre au père à l’intérieur, à la mère à l’extérieur ; litige sur les biens ; épisode des cailles ; Sobekhotep.'],
    ['S4', 'UCL, « Letter to the dead from Hu »', 'Une veuve écrit pour sa fille ; offrandes invocatoires ; titre de « compagnon unique ».'],
    ['S5', 'Miniaci 2016, ZÄS 143, 88-105 (UCL Discovery, DOI 10.1515/zaes-2016-0007)', 'Tombe non perturbée, un seul défunt masculin ; Sobekhotep passe du mort dangereux au mort négligent ; il serait le défunt de la tombe.'],
    ['S6', 'Troche 2018, UCLA Encyclopedia of Egyptology (mise en ligne le 11 septembre 2018)', 'Nom moderne du corpus ; demandes d’héritage, maladie, fécondité ; de l’Ancien Empire à la Basse Époque ; céramique, figurines, stèles, papyrus, lin ; auteurs et destinataires hommes et femmes ; « quelques dizaines » de lettres.'],
    ['S7', 'Persée : compte rendu de L. Coulon (2015) du livre de S. Donnat Beauquier (2014)', 'Existence et titre exact : _Écrire à ses morts. Enquête sur un usage rituel de l’écrit dans l’Égypte pharaonique_.'],
    ['S8', 'De Gruyter Brill, J. Hsieh, ISBN 9789004472327', 'Titre complet ; auteure Julia Hsieh ; mise en ligne le 15 novembre 2021 (copyright 2022) ; lecture orale des lettres dans la tombe ou la nécropole.'],
    ['S9', 'ARCE, « The Social Contract of the Afterlife »', 'Synthèse grand public : contrat social entre vivants et morts, akh, dimension judiciaire, lecture à voix haute.'],
    ['S10', 'Carlos Museum, 2014.033.001', 'Stèle de Nebetitef, Naga ed-Deir, vers 2118-1980 av. J.-C. ; lettre de sa fille Merirtyfy (guérison) et de son frère Khuaw (protection de sa famille). Lecture du musée ; parentés discutées (partie 04).'],
    ['S11', 'Louvre, E 6134', 'Bol en terre cuite, h. 7,4 cm, diam. 13,7 cm ; Mereri et sa mère Merti ; 2250-2045 av. J.-C. ; non exposé.']
  ], { firstColFill: true })
);

// ----- 01 Intention -----
add(SEC('01', 'INTENTION', 'Un récit qui devient un ouvrage de référence'),
  P('Amani découvre une photographie de son arrière-grand-père à Bangangté. Une question naît : que devons-nous à ceux qui nous ont précédés ? Son cousin Néo lui fait découvrir les lettres aux morts conservées à Londres. Avec Mariam, ils suivent les traces de Chepsi, de la veuve de Hou et d’autres correspondants dont les paroles ont survécu à leur époque.'),
  P('L’enquête se resserre autour de la tombe 7695 de Qaou. Le bol porte deux messages adressés aux parents de Chepsi, alors qu’un seul homme reposait dans la tombe. Plusieurs interprétations sont possibles. Le lecteur découvre comment un archéologue confronte le terrain à l’écriture, et pourquoi une hypothèse bien argumentée ne devient pas pour autant une certitude.'),
  P('De retour au Cameroun, Amani comprend qu’une mémoire familiale peut être vivante sans que l’on puisse en déduire une continuité historique entre les traditions. Le récit s’achève par un geste d’écriture et de transmission, non par une preuve d’intervention des morts.'),
  H2('Synopsis en trois actes'),
  P('**Acte I (chapitre I).** Une photographie dont le nom s’efface ; deux bols au Petrie Museum ; la règle D / H / F. Dès la planche 014 : deux destinataires, un seul corps.'),
  P('**Acte II (chapitres II à V).** Quatre dossiers déploient le corpus. À Qaou, Chepsi rappelle à ses parents l’inhumation de son frère, les dettes payées et les sept cailles offertes à sa mère. À Hou, une veuve défend sa fille. Puis les supports : le lin qui a fondé la discipline en 1914, le rêve de la lettre à Meru, la stèle de Nebetitef, la demande d’enfant de Chicago. Enfin les époux et la fin du corpus, de Berlin à Brooklyn, jusqu’au constat qu’aucune réponse des morts ne nous est parvenue.'),
  P('**Acte III (chapitres VI à VIII).** L’enquête de 1924 à 2018 et trois hypothèses sur l’occupant de la tombe 7695, aucune certifiée. Retour à Bangangté : les Égyptiens écrivaient à des morts récents, pas à des ancêtres lointains ; comparer n’est pas assimiler. Enfin une exposition sourcée, et la dernière phrase : « À nous de garder les noms. »'),
  H2('La promesse faite au lecteur'),
  P('Lire une histoire qui donne un visage aux préoccupations des familles anciennes, puis retrouver les documents qui fondent le récit. L’ouvrage se lit d’un trait ou se consulte par objet, concept, époque, lieu ou question.'),
  H2('Les dix champs de connaissance'),
  table([2300, 3900, W - 6200], [
    ['Champ', 'Question directrice', 'Où dans l’album'],
    ['1. Archéologie', 'Où et comment ces objets ont-ils été trouvés ? Que dit leur contexte ?', 'Ch. VI ; A02, A07, A09 ; T13'],
    ['2. Corpus et catalogue', 'Qu’est-ce qu’une « lettre aux morts » et combien en connaît-on ?', 'Pl. 100 ; A01, A23, A24'],
    ['3. Philologie', 'Comment lire, translittérer, traduire, et que faire d’une lacune ?', 'Pl. 009, 079 ; T02, T14'],
    ['4. Historiographie', 'Qui a étudié ces textes, quand, et comment les lectures ont-elles changé ?', 'Ch. VI ; T16 ; annexes'],
    ['5. Pensée funéraire', 'Que signifient akh, ka, ba, nom, cœur et ombre ?', 'T04 à T07 ; glossaire'],
    ['6. Rites et pratiques', 'Comment écrivait-on, récitait-on et déposait-on une lettre ?', 'Ch. II, V ; T03, T09'],
    ['7. Justice et droit', 'Héritages, litiges, témoins : quel rôle pour un mort « juste de voix » ?', 'Ch. II, III ; T08, T11'],
    ['8. Protection, santé, fécondité', 'Que demandait-on aux morts face à la maladie ou à l’absence d’enfant ?', 'Ch. III, IV ; T12'],
    ['9. Anthropologie comparée', 'Que disent d’autres sociétés africaines de la mémoire des morts, sans postuler de filiation ?', 'Ch. VII ; C01 à C07'],
    ['10. Éthique et patrimoine', 'Provenance, droits des images, consentement des familles : qui peut montrer quoi ?', 'Pl. 052, 087, 094, 106 ; C08']
  ]),
  H2('Thèmes'),
  B('**Le contrat entre vivants et morts** : offrandes et culte contre protection et intervention (bol de Hou ; Troche 2018 ; ARCE).'),
  B('**La justice** : les morts ont leurs tribunaux ; expression clé : « juste de voix » (mꜣꜥ-ḫrw).'),
  B('**L’héritage et la lignée** : champs, biens, enfants à naître.'),
  B('**La matérialité de la parole** : bol, lin, papyrus, pierre, cercueil ; écrire, réciter, déposer.'),
  B('**L’éthique du savoir** : provenance, lacunes, traductions concurrentes, consentement des communautés.'),
  H2('Public et ton'),
  P('Adolescents à partir de 13 ans, adultes, enseignants et amateurs d’égyptologie. Le récit garde son rythme, ses silences et ses scènes intimes. Les développements techniques vont dans les fiches, pour que les échanges entre personnages ne deviennent pas des leçons.')
);

// ----- 02 Architecture -----
add(SEC('02', 'ARCHITECTURE', 'Les 224 pages de l’album'),
  P('Les numéros qui suivent concernent l’album imprimé, non les pages de la présente bible.'),
  table([1300, 1000, W - 2300], [
    ['Pages', 'Volume', 'Contenu'],
    ['1-4', '4', 'Faux-titre ; titre et crédits ; mode de lecture D / H / F et note sur le titre ; repères chronologiques.'],
    ['5-116', '112', 'Bande dessinée : 8 chapitres de 14 planches, 448 cases.'],
    ['117-164', '48', 'Anthologie : 24 fiches de deux pages (A01 à A24).'],
    ['165-196', '32', '16 dossiers thématiques de deux pages (T01 à T16).'],
    ['197-212', '16', '8 dossiers comparatifs de deux pages (C01 à C08).'],
    ['213-224', '12', 'Glossaire, index, catalogue, bibliographie, crédits, note de méthode.'],
    ['Total', '224', 'Format paysage 4:3. Gabarit à confirmer avec l’imprimeur (multiple de 16 : 224 = 14 cahiers).']
  ]),
  H2('Passage du format 128 pages au format 224 pages'),
  table([3000, 2000, W - 5000], [
    ['Bloc', 'V1.0 / V2.0', 'V3.0 à V3.3'],
    ['Pages liminaires', '4', '4'],
    ['Bande dessinée', '112', '112 (inchangée)'],
    ['Pages documentaires', '12 (p. 117-128)', '108 (anthologie, dossiers, comparatif, annexes)'],
    ['Total', '128', '224']
  ]),
  P('Les douze pages documentaires de la V2.0 ne disparaissent pas : leur contenu est redistribué dans les fiches et dossiers (par exemple, la page « L’énigme de la tombe 7695 » devient T13, et « Lin et papyrus » se répartit entre A07, A08, A09 et A14).'),
  H2('Deux parcours complémentaires'),
  P('Le premier suit Amani et Néo de la photographie familiale jusqu’à la dernière lettre. Le second permet de revenir à une inscription, à sa traduction ou à un concept. Les fiches signalent les planches concernées ; les planches renvoient discrètement aux fiches, en marge ou en fin de chapitre.'),
  H2('Navigation dans cette bible'),
  table([1500, W - 1500], [
    ['Partie', 'Contenu'],
    ['00', 'Note de version, corrections, sources revérifiées.'],
    ['01-04', 'Intention, architecture, personnages, méthode et divergences savantes.'],
    ['05-12', 'Les huit chapitres : contenu documentaire et statuts des 112 planches.'],
    ['13-15', 'Anthologie : les 24 fiches documentées, la fiche modèle, les règles du catalogue.'],
    ['16-18', 'Dossiers thématiques, dossiers comparatifs, annexes (glossaire, catalogue, chronologie, index).'],
    ['19-21', 'Direction artistique, chaîne de validation, sources et décisions.']
  ])
);

// ----- 03 Personnages -----
add(SEC('03', 'PERSONNAGES', 'Les voix du récit'),
  H2('Personnages contemporains (fiction, noms provisoires)'),
  table([1900, 2300, W - 4200], [
    ['Personnage', 'Fonction', 'Arc, voix et repères'],
    ['Amani, 16 ans', 'Narratrice, observatrice', 'Elle cherche d’abord une réponse unique et finit par accepter les questions ouvertes. Carnet vert, crayon, dessins en marge. Voix directe et curieuse. Elle corrige ses propres notes (planche 083).'],
    ['Néo, 19 ans', 'Cousin d’Amani, étudiant en histoire à Londres', 'Méthodique : numéros, dates, sources. Il apprend à écouter l’émotion autant que la preuve. Il apporte l’humour (« mettre ses parents en copie », planche 082).'],
    ['Dr Mariam', 'Égyptologue indépendante, guide', 'Elle explique sans confisquer la parole et refuse de combler une lacune par l’invention. À partir du chapitre IV, souvent en visioconférence. Elle n’est pas présentée comme membre d’une institution réelle.'],
    ['Tante Naya', 'Dépositaire de mémoire à Bangangté', 'Elle ne partage que ce qu’elle juge transmissible et rappelle que les usages varient d’une famille à l’autre. Elle pose la question finale (planche 108).']
  ]),
  P('Le nom de l’arrière-grand-père d’Amani n’est jamais montré au lecteur. Âges et noms restent des propositions à raccorder au canon BANA !.'),
  H2('Personnages historiques'),
  P('Aucun portrait antique authentique n’est connu pour ces personnes. Visages et costumes sont des restitutions (H/F). Aucune intention n’est prêtée au-delà du texte.'),
  table([2100, 1600, W - 3700], [
    ['Nom', 'Objet', 'Ce que dit la source ; limites'],
    ['Chepsi (Shepsi)', 'Bol de Qaou', 'Auteur des deux lettres. Il réclame le soutien de ses parents défunts dans un différend sur ses biens. Il a payé l’inhumation de son frère. A-t-il écrit lui-même ou dicté ? On l’ignore.'],
    ['Iinekhenmout (Iinkhenmut)', 'Bol de Qaou', 'Père défunt, destinataire de la lettre intérieure. Selon Chepsi, il lui avait confié ses biens. Inhumé dans la tombe 7695 ? Hypothèse 1, non démontrée.'],
    ['Iy', 'Bol de Qaou', 'Mère défunte, destinataire de la lettre extérieure (souvenir des sept cailles). Lieu d’inhumation inconnu.'],
    ['Sobekhotep', 'Bol de Qaou', 'Frère défunt que Chepsi a ramené d’une autre ville et inhumé. Miniaci (2016) en fait un mort négligent et l’occupant probable de la tombe 7695. Hypothèse. Ne pas le confondre avec le Sobekhotep du bol de Qoubbet el-Hawa.'],
    ['Henou, fils de Sher', 'Bol de Qaou', 'Deux lectures : mort et « dans la même ville » que le père (UCL), ou vivant et cherchant à prendre les biens de Chepsi (Miniaci 2016). Aucun portrait de méchant.'],
    ['Nouaef', 'Bol de Qaou', 'Présent au repas avec le père. Témoin probable selon Miniaci. Rôle obscur.'],
    ['La veuve de Hou', 'Bol de Hou', 'Anonyme. Elle s’adresse à son époux. Ne pas lui inventer de nom présenté comme historique.'],
    ['Nefersefkhi', 'Bol de Hou', 'Époux défunt, « compagnon unique » (smr wꜥty).'],
    ['La fille de la veuve', 'Bol de Hou', 'Anonyme. Son mal n’est pas précisé. Aucun diagnostic, âge ou guérison attestés.'],
    ['Irti et Iy ; Seankhenptah', 'Lin du Caire', 'Expéditeurs et destinataire (Miniaci 2016). Différend d’héritage (Troche 2018). Détails à collationner.'],
    ['Heni ; Meru', 'Papyrus MFA 38.2121', 'Heni écrit à Meru, dont la tombe N 3737 est connue. Titres de Meru d’après Miniaci 2016, tableau 2 : à collationner avant citation.'],
    ['Nebetitef ; Merirtyfy ; Khuaw', 'Stèle d’Emory', 'Nebetitef, née d’Inetkaou. Merirtyfy, une femme : fille ou sœur de Nebetitef (Nyord 2021) ou seconde épouse de Khuaw (Donnat 2014 ; Schiavo 2024). Khuaw : frère (notice ; Nyord) ou veuf (Donnat ; Schiavo) de Nebetitef.'],
    ['Mereri, né de Merti', 'Bol du Louvre', 'Fils défunt de Merti, qui lui écrit (Piankoff et Clère 1934).'],
    ['Iretiru ; Tenehem ; Nes-her ; Hersaiset', 'Papyrus Brooklyn', 'Iretiru écrit à Tenehem, probablement son mari défunt, contre Nes-her, fils de Hersaiset ; Hersaiset, fils de Tenehem, doit lire la lettre (Schiavo 2024).'],
    ['Teti-a ; Teti ; Meniupu', 'Coupe d’Oxford', 'Teti-a, fils de Neni, réclame l’héritage du fugitif Meniupu, enterré par sa mère Teti (Schiavo 2024).'],
    ['Tita ; Khonsou ; Seh', 'Figurines', 'Tita espère un enfantement du ka de Khonsou (Louvre E 8000) ; un vœu de naissance pour Seh (Berlin 14517).'],
    ['Dedi ; Intef ; Imau', 'Bol du Caire CG 25375', 'Dedi écrit au prêtre défunt Intef pour la servante malade Imau.'],
    ['Ankhiry', 'Papyrus de Leyde I 371', 'Épouse défunte, interpellée comme « esprit akh efficace » par son mari veuf, dont le nom n’est pas utilisé ici.'],
    ['Butehamon ; Ikhtay', 'Ostracon Louvre 698', 'Butehamon s’adresse au cercueil de son épouse Ikhtay, « Akhtay » sur la notice du Louvre (ostracon N 698, Deir el-Médineh ?).'],
    ['Savants', 'Historiographie', 'Flinders Petrie, Guy Brunton, Noel Wheeler, Alan Gardiner, Kurt Sethe, Battiscombe Gunn, William K. Simpson, Edward Wente, Sylvie Donnat Beauquier, Gianluca Miniaci, Julia Troche, Julia Hsieh, Rune Nyord. Représentés d’après des photographies autorisées, sans dialogue inventé présenté comme une citation.']
  ]),
  H2('Continuité et jeu des personnages'),
  P('Les personnages parlent à hauteur de leur expérience. Chepsi ne récite pas un traité de droit ; il se souvient des champs et des funérailles de son frère. La mère de Hou exprime son inquiétude sans diagnostic inventé. Amani peut hésiter, se tromper et revenir sur une première impression. Une case muette vaut parfois mieux qu’une explication supplémentaire.')
);

// ----- 04 Méthode -----
add(SEC('04', 'MÉTHODE', 'La vérité des documents et la liberté du récit'),
  table([2500, W - 2500], [
    ['Statut', 'Application'],
    ['D : documenté', 'Élément attesté par une source identifiable : objet, inventaire, nom, passage traduit, donnée de fouille. Vérifier la source avant le bon à tirer.'],
    ['D* : à collationner', 'Information signalée dans la littérature mais pas encore contrôlée sur l’édition de référence. Pas de citation littérale.'],
    ['H : hypothèse ou restitution', 'Lecture savante discutée, scène plausible (paysage, costume, geste) ou image symbolique. Signalée par un cartouche.'],
    ['F : fiction', 'Personnages contemporains, dialogues, scènes inventées.'],
    ['Statuts mixtes', 'D/H, D/F, H/F : la case superpose un fait et sa mise en scène ; séparer les deux dans le lettrage.']
  ]),
  P('Répartition dans le scénario dialogué V1.2 : 220 cases D, 149 F, 54 H, 11 D/H, 7 D/F, 4 D*, 3 H/F (448 cases).'),
  P('Un cartouche visible ou une note de fin de chapitre doit permettre de reconnaître le statut, sans dépendre uniquement de la couleur. Le texte ancien décrit les croyances et les intentions de son auteur : il ne prouve ni l’existence d’un agresseur invisible ni l’efficacité d’une pratique.'),
  H2('Note sur le titre'),
  P('Dans la littérature scientifique, ces textes s’appellent « lettres aux morts » (_Letters to the Dead_, _Briefe an die Toten_). L’UCL et Miniaci (2016) précisent qu’ils s’adressent à des **membres de la famille morts récemment**, non à des figures d’ancêtres. Le titre « Les Lettres aux Ancêtres » est conservé comme choix éditorial ; l’album thématise lui-même cet écart (planche 088) et les pages liminaires l’expliquent.'),
  H2('Divergences savantes à garder visibles'),
  table([2400, 3600, W - 6000], [
    ['Question', 'Lectures en présence', 'Traitement dans l’album'],
    ['Occupant de la tombe 7695', 'Le père (Gardiner et Sethe 1928) ; dépôt dans une tombe ouverte pour un autre défunt (Troche 2018) ; le frère Sobekhotep (Miniaci 2016)', 'Trois hypothèses à égalité de forme (pl. 076 à 083, 105).'],
    ['Henou, fils de Sher', 'Mort, « dans la même ville » que le père (UCL) ; vivant, il convoite les biens (Miniaci 2016)', 'Lectures A et B côte à côte (pl. 023).'],
    ['Une ligne du bol de Qaou', '« Hetepou, fils de Sen » (UCL) ; « mon frère <Sobek>hotep » (émendation de Donnat, que Miniaci qualifie lui-même de _lectio difficilior_ mais retient)', 'Deux lectures côte à côte (pl. 079).'],
    ['Un mot du bol de Qaou (jtḥ)', '« cachot (?) » (UCL), dans la lignée de l’ancienne lecture « prison » ; « forteresse » d’après les attestations récentes (Miniaci 2016)', 'Deux étiquettes (pl. 009).'],
    ['Position des trois pots', '**Résolu en V3.2.** « Devant la tête » (UCL) et « dans l’angle nord-est » (Brunton 1927, p. 37) : même position, la tête étant au nord et le visage tourné vers l’est (fiche de tombe, Miniaci 2016)', 'Dessiner les pots dans l’angle nord-est, devant le visage. Le cartouche de la pl. 073 peut expliquer l’accord des deux sources.'],
    ['Merirtyfy et Khuaw', 'Merirtyfy, une femme : fille ou sœur de Nebetitef (Nyord 2021 ; notice) ; seconde épouse de Khuaw, Nebetitef étant sa première épouse défunte (Donnat 2014 ; Schiavo 2024). Lecture « veuf » de Wente abandonnée', 'Deux étiquettes (pl. 050) ; Khuaw nommé sans lien fixé (pl. 051).'],
    ['Destinataires du support de Chicago', 'Le père seul, la grand-mère étant mentionnée (Gardiner 1930) ; le père et la grand-mère (notice ISAC) ; lettre perdue à la grand-mère (Janák 2003, non lu)', 'Légende : lettre au père, qui mentionne la grand-mère (pl. 053).'],
    ['Nature du papyrus Brooklyn', '**Résolu en V3.3** : lettre d’Iretiru à Tenehem (Jasnow et Vittmann ; Schiavo 2024). Le résumé du musée (« pétition à Amon ») ne correspond pas à l’édition', 'Pl. 069 : Iretiru, Tenehem, lecture par Hersaiset.'],
    ['Genre de documents frontières', 'Oxford : déclaration d’héritage ; Qoubbet el-Hawa : acte juridique ; figurines : vœux ; P. Berlin 10482 : dédicace (Regulski) ; N 698 : lettre (Frandsen) ou lamentation (Donnat)', 'Les présenter comme des « parents » des lettres, pas comme des lettres.'],
    ['Occupant de la tombe 7695 : la piste de Troche', 'Troche 2018 : « An open tomb was perhaps simply an opportunity for the deposition of Letters to the Dead »', 'Citer cette phrase à l’appui de l’hypothèse 2 (T13).'],
    ['Taille du corpus', 'Environ 15 (UCL ; Carlos Museum) ; environ 18 documents (Miniaci 2016) ; 21 lettres sur 19 objets (Donnat 2014, via Troche 2018) ; « quelques dizaines » (résumé de Troche)', '« Une vingtaine, selon la définition » (pl. 100).'],
    ['Datation du bol du Louvre', 'Première Période intermédiaire, 2250-2045 av. J.-C. (Louvre) ; Moyen Empire (Troche)', 'Toujours citer la source d’une date.'],
    ['Fin du corpus', 'Fin du Nouvel Empire (UCL) ; Basse Époque avec le papyrus Brooklyn (Troche 2018 ; ARCE)', 'Planche 069 : Basse Époque, source citée.']
  ]),
  H2('Règle pour les textes anciens'),
  P('Les lignes CITATION du scénario sont des paraphrases françaises rédigées d’après des traductions anglaises publiées. Elles ne seront présentées comme traductions qu’après validation philologique. Les signes authentiques seront reproduits à partir d’un relevé autorisé, avec mention des lacunes et des restitutions. Aucun décor ne doit imiter arbitrairement une inscription.'),
  H2('Les quatre cases D* du scénario'),
  B('Planche 064, cases 1 à 3 : le veuf de Leyde I 371 et les « trois ans » de veuvage ; détails à collationner sur l’édition et sur Troy 2015.'),
  B('Planche 089, case 1 : Textes des Pyramides 213, § 134a (« tu n’es pas parti mort »), cité d’après Troche 2018.')
);

// ----- 05-12 Chapitres -----
const chapNums = ['05', '06', '07', '08', '09', '10', '11', '12'];
chaps.forEach((c, i) => {
  const meta = CHMETA[c.num];
  add(SEC(chapNums[i], `CHAPITRE ${c.num}`, c.titre),
    kv([['Planches', c.plages], ['Lieux', meta.lieu], ['Fonction', meta.fonction], ['Renvois', meta.renvois]]),
    sp());
  const rows = [['Pl.', 'Titre', 'Contenu documentaire et sources', 'Statuts C1-C4']];
  c.pl.forEach(p => rows.push([p.n, p.titre, docContent(p), p.cases.map(x => x.st).join(' ')]));
  add(table([620, 2000, 5718, 1300], rows));
});
add(NOTE('Les citations reprises dans ces tableaux sont des paraphrases à valider. Les cadrages et dialogues complets figurent dans le scénario dialogué V1.2, qui fait référence.'));

// ----- 13-14 Anthologie -----
const fiche = (code, titre, pages, planches, intro, catCodes, extra = []) => {
  const out = [H3(`${code} | ${titre}`), P(`**Pages ${pages}** | planches ${planches}`), P(intro)];
  catCodes.forEach(cc => out.push(catKV(cc), sp()));
  if (extra.length) out.push(kv(extra), sp());
  return out;
};
add(SEC('13', 'ANTHOLOGIE', 'Les lettres, objet par objet (A01 à A12)'),
  P('Chaque fiche occupe deux pages de l’album. Les 24 fiches ne représentent pas 24 lettres : certaines traitent d’un objet, d’autres d’une méthode ou d’un ensemble discuté. Les données proviennent du catalogue de la V2.0, revérifié lorsque la source était en ligne.'),
  fiche('A01', 'Définir une lettre aux morts', '117-118', '003-009, 088, 100',
    '« Letters to the Dead » est une **catégorie moderne**. Gardiner et Sethe l’ont forgée après avoir étudié ensemble, en 1914, une bande de lin inscrite. Le décompte de leur volume de 1928 varie selon les sources : sept lettres chez Troche (2018) ; le lin et huit autres documents, soit neuf, chez Miniaci (2016). Écart non tranché : il dépend de ce que l’on compte (objets, lettres, documents) et doit être collationné sur l’ouvrage. Aucun mot égyptien ne désigne ce corpus, et rien n’indique que les Égyptiens y voyaient un genre distinct (Troche 2018).', [],
    [['Critères', 'Forme épistolaire, contenu (requête d’un vivant à un mort), ou les deux, selon les auteurs.'], ['Effectifs', 'Environ 15 (UCL ; Carlos Museum) ; environ 18 (Miniaci 2016) ; 21 lettres sur 19 objets (Donnat 2014, via Troche 2018). Règle : « une vingtaine, selon la définition ».'], ['Qui écrit ?', 'Hommes et femmes ; les femmes sont présentes dans la majorité des lettres (Troche 2018). Les plus anciens messages de femmes connus en Égypte (UCL).'], ['À qui ?', 'Des morts récents et proches : père, mère, époux ou épouse, fils, maître ou prêtre (UCL ; Miniaci 2016).'], ['À distinguer', 'Appels aux vivants ; lettres aux dieux ; inscriptions de mastabas ; lettre d’Ourmaï (papyrus de Moscou).']]),
  fiche('A02', 'Qaou : l’objet et la tombe', '119-120', '006-014, 071-084',
    'Le bol UC16163 a été trouvé en 1924 par Noel Wheeler, qui fouillait pour Flinders Petrie dans le cimetière sud de Qaou (Miniaci 2016, d’après Brunton 1927). C’est l’une des rares lettres dont le contexte de découverte est connu et non perturbé.', ['CAT-06'],
    [['Tombe 7695', 'Tombe à puits peu profond (environ 3,5 m), chambre au sud, 229 × 53 × 81 cm ; un homme seul, allongé (UCL ; Miniaci 2016).'], ['Position des objets', 'Bol rouge derrière la tête ; trois pots dans l’angle nord-est, c’est-à-dire devant le visage (Brunton 1927, p. 37, cité par Miniaci 2016 ; fiche de tombe). Accord avec l’UCL.'], ['Fermeture', 'Muret de briques crues devant la chambre, « probablement intact (?) » (Miniaci 2016, tableau 3). Registre des tombes : Brunton 1928, pl. I-LXIX ; planche exacte non confirmée.'], ['Henou', 'Pour Miniaci 2016, Henou est « la vraie cause de la plainte » de Chepsi.'], ['Point ouvert', 'Une lettre à deux parents, un seul corps : voir T13 et T14.']]),
  fiche('A03', 'Chepsi à Iinekhenmout (face intérieure)', '121-122', '010-025',
    'Dix colonnes à l’intérieur du bol. Chepsi rappelle à son père qu’il lui avait confié ses biens, évoque le repas où était présent Nouaef, et dénonce le tort que lui fait Henou, fils de Sher. Il demande à son père de juger en sa faveur.', [],
    [['Source', 'Traduction UCL (S3) ; édition Gardiner et Sethe 1928, 3-5, 17-19 ; relecture Miniaci 2016.'], ['Lectures concurrentes', 'Henou mort ou spoliateur ; « Hetepou fils de Sen » ou « mon frère <Sobek>hotep » (partie 04).'], ['Usage', 'Paraphrases du scénario uniquement, en attente d’une traduction française validée.']]),
  fiche('A04', 'Chepsi à Iy (face extérieure)', '123-124', '026-028',
    'Cinq colonnes à l’extérieur du bol. Chepsi rappelle à sa mère les sept cailles qu’il lui avait apportées et lui demande de juger entre lui et Sobekhotep, le frère qu’il a ramené et inhumé à ses frais.', [],
    [['Source', 'Traduction UCL (S3) ; Miniaci 2016.'], ['Interprétation', 'Pour Miniaci, Sobekhotep est le dernier mort de la famille et le vrai destinataire implicite : il serait négligent, non malveillant.'], ['Usage', 'Le « contrat » (pl. 027) est une métaphore savante, pas un terme égyptien.']]),
  fiche('A05', 'La veuve de Hou', '125-126', '029-038',
    'Une veuve anonyme écrit à son époux défunt Nefersefkhi, « compagnon unique », pour protéger leur fille. Elle rappelle qu’elle a assuré les offrandes invocatoires et affirme sa droiture.', ['CAT-04'],
    [['Notions', '« Sœur » et « frère » au sens conjugal ; prt-ḫrw ; mꜣꜥ-ḫrw (« juste de voix ») ; smr wꜥty.'], ['Limite', 'Le mal de la fille n’est pas précisé : aucun diagnostic.']]),
  fiche('A06', 'Dedi à Intef', '127-128', '039-040', 'Dedi écrit au prêtre défunt Intef pour que cesse la maladie de la servante Imau.', ['CAT-10']),
  fiche('A07', 'Naga ed-Deir, N 3500', '129-130', '041, 046', 'Un papyrus de la fin de l’Ancien Empire, trouvé dans le cimetière N 3500 ; la tombe exacte n’est pas identifiable.', ['CAT-02']),
  fiche('A08', 'La lettre sur lin', '131-132', '043-045', 'La bande de lin étudiée à Londres en 1914 par Gardiner et Sethe est le point de départ de la discipline. Seul exemple sur lin : le tissu touchait le corps, ce qui en faisait peut-être un support plus puissant (Troche 2018, hypothèse).', ['CAT-01']),
  fiche('A09', 'Le papyrus à Meru', '133-134', '046-048', 'Heni écrit à Meru, dont la tombe N 3737 est connue. Sur les sept lettres dont le contexte est documenté (Miniaci 2016, tableau 2), le nom du destinataire concorde avec la tombe pour le lin de Seankhenptah, le papyrus à Meru et la stèle de Nebetitef, mais pas pour Qaou. Le texte atteste l’attente d’un rêve (incubation).', ['CAT-05']),
  fiche('A10', 'Nebetitef : la stèle et sa provenance', '135-136', '049, 052', 'Au recto, Nebetitef, née d’Inetkaou, tient le signe ankh et un lotus ; trois formules d’offrande l’accompagnent. Au verso, sept colonnes. L’objet est passé par le marché de l’art : on ne connaît pas son contexte de fouille. Wente l’a copié au Caire en 1958, lors d’une demande d’exportation (Nyord 2021).', ['CAT-07']),
  fiche('A11', 'Nebetitef : la lettre de Merirtyfy', '137-138', '050', 'Merirtyfy, une femme, demande la guérison et évoque un rêve. Wente l’a identifiée en 1975-1976 comme « lettre aux morts égarée ». Elle se dit « aimée » de Nebetitef et promet de « faire vivre son nom » (Nyord 2021, cité par Schiavo 2024).', [],
    [['Parenté', 'Fille ou sœur (Nyord 2021, d’après les mots « aimée » et « faire vivre ton nom ») ou seconde épouse de Khuaw (Donnat 2014 ; Schiavo 2024), Nebetitef pouvant alors être une première épouse irritée par le remariage. Lecture « veuf » de Wente abandonnée.'], ['Étude de référence', 'Nyord 2021, JEA 107, 3-19 ; synthèse dans _Papyrus_ 41/1 (2021).']]),
  fiche('A12', 'Nebetitef : la lettre de Khuaw', '139-140', '051', 'Une seconde colonne, plus courte : Khuaw, frère de Nebetitef, demande sa protection pour sa famille (notice d’Emory, S10).', [],
    [['Correction V3.1', 'La V3.0 indiquait « identité à collationner » ; la notice du musée nomme Khuaw.'], ['État V3.3', 'Khuaw est frère selon le musée et Nyord 2021 ; époux selon Donnat 2014 et Schiavo 2024, le mot zn.t=f pouvant signifier « sa sœur » ou « sa femme ».'], ['Reste à faire', 'Citer le texte d’après la traduction de Nyord 2021 ou de Hsieh 2022 [2021].']])
);
add(SEC('14', 'ANTHOLOGIE', 'Un corpus qui reste ouvert (A13 à A24)'),
  fiche('A13', 'Le support de jarre de Chicago', '141-142', '053-054', 'Un homme écrit à son père défunt pour obtenir la naissance d’un fils et protéger son épouse contre deux servantes. La grand-mère paternelle, « ta mère », est mentionnée : elle doit plaider dans l’au-delà (Gardiner 1930). La notice de l’ISAC en fait une seconde destinataire.', ['CAT-03']),
  fiche('A14', 'Le papyrus à Sedekh', '143-144', '055', 'Une note au verso d’un papyrus funéraire dédie formules et offrandes à Sedekh, fils de Meret-ites, et demande que les dieux accordent une descendance qui héritera des demeures de l’auteur (Grapow 1915). Grapow n’y voyait pas une lettre, Jürgens si ; pour Regulski, c’est une dédicace et la lettre serait le papyrus 10481 (Schiavo 2024).', ['CAT-11']),
  fiche('A15', 'Figurines inscrites', '145-146', '055-056', 'Deux figurines de femmes portant un enfant. Sur celle du Louvre : « offrande au ka de Khonsou : un enfantement pour Tita » (Desroches-Noblecourt 1953, 39). Sur celle de Berlin : le vœu qu’une naissance soit accordée à Seh, adressé au père défunt (notice de Berlin). Ce sont des vœux, pas des lettres : cas frontières (Miniaci 2016).', ['CAT-12', 'CAT-13']),
  fiche('A16', 'Le bol de Berlin', '147-148', '057', 'Un époux anonyme écrit à son épouse défunte, anonyme elle aussi : qu’elle oublie ses griefs pour le bien de leurs enfants (Schiavo 2024). Une petite femme assise est peinte sur le bol, peut-être la destinataire.', ['CAT-08']),
  fiche('A17', 'Le bol du Louvre', '149-150', '058-060', '« Ô Mereri, né de Merti ! » C’est la mère, Merti, qui écrit à son fils mort (Piankoff et Clère 1934). Menacée d’une accusation, elle lui demande d’accuser à son tour la mère de l’accusateur. Le texte est à l’extérieur, l’intérieur étant peint en rouge. Exemple d’anatomie retenu par Troche (2018).', ['CAT-09']),
  fiche('A18', 'La coupe d’Oxford', '151-152', '061', 'Une coupe étroite, un cercueil dessiné sous le texte. Ce n’est pas une lettre mais une déclaration : Teti-a, fils de Neni, rappelle que sa mère Teti a enterré Meniupu, un fugitif, et réclame son héritage (Schiavo 2024).', ['CAT-15']),
  fiche('A19', 'Leyde : le veuf et Ankhiry', '153-154', '063-065', 'Un veuf se plaint auprès de son épouse défunte, « esprit akh efficace », d’un tourment qu’il lui attribue, et rappelle sa conduite d’époux. Troy (2015) en propose une relecture.', ['CAT-16']),
  fiche('A20', 'Le cercueil d’Ikhtay', '155-156', '066-067', 'Butehamon s’adresse au « noble cercueil » de son épouse : l’objet, rituellement chargé, sert de canal (Cooney 2007, cité par Troche 2018). Titre de la notice du Louvre : « Lettre de Boutehamon au cercueil de son épouse Akhtay ».', ['CAT-17']),
  fiche('A21', 'Ahmès-Sapaïr', '157-158', '068', 'Une demande d’aide adressée à un prince défunt et divinisé : cas limite entre lettre aux morts et culte (Barbotin). La notice du Louvre décrit la statue d’Iâhmès, fils aîné du roi, sans mentionner de lettre.', ['CAT-18']),
  fiche('A22', 'Le papyrus de Brooklyn', '159-160', '069', 'La dernière lettre connue, en hiératique anormal. Iretiru écrit à Tenehem, probablement son mari défunt, contre les vols de Nes-her, fils de Hersaiset ; le verso charge Hersaiset, fils de Tenehem, de la réciter devant la tombe (Schiavo 2024, d’après Jasnow et Vittmann).', ['CAT-19']),
  H3('A23 | Autres candidats au corpus'), P('**Pages 161-162** | planches 100 et dossier T15'),
  table([2900, W - 2900], [
    ['Document', 'Raison du débat'],
    ['Bol de Qoubbet el-Hawa, Le Caire JE 91740', 'Offrandes liées à l’inhumation d’un père dans une tombe déjà possédée. Homonymie : le Sobekhotep de ce bol n’est pas celui de Qaou. D*.'],
    ['Lettre à Gef, Boston MFA 13.3791 (Sheikh Farag, tombe 200)', 'Support de jarre cassé, texte incomplet. Simpson (1981) y voit une lettre aux morts au prix de corrections. Miniaci (2016) l’intègre ; Donnat (2014) l’écarte, l’identification reposant sur des émendations ; Troche (2018) la range parmi les cas contestés (Tab. 2).'],
    ['Papyrus de Berlin 10481 (Assiout)', 'Adressé au même Sedekh que P. 10482 ; très lacunaire. Regulski (2015) le rattache au genre.'],
    ['Bol de Moscou, musée Pouchkine 3917b', 'XVIIIe dynastie, acheté à Louxor. On ne sait pas si le destinataire est mort (Gunn 1930 ; Donnat 2014). Miniaci (2016) le liste.'],
    ['Vase à fard de Munich, ÄS 4313', 'XVIIIe dynastie. Même incertitude sur le statut du destinataire.']
  ]), sp(),
  H3('A24 | Table de concordance du corpus'), P('**Pages 163-164** | planches 100 à 105'),
  table([900, 2300, 2200, 2400, 1838], [
    ['Code', 'Objet', 'Inventaire', 'Correspondants', 'Fiche'],
    ...Object.entries(CAT).map(([k, v]) => [k, v[0], v[1], v[5], { 'CAT-01': 'A08', 'CAT-02': 'A07', 'CAT-03': 'A13', 'CAT-04': 'A05', 'CAT-05': 'A09', 'CAT-06': 'A02-A04', 'CAT-07': 'A10-A12', 'CAT-08': 'A16', 'CAT-09': 'A17', 'CAT-10': 'A06', 'CAT-11': 'A14', 'CAT-12': 'A15', 'CAT-13': 'A15', 'CAT-14': 'A23', 'CAT-15': 'A18', 'CAT-16': 'A19', 'CAT-17': 'A20', 'CAT-18': 'A21', 'CAT-19': 'A22' }[k]])
  ]),
  NOTE('Ordre chronologique de Troche (2018), d’après la datation de Donnat Beauquier (2014).'),
  H3('Concordance avec les corpus savants (V3.3)'),
  table([900, 1500, 1700, W - 4100], [
    ['Code', 'Wente 1990', 'Miniaci 2016 (liste)', 'Hsieh 2022 [2021]'],
    ['CAT-01', 'n° 340', '1', 'chap. 5, § 1'], ['CAT-02', 'n° 344', '2', '§ 5'], ['CAT-03', 'n° 345', '5', '§ 3'],
    ['CAT-04', 'n° 348', '7', '§ 6'], ['CAT-05', 'n° 343', '4', '§ 4'], ['CAT-06', 'n° 341-342', '8', '§ 2'],
    ['CAT-07', 'n° 349', '6', '§ 8'], ['CAT-08', 'n° 346', '13', '§ 10'], ['CAT-09', 'n° 347', '9', '§ 9'],
    ['CAT-10', 'n° 350', '10', '§ 11'], ['CAT-11', 'absent', '11', '§ 13 (avec P. 10481)'], ['CAT-12', 'absent', 'absent (n. 29)', 'non trouvé'],
    ['CAT-13', 'absent', 'absent (n. 29)', 'non trouvé'], ['CAT-14', 'absent', '12', '§ 12'], ['CAT-15', 'n° 351', '14', '§ 15'],
    ['CAT-16', 'n° 352', '16', 'textes complémentaires'], ['CAT-17', 'n° 353', '17', 'textes complémentaires'], ['CAT-18', 'absent', 'absent (n. 29)', 'non trouvé'],
    ['CAT-19', 'absent (s’arrête à la XXIe dyn.)', '18', 'textes complémentaires']
  ]),
  P('**Hors catalogue mais comptés ailleurs :** lettre à Gef, MFA 13.3791 (Miniaci ; Hsieh § 7 ; écartée par Donnat, contestée chez Troche, Tab. 2) ; bol de Moscou 3917b (Gardiner et Sethe ; Wente n° 128, hors chapitre ; Miniaci ; Hsieh § 16) ; P. Berlin 10481 (Hsieh) ; support Berlin ÄM 22574 (Gardiner et Sethe ; Hsieh § 10) ; ostracon de Horhotep, Caire JE 49911 (Hsieh § 14).'),
  NOTE('Sources : Miniaci 2016 et Troche 2018 lus en entier ; numéros de Wente d’après l’index de J. Winand ; sections de Hsieh d’après sa table des matières et la base PNM. Gardiner et Sethe 1928 et Donnat 2014 non consultés directement.')
,
  H3('Classement du corpus en quatre catégories (V3.3.1)'),
  P('Ce classement ne tranche pas entre les savants : il indique où chaque document se situe et pourquoi. Le catalogue garde ses 19 entrées ; aucun document n’y est ajouté sans décision éditoriale (partie 21).'),
  table([2200, 3000, W - 5200], [
    ['Catégorie', 'Documents', 'Critère et position des corpus'],
    ['1. Lettres aux morts reconnues', 'CAT-01 à CAT-10, CAT-16', 'Forme épistolaire et destinataire défunt. Retenues par Donnat et Troche (Tab. 1), traduites par Wente et listées par Miniaci (2016). Hsieh range toutefois CAT-16 parmi les textes complémentaires.'],
    ['2. Au catalogue, genre discuté', 'CAT-11 (dédicace ?), CAT-12 et 13 (figurines), CAT-14 (acte juridique), CAT-15 (déclaration), CAT-17 (plainte ou lamentation), CAT-18 (statue), CAT-19 (hiératique anormal)', 'Retenus par Donnat et Troche (Tab. 1). Miniaci exclut les figurines et la statue (2016, n. 29). Hsieh range CAT-17 et 19 parmi les textes complémentaires.'],
    ['3. Hors catalogue, comptés par certains corpus', 'Lettre à Gef, MFA 13.3791 ; bol de Moscou 3917b ; P. Berlin 10481 ; support Berlin ÄM 22574 ; ostracon de Horhotep, Caire JE 49911', 'Gef : Miniaci, Hsieh ; écartée par Donnat (émendations). Moscou : Gardiner et Sethe, Miniaci, Hsieh ; écarté par Donnat (destinataire non établi comme mort). P. 10481 : Hsieh ; « contesté » chez Troche (Tab. 2). ÄM 22574 : Gardiner et Sethe, Hsieh ; n° 11 chez Schiavo. Horhotep : Hsieh seul.'],
    ['4. Hors catalogue, écartés avec justification', 'Vase à fard de Munich, ÄS 4313', 'Écarté par Donnat : rien n’établit que le destinataire soit mort ; « contesté » chez Troche (Tab. 2) ; absent de la liste de Miniaci 2016 et, semble-t-il, de Hsieh.']
  ]),
  NOTE('Sources : rapport de concordance d’après Miniaci 2016 et Troche 2018 lus en entier ; Donnat, Hsieh et Gardiner et Sethe connus par ces citations. La catégorie 1 reflète un large accord, pas une unanimité.')
);

// ----- 15 Fiche modèle -----
add(SEC('15', 'ANTHOLOGIE', 'La fiche scientifique de référence'),
  P('Exemple de préparation : A03, Chepsi à son père. Ce modèle n’est pas encore une édition du texte.'),
  kv([
    ['Identification', 'UC16163, bol de Qaou, face intérieure. Petrie Museum, UCL. Sources : S2, S3, S5.'],
    ['Contexte', 'Tombe 7695 ; découverte en 1924 (Wheeler, fouilles Petrie) ; bol derrière la tête ; pots dans l’angle nord-est, devant le visage.'],
    ['Image et fac-similé', 'Photographies des deux faces, relevé de l’inscription, échelle (diam. 19,5 cm), orientation, crédit, licence.'],
    ['Texte', 'Transcription hiéroglyphique alignée par colonnes (10), translittération, lacunes et signes incertains. À collationner sur Gardiner et Sethe 1928, pl. II-IIIA.'],
    ['Traduction française', 'À établir ou à autoriser, avec nom du traducteur et version. Ne pas substituer les paraphrases du scénario.'],
    ['Commentaire', 'Attribution des biens, dette et service funéraire ; rôle de Henou ; émendation de Donnat ; lecture de Miniaci.'],
    ['Renvois', 'Planches 010 à 025 ; A02, A04 ; T10, T13, T14.'],
    ['Validation', 'Philologue, date de collation, relecteur archéologique, statut des droits.']
  ]),
  H2('Organisation des deux pages'),
  P('Première page : identité de l’objet, photographie, contexte de découverte et fac-similé. Seconde page : texte, traduction, commentaire et renvois. Pour une longue lettre, privilégier une typographie lisible ; le gabarit n’impose pas d’inventer les parties manquantes.'),
  H2('Tenir un catalogue scientifique'),
  P('Distinguer l’objet matériel de chaque unité textuelle : un bol peut porter deux lettres, une stèle plusieurs messages. Consigner les alias bibliographiques, l’état de conservation, la provenance certaine ou supposée, la période, le support, les correspondants, le motif et la définition du genre. Comparer les listes de Gardiner et Sethe, Donnat, Miniaci, Troche et Hsieh avant d’arrêter le nombre de lettres.')
);

// ----- 16 Dossiers thématiques -----
const dossier = (code, titre, pages, paras, sources) => [H3(`${code} | ${titre}`), P(`**Pages ${pages}**`), ...paras.map(x => typeof x === 'string' ? P(x) : x), NOTE('Sources : ' + sources)];
add(SEC('16', 'DOSSIERS', 'La pensée funéraire, les rites et le droit'),
  P('Chaque dossier prévoit un texte de synthèse, une illustration sourcée, un encadré « Ce que nous savons / ce qui reste discuté », une définition et un renvoi au corpus. Les synthèses ci-dessous sont des bases de rédaction.'),
  dossier('T01', 'Le Nil et les nécropoles', '165-166', [
    table([2300, W - 2300], [
      ['Lieu', 'Ce qu’on y situe'],
      ['Qaou (Antaeopolis)', 'Tjebu, capitale du 10e nome de Haute-Égypte, rive est, à environ 45 km au sud d’Assiout ; nécropole de la Première Période intermédiaire particulièrement riche (Grajetzki 2012). Cimetière sud ; tombe 7695.'],
      ['Hou (Diospolis Parva)', 'Hiw, rive ouest, à environ 50 km au sud d’Abydos ; fouillée par Petrie en 1898-1899 (Hikade 2010). Cimetière Y ; bol UC16244.'],
      ['Saqqara', 'Nécropole memphite ; mastaba de Seankhenptah (lin) ; bol CG 25375.'],
      ['Naga ed-Deir', 'Rive est, à environ 20 km au nord d’Abydos ; fouilles Reisner de 1901-1904 (Vanthuyne 2023, BIFAO 123). Cimetières N 3500 et N 3737 ; stèle de Nebetitef selon Emory.'],
      ['Assiout', 'Tombe de Sedekh, mentionnée par P. Berlin 10482, non localisée.'],
      ['Qoubbet el-Hawa (Assouan)', 'Tombes rupestres ; tombe 30b.'],
      ['Deir el-Médineh', 'Village des bâtisseurs des tombes royales, « Place de Vérité » ; occupé de Thoutmosis Ier à Ramsès XI (Toivari-Viitala 2011). Ostracon Louvre N 698.']
    ]),
    'Distinguer le lieu de découverte du lieu de conservation : Londres, Paris, Berlin, Boston, Chicago, Oxford, Leyde, New York, Atlanta, Le Caire.'
  ], 'Grajetzki 2012 ; Hikade 2010 ; Toivari-Viitala 2011 ; Vanthuyne 2023 ; Miniaci 2016 ; Troche 2018 ; notices des musées.'),
  dossier('T02', 'Apprendre à lire le hiératique', '167-168', [
    'Le hiératique est l’écriture cursive dérivée des hiéroglyphes, tracée à l’encre au calame. La plupart des lettres sont en hiératique, en spirale ou en colonnes sur les bols ; les figurines portent des hiéroglyphes ; le papyrus de Brooklyn est en hiératique anormal, forme tardive de Haute-Égypte (Troche 2018).',
    'Chaîne de lecture : signe, transcription hiéroglyphique, translittération (ꜣ, ꜥ, ḥ, ḫ, š…), traduction. Une lacune se note […] ; une lecture incertaine (?). Exercice : le mot de Qaou lu « cachot (?) » ou « forteresse ».'
  ], 'Troche 2018 ; UCL ; Miniaci 2016.'),
  dossier('T03', 'Écrire à un mort', '169-170', [
    table([2300, W - 2300], [
      ['Composante', 'Exemple du bol du Louvre (paraphrase d’après Troche 2018)'],
      ['1. Adresse', '« Ô Mereri, né de Merti ! »'],
      ['2. Salutation', '« Osiris-Khentyimentyou te donne des millions d’années… »'],
      ['3. Exposé du problème', '« Il m’a dit : je t’accuserai, toi et tes enfants. »'],
      ['4. Requête', '« Porte plainte contre cela ! Car tu es au lieu de la justification. »']
    ]),
    'Ces composantes sont plus ou moins présentes : un air de famille, pas un formulaire. Deux situations poussent à écrire : un mal attribué à une cause surnaturelle, ou un problème ordinaire pour lequel le mort est jugé compétent (Troche 2018).'
  ], 'Troche 2018 ; Piankoff et Clère 1934.'),
  dossier('T04', 'Akh : le défunt efficace', '171-172', [
    'L’akh (ꜣḫ) n’est pas une composante de la personne comme le ka ou le ba : c’est un **statut que l’on devient** après la mort, par les rites, celui du défunt transfiguré et efficace (Janák 2013). Le même mot peut qualifier des vivants qui agissent efficacement. Ce n’est ni un « fantôme » ni une « âme ».',
    'Plusieurs lettres interpellent le mort comme akh : support de Chicago, bol de Hou, stèle de Nebetitef, papyrus de Berlin 10482, papyrus de Leyde (Troche 2018). Les morts restent membres actifs du réseau social.',
    'Textes des Pyramides 213, § 134a : « tu n’es pas parti mort, tu es parti vivant » (paraphrase française d’après la traduction de Piankoff, mise à jour sur pyramidtextsonline). Le culte rendu à certains défunts devenus akh est étudié par Demarée 1983 (stèles « akh iqer en Rê », non lues) et Schiavo 2026.'
  ], 'Janák 2013 ; Troche 2018 ; Schiavo 2026.'),
  dossier('T05', 'Ka et ba', '173-174', [
    'Le ka (kꜣ) est lié aux aliments (kꜣw) et au culte d’offrandes ; il peut presque se substituer au nom (Vittmann 2013). Sa définition reste débattue : « double » chez Bolshakov (1997), « force vitale » dans la tradition de Frankfort (1948), selon la synthèse de Riggs 2010. La bible n’en retient aucune comme vérité unique.',
    'Le ba (bꜣ) est la capacité de la personne à se manifester et à se déplacer ; il est souvent figuré en oiseau à tête humaine. Janák 2016 souligne que la traduction par « âme » est trompeuse.'
  ], 'Riggs 2010 ; Vittmann 2013 ; Janák 2016.'),
  dossier('T06', 'Le nom, le cœur et l’ombre', '175-176', [
    'Le nom (rn) porte l’identité : on vit tant que son nom est prononcé (Vittmann 2013). Cette idée fait écho à la phrase finale de l’album, sans assimiler l’usage égyptien à une pratique contemporaine.',
    'Le cœur (jb, ḥꜣtj) est le siège de la pensée et de la volonté ; c’est lui qu’on pèse au jugement des morts, face à la Maât (Riggs 2010 ; Stadler 2008). L’ombre (šwt) est une autre composante, peu documentée dans les sources consultées : ne pas lui prêter de rôle précis.'
  ], 'Vittmann 2013 ; Riggs 2010 ; Stadler 2008.'),
  dossier('T07', 'Heka et la parole', '177-178', [
    'Heka (ḥkꜣ) désigne la puissance rituelle de la parole et de l’écrit ; Ritner 1993 en a fait l’étude de référence. Traduire par « magie » seulement avec une mise en garde : le mot français porte une idée de tromperie ou de marginalité qui ne correspond pas à l’usage égyptien.',
    'Les lettres étaient probablement récitées avant d’être déposées (Baines 1991 ; Verhoeven 2003, cités par Troche 2018) ; Hsieh 2022 [2021] relève des indices oraux dans leur langue. Le papyrus Brooklyn ordonne de réciter le texte devant la tombe. Le lien direct entre heka et chaque lettre reste à démontrer au cas par cas.'
  ], 'Ritner 1993 ; Troche 2018 ; Hsieh 2022 [2021].'),
  dossier('T08', 'Maât et justification', '179-180', [
    'Maât (mꜣꜥt) : l’ordre juste du monde, opposé à isfet, le désordre (Lazaridis 2024). mꜣꜥ-ḫrw, « juste de voix », désigne le défunt justifié à l’issue des rites et du jugement (Hays 2010 ; Stadler 2008).',
    'La veuve de Hou affirme la justesse de sa voix ; l’auteur du bol du Louvre rappelle au mort qu’il est « au lieu de la justification ». Distinguer le jugement funéraire du litige familial. Le sortilège 38 des Textes des Sarcophages met en scène un père défunt jaloux qui menace son fils, d’après Willems (Schiavo 2026) : les morts peuvent aussi être une menace.'
  ], 'Lazaridis 2024 ; Hays 2010 ; Stadler 2008 ; Schiavo 2026.'),
  dossier('T09', 'Offrandes et libations', '181-182', [
    'La formule d’offrande (« offrande que donne le roi… ») et l’offrande invocatoire (prt-ḫrw : « voice offerings » chez Troche 2018 ; littéralement « sortie à la voix » chez Herbin 2019, 182) assurent pain, bière et viande au défunt. Le bol lui-même est une offrande ; on suppose qu’il contenait eau, bière ou nourriture, mais aucune analyse ne l’a confirmé (Troche 2018). Les sept cailles de Chepsi sont un don rappelé, pas une offrande funéraire.'
  ], 'Troche 2018 ; UCL.'),
  dossier('T10', 'Obligations et réciprocité', '183-184', [
    'Les vivants assurent le culte ; en retour, le mort protège et intervient. ARCE parle de « contrat social de l’au-delà ». C’est une lecture savante, utile mais moderne : ne pas en faire une règle universelle ni un terme égyptien. Les « appels aux vivants » montrent la relation inverse : le mort demande aux passants de réciter une offrande (Shubert 2007, 192 textes, cité par Schiavo 2026).'
  ], 'ARCE ; Troche 2018 ; Schiavo 2026.'),
  dossier('T11', 'Héritage et arbitrage', '185-186', [
    'Héritage et biens : bol de Qaou (intérieur), lin du Caire, coupe d’Oxford, papyrus Brooklyn. Le mort est sollicité parce qu’il est à l’origine de l’héritage (Troche 2018). Ne pas généraliser ces cas à tout le droit égyptien.',
    'Le fils aîné hérite et doit enterrer son père, sur le modèle d’Horus et d’Osiris ; une loi plus tardive dit « The property is given to the one who buries ». L’acte jmt-pr transmet des biens, mais sa nature exacte (vente, transfert de droits ou testament) est discutée (Lippert 2013). La coupe d’Oxford illustre ce lien entre sépulture et héritage.'
  ], 'Troche 2018 ; Miniaci 2016 ; Lippert 2013 ; Schiavo 2024.'),
  dossier('T12', 'Protection, fécondité et rêves', '187-188', [
    'Protection et maladie : bol de Hou, bol du Caire, N 3500, papyrus à Meru, stèle de Nebetitef, bol de Berlin, bol du Louvre, Leyde, Ahmès-Sapaïr. Fécondité : Chicago, Berlin 10482, figurines du Louvre et de Berlin. La lettre à Meru et la stèle de Nebetitef attestent l’attente d’un rêve (incubation). Le résultat de ces demandes nous est inconnu.'
  ], 'Troche 2018 ; notice d’Emory.'),
  dossier('T13', 'La tombe 7695', '189-190', [
    'Puits d’environ 3,5 m, chambre au sud (229 × 53 × 81 cm), un homme seul ; bol derrière la tête ; trois pots dans l’angle nord-est, devant le visage ; muret de briques « probablement intact (?) ». Tombe non perturbée (Miniaci 2016). La lettre s’adresse au père et à la mère : on attendrait deux défunts.',
    table([2400, 2000, W - 4400], [
      ['Hypothèse', 'Auteur', 'Argument et limite'],
      ['Le père', 'Gardiner et Sethe 1928', 'Le bol est déposé chez le premier destinataire. Limite : la mère n’est pas là.'],
      ['La tombe ouverte', 'Troche 2018', 'Le bol a été glissé dans une tombe ouverte pour un autre enterrement : « An open tomb was perhaps simply an opportunity for the deposition of Letters to the Dead » (Troche 2018). Limite : non démontrable.'],
      ['Le frère Sobekhotep', 'Miniaci 2016', 'Relecture philologique : Sobekhotep, dernier mort, est le vrai destinataire implicite. Limite : repose sur une émendation.']
    ])
  ], 'UCL (S2) ; Miniaci 2016 ; Troche 2018 ; Brunton 1927.'),
  dossier('T14', 'Lire et relire Qaou', '191-192', [
    'Une même inscription, trois générations de lectures : Gardiner et Sethe (1928), la traduction de l’UCL, la relecture de Miniaci (2016) avec l’émendation de Donnat. Encadré « Qu’est-ce qu’une émendation ? » : corriger un texte jugé fautif, et l’assumer comme hypothèse. Voir le tableau des divergences (partie 04).'
  ], 'S3 ; S5.'),
  dossier('T15', 'Supports et chronologie', '193-194', [
    'Céramique (le plus fréquent, souvent un bol rouge), lin (un seul exemple), papyrus (cinq), pierre (stèle, ostracon), figurines et statue. Le texte est en général à l’intérieur du bol ; exceptions : Oxford, Louvre, Qaou (Troche 2018).',
    table([3400, 1200, W - 4600], [
      ['Période', 'Objets', 'Exemples'],
      ['Fin de l’Ancien Empire', '2', 'Lin du Caire ; N 3500'],
      ['Première Période intermédiaire', '6', 'Le pic : hypothèse de Donnat, recul de la centralité royale dans le domaine funéraire'],
      ['Moyen Empire', '6', 'Dont les figurines et Qoubbet el-Hawa'],
      ['Deuxième Période intermédiaire et Nouvel Empire', '4', 'Oxford, Leyde, ostracon Louvre 698, Ahmès-Sapaïr'],
      ['Troisième Période intermédiaire', '0', 'Aucun objet'],
      ['Basse Époque', '1', 'Papyrus Brooklyn 37.1799 E']
    ]),
    NOTE('Les dates absolues varient selon les chronologies : toujours citer la source. Chronologie de travail : Première Période intermédiaire vers 2160-2055, Moyen Empire vers 2055-1650 av. J.-C. (Shaw 2003, d’après le tableau de l’Egypt Exploration Society, livre non lu) ; variante : Hornung, Krauss et Warburton 2006.')
  ], 'Troche 2018, d’après Donnat 2014.'),
  dossier('T16', 'De la mémoire à l’histoire', '195-196', [
    'Les archéologues conservent les noms par l’inventaire et la publication ; les familles par la parole et les objets. Les deux mémoires ont leurs règles et leurs silences. Planche 110 : le mur des noms anciens, et la ligne pour ceux dont le nom ne nous est pas parvenu, ouvriers de 1924 compris.',
    'À Qaou, le rapport de Brunton ne nomme qu’un seul Égyptien, le chef d’équipe (reïs) Ali es-Suefi ; les noms des ouvriers qui ont dégagé la tombe 7695 ne sont pas connus (Horn 2024). Beaucoup d’ouvriers qualifiés venaient de Quft, formés par Petrie à Coptos en 1893-1894 (Sheppard 2021).'
  ], 'Horn 2024 ; Sheppard 2021 ; scénario, chapitre VIII ; protocole de la partie 17.')
);

// ----- Bibliographie anthropologique vérifiée par agent (V3.2) -----
const ANTH = [
  ['C01', 'Bamiléké et Grassfields', [
    'Warnier, J.-P., 2007. _The Pot-King: The Body and Technologies of Power_. Leyde, Brill (African Social Studies Series 17). ISBN 978-90-04-15217-5. Le roi de Mankon comme « contenant » de la substance des ancêtres.',
    'Malaquais, D., 2002. _Architecture, pouvoir et dissidence au Cameroun_. Paris, Karthala. La chefferie de Bandjoun.',
    'Hurault, J., 1962. _La structure sociale des Bamiléké_. Paris/La Haye, Mouton. Lignage, succession, hiérarchie des chefferies.',
    'Tardits, C., 1960. _Contribution à l’étude des populations bamiléké de l’Ouest Cameroun_. Paris, Berger-Levrault. Parenté, héritage, place de l’héritier qui conserve les crânes.',
    'Pradelles de Latour Dejean, Ch.-H., 1979. « Les sacrifices faits aux ancêtres chez les Bangwa ». _Systèmes de pensée en Afrique noire_ 4, 131-138. DOI 10.4000/span.448.',
    'Noubactep, Ch. et H. Tchekote, 2024. « La pratique du ŋdon et ses incidences sociospatiales chez les Bamiléké (Ouest-Cameroun) : une analyse à partir du cas de Bangangté ». _Annales de géographie_ 2024/2 (lu par citations de l’OSAR 2024).',
    'Kuipou, R., 2015. « Le culte des crânes chez les Bamiléké de l’ouest du Cameroun ». _Communications_ 97, 93-105 (lu par citations).',
    'Beuvier, F., 2014. _Danser les funérailles. Associations et lieux de pouvoir au Cameroun_. Paris, Éditions de l’EHESS. Funérailles contemporaines, argent et pouvoir.'
  ], 'Mankon et Bandjoun ne sont pas Bangangté ; aucune monographie propre au Ndé n’a été trouvée. Hurault et Tardits écrivent pendant la guerre de décolonisation. Éviter la figuration du culte des crânes et le mot « culte » sans précaution.'],
  ['C02', 'Aire kongo', [
    'MacGaffey, W., 1986. _Religion and Society in Central Africa: The BaKongo of Lower Zaire_. Chicago, University of Chicago Press.',
    'MacGaffey, W., 2000. _Kongo Political Culture: The Conceptual Challenge of the Particular_. Bloomington, Indiana University Press. Textes écrits en kikongo par des Kongo en 1914-1916.',
    'MacGaffey, W., 1972. « Comparative Analysis of Central African Religions ». _Africa_ 42 (1), 21-31. DOI 10.2307/1159528. Les catégories anglaises faussent les concepts africains.',
    'Thornton, J. K., 1984. « The Development of an African Catholic Church in the Kingdom of Kongo, 1491-1750 ». _Journal of African History_ 25 (2), 147-167.',
    'Thompson, R. F. et J. Cornet, 1981. _The Four Moments of the Sun: Kongo Art in Two Worlds_. Washington, National Gallery of Art.'
  ], 'Le Bas-Zaïre des années 1960-1980 n’est pas « tout le Kongo ». Les textes de 1914-1916 ont été commandés par un missionnaire. Thompson et Cornet proposent une lecture globalisante, à croiser avec MacGaffey.'],
  ['C03', 'Akan', [
    'Rattray, R. S., 1923. _Ashanti_. Oxford, Clarendon Press.',
    'Rattray, R. S., 1927. _Religion and Art in Ashanti_. Oxford, Clarendon Press.',
    'McCaskie, T. C., 1983. « R. S. Rattray and the Construction of Asante History: An Appraisal ». _History in Africa_ 10, 187-206. DOI 10.2307/3171695.',
    'Sarpong, P. K., 1971. _The Sacred Stools of the Akan_. Tema, Ghana Publishing Corporation. Auteur akan ; sièges ancestraux.',
    'Wiredu, K., 1996. _Cultural Universals and Particulars: An African Perspective_. Bloomington, Indiana University Press.',
    'Gyekye, K., 1987. _An Essay on African Philosophical Thought: The Akan Conceptual Scheme_. Cambridge, Cambridge University Press.'
  ], 'Rattray est un ethnographe colonial : le lire avec McCaskie. Présenter les deux positions du débat Gyekye-Wiredu sur la personne. Lieu d’édition de Sarpong variable (Tema ou Accra).'],
  ['C04', 'Yoruba : egungun', [
    'Drewal, H. J., 1978. « The Arts of Egungun among Yoruba Peoples ». _African Arts_ 11 (3), 18-19 et 97-98.',
    'Lawal, B., 1977. « The Living Dead: Art and Immortality among the Yoruba of Nigeria ». _Africa_ 47 (1), 50-61. DOI 10.2307/1159194.',
    'Drewal, M. T., 1992. _Yoruba Ritual: Performers, Play, Agency_. Bloomington, Indiana University Press.',
    'Akande, A. O., 2019. « Ará Òrun Kìn-ìn Kin-in: Òyó-Yorùbá Egúngún Masquerade in Communion and Maintenance of Ontological Balance ». _Genealogy_ 3 (1), 7. DOI 10.3390/genealogy3010007.',
    'Willis, J. T., 2018. _Masquerading Politics: Kinship, Gender, and Ethnicity in a Yoruba Town_. Bloomington, Indiana University Press.'
  ], 'Les chercheurs débattent du statut des egungun (ancêtres ou orisa). Certaines dimensions sont réservées aux initiés : ne pas « démasquer ».'],
  ['C05', 'Dogon', [
    'van Beek, W. E. A., 1991. « Dogon Restudied: A Field Evaluation of the Work of Marcel Griaule ». _Current Anthropology_ 32 (2), 139-167. DOI 10.1086/203932.',
    'van Beek, W. E. A., 2004. « Haunting Griaule: Experiences from the Restudy of the Dogon ». _History in Africa_ 31, 43-68. DOI 10.1017/S0361541300003399.',
    'van Beek, W. E. A., 2018. « Matter in Motion: A Dogon Kanaga Mask ». _Religions_ 9 (9), 264.',
    'Griaule, M., 1938. _Masques dogons_. Paris, Institut d’ethnologie (Travaux et mémoires 33).',
    'van Beek, W. E. A. et H. M. Leyten, 2023. « Death and its Masks ». In _Masquerades in African Society_, Boydell & Brewer, chap. 5. DOI 10.1017/9781805430957.006.'
  ], 'L’image courante des Dogon est fortement « griaulienne » ; la cosmologie publiée par Griaule n’a pas été confirmée sur le terrain par van Beek. Le dama et le sigi comportent des parts réservées.'],
  ['C06', 'Nubie ancienne', [
    'Bonnet, Ch. (dir.), 1990. _Kerma, royaume de Nubie : l’Antiquité africaine au temps des pharaons_. Genève (catalogue d’exposition).',
    'Reisner, G. A., 1923. _Excavations at Kerma_, parties I-V. Cambridge (Mass.), Peabody Museum (Harvard African Studies V-VI).',
    'Minor, E., 2018. « Decolonizing Reisner: A Case Study of a Classic Kerma Female Burial… ». In M. Honegger (éd.), _Nubian Archaeology in the XXIst Century_, Louvain, Peeters, 251-262.',
    'Lemos, R., 2022. « Can We Decolonize the Ancient Past? Bridging Postcolonial and Decolonial Theory in Sudanese and Nubian Archaeology ». _Cambridge Archaeological Journal_ 33 (1), 19-37.',
    'Smith, S. T., 2003. _Wretched Kush: Ethnic Identities and Boundaries in Egypt’s Nubian Empire_. Londres, Routledge.',
    'Buzon, M. R., S. T. Smith et A. Simonetti, 2016. « Entanglement and the Formation of the Ancient Nubian Napatan State ». _American Anthropologist_ 118 (2). DOI 10.1111/aman.12524.'
  ], 'Reisner porte des interprétations racialisantes : le lire avec Minor. La référence Minor 2018 n’a été vue qu’à travers une citation savante. Parler d’« enchevêtrement » plutôt que de filiation.'],
  ['C07', 'Égypte moderne et comparaison', [
    'el-Leithy, H., 2003. « Letters to the Dead in Ancient and Modern Egypt ». In Z. Hawass et L. Pinch Brock (éd.), _Egyptology at the Dawn of the Twenty-first Century_, Le Caire, AUC Press, 304-313. Lettres modernes déposées au mausolée de l’imam al-Shafi‘i.',
    'el-Leithy, H. (« Hisham Al Leithi »), _Messages to the Dead in Ancient Egypt_. Bibliotheca Alexandrina, Writing and Scripts Center (année non indiquée).',
    'ʻUways, S., 1965. _Min malāmiḥ al-mujtamaʻ al-Miṣrī al-muʻāṣir : ẓāhirat irsāl al-rasāʼil ilā ḍarīḥ al-Imām al-Shāfiʻī_. Le Caire, al-Markaz al-Qawmī lil-Buḥūth al-Ijtimāʻīya wa-al-Jināʼīya. Étude sociologique fondatrice, avec fac-similés.',
    'Troche, J., 2018. « Letters to the Dead » (voir partie 21).',
    'ICOM, 2026. _Code of Ethics for Museums_, adopté par la 41e Assemblée générale le 25 juin 2026, Paris.',
    'UNESCO, 2003. Convention pour la sauvegarde du patrimoine culturel immatériel.',
    'FAO, 2016. _Le consentement préalable, donné librement et en connaissance de cause_. Rome, FAO.'
  ], 'Volume d’el-Leithy 2003 : I selon Troche, II selon une autre source ; à vérifier sur l’ouvrage. Une ressemblance de forme entre lettres anciennes et modernes ne prouve pas une continuité.']
];

// ----- 17 Anthropologie -----
add(SEC('17', 'ANTHROPOLOGIE', 'Les mémoires africaines en dialogue'),
  P('La comparaison part d’une question commune, et non d’une origine supposée. Les communautés étudiées ne forment pas des ensembles homogènes. Pratiques, sens et conditions d’accès aux connaissances sont décrits avec des interlocuteurs et des sources propres à chaque contexte.'),
  table([800, 1100, 2400, W - 4300], [
    ['Code', 'Pages', 'Aire / thème', 'Questions de recherche et garde-fous'],
    ['C01', '197-198', 'Bangangté et traditions bamiléké', 'Lignage, mémoire des noms, lieux familiaux. Témoignages autorisés seulement ; consentement écrit ; relecture par un interlocuteur de la région. Aucun geste réservé.'],
    ['C02', '199-200', 'Aires kongo', 'Relations entre vivants et ancêtres ; vocabulaire local ; diversité des pratiques.'],
    ['C03', '201-202', 'Akan', 'Libations et mémoire ; contexte social ; variations locales.'],
    ['C04', '203-204', 'Yoruba', 'Traditions egungun et continuité familiale ; distinguer représentation, culte et institution.'],
    ['C05', '205-206', 'Dogon', 'Mémoire funéraire et transmission ; confronter les travaux ethnographiques classiques et leurs critiques.'],
    ['C06', '207-208', 'Nubie ancienne', 'Archéologie funéraire replacée dans sa chronologie propre.'],
    ['C07', '209-210', 'Comparer sans confondre', 'Tableau des ressemblances et des différences ; une analogie ne prouve pas une filiation. Égypte moderne : el-Leithy 2003 ; ʻUways 1965 (lettres à l’imam al-Shafi‘i).'],
    ['C08', '211-212', 'Éthique de la transmission', 'Consentement, droit de ne pas divulguer, protection des noms, validation des images et témoignages.']
  ]),
  H2('Lien avec le récit'),
  B('Planche 087 : un lieu montré de loin et flou, seulement avec l’accord de la famille ; sinon, décor inventé.'),
  B('Planche 093 : Amani raye « même origine » ; comparer, c’est mesurer les différences.'),
  B('Planche 094 : Naya refuse qu’un lieu soit dessiné ; le refus est respecté et montré.'),
  B('Planche 096 : la lettre d’Amani est un exercice de mémoire, ni rite ni demande.'),
  H2('Protocole d’enquête'),
  P('Pour chaque dossier : localiser et dater les sources, expliquer les termes dans leur langue, distinguer observation, témoignage et interprétation, faire relire par un spécialiste ou un interlocuteur habilité. Les pratiques réservées ne sont ni décrites ni illustrées sans autorisation explicite. Aucun nom familial sensible n’est publié par défaut.'),
  H2('Contenus sourcés pour la rédaction (V3.3)'),
  P('Chaque fait ci-dessous vient d’un texte lu par un agent ; les points les plus sensibles (C01, C08) ont été recontrôlés dans les fichiers. Les comparaisons sont typologiques : aucune ne suppose une filiation avec l’Égypte.'),
  table([800, W - 800], [
    ['Code', 'Faits utilisables et sources'],
    ['C01', 'Chez les Bangwa, tout défunt devient ancêtre si, un an après sa mort, son successeur détache le crâne, l’enduit d’huile de palme et de kaolin et l’enterre ; on sacrifie aux ancêtres en cas de malheur, après consultation d’un devin qui interroge une mygale ; ndu désigne la malédiction, et la plus forte vient des ancêtres du grand-père maternel (Pradelles de Latour 1979). À Bangangté même, le successeur a autorité sur la case des crânes et peut être contraint de revenir y résider (Noubactep et Tchekote 2024, cités par l’OSAR 2024). Les crânes sont exhumés « dans la stricte intimité familiale » (BBC Afrique 2016, citée par l’OSAR 2024). Ressemblance : le recours au mort familial en cas de malheur. Différence : l’objet du culte est le crâne, non un écrit.'],
    ['C02', 'Sources de seconde main seulement (Fenn 1985, qui cite MacGaffey et Thompson) : tombes ornées d’objets ayant appartenu au mort. Termes bakulu, nsi a bafwa, mpemba : à vérifier sur MacGaffey avant usage. MacGaffey lui-même critique la « cosmologie kongo » popularisée.'],
    ['C03', 'La libation akan est une parole adressée aux ancêtres mais aussi, indirectement, aux vivants présents (van der Geest, commentaire d’Adjaye 2001, Ghana Studies). Adae, maison des sièges et monde des ancêtres (Asamando) : sources encyclopédiques seulement, à confirmer sur Sarpong 1971.'],
    ['C04', 'L’egúngún revient s’enquérir du bien-être de ses descendants et sert à régler des litiges familiaux ; l’identité du porteur doit rester inconnue, le costume (èkú) ne se touche pas et le bosquet sacré (ìgbàlè) est interdit aux femmes (Akande 2019, Genealogy 3/1, DOI 10.3390/genealogy3010007). Ressemblance : le mort comme arbitre familial. Différence : le mort se manifeste et parle, alors que les lettres égyptiennes restent sans réponse.'],
    ['C05', 'Le dama, second rituel funéraire, signifie « tabou » ; les enfants nés après portent le nom des défunts ; les masques ont leur propre langue (sigi so) et ne « représentent » pas les ancêtres (van Beek 2018, Religions 9/9, 264). Griaule : autorité coloniale, cercle restreint d’informateurs (van Beek 1991, 2004).'],
    ['C06', 'À Tombos, des corps allongés à l’égyptienne sont posés sur des lits funéraires nubiens ; un scarabée de cœur porte le chapitre 21 du Livre des morts (Buzon, Smith et Simonetti 2016). Biais colonial de Reisner : Lemos 2022. Aucune lettre aux morts n’est attestée en Nubie dans ces sources.'],
    ['C07', 'La pratique d’écrire au tombeau de l’imam al-Shafi‘i est étudiée par ʻUways 1965 (non lu) et el-Leithy, dont un livre compare ses formules à celles des lettres anciennes (notice de la Bibliotheca Alexandrina). Elle est encore signalée dans la presse en 2023.'],
    ['C08', 'Code de déontologie de l’ICOM adopté le 25 juin 2026 (41e Assemblée générale, Paris) : texte de référence, celui de 2004 devenant historique. Convention de l’UNESCO de 2003 (art. 2, 13, 15 : participation des communautés). Principes CARE (2019). Consentement préalable, libre et éclairé : guide FAO 2016, p. 14-15. Les Bamiléké ne se définissent pas comme peuple autochtone : ces principes s’appliquent par analogie, comme bonne pratique.']
  ]),
  H3('Règles pratiques issues de C08'),
  B('Consentement par étapes : le successeur gardien des crânes, puis la famille élargie, en laissant parler les femmes et les cadets.'),
  B('Liste écrite « à ne pas montrer », validée par la famille ; aucune image de crâne, de case des crânes ou d’exhumation.'),
  B('Anonymisation des noms familiaux par défaut ; restitution de l’album et compensation équitable à la famille ou à l’association.'),
  B('Pour la Nubie : éviter les gros plans de restes humains ; préférer plans de tombe et mobilier.'),
  H2('Bibliographie de départ vérifiée (V3.2)'),
  P('Chaque référence ci-dessous a été vue sur une page de preuve (éditeur, DOI, catalogue de bibliothèque ou compte rendu savant). Plusieurs sources de base sont coloniales (Rattray, Reisner, Griaule) ou datent de la fin de l’époque coloniale (Tardits, Hurault) : elles ne s’utilisent qu’avec leur critique. Aucune de ces références n’établit de filiation avec l’Égypte ancienne.'),
  ...ANTH.flatMap(([code, titre, refs, garde]) => [H3(`${code} | ${titre}`), ...refs.map(r => B(r)), NOTE('Mise en garde : ' + garde)]),
  H2('Pistes non vérifiées (à ne pas imprimer telles quelles)'),
  B('Apter, A., 2005. « Griaule’s Legacy: Rethinking "la parole claire" in Dogon Studies », _Cahiers d’études africaines_ 177, 95-129 : vu seulement par Wikipédia.'),
  B('Réédition de 1978 de l’étude de S. ʻUways (Dār al-Shāyiʻ) : vue seulement sur un site de lecteurs. Article d’H. el-Leithy dans _Memnonia_ (2021) : mentionné, non confirmé.'),
  B('Étude des animaux dans les rites funéraires de Kerma (Honegger, Dubosson, Chaix) : existence confirmée, titre et revue non relevés.'),
  B('« Sièges noircis » chez Rattray : terme non vérifié chez lui ; Sarpong 1971 est la référence la plus sûre pour les sièges ancestraux.'),
  NOTE('Cette bibliographie est un point de départ. Elle ne remplace pas la relecture par un spécialiste de chaque aire ni l’enquête de terrain avec consentement.')
);

// ----- 18 Annexes -----
const LEX = [
  ['Akh (ꜣḫ)', 'Statut du défunt transfiguré et efficace, que l’on devient par les rites ; non une composante de la personne (Janák 2013).'],
  ['Appels aux vivants', 'Inscriptions où le défunt demande aux passants de réciter une offrande.'],
  ['Ba (bꜣ)', 'Capacité de la personne à se manifester et à se déplacer ; « âme » est trompeur (Janák 2016).'],
  ['Basse Époque', 'Période tardive de l’histoire pharaonique ; date du papyrus de Brooklyn.'],
  ['Cartouche (BD)', 'Encadré de texte narratif. À distinguer du cartouche royal égyptien.'],
  ['Contexte archéologique', 'Position et associations d’un objet au moment de sa découverte.'],
  ['Corpus', 'Ensemble de documents réunis selon des critères définis par les chercheurs.'],
  ['Émendation', 'Correction proposée d’un texte jugé fautif ou lacunaire.'],
  ['Emic / etic', 'Point de vue de l’intérieur et de l’extérieur ; notions mobilisées par Miniaci (2016).'],
  ['Engobe', 'Couche d’argile fine appliquée sur une céramique, souvent rouge ici.'],
  ['Fac-similé', 'Reproduction exacte d’un texte ou d’un objet.'],
  ['Formule d’offrande', '« Offrande que donne le roi… », assurant pain, bière, viande au défunt.'],
  ['Heka (ḥkꜣ)', 'Puissance rituelle de la parole et de l’écrit ; « magie » seulement avec mise en garde (Ritner 1993).'],
  ['Hiératique', 'Écriture cursive dérivée des hiéroglyphes, tracée à l’encre.'],
  ['Hiératique anormal', 'Forme tardive du hiératique en Haute-Égypte (papyrus de Brooklyn).'],
  ['Ib (jb) ; ḥꜣtj', 'Cœur, siège de la pensée et de la volonté ; pesé au jugement des morts (Riggs 2010 ; Stadler 2008).'],
  ['Isfet', 'Désordre, contraire de la Maât (Lazaridis 2024).'],
  ['Incubation', 'Dormir dans l’attente d’un rêve porteur d’un message.'],
  ['Ka (kꜣ)', 'Notion liée aux aliments et au culte d’offrandes ; « double » ou « force vitale » selon les auteurs (Riggs 2010).'],
  ['Lacune', 'Partie détruite ou illisible d’un texte, notée […].'],
  ['Libation', 'Offrande d’un liquide versé.'],
  ['Maât (mꜣꜥt)', 'Ordre juste du monde, vérité, justice ; contraire d’isfet.'],
  ['Mastaba', 'Tombe à superstructure rectangulaire, typique de l’Ancien Empire.'],
  ['mꜣꜥ-ḫrw', '« Juste de voix » : justifié.'],
  ['Ostracon', 'Éclat de calcaire ou de poterie servant de support d’écriture.'],
  ['Paléographie', 'Étude des formes d’écriture, utilisée pour dater.'],
  ['Première Période intermédiaire', 'Entre Ancien et Moyen Empire, pouvoir plus régional ; pic des lettres aux morts.'],
  ['Provenance', 'Histoire d’un objet, de sa découverte à sa collection actuelle.'],
  ['prt-ḫrw', 'Offrande invocatoire ; littéralement « sortie à la voix » (Herbin 2019). La forme « sortie de la voix » ne se trouve que dans des ouvrages de vulgarisation.'],
  ['Ren (rn)', 'Nom ; on vit tant qu’il est prononcé (Vittmann 2013).'],
  ['Shout (šwt)', 'Ombre.'],
  ['smr wꜥty', '« Compagnon unique », titre honorifique (Nefersefkhi).'],
  ['Stèle', 'Dalle inscrite, ici funéraire (Nebetitef).'],
  ['Textes des Pyramides / des Sarcophages', 'Recueils funéraires de l’Ancien et du Moyen Empire ; le sortilège 38 des Sarcophages est proche des lettres aux morts (De Jong 1995, cité par Troche).'],
  ['Tombe à puits', 'Puits vertical menant à une chambre funéraire.'],
  ['Translittération', 'Transcription des signes égyptiens en caractères conventionnels.']
];
add(SEC('18', 'ANNEXES', 'Les outils de consultation'),
  table([1500, W - 1500], [
    ['Pages', 'Contenu'],
    ['213-214', 'Glossaire : termes, translittération, contexte, renvoi aux dossiers.'],
    ['215-216', 'Index des personnages et des divinités ; distinction attesté / fictif.'],
    ['217-218', 'Index thématique et géographique.'],
    ['219-220', 'Catalogue des objets (table A24 complétée des dimensions et crédits).'],
    ['221-222', 'Bibliographie structurée : éditions, traductions, études, notices, anthropologie.'],
    ['223', 'Crédits iconographiques et autorisations.'],
    ['224', 'Note de méthode, conventions, limites.']
  ]),
  H2('Glossaire de travail'),
  table([2600, W - 2600], [['Terme', 'Définition de départ'], ...LEX]),
  NOTE('Ce lexique est une base éditoriale, non une liste canonique des composantes de la personne ni la traduction d’un système spirituel contemporain.'),
  H2('Chronologie de la recherche'),
  table([1500, W - 1500], [
    ['Date', 'Jalon'],
    ['1914', 'Gardiner et Sethe étudient à Londres une bande de lin inscrite (Miniaci 2016).'],
    ['1924', 'Noel Wheeler découvre le bol UC16163 dans la tombe 7695 de Qaou, lors des fouilles dirigées par Petrie.'],
    ['1927', 'G. Brunton, _Qau and Badari I_ : rapport sur la tombe 7695.'],
    ['1928', 'Gardiner et Sethe, _Egyptian Letters to the Dead, Mainly from the Old and Middle Kingdoms_.'],
    ['1929-1930', 'Achat au Caire du support de jarre de Chicago (1929), publié par Gardiner (1930) ; compte rendu de B. Gunn ; figurine de Berlin publiée par S. Schott.'],
    ['1934', 'Piankoff et Clère publient le bol du Louvre.'],
    ['1953', 'Desroches-Noblecourt publie la figurine du Louvre E 8000.'],
    ['1958', 'E. Wente copie la stèle de Nebetitef au Caire, lors d’une demande d’exportation (Nyord 2021).'],
    ['1966 / 1970', 'W. K. Simpson publie les lettres de Naga ed-Deir (N 3737, N 3500).'],
    ['1975-1976', 'E. Wente identifie la lettre au revers de la stèle de Nebetitef.'],
    ['1990', 'E. Wente, _Letters from Ancient Egypt_, chap. XII, p. 210-220.'],
    ['1992-1993', 'Jasnow et Vittmann publient le papyrus Brooklyn 37.1799 E.'],
    ['2014', 'S. Donnat Beauquier, _Écrire à ses morts_ ; G. Miniaci (éd.), _Lettere ai morti nell’Egitto antico_ ; la stèle de Nebetitef entre à Emory.'],
    ['2015', 'L. Troy relit le papyrus de Leyde I 371.'],
    ['2016', 'G. Miniaci, ZÄS 143 : l’hypothèse Sobekhotep.'],
    ['2018', 'J. Troche, « Letters to the Dead », _UCLA Encyclopedia of Egyptology_.'],
    ['2021', 'R. Nyord, JEA 107 : Merirtyfy est une femme, fille ou sœur de Nebetitef ; J. Hsieh, _Ancient Egyptian Letters to the Dead_ (Brill, mise en ligne en 2021, copyright 2022).'],
    ['2024', 'R. Schiavo, thèse de Leyde _Only the Dead can Tell Us_ : catalogue de 27 documents.'],
    ['2026', 'R. Schiavo, « Ancestor Veneration », _UCLA Encyclopedia of Egyptology_ (14 octobre).']
  ]),
  H2('Index des personnages : attestés et fictifs'),
  table([2000, W - 2000], [
    ['Statut', 'Noms'],
    ['Attestés (antiquité)', 'Chepsi, Iinekhenmout, Iy, Sobekhotep, Henou, Sher, Nouaef, Nefersefkhi, Irti, Seankhenptah, Heni, Meru, Nebetitef, Inetkaou, Merirtyfy, Khuaw, Mereri, Merti, Dedi, Intef, Imau, Sedekh, Ankhiry, Butehamon, Ikhtay, Ahmès-Sapaïr, Iretiru, Tenehem, Nes-her, Hersaiset, Teti-a, Teti, Meniupu, Tita, Khonsou, Seh, Meret-ites.'],
    ['Attestés, anonymes', 'La veuve de Hou, sa fille, l’époux et l’épouse du bol de Berlin, les scribes, les ouvriers de 1924.'],
    ['Attestés (recherche)', 'Petrie, Brunton, Wheeler, Gardiner, Sethe, Gunn, Simpson, Wente, Donnat Beauquier, Miniaci, Troche, Hsieh, Troy, Nyord, Schiavo, Desroches-Noblecourt, Piankoff, Clère.'],
    ['Fictifs', 'Amani, Néo, Dr Mariam, Tante Naya, l’oncle, la cousine, le messager, le voisin, le scribe de Chepsi, l’infirmière, les enfants du centre culturel.']
  ])
);

// ----- 19 Direction artistique -----
add(SEC('19', 'DIRECTION ARTISTIQUE', 'Une image juste, une lecture fluide'),
  table([2400, W - 2400], [
    ['Temporalité', 'Palette, matière et lumière'],
    ['Égypte ancienne', 'Ocre argile #B67D4A, sable #D8C39E, bleu Nil #527B83, lin #E6D9BC ; soleil diffus, matières mates.'],
    ['Archives 1914-1934', 'Sépia #92795D, graphite #494641, papier #E8DCC4 ; contours de relevés, grain léger.'],
    ['Londres contemporain', 'Bleu ardoise #42616C, ivoire #F0EEE8 ; vitrines, lumière muséale.'],
    ['Bangangté contemporain', 'Vert végétal #526A45, latérite #A95E42, or doux #C6A45E ; lumière naturelle.'],
    ['Séquences symboliques', 'Fond sombre #24343A, traits or mat ; annoncées par un cartouche, aucun effet de preuve surnaturelle.']
  ]),
  H2('Objets et écritures'),
  B('Objets dessinés d’après des photographies autorisées et datées, à l’échelle : Qaou diam. 19,5 cm ; Louvre h. 7,4 cm, diam. 13,7 cm ; stèle de Nebetitef h. 26,4 cm.'),
  B('Hiératique tracé seulement d’après un fac-similé validé ; aucun faux signe ; aucun texte inventé en écriture égyptienne.'),
  H2('Costumes, architecture, anachronismes'),
  B('Première Période intermédiaire et Moyen Empire : pagnes, robes fourreaux de lin, perruques ou cheveux courts, d’après stèles et modèles de même période et de même région.'),
  B('À proscrire pour Qaou et Hou : vignettes du Livre des Morts, pyramides en fond, panthéon générique, ba ailé utilisé comme effet.'),
  B('Années 1920 : ouvriers égyptiens représentés avec dignité et individualité.'),
  H2('Mise en page et lettrage'),
  B('Grille 2 × 2 de base ; une case peut s’élargir sans changer le nombre de cases.'),
  B('Bulles de 0 à 25 mots ; 45 à 85 mots par planche (le scénario V1.0 en compte en moyenne une quarantaine).'),
  B('Trois cartouches : Document (fond lin, filet ardoise), Restitution / Hypothèse (fond sable, filet pointillé), Fiction (sans cadre). Libellé écrit, pas seulement couleur.'),
  H2('Motifs récurrents'),
  B('L’eau, le lin, l’encre, la vitre servent aux transitions.'),
  B('Le carnet d’Amani : page D / H / F (009), « CONTRAT » (027, 036), photo dans le carnet (051, 067), corrections (083), lettre (096).'),
  H2('Couverture'),
  P('Au premier plan, le bol de Qaou ; la main d’Amani tient le carnet vert. Au fond, une rive du Nil et les collines de Bangangté, en deux espaces distincts. Ni fantôme, ni masque royal, ni pyramide. Quatrième : l’énigme de la tombe 7695 et la promesse encyclopédique.')
);

// ----- 20 Production -----
add(SEC('20', 'PRODUCTION', 'Le contrôle scientifique avant le bon à tirer'),
  table([2000, W - 2000], [
    ['Étape', 'Responsabilité et livrable'],
    ['1. Corpus', 'Documentaliste : catalogue des objets et unités textuelles ; concordance des éditions ; notices et droits.'],
    ['2. Philologie', 'Égyptologue : fac-similés, transcription, translittération, traductions, variantes, lacunes.'],
    ['3. Archéologie', 'Spécialiste : fiche de la tombe 7695 et registre de Qaou (Brunton 1928, pl. I-LXIX ; planche de la tombe 7695 à identifier, la pl. LXIII n’étant pas confirmée), mobilier, plans, restitutions.'],
    ['4. Anthropologie', 'Chercheurs et interlocuteurs locaux : sources, consentement, contrôle des rapprochements.'],
    ['5. Scénario', 'Auteur et éditeur : audit des 448 cases ; corrections consignées avant modification.'],
    ['6. Graphisme', 'Direction artistique : modèles, storyboard test des planches 014, 028, 038, 080, 088 et 112, droits, épreuves.'],
    ['7. Relecture', 'Éditeur : renvois, orthographe, index, crédits, contrôle des 224 pages.']
  ]),
  H2('Droits des images : état au 7 décembre 2026'),
  table([2600, W - 2600], [
    ['Institution', 'Conditions relevées et démarche'],
    ['Petrie Museum (UC16163, UC16244)', 'Notices sans licence ; règle générale de UCL Collections : CC BY-NC-SA 3.0. Usage commercial : demande écrite au musée. Fiche de la tombe 7695 : non en ligne, à demander.'],
    ['Louvre (E 6134, E 8000, E 15682, N 698)', 'Crédits GrandPalaisRmn. Gratuité limitée au privé, au scientifique et au pédagogique (jusqu’à 1 500 exemplaires) : licence payante pour l’album.'],
    ['Berlin (P 10482, ÄM 14517)', 'Photographies sous CC BY-NC-SA : non commercial ; demande pour l’album. Bol 22573 : pas de notice en ligne.'],
    ['Leyde, RMO (AMS 64)', 'CC BY 4.0 (lu sur Europeana) : réutilisable avec crédit.'],
    ['Metropolitan Museum (modèles de Meketrê)', 'Domaine public (Open Access CC0) : référence libre pour costumes, maisons et métiers.'],
    ['ISAC (E13945)', 'Base sous CC BY-NC-ND 4.0 ; usage commercial par formulaire.'],
    ['Carlos Museum, Brooklyn, MFA, Pitt Rivers', 'Licence à demander (Carlos : tous droits réservés ; MFA et Pitt Rivers : barèmes payants ; Brooklyn : politique variable selon les notices).'],
    ['Le Caire (JE 25975, CG 25375, JE 91740)', 'Aucun catalogue en ligne repéré : demande au ministère égyptien du Tourisme et des Antiquités.'],
    ['Fac-similés', 'Brunton 1927 (archive.org) : auteur mort en 1948, texte dans le domaine public dans l’UE ; photographes à vérifier. Gardiner et Sethe 1928 : protégé en Europe jusqu’à fin 2033 ; accord de l’Egypt Exploration Society.']
  ]),
  NOTE('Relevé établi par un agent à partir des pages des musées ; les licences marquées « à demander » n’ont pas pu être lues. Confirmer chaque licence avant usage.'),
  H2('Protocole philologique (par citation)'),
  N('Identifiant de l’objet, face, colonne ou ligne.'), N('Photographie ou fac-similé autorisé.'), N('Transcription et translittération.'),
  N('Traduction française originale validée.'), N('Variantes et lectures concurrentes.'), N('Lacunes […] et incertitudes (?).'), N('Source et droits.'),
  H2('Registre des preuves'),
  P('Pour chaque affirmation : identifiant de case ou de fiche, formulation, statut, référence précise (page, ligne, colonne), responsable, date de validation. Pour chaque image : inventaire, source, auteur, licence, territoire et médias autorisés. Les divergences sont consignées, non résolues en silence.'),
  H2('Critères de publication'),
  P('Aucune citation ancienne sans validation ; aucune reproduction sans droit identifié ; aucune hypothèse présentée comme fait ; aucun rite réservé sans accord ; aucun renvoi orphelin ; toutes les mentions D* collationnées ou retirées.')
);

// ----- 21 Sources et décisions -----
const BIB = [
  'Baines, J., 1991. « Society, Morality, and Religious Practice ». In B. E. Shafer (éd.), _Religion in Ancient Egypt: Gods, Myths, and Personal Practice_. Ithaca, Cornell University Press, 123-200.',
  'Brunton, G., 1927. _Qau and Badari I_. Londres, BSAE. Tombe 7695 : p. 37 ; chap. XXVI sur le bol, par A. H. Gardiner.',
  'Brunton, G., 1928. _Qau and Badari II_. Londres, BSAE (ERA 45). Registre des tombes : pl. I-LXIX.',
  'Cooney, K. M., 2007. « The Functional Materialism of Death in Ancient Egypt: A Case Study of Funerary Materials from the Ramesside Period ». In M. Fitzenreiter (éd.), _Das Heilige und die Ware_, IBAES 7. Londres, Golden House, 273-299.',
  'Demarée, R. J., 1983. _The ꜣḫ ỉḳr n Rꜥ-Stelae: On Ancestor Worship in Ancient Egypt_. Leyde, NINO (non lu ; cité par Schiavo 2026).',
  'Desroches-Noblecourt, Ch., 1953. « "Concubines du mort" et mères de famille au Moyen Empire. À propos d’une supplique pour une naissance ». _BIFAO_ 53, 7-47. DOI 10.3406/bifao.1953.2111.',
  'Donnat Beauquier, S., 2014. _Écrire à ses morts. Enquête sur un usage rituel de l’écrit dans l’Égypte pharaonique_. Grenoble, Jérôme Millon (coll. Horos), 288 p. ISBN 978-2-84137-295-9. Compte rendu : L. Coulon, _Vita Latina_ 191 (2015), 218-219.',
  'Edel, E., 2008. _Die Felsgräbernekropole der Qubbet el-Hawa bei Assuan. I. Abteilung_. Éd. posthume par K.-J. Seyfried et G. Vieler. Paderborn, Schöningh. Bol : vol. 1, 407-408.',
  'el-Leithy, H., 2003. « Letters to the Dead in Ancient and Modern Egypt ». In Z. Hawass et L. Pinch Brock (éd.), _Egyptology at the Dawn of the Twenty-first Century_. Le Caire, AUC Press, 304-313.',
  'Frandsen, P. J., 1992. « The Letter to Ikhtay’s Coffin: O. Louvre Inv. No. 698 ». In R. J. Demarée et A. Egberts (éd.), _Village Voices_. Leyde, CNWS (CNWS Publications 13), 31-49.',
  'Gardiner, A. H. et K. Sethe, 1928. _Egyptian Letters to the Dead, Mainly from the Old and Middle Kingdoms_. Londres, Egypt Exploration Society.',
  'Gardiner, A. H., 1930. « A New Letter to the Dead ». _JEA_ 16, 19-22. DOI 10.1177/030751333001600105. Grand-mère « mentionnée », l. 3.',
  'Janák, J., 2003. Article sur le support de Chicago, _JNES_ 62, 275-277 (non lu ; cité par Schiavo 2024).',
  'Goedicke, H., 1972. « The Letter to the Dead, Nag‘ ed-Deir N 3500 ». _JEA_ 58, 95-98. DOI 10.1177/030751337205800107.',
  'Goldwasser, O., 1995. « On the Conception of the Poetic Form: A Love Letter to a Departed Wife. Ostracon Louvre 698 ». _Israel Oriental Studies_ 15, 57-69.',
  'Gunn, B., 1930. Compte rendu de Gardiner et Sethe 1928. _JEA_ 16, 147-155. DOI 10.1177/030751333001600120.',
  'Harrington, N., 2013. _Living with the Dead: Ancestor Worship and Mortuary Ritual in Ancient Egypt_. Oxford, Oxbow (Studies in Funerary Archaeology 6).',
  'Grajetzki, W., 2012. « Qau el-Kebir ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4547.',
  'Hays, H. M., 2010. « Funerary Rituals (Pharaonic Period) ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/1r32g9zn',
  'Herbin, F. R., 2019. « Une introduction à la “formule pour présenter les offrandes” ». _ENiM_ 12, 181-200.',
  'Hikade, Th., 2010. « Hiw (Predynastic) ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4006.',
  'Horn, M., 2024. « Writing Archaeological Labour at Qau, Egypt, in the 1920s ». _Bulletin of the History of Archaeology_ 34 (1), 9. DOI 10.5334/bha-704.',
  'Hsieh, J., 2022 [2021]. _Ancient Egyptian Letters to the Dead: The Realm of the Dead through the Voice of the Living_. Leyde/Boston, Brill (Harvard Egyptological Studies 15). ISBN 978-90-04-47231-0.',
  'Janák, J., 2013. « Akh ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/7255p86v',
  'Janák, J., 2016. « Ba ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/9tf6x6xp',
  'Jasnow, R. et G. Vittmann, 1992-1993. « An Abnormal Hieratic Letter to the Dead (P. Brooklyn 37.1799 E) ». _Enchoria_ 19/20, 23-43, pl. 2-3.',
  'Lazaridis, N., 2024. « Ethics ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4323.',
  'Lippert, S., 2013. « Inheritance ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4713.',
  'Miniaci, G. (éd.), 2014. _Lettere ai morti nell’Egitto antico e altre storie di fantasmi_. Brescia, Paideia (Testi del Vicino Oriente antico 1/8).',
  'Miniaci, G., 2016. « Reuniting Philology and Archaeology: The “emic” and “etic” in the Letter of the Dead Qau Bowl UC16163 and its Context ». _ZÄS_ 143, 88-105. DOI 10.1515/zaes-2016-0007.',
  'Moreno García, J. C., 2010. « Oracles, Ancestor Cults and Letters to the Dead: The Involvement of the Dead in the Public and Private Family Affairs in Pharaonic Egypt ». In A. Storch (éd.), _Perception of the Invisible_. Cologne, Köppe (SUGIA 21), 133-153.',
  'Nyord, R., 2021. « The Letter to Nebetitef on Her First Intermediate Period Stela in the Michael C. Carlos Museum ». _JEA_ 107, 3-19. DOI 10.1177/03075133211035402.',
  'Piankoff, A. et J. J. Clère, 1934. « A Letter to the Dead on a Bowl in the Louvre ». _JEA_ 20, 157-169. DOI 10.1177/030751333402000143.',
  'Regulski, I., 2015. « Papyrus Fragments from Asyut: A Palaeographic Comparison ». In U. Verhoeven (éd.), _Ägyptologische „Binsen“-Weisheiten I-II_. Stuttgart, Steiner, 299 ou 301-335 (page de début à vérifier).',
  'Grapow, H., 1915. Publication du papyrus de Berlin 10482, _Sitzungsberichte der Königlich Preussischen Akademie der Wissenschaften_ 1915 (lu par un agent sur archive.org ; titre exact à relever).',
  'Rizzo, J., 2024. Étude de la statue Louvre E 15682, CENiM 39 (lu par un agent ; référence complète à relever).',
  'Riggs, C., 2010. « Body ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/8f21r7sj',
  'Ritner, R. K., 1993. _The Mechanics of Ancient Egyptian Magical Practice_. Chicago, Oriental Institute (SAOC 54). PDF libre sur le site de l’ISAC.',
  'Schiavo, R., 2026. « Ancestor Veneration ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4681.',
  'Schiavo, R., 2024. _Only the Dead can Tell Us: On Ancestor Worship, Law, Social Status, and Gender Norms in Ancient Egypt_. Thèse de doctorat, Université de Leyde. https://hdl.handle.net/1887/3766117',
  'Schott, S., 1930. « Die Bitte um ein Kind auf einer Grabfigur des frühen Mittleren Reiches ». _JEA_ 16, 23, pl. X, 4. DOI 10.1177/030751333001600106.',
  'Sheppard, K., 2021. « British Egyptology (1882-1914) ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.3911.',
  'Simpson, W. K., 1966. « The Letter to the Dead from the Tomb of Meru (N 3737) at Nag‘ ed-Deir ». _JEA_ 52, 39-52. DOI 10.1177/030751336605200107.',
  'Simpson, W. K., 1970. « A Late Old Kingdom Letter to the Dead from Nag‘ ed-Deir N 3500 ». _JEA_ 56, 58-64. DOI 10.1177/030751337005600106.',
  'Stadler, M. A., 2008. « Judgment after Death (Negative Confession) ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/07s1t6kj',
  'Troche, J., 2018. « Letters to the Dead ». In J. Dieleman et W. Wendrich (éd.), _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.3890. https://escholarship.org/uc/item/6bh8w50t',
  'Troche, J., 2021. _Death, Power, and Apotheosis in Ancient Egypt: The Old and Middle Kingdoms_. Ithaca, Cornell University Press.',
  'Toivari-Viitala, J., 2011. « Deir el-Medina (Development) ». _UCLA Encyclopedia of Egyptology_. DOI 10.5070/G9.4022.',
  'Troy, L., 2015. « How to Treat a Lady: Reflections on the “Notorious” P. Leiden I 371 ». In R. Nyord et K. Ryholt (éd.), _Lotus and Laurel_. Copenhague, Museum Tusculanum (CNI Publications 39), 403-418 (pagination à vérifier).',
  'Vanthuyne, B., 2023. « Reisner and Mace’s Excavations of Naga ed-Deir Cemeteries N500-N900, N1500, N3000 and N3500 Reconsidered ». _BIFAO_ 123, 539-572.',
  'Verhoeven, U., 2003. « Post ins Jenseits: Formular und Funktion altägyptischer Briefe an Tote ». In A. Wagner (éd.), _Bote und Brief_. Francfort, Peter Lang, 31-51.',
  'Vittmann, G., 2013. « Personal Names: Function and Significance ». _UCLA Encyclopedia of Egyptology_. https://escholarship.org/uc/item/7t12z11t',
  'Wente, E. F., 1975-1976. « A Misplaced Letter to the Dead ». _OLP_ 6/7, 595-600.',
  'Wente, E. F., 1990. _Letters from Ancient Egypt_. Éd. E. S. Meltzer. Atlanta, Scholars Press (Writings from the Ancient World 1). Chap. XII, « Letters to the Dead and to Gods », 210-220.'
];
add(SEC('21', 'SOURCES', 'Bibliographie, liens et décisions'),
  H2('Liens vérifiés (7 décembre 2026)'),
  table([700, W - 700], [
    ['Réf.', 'Adresse'],
    ['S1', 'https://www.ucl.ac.uk/museums-static/digitalegypt/literature/religious/lettersdead.html'],
    ['S2', 'https://www.ucl.ac.uk/museums-static/digitalegypt/qau/tombs/7695.html'],
    ['S3', 'https://www.ucl.ac.uk/museums-static/digitalegypt/qau/tombs/7695trans.html'],
    ['S4', 'https://www.ucl.ac.uk/museums-static/digitalegypt/hu/letterdead.html'],
    ['S5', 'https://discovery.ucl.ac.uk/id/eprint/10122446/'],
    ['S6', 'https://escholarship.org/uc/item/6bh8w50t'],
    ['S7', 'https://www.persee.fr/doc/vita_0042-7306_2015_num_191_1_1821_t15_0218_0000_2 (compte rendu)'],
    ['S8', 'https://www.degruyterbrill.com/document/isbn/9789004472327/html'],
    ['S9', 'https://arce.org/resource/the-social-contract-of-the-afterlife-ancient-egyptian-letters-to-the-dead/'],
    ['S10', 'https://collections.carlos.emory.edu/objects/32501/stela-of-nebetitef-and-letter-to-the-dead-from-merirtyfy-and'],
    ['S11', 'https://collections.louvre.fr/ark:/53355/cl010008983']
  ]),
  H2('Bibliographie de travail'),
  ...BIB.map(t => B(t)),
  NOTE('V3.2 : titres, éditeurs scientifiques, collections et DOI contrôlés par deux agents sur Crossref, les pages des éditeurs ou des catalogues. Restent à vérifier : pagination de Troy 2015, page de début de Regulski 2015. Les références citées dans le texte mais absentes de cette liste (Grapow 1915, Jürgens 1990, Seidlmayer 2006, Goedicke 1988, Barbotin 2005-2008, De Jong 1995, Simpson 1981, Shubert 2007) n’ont pas été vérifiées.'),
  H2('Décisions en suspens'),
  N('Format de 224 pages, qui remplace les 128 pages des V1.0 et V2.0 : à confirmer avec l’éditeur et l’imprimeur.', 'nums2'),
  N('Titre « Les Lettres aux Ancêtres » conservé avec la note explicative et la planche 088 (alternative : « Les Lettres aux morts »).', 'nums2'),
  N('Noms et âges des personnages contemporains ; raccord au canon BANA !.', 'nums2'),
  N('Cadre de Bangangté, sous réserve de l’enquête locale et du consentement.', 'nums2'),
  N('Henou (mort ou spoliateur) et Merirtyfy (fille, sœur ou seconde épouse) : garder les lectures concurrentes, ou trancher sur avis du philologue.', 'nums2'),
  N('Faut-il intégrer au catalogue l’ostracon de Horhotep (Caire JE 49911) et le support Berlin ÄM 22574, comptés par Hsieh ?', 'nums2'),
  N('Demandes de licences d’images (partie 20) : à lancer avant la production graphique.', 'nums2'),
  N('Faire relire la bibliographie C01 à C07 par un spécialiste de chaque aire.', 'nums2'),
  H2('Corrections appliquées dans le scénario (V1.1 et V1.2)'),
  table([1300, W - 1300], [
    ['Planche', 'Modification faite'],
    ['050-051', 'Merirtyfy en femme, deux étiquettes « fille ou sœur ? » et « seconde épouse de Khuaw ? » ; titre de la pl. 051 : « La lettre de Khuaw ».'],
    ['053', 'Légende : lettre au père, la grand-mère « ta mère » étant seulement mentionnée (Gardiner 1930).'],
    ['055', 'Légendes : notices muettes (P. Berlin 10482, Louvre E 8000) ; vœu pour Seh (Berlin 14517).'],
    ['058-059', 'Merti, la mère, écrit à son fils Mereri (Piankoff et Clère 1934).'],
    ['061', 'Coupe d’Oxford : déclaration d’héritage de Teti-a (Schiavo 2024).'],
    ['066, 068', 'Inventaire N 698 et graphie « Akhtay » ; notice de E 15682 sans lettre.'],
    ['069', 'Iretiru à Tenehem ; lecture confiée à Hersaiset ; datation 664-525 av. J.-C.'],
    ['072-073', 'Pots dans l’angle nord-est, devant le visage : accord des deux sources.'],
    ['055 (V1.2)', 'Case 1 : P. Berlin 10481 et 10482 présentés ensemble, dédicace ou lettre selon Regulski ; statut D/H.'],
    ['058 (V1.2)', 'Case 1 : la vitrine est retirée ; Néo consulte la fiche d’inventaire (exposition non vérifiée).'],
    ['061 (V1.2)', 'Case 2 : « sous l’inscription ».']
  ]),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 500 }, children: [new TextRun({ text: '« À nous de garder les noms. »', italics: true, size: 28, color: C.laterite })] })
);

// ---------- document ----------
const doc = new Document({
  creator: 'Emma B.', title: 'BANA ! Les Lettres aux Ancêtres, bible encyclopédique V3.3.2', features: { updateFields: true },
  styles: { default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: C.sombre }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: C.ardoise }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true, color: C.laterite }, paragraph: { spacing: { before: 240, after: 80 }, keepNext: true, outlineLevel: 2 } }
    ] },
  numbering: { config: [
    { reference: 'puces', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    { reference: 'nums', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 320 } } } }] },
    { reference: 'nums2', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 320 } } } }] }
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'BANA ! Les Lettres aux Ancêtres | Bible encyclopédique V3.3.2', size: 16, color: '888888' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '888888' })] })] }) },
    children: [...body.slice(0, 10), new Paragraph({ pageBreakBefore: true, heading: HeadingLevel.HEADING_2, children: [new TextRun('Sommaire')] }), new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-1' }), ...body.slice(10)]
  }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2] || 'out.docx', b); console.log('ok', b.length, 'planches', nPl, 'cases', nCs); });
