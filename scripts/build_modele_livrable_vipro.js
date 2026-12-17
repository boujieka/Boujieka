// Modèle Word (.dotx) des livrables de l'étude Kia Mona II.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createKit } = require('./gabarit_vipro');

const OUT = process.argv[2] || 'docs/Modele_Livrable_Kia_Mona_II.dotx';
const k = createKit({ code: 'Lx', dateShort: 'JJ MOIS AAAA' });
const { P, Small, Eyebrow, Title, Subtitle, H2, Section, N, B, T, Callout, Gap } = k;
const C = [];
const add = (...x) => x.flat().forEach(e => C.push(e));
const l1 = k.list();

add(
  Eyebrow('00', 'Tranche  •  Jalon', false),
  Title('Titre du livrable'),
  Subtitle('Objet du livrable en une ligne'),
  Small('Grand Projet Kinshasa Kia Mona, commune de Maluku'),
  Small('Ville de Kinshasa  •  République démocratique du Congo'),
  Gap(120),
  ...T(['Document', 'Référence'], [
    ['Livrable', 'Code et intitulé'],
    ['Destinataires', 'Comité d’investissement de VIPRO S.A et Comité de Suivi CSSPEVK-VIPRO S.A'],
    ['Version', 'Numéro et date  •  Statut'],
    ['Base', 'Documents de référence'],
    ['Direction de l’étude', 'Nom du Directeur d’étude'],
    ['Diffusion', 'Restreinte aux Parties et aux intervenants autorisés'],
  ], [2300, 7300]),
  H2('Objet de la décision'),
  P('Décrire en deux ou trois phrases la décision que ce livrable doit permettre de prendre.'),
  H2('Repères de lecture'),
  Small('01 à 03    Intitulés des sections'),
  ...Section('01', 'Synthèse décisionnelle', 'Titre de la section'),
  P('Paragraphe d’ouverture : le message principal, écrit pour un lecteur qui ne lira que cette page.'),
  N('Premier point clé.', l1),
  N('Deuxième point clé.', l1),
  H2('Sous-titre'),
  P('Texte courant. Mettre en **gras** les seuls mots qui portent la décision.'),
  B('Élément de liste.'),
  ...T(['Colonne 1', 'Colonne 2', 'Colonne 3'], [
    ['Libellé', 'Contenu', 'Responsable'],
    ['Libellé', 'Contenu', 'Responsable'],
  ], [2400, 5000, 2200]),
  Callout('**Encadré.** Message à retenir, réserve ou arbitrage à soumettre au Comité.'),
  ...Section('02', 'Annexe', 'Fiche de décision'),
  P('Réunion du ........................   Référence du procès-verbal ........................'),
  P('☐ Lancement autorisé      ☐ Décision reportée      ☐ Arrêt'),
  ...T(['Direction d’étude', 'Comité de Suivi', 'Comité d’investissement'], [
    ['Nom, date et signature\n\n\n', 'Nom, date et signature\n\n\n', 'Nom, date et signature\n\n\n'],
  ], [3200, 3200, 3200], { plainFirst: true }),
);

(async () => {
  const tmp = OUT.replace(/\.dotx$/, '.tmp.docx');
  await k.save(k.build(C, { title: 'Modèle de livrable, étude de faisabilité Kia Mona II' }), tmp);
  // Conversion du document en modèle : seul le type de contenu de la partie principale change
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dotx-'));
  execFileSync('unzip', ['-q', path.resolve(tmp), '-d', dir]);
  const ct = path.join(dir, '[Content_Types].xml');
  fs.writeFileSync(ct, fs.readFileSync(ct, 'utf8').replace('wordprocessingml.document.main+xml', 'wordprocessingml.template.main+xml'));
  const out = path.resolve(OUT);
  if (fs.existsSync(out)) fs.unlinkSync(out);
  execFileSync('zip', ['-q', '-X', '-r', out, '.'], { cwd: dir });
  fs.unlinkSync(tmp);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('written', OUT);
})();
