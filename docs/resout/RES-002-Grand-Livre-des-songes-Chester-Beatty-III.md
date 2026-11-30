---
title: "RES-002 — Le Grand Livre des songes (papyrus Chester Beatty III)"
subtitle: "Cadre d'édition du manuel ramesside d'interprétation des rêves pour RESOUT — Version 0.1 — cadre d'édition, corpus partiel"
date: "30 novembre 2026"
---

# Statut du document

**Version 0.1 — cadre d'édition, corpus partiel.**

Ce document fixe le cadre d'édition du livre des rêves du papyrus Chester Beatty III (British Museum EA10683) pour la base RESOUT. Il ne contient pas l'édition du texte. Le texte intégral du papyrus n'était pas accessible pendant sa rédaction : la notice du Thesaurus Linguae Aegyptiae (TLA) et la page de la Saxon Academy (SAE Leipzig) n'ont été vues qu'en résultats de recherche, et l'édition de Gardiner (1935) n'a pas été lue.

Règles appliquées :

- aucun texte égyptien, translittération, traduction, numéro de colonne ou de ligne n'est donné sans source ;
- le chiffre de **226 entrées n'est pas vérifié** et ne doit pas être communiqué (section 1.6) ;
- aucune traduction protégée n'est recopiée ; seules de brèves citations de notices muséales ou d'articles savants figurent, avec leur source ;
- chaque entrée porte le statut « vérifiée (source) » ou « à établir ».

Sources de vérité : `RES-000-sources.json`, `RES-000-sources-passe2.json` et `tools/synth.json`, complétées par des recherches web du 30 novembre 2026 limitées aux domaines britishmuseum.org, artsandculture.google.com (contenu du British Museum), faculty.washington.edu (PDF de S. B. Noegel) et cronfa.swansea.ac.uk. Aucune relecture par un égyptologue n'a encore eu lieu.

# 1. Présentation du manuscrit

## 1.1 Identification

| Élément | Donnée | Source | Statut |
|---|---|---|---|
| Nom usuel | Papyrus Chester Beatty III | British Museum, notices EA10683,1 à ,4 | vérifiée (BM) |
| Numéro d'inventaire | British Museum EA10683 | notices BM Y_EA10683-1 et -2 | vérifiée (BM) |
| Entrée au musée | Don de Sir Alfred et Lady Edith Chester Beatty ; acquisition en 1930 | notice BM EA10683,1 ; fact-check du corpus « outils » | vérifiée (BM) |
| Contenu du recto | Livre des rêves hiératique (« Dream book ») | notices BM ; TLA « Recto: Traumbuch » | vérifiée (BM, TLA) |
| Contenu du verso | Textes littéraires copiés par Qenherkhepshef (poème de Qadesh, lettre au vizir) | notice BM EA10683,2 | vérifiée (BM) |
| Dimensions | 35 × 172 cm | extrait de la notice d'objet TLA QL5ZSZPL2VFOFBEI2IDSOEKBVI | à établir (page non ouverte) |
| Identifiants Trismegistos | TM 139346 et 372043 | bibliographie de la notice BM EA10683,1 | vérifiée (BM) ; fiches TM non consultées |
| Homonymie à éviter | « 3 P. Beatty 3 = TM 61628 » sur papyri.info désigne le papyrus grec P47 (Nouveau Testament) | lacune de la première passe | vérifiée (papyri.info, en résultat) |

## 1.2 Cadres et colonnes

Le papyrus est monté en quatre cadres au British Museum. La correspondance suivante résulte du recoupement des quatre notices.

| Cadre | Recto (livre des rêves) | Verso (textes de Qenherkhepshef) | Source | Statut |
|---|---|---|---|---|
| EA10683,1 | colonnes 1-3 | colonnes 1-2 | notice BM ouverte (Firecrawl) | vérifiée (BM) |
| EA10683,2 | colonnes 4-7 | colonnes 2-3 | notice BM ouverte (Firecrawl) | vérifiée (BM) |
| EA10683,3 | colonnes 8-11 | colonnes 4-5 | extrait de notice BM en résultat de recherche | vérifiée (BM, extrait) |
| EA10683,4 | colonne 11 (fragments ; 47 fragments selon le BM) | colonne x+1 | extrait de notice BM en résultat de recherche | vérifiée (BM, extrait) |

Données codicologiques complémentaires, d'après l'extrait de la notice d'objet TLA (non ouverte) : le recto compte 11 colonnes et le verso 5 colonnes plus les restes d'une sixième ; le rouleau a été reconstitué par raccords (colonnes 5 à 11 et une partie des colonnes 1 à 5) ; 50 petits fragments restent non placés ; trois mains sont distinguées. **Statut : à établir.** L'écart entre « 47 fragments » (BM, cadre 4) et « 50 fragments non placés » (TLA) n'est pas résolu : il peut s'agir de deux ensembles différents.

## 1.3 Date de la copie et date de la composition

Il faut distinguer deux dates.

| Question | Position | Source | Statut |
|---|---|---|---|
| Date de la copie | « 1220BC (circa) » | notice BM EA10683,2 (date de production) | vérifiée (BM) |
| Date de la copie | début du règne de Ramsès II (1279-1213 av. J.-C.) | texte du BM sur Google Arts & Culture ; extrait de la notice d'objet TLA (main du recto) | vérifiée (BM) |
| Date de la composition | le texte « may well date back to the Twelfth Dynasty » ; langue de moyen égyptien, graphie du début de l'époque ramesside | Gardiner 1935, vol. I, d'après les extraits OCR vus en recherche ; page exacte non lue | vérifiée (Gardiner, extrait) ; page à établir |
| Position de Szpakowska 2011 | discute « the context and dating » du manuel ; accepte ou non l'origine Moyen Empire : inconnu | notice Cronfa 661 | à établir |

Les deux dates du British Museum (vers 1220 et début du règne de Ramsès II) ne sont pas strictement identiques. RESOUT retient « copie ramesside, XIXᵉ dynastie, règne de Ramsès II » et cite les deux formulations. La XIIᵉ dynastie est présentée comme une **hypothèse de composition formulée par Gardiner**, jamais comme une date du manuscrit.

## 1.4 Provenance : Deir el-Médineh

La notice BM EA10683,1 donne la provenance Deir el-Médineh, le village des artisans de la nécropole thébaine. Le papyrus appartient au groupe des papyrus Chester Beatty liés à cette communauté. L'étude de référence sur ce point est Pestman 1982 (section 3). **Statut : vérifiée (BM).**

## 1.5 Qenherkhepshef et les propriétaires successifs

| Élément | Donnée | Source | Statut |
|---|---|---|---|
| Copiste du recto | scribe inconnu, « main littéraire » | notice BM EA10683,2 | vérifiée (BM) |
| Copiste du verso | Qenherkhepshef (graphies : Qenherkhepeshef, Qeniherkhepshef) | notices BM EA10683,1 à ,4 | vérifiée (BM) |
| Propriétaires ultérieurs | Khaemnun et Amennakht | notice BM EA10683,2 | vérifiée (BM) |
| Propriétaires ultérieurs | Khaemamen et Amennakht | texte du BM sur Google Arts & Culture | vérifiée (BM) |
| Étude de la chaîne des propriétaires | Pestman 1982, « Who Were the Owners… », p. 155-172 ; le TLA renverrait aux p. 159 et suivantes | bibliographie SAE ; extrait TLA | vérifiée (SAE) |

Deux points restent ouverts : la graphie du premier successeur (Khaemnun ou Khaemamen, deux textes du même musée) et l'attribution de Pestman 1982 à la bibliographie du British Museum. La première passe l'y avait lue ; la deuxième ne l'a trouvée que dans le TLA et la SAE.

## 1.6 Nombre d'entrées : non établi

Aucun comptage n'a été lu dans une source primaire. Les chiffres suivants circulent et se contredisent :

| Comptage | Origine rapportée | Statut |
|---|---|---|
| 139 favorables, 83 défavorables, 4 de la section de Seth (total 226) | résumé Academia ; inventaire de la première passe | non vérifié |
| 143 favorables, 91 défavorables dans la section principale, 4 dans la section de Seth | attribué à Oppenheim 1956 par un site non académique | non vérifié |
| « 227 entries » | résumé de recherche, lien avec ce papyrus incertain | non vérifié |
| « plus de deux cents » prédictions | article de vulgarisation Spoken Past | non vérifié |
| « 108 rêves » | sites de vulgarisation, sans source | non vérifié |

L'écart tient probablement au traitement des lignes lacunaires. **Décision : aucun chiffre n'est communiqué tant que le recomptage décrit en section 7 n'est pas fait.** Le seul nombre appuyé par une citation de Gardiner concerne la section de Seth : « Only four dreams are preserved under this » (extrait OCR, section 2.3).

# 2. Structure du texte

## 2.1 Protase, verdict, apodose

Le British Museum décrit la mise en page : chaque ligne horizontale décrit un rêve, suivi du diagnostic « bon » ou « mauvais », puis de l'interprétation (texte du BM sur Google Arts & Culture). Noegel décrit la même structure en termes techniques : une protase, une évaluation de l'image onirique comme *nfr* « bon » ou *ḏw* « mauvais », puis une apodose (PDF de l'auteur, vu en résultat de recherche).

| Élément | Rôle | Exemple de la notice BM (citation brève) |
|---|---|---|
| Protase | le rêve vu | « if a man sees himself in a dream looking out of a window » |
| Verdict | *nfr* « bon » ou *ḏw* « mauvais » | « good » |
| Apodose | ce que le rêve annonce | « it means the hearing of his cry » |

Source de la citation : texte du British Museum, « The Dream Book », Google Arts & Culture.

Noegel signale que l'insertion explicite de « bon » et « mauvais » entre le rêve et son interprétation a fait penser à certains auteurs à l'adoption d'une tradition étrangère (extrait de recherche, PDF de l'auteur). RESOUT consigne ce point comme débat savant, sans le trancher.

## 2.2 Ordre et encre rouge

- Les rêves favorables viennent en premier, les défavorables ensuite (texte BM, Google Arts & Culture). **Vérifiée (BM).**
- Le mot « mauvais » est écrit à l'encre rouge, « the colour of ill omen » (texte BM, Google Arts & Culture) ; la notice EA10683,2 mentionne « Red ink » dans l'état de conservation. **Vérifiée (BM).**

Conséquence pour le schéma : le champ `verdict.encre` est renseigné ligne par ligne d'après les planches, sans être déduit du verdict.

## 2.3 Sections des suivants d'Horus et des suivants de Seth

| Section | Donnée | Source | Statut |
|---|---|---|---|
| Suivants d'Horus | section principale ; sa fin se trouve dans le cadre EA10683,3 (colonnes 8-11) | notice BM EA10683,3 ; arbitrage de la deuxième passe | vérifiée (BM) pour le cadre ; limites exactes à établir |
| Suivants de Seth | section distincte ; « Only four dreams are preserved under this » | Gardiner 1935, extrait OCR ; Ahmed 2020 ; Spoken Past | vérifiée (Gardiner, extrait) |
| Début de la section de Seth | « 11, 1 » selon un extrait, « 11, 19 » selon un autre extrait du même PDF | deux extraits OCR divergents de Gardiner 1935 | à établir |
| Support matériel | colonne 11, en partie sur les fragments du cadre EA10683,4 | notice BM EA10683,4 | vérifiée (BM) |

## 2.4 Formule à Isis

| Point | Donnée | Source | Statut |
|---|---|---|---|
| Existence | une formule finale récitée au réveil, qui identifie le dormeur à Horus protégé par Isis | extrait de la page SAE Leipzig (traduction allemande du recto) | vérifiée (SAE, extrait) |
| Rubrique et offrandes | rubrique « paroles dites par un homme qui s'éveille en sa place » ; pain-pesen, herbes fraîches, bière, encens (la myrrhe n'est pas confirmée) | blog isiopolis.com qui suit Gardiner (source non savante) | à établir |
| Localisation | fin de la section des suivants d'Horus, donc colonnes 8 à 10 du recto | déduction à partir de la notice BM EA10683,3 | à établir (déduction) |
| Référence « r. 10,10-19 » | connue de mémoire par un agent | aucune | non vérifiée, ne pas utiliser |

L'incipit anglais rapporté par le blog n'est pas reproduit ici : il dérive probablement de la traduction protégée de Gardiner.

# 3. Sources d'édition et droits

| Source | Contenu utile | Accès | Droits | Usage dans RESOUT |
|---|---|---|---|---|
| **TLA**, texte « Recto: Traumbuch », ID OOJE2N5KYNAZ5HEVCBHGI233J4 ; objet parent QL5ZSZPL2VFOFBEI2IDSOEKBVI | translittération, lemmatisation et traduction allemande du recto ; auteurs Marc Brose avec Lutz Popko, Svenja Damm et Peter Dils ; cite Gardiner 1935, vol. 1, p. 7-23, et vol. 2, pl. 5-8a et 12 | en ligne ; domaine injoignable pendant la session (vu en résultat de recherche, miroir tla.digital inclus) | publications de données brutes et API Thesauri sous **CC BY-SA 4.0** ; le site lui-même ne permet que la copie de données ponctuelles pour la recherche, au plus 10 pages, pas de sous-corpus | **Source de base**, à importer par l'API ou les données brutes, jamais par extraction du site. Confirmation écrite demandée au TLA (BBAW, Jägerstraße 22/23, 10117 Berlin ; coordinateur D. A. Werning) avant usage commercial. Le partage à l'identique s'applique aux données TLA adaptées, pas au code de l'application (analyse non juridique). |
| **SAE Leipzig**, « Papyrus Chester Beatty III rto (Papyrus London BM EA 10683 rto) » | traduction allemande savante du recto, dont l'entrée de l'âne et la formule finale | hôte sae.saw-leipzig.de injoignable ; vu en résultat de recherche | **licence non lue** | contrôle et comparaison seulement, jusqu'à lecture de la licence |
| **Gardiner 1935**, *Hieratic Papyri in the British Museum, Third Series: Chester Beatty Gift*, 2 vol. | édition princeps : planches, hiéroglyphisation, traduction anglaise, numérotation colonne-ligne | bibliothèques ; une numérisation circule sur archive.org sans autorisation connue | Gardiner est mort en 1963 : protégé dans l'UE jusqu'au 31/12/2033 (une notice du Griffith Institute donne 1965, ce qui reporterait l'échéance à fin 2035) | citer les références (page, planche, ligne) ; **ne pas reproduire la traduction** ; consulter en bibliothèque |
| **Szpakowska 2003**, *Behind Closed Eyes*, Classical Press of Wales, ISBN 9780954384500 (chapitre « Dream Interpretation », p. 61-122 selon la table JSTOR) | synthèse sur les rêves et le manuel ramesside | JSTOR ou bibliothèque | protégé (autrice vivante) | cadrage scientifique ; citations brèves |
| **Szpakowska 2011**, « Dream Interpretation in the Ramesside Age », *Ramesside Studies in Honour of K. A. Kitchen*, Bolton, p. 509-517 | contexte et datation du manuel (r. 1-11) | notice Cronfa 661 | protégé | datation, fonction du manuel |
| **Noegel et Szpakowska**, « 'Word Play' in the Ramesside Dream Manual », *SAK* 35, p. 193-212 (2006 ou 2007 selon les notices) | inventaire et commentaire des jeux de mots du recto 1-11 ; typologie | PDF de l'auteur (faculty.washington.edu) ; Cronfa 11764 | version auteur ; droits de l'éditeur (Buske) réservés | champ `mecanisme_linguistique` ; citer, ne pas republier |
| **Noegel 2006** (« Noegel 45 TGD 2006 », PDF de l'auteur) | entrée de l'âne, r. 2,21 | PDF de l'auteur | version auteur ; droits de l'éditeur réservés | entrée vérifiée (section 6) |
| **Noegel 2009** (« Noegel 57 - OI 2009 », volume *Divination and Interpretation of Signs in the Ancient World*) | entrée de la lune, r. 5,22 | PDF de l'auteur | version auteur ; droits de l'éditeur réservés | entrée vérifiée (section 6) |
| **British Museum**, notices EA10683,1 à ,4 et texte « The Dream Book » (Google Arts & Culture) | identification, cadres, date, provenance, deux exemples d'entrées | libre | textes consultables ; images sous CC BY-NC-SA 4.0 (non commercial, 750 px), licence commerciale payante sur devis auprès de BM Images | citations brèves avec source ; budgéter une licence BM Images pour les vues du papyrus |
| **Pestman 1982** ; **Pinch 1994** (fig. 32) | propriétaires ; magie et rêves | bibliothèque | protégés | contexte |

Ressources écartées ou à manier avec prudence : traduction attribuée à Lichtheim (absence probable dans *AEL* II, non confirmée) ; TUAT NF 4 de Quack (2008, p. 331-385), qui traite des textes **démotiques** et non du manuel hiératique ; Kitchen, *KRI* IV p. 85 (renvoi non confirmé) ; modèle de traduction « akhet » (CC BY-NC-SA 4.0, exclu de l'offre payante) ; pages attalus.org (traducteur et base non établis).

# 4. Protocole d'édition entrée par entrée

Chaque entrée suit dix étapes. Une étape non franchie bloque le passage au statut « vérifiée ».

| Étape | Opération | Contrôle de sortie |
|---|---|---|
| 1. Localisation | Attribuer cadre, colonne et ligne d'après la notice TLA et les planches de Gardiner ; créer l'identifiant `CB3-r.col.ligne`, ou un identifiant provisoire `CB3-Pnnn` tant que la ligne n'est pas lue. | La localisation est lue dans une source, jamais déduite d'un voisinage. |
| 2. Import | Importer la phrase TLA par l'API Thesauri ou les publications de données brutes ; enregistrer l'identifiant de phrase, la version du jeu de données et la date d'import. | Aucun contenu tiré du site web par extraction. |
| 3. Collation | Comparer la phrase TLA avec la planche de Gardiner (et, si la licence est acquise, l'image BM) ; noter lacunes, restitutions et lectures divergentes. | Chaque restitution est marquée et attribuée. |
| 4. Hiéroglyphisation | Encoder le texte hiéroglyphique en MdC, puis en Unicode (API mdc2unicode du TLA, sortie CC0) ; noter la référence de planche pour le hiératique. | Rendu contrôlé avec Noto Sans Egyptian Hieroglyphs. |
| 5. Translittération | Reprendre la translittération TLA dans la convention Unicode égyptologique (RES-012) ; consigner toute divergence de lecture. | Source et licence renseignées (CC BY-SA 4.0). |
| 6. Traduction | Traduire en français et en anglais à partir de la translittération et du lexique, sans partir de Gardiner ; citer la traduction TLA allemande comme source de contrôle. | Toute citation d'une traduction protégée reste brève et sourcée ; type de traduction déclaré. |
| 7. Analyse | Résumer la scène (protase), extraire les symboles, saisir le verdict (*nfr* / *ḏw*), l'encre observée et l'apodose. | Verdict et encre lus séparément sur la planche. |
| 8. Mécanisme et rapprochements | Documenter le jeu de mots d'après Noegel et Szpakowska (ou « aucun documenté ») ; ajouter les rapprochements avec leur étiquette (ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE). | Aucun mécanisme inventé ; aucun rapprochement africain étiqueté ATTESTÉ. |
| 9. Droits, bibliographie, incertitudes | Renseigner les licences de chaque champ, la bibliographie et la liste des incertitudes. | Champ juridique complet. |
| 10. Double relecture | Relecture R1 par un égyptologue (philologie, étapes 1 à 8) ; relecture R2 indépendante (sources, droits, cohérence du schéma, étapes 1, 2, 9) ; désaccord arbitré par un troisième lecteur ; gel de la version. | Deux visas datés ; statut passé à « vérifiée » seulement après les deux visas. |

Règles transverses : une entrée lacunaire reste dans la base avec le verdict « lacunaire » ; une entrée dont la ligne n'est pas lue garde l'identifiant provisoire ; une correction après gel crée une nouvelle version et non une réécriture.

# 5. Schéma de données

Le schéma formel est publié dans `RES-002-schema.json` (JSON Schema, draft 2020-12).

| Champ | Type | Contenu | Obligatoire |
|---|---|---|---|
| `id` | chaîne | `CB3-r.col.ligne` (ex. `CB3-r.2.21`) ou provisoire `CB3-Pnnn` | oui |
| `version` | chaîne | version de l'entrée (ex. `0.1`) | oui |
| `manuscrit` | objet | cote (`BM EA10683`), cadre (`,1` à `,4`), face, identifiants TLA d'objet et de texte, Trismegistos | oui |
| `colonne` | entier ou nul | colonne du recto (1 à 11) | oui (nul si à établir) |
| `ligne` | entier ou nul | ligne dans la colonne | oui (nul si à établir) |
| `localisation` | objet | statut (`vérifiée` ou `à établir`) et source de la localisation | oui |
| `section` | énumération | `suivants_horus`, `suivants_seth`, `formule_isis`, `indeterminee` | oui |
| `texte_hieratique` | objet | référence de planche (Gardiner), référence d'image et licence de l'image | non |
| `texte_hieroglyphique` | objet | encodage MdC, chaîne Unicode, source, licence | non |
| `translitteration` | objet | texte, convention, source, licence | non |
| `traductions` | tableau | pour chaque traduction : langue (`fr`, `en`, `de`), texte, type (traduction de la source, traduction RESOUT, paraphrase), source, licence, citation brève ou non | oui (au moins une, éventuellement vide de texte) |
| `scene` | objet | résumé de la protase, rêveur désigné par le texte | oui |
| `symboles` | tableau | termes et catégories (objet, animal, action, lieu, personne, divinité, corps, autre) | non |
| `verdict` | objet | valeur (`bon`, `mauvais`, `lacunaire`, `indetermine`), terme égyptien (*nfr*, *ḏw*), encre (`noire`, `rouge`, `inconnue`), source | oui |
| `apodose` | objet | résumé de l'interprétation, source | oui |
| `mecanisme_linguistique` | objet | type (paronomase, allitération, antanaclase, translexical, association sémantique, autre, aucun documenté, à établir), description, mots en jeu, source | oui |
| `rapprochements` | tableau | corpus, référence, étiquette (ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE), source | non |
| `certitude` | objet | statut de l'entrée (`vérifiée` ou `à établir`), source, note | oui |
| `statut_juridique` | objet | licences du texte, de la translittération, des traductions et des images, restrictions, autorisation obtenue | oui |
| `bibliographie` | tableau | référence, pages, URL, rôle | oui |
| `incertitudes` | tableau de chaînes | points non résolus | oui |
| `relectures` | tableau | étape, rôle (R1, R2, arbitre), date, décision | oui (vide avant relecture) |

Exemple : l'entrée de l'âne, telle qu'elle peut être saisie aujourd'hui. Les champs non lus restent nuls. Les deux citations brèves viennent de Noegel (anglais, PDF de l'auteur) et de la SAE (traduction française de l'extrait allemand, rapportée dans l'inventaire).

```json
{
  "id": "CB3-r.2.21",
  "version": "0.1",
  "manuscrit": {
    "cote": "BM EA10683",
    "cadre": ",1",
    "face": "recto",
    "tla_objet": "QL5ZSZPL2VFOFBEI2IDSOEKBVI",
    "tla_texte": "OOJE2N5KYNAZ5HEVCBHGI233J4",
    "trismegistos": ["139346", "372043"]
  },
  "colonne": 2,
  "ligne": 21,
  "localisation": {
    "statut": "vérifiée",
    "source": "Noegel 2006 (PDF de l'auteur), r. 2,21 ; non contrôlée sur Gardiner 1935 ni sur le TLA"
  },
  "section": "suivants_horus",
  "texte_hieratique": {
    "planche": null,
    "image": null,
    "licence_image": null
  },
  "texte_hieroglyphique": {
    "mdc": null,
    "unicode": null,
    "source": null,
    "licence": null
  },
  "translitteration": {
    "texte": null,
    "convention": "Unicode égyptologique (RES-012)",
    "source": "TLA OOJE2N5KYNAZ5HEVCBHGI233J4 (à importer)",
    "licence": "CC BY-SA 4.0"
  },
  "traductions": [
    {
      "langue": "en",
      "texte": "eating the flesh of a donkey: good; (it means) he will become great",
      "type": "traduction_source",
      "source": "S. B. Noegel 2006, PDF de l'auteur (faculty.washington.edu)",
      "licence": "droits de l'éditeur réservés ; citation brève",
      "citation_breve": true
    },
    {
      "langue": "fr",
      "texte": "manger de la chair d'âne : bon ; il deviendra grand",
      "type": "paraphrase",
      "source": "SAE Leipzig, traduction allemande du recto, d'après un extrait de recherche",
      "licence": "licence SAE non lue ; citation brève",
      "citation_breve": true
    }
  ],
  "scene": {
    "resume": "Le rêveur mange de la chair d'âne.",
    "reveur": "homme (formulaire du manuel ; à contrôler sur la ligne)"
  },
  "symboles": [
    {"terme": "âne", "categorie": "animal"},
    {"terme": "manger de la chair", "categorie": "action"}
  ],
  "verdict": {
    "valeur": "bon",
    "terme_egyptien": "nfr",
    "encre": "inconnue",
    "source": "Noegel 2006 ; SAE Leipzig"
  },
  "apodose": {
    "resume": "Il deviendra grand.",
    "source": "Noegel 2006 ; SAE Leipzig"
  },
  "mecanisme_linguistique": {
    "type": "paronomase",
    "description": "Jeu de mots entre ꜥꜣ « âne » et ꜥꜣ « grand ».",
    "mots": [
      {"forme": "ꜥꜣ", "sens": "âne"},
      {"forme": "ꜥꜣ", "sens": "grand"}
    ],
    "source": "Noegel 2006 ; Noegel et Szpakowska, SAK 35"
  },
  "rapprochements": [],
  "certitude": {
    "statut": "vérifiée",
    "source": "Noegel 2006 ; SAE Leipzig",
    "note": "Sens concordant chez deux sources savantes ; mot à mot non lu. La paraphrase « être promu » vient d'un blog et est écartée."
  },
  "statut_juridique": {
    "texte_ancien": "domaine public",
    "translitteration": "CC BY-SA 4.0 (TLA), à importer par l'API",
    "traductions": "citations brèves sous droit de citation ; traduction RESOUT à produire",
    "images": "BM : CC BY-NC-SA 4.0 ; licence commerciale BM Images requise",
    "autorisation_obtenue": false
  },
  "bibliographie": [
    {"reference": "Gardiner 1935, Hieratic Papyri in the British Museum, Third Series", "pages": null, "url": "https://library.britishmuseum.org/bib/204712", "role": "édition princeps"},
    {"reference": "Noegel 2006 (Noegel 45 TGD 2006)", "pages": null, "url": "https://faculty.washington.edu/snoegel/PDFs/articles/Noegel%2045%20TGD%202006.pdf", "role": "traduction et jeu de mots"},
    {"reference": "SAE Leipzig, Papyrus Chester Beatty III rto", "pages": null, "url": "https://sae.saw-leipzig.de/de/dokumente/papyrus-london-bm-ea-10683-rto", "role": "traduction allemande"}
  ],
  "incertitudes": [
    "Ligne r. 2,21 donnée par Noegel, non contrôlée sur la planche.",
    "Couleur de l'encre du verdict non observée.",
    "Translittération et mot à mot non lus (TLA et SAE injoignables)."
  ],
  "relectures": []
}
```

# 6. Entrées déjà vérifiées

Quatre entrées sont vérifiées par une source muséale ou savante. Les formulations sont celles des sources (citations brèves) ; la traduction française est une paraphrase de travail de RESOUT, à remplacer par la traduction établie à l'étape 6.

| Identifiant | Rêve (protase) | Verdict | Apodose | Formulation de la source | Mécanisme | Colonne et ligne | Source | Statut |
|---|---|---|---|---|---|---|---|---|
| CB3-P001 | se voir regarder par une fenêtre | bon | que son cri soit entendu | « if a man sees himself in a dream looking out of a window, good; it means the hearing of his cry » | à établir | à établir | British Museum, « The Dream Book » (Google Arts & Culture) | vérifiée (BM) |
| CB3-P002 | voir son lit prendre feu | mauvais | chasser son épouse | « if a man sees himself in a dream with his bed catching fire, bad; it means driving away his wife » | à établir | à établir | British Museum, « The Dream Book » (Google Arts & Culture) | vérifiée (BM) |
| CB3-r.2.21 | manger de la chair d'âne | bon | il deviendra grand | « eating the flesh of a donkey: good; (it means) he will become great » | paronomase ꜥꜣ « âne » / ꜥꜣ « grand » | r. 2,21 (selon Noegel ; non contrôlée sur l'édition) | Noegel 2006 (PDF de l'auteur) ; concordance de la SAE Leipzig | vérifiée (Noegel, SAE) |
| CB3-r.5.22 | voir la lune quand elle s'est levée | bon | son dieu lui est clément | « seeing the moon when it is risen; good, (it means) being clement to him by his god » | à établir | r. 5,22 (selon Noegel ; non contrôlée sur l'édition) | Noegel 2009 (« Noegel 57 - OI 2009 », PDF de l'auteur, vu en résultat de recherche) | vérifiée (Noegel) |

Remarques :

- Pour l'âne, la formule « être promu » circule sur des blogs ; elle est écartée.
- Les cadres se déduisent des colonnes : r. 2,21 relève du cadre EA10683,1 et r. 5,22 du cadre EA10683,2.
- Les entrées CB3-P001 et CB3-P002 recevront leur identifiant définitif quand leur ligne sera lue dans le TLA ou dans Gardiner.

## 6.1 Entrées signalées mais non retenues

| Motif | Ce qui est rapporté | Raison du rejet provisoire | Statut |
|---|---|---|---|
| Crocodile | Noegel et Szpakowska (SAK 35) commentent un rêve où l'on mange de la chair de crocodile, relié à des fonctionnaires (Gardiner note que les fonctionnaires sont souvent comparés aux crocodiles pour leur avidité) ; association crocodiles-fonctionnaires aussi en r. 5,11 et r. 5,17 | le résumé de recherche est contradictoire sur le verdict et ne donne pas la formulation | à établir |
| Se voir mort | longue vie | sources non savantes seulement | à établir |
| Boire de la bière chaude | souffrance | sources non savantes seulement | à établir |
| Sandales blanches | errer sur la terre | sources non savantes seulement | à établir |

# 7. Plan de saisie complète

## 7.1 Prérequis

1. **Accès au TLA** : autoriser les hôtes thesaurus-linguae-aegyptiae.de, tla.digital et aaew.bbaw.de dans l'environnement de travail, ou passer par les jeux de données publiés (Hugging Face, publications de données brutes de l'AAEW).
2. **Autorisation écrite du TLA** pour l'usage commercial des données CC BY-SA 4.0 et pour les modalités d'attribution.
3. **Lecture de la licence de la SAE Leipzig** avant toute réutilisation de sa traduction.
4. **Accès en bibliothèque** à Gardiner 1935 (vol. I et II), Szpakowska 2003 et 2011, Noegel et Szpakowska (SAK 35).
5. **Devis BM Images** pour les vues du papyrus.
6. **Relecteurs** : un égyptologue pour R1, un second lecteur pour R2 ; contact proposé avec le projet « Dr Freud along the Nile » (L. Prada, Uppsala).

## 7.2 Estimation de charge (hypothèse)

L'estimation suivante est une **hypothèse de planification**, fondée sur un nombre d'entrées supposé de l'ordre de deux cents (aucun comptage n'étant vérifié) et sur des durées unitaires non mesurées.

| Poste | Durée unitaire supposée | Formule |
|---|---|---|
| Étapes 1 à 5 (localisation, import, collation, encodage) | 20 à 30 min | N × 0,33 à 0,5 h |
| Étapes 6 à 9 (traduction, analyse, droits) | 30 à 45 min | N × 0,5 à 0,75 h |
| Relecture R1 | 15 min | N × 0,25 h |
| Relecture R2 | 10 min | N × 0,17 h |
| Arbitrages | 10 % des entrées × 30 min | N × 0,05 h |

Pour N = 200, cela donne entre 260 et 340 heures environ. La valeur est à recalculer après un pilote de 20 entrées, qui mesurera les durées réelles.

## 7.3 Contrôle qualité

- **Recomptage** des entrées sur la notice TLA, puis contrôle sur Gardiner ; publication du comptage avec sa méthode (traitement des lignes lacunaires, section de Seth à part).
- **Validation automatique** de chaque entrée contre `RES-002-schema.json`.
- **Échantillon de contrôle** : 10 % des entrées vérifiées relues par un troisième lecteur.
- **Traçabilité** : identifiant de phrase TLA, version du jeu de données et date d'import pour chaque entrée.
- **Contrôle juridique** : aucune traduction de Gardiner en base ; citations brèves seulement, sourcées.
- **Tableau de bord** : nombre d'entrées par statut (à établir, vérifiée), par verdict et par section.

# 8. Questions ouvertes

1. Nombre exact d'entrées, par verdict et par section.
2. Localisation de la formule à Isis (colonne et lignes) et texte exact de sa rubrique.
3. Début exact de la section de Seth : « 11, 1 » ou « 11, 19 » selon les extraits de Gardiner.
4. Lignes des entrées de la fenêtre et du lit en feu.
5. Contrôle des lignes r. 2,21 (âne) et r. 5,22 (lune) sur les planches.
6. Graphie du propriétaire successeur de Qenherkhepshef : Khaemnun ou Khaemamen.
7. Pagination de Gardiner : p. 9-27 et pl. 5-12 (BM et première passe) ou p. 7-23 et pl. 5-8a et 12 (TLA).
8. Écart entre 47 fragments (BM, cadre 4) et 50 fragments non placés (TLA).
9. Position de Szpakowska (2003, 2011) sur l'origine Moyen Empire.
10. Licence de la traduction SAE Leipzig.
11. Date de décès de Gardiner (1963 ou 1965) et donc fin de protection dans l'UE (2033 ou 2035).
12. Conditions d'un usage commercial des données TLA, à confirmer par écrit.
