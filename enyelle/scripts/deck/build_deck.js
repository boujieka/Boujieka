const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/595554f7-3334-4cb8-90b6-40da4dcb6b84_e238fe12-8a4b-4490-8c46-5bf1323948af/pptx/scripts/apply_theme.js");
const GEO = "/home/user/Boujieka/enyelle/outputs/geo/";
const OUT = process.argv[2] || "Enyelle_marche_electrification.pptx";

const THEME = {
  name: "Enyelle Solaire",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B2A22", lt1: "FFFFFF", dk2: "1F4D3A", lt2: "EEF3EF",
    accent1: "E8A33D", accent2: "2E6F95", accent3: "7A8C82", accent4: "B5523B",
    accent5: "5E9C6E", accent6: "C9D6CE", hlink: "2E6F95", folHlink: "5E7A8C",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Enyellé : coût du diesel et marché de l'électrification";
pres.author = "Pré-étude PNUD – CIB – Gouvernement";
const C = pres.SchemeColor;
const W = 13.333;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITRE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.6, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.background1, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 1.4, fontFace: THEME.bodyFontFace, fontSize: 18, color: C.accent6, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENU",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.85, fontFace: THEME.headFontFace, fontSize: 32, bold: true, color: C.text2, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Enyellé – pré-étude d'électrification · décembre 2026 · version de travail", options: { x: 0.6, y: 7.0, w: 9, h: 0.3, fontSize: 10, color: C.accent3, fontFace: THEME.bodyFontFace, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
});

const T = (s, txt) => s.addText(txt, { placeholder: "title" });
const box = (s, txt, o) => s.addText(txt, Object.assign({ isTextBox: true, fontSize: 14, color: C.text1, valign: "top", margin: 0.08 }, o));
const card = (s, x, y, w, h, fill, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill || C.background2 }, line: { color: fill || C.background2 }, objectName: name });
const source = (s, txt) => box(s, txt, { x: 0.6, y: 6.55, w: 12.1, h: 0.4, fontSize: 10, color: C.accent3, italic: true, margin: 0 });
const tag = (s, x, y, t, fill) => s.addText(t, { isTextBox: true, x, y, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: fill } });

const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", legendFontFace: "+mn-lt", titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent3, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 11, legendFontSize: 12, titleFontSize: 14, titleColor: HEX.dk2 };

// ---------- 1. Titre ----------
pres.addSection({ title: "Introduction" });
let s = pres.addSlide({ masterName: "TITRE", sectionTitle: "Introduction" });
s.addText("Électrification d'Enyellé : coût du diesel et marché", { placeholder: "title" });
s.addText("CIB et communautés environnantes · prix du gasoil, simulation horaire, analyse géospatiale\nPré-étude PNUD – CIB – Gouvernement du Congo · décembre 2026 · version de travail", { placeholder: "body" });
s.addNotes("Version de travail. Statut des valeurs : [S] sourcé, [C] calculé à partir de données téléchargées, [H] hypothèse de modélisation, [I] inférence.");

// ---------- 2. Messages clés ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Introduction" });
T(s, "Quatre messages clés");
const stats = [
  ["−39 %", "coût du kWh hybride solaire vs tout-diesel (ville, gasoil à 1 000 FCFA/L)", C.accent1],
  ["93 %", "part solaire de l'optimum : le diesel ne sert plus qu'en secours", C.accent5],
  ["4 à 5×", "écart entre le coût de production (~200 F/kWh) et le tarif E2C (44–49 F)", C.accent4],
  ["~3 000", "habitants seulement entre 5 et 20 km : la ville est un îlot isolé", C.accent2],
];
stats.forEach(([big, lab, col], i) => {
  const x = 0.6 + i * 3.1;
  card(s, x, 1.55, 2.85, 3.9, C.background2, `stat${i}`);
  s.addText(big, { isTextBox: true, x: x + 0.2, y: 1.8, w: 2.45, h: 1.2, fontSize: 48, bold: true, color: col, fontFace: THEME.headFontFace, margin: 0 });
  box(s, lab, { x: x + 0.2, y: 3.1, w: 2.45, h: 2.2, fontSize: 15 });
});
box(s, "Conséquence : la solution hybride s'impose quel que soit le prix du gasoil, mais elle ne se finance pas au tarif national sans subvention, tarif contractuel ou client d'ancrage (CIB).", { x: 0.6, y: 5.7, w: 12.1, h: 0.8, fontSize: 16, bold: true, color: C.text2 });

// ---------- 3. Prix du gasoil ----------
pres.addSection({ title: "Diesel et scénarios" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Diesel et scénarios" });
T(s, "Le prix exact du gasoil à Enyellé n'est pas documenté");
const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13 } });
const cell = (t, o) => ({ text: t, options: Object.assign({ fontSize: 13, color: C.text1 }, o || {}) });
s.addTable([
  [hdr("Repère"), hdr("FCFA/L"), hdr("Statut")],
  [cell("Prix plafond officiel, unique sur le territoire (arrêté n° 95 du 04/02/2025)"), cell("625", { bold: true }), cell("Sourcé")],
  [cell("Observé dans la Likouala (SDAT, 2015)"), cell("1 000", { bold: true }), cell("Sourcé, ancien")],
  [cell("Marché noir en pénurie, Brazzaville (2024, nov. 2026)"), cell("1 000 – 1 200"), cell("Sourcé")],
  [cell("Station-service ou prix pratiqué à Enyellé"), cell("—"), cell("Non trouvé")],
], { x: 0.6, y: 1.5, w: 7.6, colW: [4.6, 1.4, 1.6], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: 0.85, valign: "middle", fill: { color: HEX.lt1 } });
card(s, 8.6, 1.5, 4.1, 4.4, C.text2, "valeurs-retenues");
s.addText([
  { text: "Valeurs retenues", options: { fontSize: 18, bold: true, color: C.accent1, breakLine: true } },
  { text: "Ville et réseau public : 1 000 FCFA/L", options: { fontSize: 15, color: C.background1, bullet: true, breakLine: true } },
  { text: "CIB (achat en gros) : 625 à 850 FCFA/L", options: { fontSize: 15, color: C.background1, bullet: true, breakLine: true } },
  { text: "Sensibilité testée : 625 → 1 500 FCFA/L", options: { fontSize: 15, color: C.background1, bullet: true, breakLine: true } },
  { text: "Un relevé terrain (commerçant, mairie, HCR/PAM) est la donnée la moins chère à obtenir.", options: { fontSize: 14, italic: true, color: C.accent6 } },
], { isTextBox: true, x: 8.85, y: 1.7, w: 3.6, h: 4.0, valign: "top", margin: 0, paraSpaceAfter: 8 });
source(s, "Sources : JO n° 7 du 13/02/2025 ; SDAT Likouala (MATDGGT/AUDITEP, 2015) ; Xinhua 09/10/2024 ; ADIAC 28/11/2026.");

// ---------- 4. Diesel vs hybride ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Diesel et scénarios" });
T(s, "Le gasoil change le coût du diesel, pas celui de l'hybride");
const prices = ["625", "850", "1 000", "1 200", "1 500"];
s.addChart(pres.charts.LINE, [
  { name: "Tout-diesel", labels: prices, values: [452, 542, 602, 683, 803] },
  { name: "Hybride solaire optimal", labels: prices, values: [356, 362, 367, 371, 377] },
], Object.assign({ x: 0.6, y: 1.4, w: 8.0, h: 5.0, chartColors: [HEX.accent4, HEX.accent5], lineSize: 3, lineDataSymbolSize: 8,
  showValue: true, dataLabelPosition: "t", dataLabelColor: HEX.dk1, showLegend: true, legendPos: "b",
  showTitle: true, title: "Ville d'Enyellé, scénario central 2030 (FCFA/kWh livré)",
  catAxisTitle: "Prix du gasoil (FCFA/L)", showCatAxisTitle: true, catAxisTitleColor: HEX.accent3, catAxisTitleFontSize: 12,
  valAxisMinVal: 0, valAxisMaxVal: 900, valGridLine: { color: HEX.accent6, size: 0.5 }, catGridLine: { style: "none" } }, chartText));
box(s, [
  { text: "Lecture", options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } },
  { text: "Tout-diesel : 452 → 803 F/kWh", options: { bullet: true, breakLine: true } },
  { text: "Hybride : 356 → 377 F/kWh", options: { bullet: true, breakLine: true } },
  { text: "À 1 000 F/L : 367 contre 602, soit −39 %", options: { bullet: true, breakLine: true } },
  { text: "Optimum : 0,8–0,9 MWc, 2 MWh de batteries, 300 kW diesel ; 93–95 % solaire", options: { bullet: true, breakLine: true } },
  { text: "Diesel : ~20–28 000 L/an au lieu de 374 000 L/an", options: { bullet: true } },
], { x: 8.9, y: 1.5, w: 3.8, h: 4.9, fontSize: 15, paraSpaceAfter: 8 });
source(s, "Simulation horaire NASA POWER 2015–2024 calée sur PVGIS ; 8 %, 20 ans ; coûts unitaires hypothétiques (PV 1 $/Wc, batteries 400 $/kWh). Inclut réseau et branchements.");

// ---------- 5. Tableau des scénarios ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Diesel et scénarios" });
T(s, "Quatre scénarios recalculés au pas horaire");
s.addTable([
  [hdr("Scénario"), hdr("Demande (kWh/j)"), hdr("Tout-diesel (F/kWh)"), hdr("Hybride (F/kWh)"), hdr("Dimensionnement optimal"), hdr("CAPEX")],
  [cell("C1 Ville, central 2030 (70 %, 0,6 kWh/ménage)", { bold: true }), cell("2 549"), cell("452 – 803"), cell("356 – 377", { bold: true }), cell("0,8–0,9 MWc · 2 MWh · 300 kW"), cell("4,3–4,4 M$")],
  [cell("C2 Ville, haut 2030 (80 %, 0,9 kWh)"), cell("4 170"), cell("359 – 676"), cell("296 – 319", { bold: true }), cell("1,3–1,5 MWc · 3–4 MWh · 500 kW"), cell("5,5–6,2 M$")],
  [cell("C3 Ville + CIB (hypothèse de charge)"), cell("14 377"), cell("282 – 598"), cell("217 – 241", { bold: true }), cell("3,3–5,3 MWc · 6–12 MWh · 1,25 MW"), cell("9,8–15,1 M$")],
  [cell("C4 CIB seule, sans réseau public (hyp.)"), cell("11 828"), cell("248 – 558"), cell("188 – 224", { bold: true }), cell("2,7–4,4 MWc · 5–12 MWh"), cell("6,3–11,6 M$")],
], { x: 0.6, y: 1.5, w: 12.1, colW: [3.6, 1.4, 1.75, 1.55, 2.6, 1.2], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: 0.72, valign: "middle", fill: { color: HEX.lt1 } });
box(s, "Fourchettes = gasoil de 625 à 1 500 FCFA/L. La charge de la CIB (700 kW pendant les deux équipes, 120 kW sinon) est une hypothèse : seuls les horaires viennent de l'EIES 2016.", { x: 0.6, y: 5.35, w: 12.1, h: 0.9, fontSize: 15, color: C.text2 });
source(s, "outputs/dispatch/resultats_dispatch.csv – script scripts/dispatch_hybride.py.");

// ---------- 6. CIB ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Diesel et scénarios" });
T(s, "Pour la CIB, l'intérêt dépend de son prix du gasoil");
s.addChart(pres.charts.BAR, [
  { name: "Tout-diesel", labels: prices, values: [248, 328, 381, 452, 558] },
  { name: "Hybride solaire", labels: prices, values: [188, 202, 209, 217, 224] },
], Object.assign({ x: 0.6, y: 1.4, w: 7.6, h: 5.0, barDir: "col", barGrouping: "clustered", chartColors: [HEX.accent4, HEX.accent1],
  showValue: true, dataLabelPosition: "outEnd", dataLabelColor: HEX.dk1, showLegend: true, legendPos: "b",
  showTitle: true, title: "CIB seule, charge hypothétique 11 800 kWh/j (FCFA/kWh)",
  catAxisTitle: "Prix du gasoil payé par la CIB (FCFA/L)", showCatAxisTitle: true, catAxisTitleColor: HEX.accent3, catAxisTitleFontSize: 12,
  valAxisMinVal: 0, valAxisMaxVal: 650, valGridLine: { color: HEX.accent6, size: 0.5 }, catGridLine: { style: "none" } }, chartText));
card(s, 8.6, 1.5, 4.1, 2.1, C.background2, "cib-625");
s.addText([{ text: "−24 %", options: { fontSize: 40, bold: true, color: C.accent1, fontFace: THEME.headFontFace, breakLine: true } },
  { text: "au prix officiel de 625 F/L (188 contre 248 F/kWh)", options: { fontSize: 14, color: C.text1 } }], { isTextBox: true, x: 8.8, y: 1.6, w: 3.7, h: 1.9, margin: 0, valign: "top" });
card(s, 8.6, 3.85, 4.1, 2.1, C.background2, "cib-850");
s.addText([{ text: "−38 %", options: { fontSize: 40, bold: true, color: C.accent1, fontFace: THEME.headFontFace, breakLine: true } },
  { text: "à 850 F/L (202 contre 328 F/kWh)", options: { fontSize: 14, color: C.text1 } }], { isTextBox: true, x: 8.8, y: 3.95, w: 3.7, h: 1.9, margin: 0, valign: "top" });
source(s, "Profil : deux équipes 06h–14h30 et 17h–01h30, 6 j/7 (EIES 2016) ; puissance hypothétique. À confirmer avec le formulaire CIB (questions C2 et D1).");

// ---------- 7. Écart tarifaire ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Diesel et scénarios" });
T(s, "L'écart avec le tarif E2C reste structurel");
s.addChart(pres.charts.BAR, [
  { name: "FCFA/kWh", labels: ["Tarif E2C (BT)", "Hybride : coûts récurrents", "Hybride : production", "Hybride : coût complet", "Tout-diesel (1 000 F/L)"], values: [47, 69, 206, 367, 602] },
], Object.assign({ x: 0.6, y: 1.4, w: 7.8, h: 5.0, barDir: "bar", chartColors: [HEX.accent2, HEX.accent3, HEX.accent5, HEX.accent1, HEX.accent4],
  showValue: true, dataLabelPosition: "outEnd", dataLabelColor: HEX.dk1, showLegend: false,
  showTitle: true, title: "Ville d'Enyellé, scénario central 2030, gasoil à 1 000 FCFA/L",
  valAxisMinVal: 0, valAxisMaxVal: 700, valGridLine: { color: HEX.accent6, size: 0.5 }, catGridLine: { style: "none" } }, chartText));
box(s, [
  { text: "Trois leviers, à combiner", options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } },
  { text: "Subvention de l'investissement", options: { bullet: true, breakLine: true } },
  { text: "Tarif contractuel fondé sur le coût (délégation, décret 2017-252) ou autorisation rurale (art. 51)", options: { bullet: true, breakLine: true } },
  { text: "Client d'ancrage CIB : 367 → 232 F/kWh en moyenne si l'hypothèse de charge se confirme", options: { bullet: true, breakLine: true } },
  { text: "Usages productifs et financement d'appareils", options: { bullet: true } },
], { x: 8.7, y: 1.5, w: 4.0, h: 4.9, fontSize: 15, paraSpaceAfter: 8 });
source(s, "Tarif E2C : 44–49 FCFA/kWh, grille de 1994 (Pacte Mission 300 ; LIZIBA). Coûts récurrents = exploitation, remplacement des batteries, combustible.");

// ---------- 8. Carte zone ----------
pres.addSection({ title: "Géographie" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Géographie" });
T(s, "Enyellé, un îlot de densité loin des autres bassins");
s.addImage({ path: GEO + "carte1_zone_principale_clusters.png", x: 0.6, y: 1.3, h: 5.2, w: 5.2 * 1492 / 1422, altText: "Carte des localités autour d'Enyellé avec cercles de 5, 20 et 50 km" });
box(s, [
  { text: "Ce que montre la carte", options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } },
  { text: "Moins de 20 km : quasi vide (~3 000 hab. entre 5 et 20 km)", options: { bullet: true, breakLine: true } },
  { text: "Rive de l'Oubangui à 40–65 km : Boyellé (~8 300 hab.) et Bétou (~37 000 hab.)", options: { bullet: true, breakLine: true } },
  { text: "Rive RDC densément peuplée, hors périmètre institutionnel", options: { bullet: true, breakLine: true } },
  { text: "Prolonger le réseau au-delà de la ville n'a pas de sens économique", options: { bullet: true } },
], { x: 6.4, y: 1.4, w: 6.3, h: 4.9, fontSize: 15, paraSpaceAfter: 10 });
source(s, "Bâtiments Overture 2026-11-18.0 (incl. Google Open Buildings) ; WorldPop R2025A 100 m (2023) ; OSM. Populations WorldPop = minimums.");

// ---------- 9. Zoom Enyellé ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Géographie" });
T(s, "La ville : un réseau BT de 16 à 25 km suffit");
s.addImage({ path: GEO + "carte2_zoom_enyelle.png", x: 0.6, y: 1.3, h: 5.2, w: 5.2 * 1387 / 1422, altText: "Zoom sur Enyellé : bâtiments, routes et rivière Ibenga" });
const kp = [["1 179", "bâtiments détectés (médiane 60 m²)"], ["14 674", "habitants (RGPH-5 2023) ; WorldPop : 9 716"], ["16–25 km", "de réseau basse tension nécessaire"], ["6,5 km", "jusqu'au site industriel probable de la CIB (à vérifier)"]];
kp.forEach(([b, l], i) => {
  const y = 1.4 + i * 1.25;
  card(s, 6.4, y, 6.3, 1.05, C.background2, `kpi${i}`);
  s.addText(b, { isTextBox: true, x: 6.6, y: y + 0.1, w: 2.3, h: 0.85, fontSize: 28, bold: true, color: C.accent2, fontFace: THEME.headFontFace, valign: "middle", margin: 0 });
  box(s, l, { x: 9.0, y: y + 0.1, w: 3.6, h: 0.85, fontSize: 15, valign: "middle" });
});
source(s, "Centrale E2C non localisée dans OSM/Overture. WorldPop sous-estime la ville de 25 à 35 % (≈12 pers./bâtiment détecté : bâtiments manqués sous canopée).");

// ---------- 10. Population par distance ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Géographie" });
T(s, "Où vit la population côté Congo");
s.addChart(pres.charts.BAR, [
  { name: "Habitants", labels: ["< 5 km", "5–20 km", "20–50 km", "> 50 km"], values: [11299, 3056, 27647, 66273] },
], Object.assign({ x: 0.6, y: 1.4, w: 7.0, h: 5.0, barDir: "col", chartColors: [HEX.accent2], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: HEX.dk1,
  dataLabelFormatCode: "# ##0", showLegend: false, showTitle: true, title: "Population WorldPop 2023 par distance à Enyellé (zone 2,2–3,5° N ; 17,4–18,7° E)",
  valAxisMinVal: 0, valAxisMaxVal: 75000, valAxisLabelFormatCode: "# ##0", valGridLine: { color: HEX.accent6, size: 0.5 }, catGridLine: { style: "none" } }, chartText));
s.addTable([
  [hdr("Localité"), hdr("Bât."), hdr("Hab. (WP)"), hdr("Dist.")],
  [cell("Bétou"), cell("6 280"), cell("37 105"), cell("63 km")],
  [cell("Boyellé"), cell("1 631"), cell("8 341"), cell("40 km")],
  [cell("Enyellé"), cell("1 179"), cell("9 716"), cell("0")],
  [cell("Sans nom (Oubangui)"), cell("664"), cell("1 330"), cell("43 km")],
  [cell("Ikpembele (réfugiés)"), cell("555"), cell("1 490"), cell("80 km")],
  [cell("Sans nom (Oubangui)"), cell("503"), cell("1 582"), cell("42 km")],
  [cell("Mimbelli (Ibenga)"), cell("215"), cell("955"), cell("39 km")],
], { x: 7.9, y: 1.5, w: 4.8, colW: [2.1, 0.8, 1.1, 0.8], border: { type: "solid", pt: 0.5, color: HEX.accent6 }, rowH: 0.5, valign: "middle", fill: { color: HEX.lt1 } });
source(s, "WorldPop R2025A ; regroupement DBSCAN 120 m des bâtiments Overture. Valeurs minimales ; le district d'Enyellé compte 51 188 hab. (RGPH-5).");

// ---------- 11. Segmentation ----------
pres.addSection({ title: "Marché" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Marché" });
T(s, "Segmentation du marché à l'horizon 2030");
const seg = [
  ["Ville d'Enyellé", "3 470–4 400 ménages ; ~1 800 kWh/j", "Mini-réseau hybride sur réseau E2C réhabilité", C.accent1],
  ["CIB – scierie", "1,25 MW prévus (EIES) ; ~11 800 kWh/j (hyp.)", "Hybride sur site et/ou MT 6,5 km ; client d'ancrage", C.accent4],
  ["Services publics", "~15–20 sites : CSI, écoles, mairie, eau", "Raccordement + PV de secours (CSI)", C.accent5],
  ["Mokabi (Moualé), BPL (Lopola)", "Agréments 2024 ; puissance inconnue", "Hybridation sur site, projets séparés", C.accent3],
  ["Hameaux < 20 km", "~600 ménages", "Kits solaires (aucun opérateur PAYGo confirmé)", C.accent2],
  ["Rive de l'Oubangui", "~26 000 hab. ; Boyellé ~8 300", "Mini-réseaux locaux, phase 2", C.accent2],
  ["Déplacés venus de RDC", "15 043 pers. (Bétou + Enyellé, 2026)", "Solutions humanitaires avec HCR / PAM", C.accent4],
  ["Bétou", "~37 000 hab. ; Likouala Timber (24 h/24 en 2015)", "Marché distinct, phase 2", C.accent3],
];
seg.forEach(([n, size, sol, col], i) => {
  const cx = 0.6 + (i % 4) * 3.1, cy = 1.4 + Math.floor(i / 4) * 2.6;
  card(s, cx, cy, 2.9, 2.4, C.background2, `seg${i}`);
  s.addShape(pres.shapes.OVAL, { x: cx + 0.2, y: cy + 0.22, w: 0.32, h: 0.32, fill: { color: col }, line: { color: col }, objectName: `segdot${i}` });
  s.addText(n, { isTextBox: true, x: cx + 0.62, y: cy + 0.15, w: 2.2, h: 0.5, fontSize: 15, bold: true, color: C.text2, valign: "middle", margin: 0 });
  box(s, [{ text: size, options: { breakLine: true } }, { text: sol, options: { italic: true, color: C.accent3 } }], { x: cx + 0.2, y: cy + 0.75, w: 2.55, h: 1.55, fontSize: 13, paraSpaceAfter: 6, margin: 0 });
});
source(s, "Sources : RGPH-5 ; EIES 2016 ; SDAT Likouala 2015 ; IFRC DREF MDRCG029 (07/2026) ; agréments OpenLandContracts ; analyse géospatiale. Tailles 2030 en partie hypothétiques.");

// ---------- 12. Concurrence ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Marché" });
T(s, "Solutions actuelles : chères ou intermittentes");
const comp = [
  ["Réseau E2C local", "Service de 18 h à 21 h (2016) ; tarif 44–49 F/kWh ; dépend du don CIB de 1 500 L/mois de gasoil"],
  ["Groupes électrogènes privés", "« Courants mais coûteux » (SDAT 2015) ; > 500 F/kWh de seul carburant à 1 000 F/L (inférence)"],
  ["Kits solaires", "Aucun opérateur PAYGo confirmé au Congo-Brazzaville : lacune de marché"],
  ["Projets publics voisins", "Thermique d'Impfondo 5,64 MW (2023), volet solaire non mis en service ; rien d'annoncé pour Enyellé"],
  ["Logistique", "Corridor 13 en bitumage 2026–2030 : baisse attendue des coûts de transport"],
];
comp.forEach(([h, d], i) => {
  const y = 1.4 + i * 1.02;
  card(s, 0.6, y, 12.1, 0.88, i % 2 ? C.background1 : C.background2, `comp${i}`);
  s.addText(h, { isTextBox: true, x: 0.85, y, w: 3.4, h: 0.88, fontSize: 16, bold: true, color: C.text2, valign: "middle", margin: 0 });
  box(s, d, { x: 4.3, y, w: 8.2, h: 0.88, fontSize: 15, valign: "middle" });
});
source(s, "EIES 2016 (annexes) ; SDAT Likouala 2015 ; Alwihda Info 2023 ; Afrik21 ; ADIAC 2026.");

// ---------- 13. Feuille de route ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Marché" });
T(s, "Positionnement recommandé");
const ph = [
  ["Phase 1", "Ville d'Enyellé + CIB", "Mini-réseau hybride ~93 % solaire sur réseau réhabilité (16–25 km BT) ; interconnexion MT 6,5 km si le profil CIB le justifie", C.accent1],
  ["En parallèle", "Services essentiels et hors réseau", "PV pour le CSI et le pompage ; kits pour les hameaux ; volet humanitaire avec le HCR", C.accent5],
  ["Phase 2", "Rive de l'Oubangui et autres industriels", "Mini-réseau à Boyellé ; Bétou avec Likouala Timber ; Mokabi et BPL", C.accent2],
];
ph.forEach(([p, t, d, col], i) => {
  const x = 0.6 + i * 4.1;
  card(s, x, 1.5, 3.85, 4.4, C.background2, `phase${i}`);
  s.addText(p, { isTextBox: true, x: x + 0.25, y: 1.7, w: 1.8, h: 0.45, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, fill: { color: col } });
  s.addText(t, { isTextBox: true, x: x + 0.25, y: 2.35, w: 3.35, h: 0.9, fontSize: 19, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "top", margin: 0 });
  box(s, d, { x: x + 0.25, y: 3.3, w: 3.35, h: 2.4, fontSize: 17, margin: 0 });
});
box(s, "Cadre : autorisation d'électrification rurale (art. 51 du Code de l'électricité) ou délégation à tarif fondé sur le coût – à valider par un juriste.", { x: 0.6, y: 6.2, w: 12.1, h: 0.4, fontSize: 13, italic: true, color: C.accent3 });

// ---------- 14. Données manquantes ----------
pres.addSection({ title: "Suite" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Suite" });
T(s, "Six données à obtenir, par ordre d'impact");
const gaps = [
  ["Réponses de la CIB au formulaire", "prix du gasoil, courbe de charge jour/nuit, intérêt pour un achat d'électricité"],
  ["Prix réel du gasoil à Enyellé", "un simple relevé terrain"],
  ["Enquête 300–400 ménages", "et inventaire des commerces et institutions"],
  ["Centrale et réseau E2C", "localisation, état, tracé"],
  ["Population 2023 par quartier et village", "tableaux RGPH-5 et vérification terrain"],
  ["Mokabi et BPL", "puissance installée et intérêt"],
];
gaps.forEach(([h, d], i) => {
  const cx = 0.6 + (i % 2) * 6.15, cy = 1.45 + Math.floor(i / 2) * 1.6;
  card(s, cx, cy, 5.95, 1.4, C.background2, `gap${i}`);
  s.addText(String(i + 1), { isTextBox: true, x: cx + 0.2, y: cy + 0.35, w: 0.7, h: 0.7, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, shape: pres.shapes.OVAL, fill: { color: i < 2 ? HEX.accent1 : HEX.accent2 } });
  box(s, [{ text: h, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } }, { text: d, options: { fontSize: 14 } }], { x: cx + 1.1, y: cy + 0.15, w: 4.7, h: 1.1, valign: "middle", margin: 0 });
});
source(s, "Confiance : écart diesel/hybride ≈ 80 % ; géographie ≈ 75 % ; coûts absolus ≈ 50 % (pas de devis) ; scénarios CIB ≈ 35 % (charge supposée).");

// ---------- 15. Hypothèses ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Suite" });
T(s, "Hypothèses et limites");
box(s, [
  { text: "Hypothèses de modélisation", options: { bold: true, fontSize: 17, color: C.text2, breakLine: true } },
  { text: "PV 1 000 $/kWc + 200 $/kWc d'électronique ; batteries LFP 400 $/kWh, remplacées à 10 ans ; diesel 450 $/kW", options: { bullet: true, breakLine: true } },
  { text: "Réseau 0,9 M$ + 200 $/branchement ; 8 % sur 20 ans ; 600 FCFA/USD", options: { bullet: true, breakLine: true } },
  { text: "Ville 2030 : 18 050 hab. (+3 %/an), 70 % raccordés, 0,6 kWh/ménage/j, 700 kWh/j d'autres usages", options: { bullet: true, breakLine: true } },
  { text: "CIB : 700 kW en équipe, 120 kW sinon, 6 j/7 (puissance supposée)", options: { bullet: true } },
], { x: 0.6, y: 1.45, w: 5.9, h: 4.9, fontSize: 16, paraSpaceAfter: 10 });
box(s, [
  { text: "Limites", options: { bold: true, fontSize: 17, color: C.text2, breakLine: true } },
  { text: "Pas de devis : coûts absolus indicatifs", options: { bullet: true, breakLine: true } },
  { text: "Modèle simplifié : à valider avec HOMER ou MicroGridsPy et OpenDSS", options: { bullet: true, breakLine: true } },
  { text: "WorldPop sous-estime Enyellé de 25–35 % ; bâtiments manqués sous canopée", options: { bullet: true, breakLine: true } },
  { text: "Écart de ~11 % entre bases satellite d'ensoleillement", options: { bullet: true, breakLine: true } },
  { text: "Limites du district et centrale E2C non localisées", options: { bullet: true } },
], { x: 6.8, y: 1.45, w: 5.9, h: 4.9, fontSize: 16, paraSpaceAfter: 10 });
source(s, "Calculs reproductibles : dépôt boujieka, dossier enyelle/ (scripts/, outputs/).");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
