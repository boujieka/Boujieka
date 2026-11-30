---
title: "RES-004 — Encyclopédie des symboles"
subtitle: "Ontologie, modèle de fiche et fiches initiales de l'oniromancie égyptienne dans RESOUT"
date: "30 novembre 2026"
---

**Statut : Version 0.1 — projet, à valider par un égyptologue.**

Sources de vérité : `RES-000-sources.json`, `RES-000-sources-passe2.json` et `tools/synth.json`. Toute donnée historique de ce document en provient et y renvoie entre crochets. Ce qui n'y figure pas est noté « À établir ».

# 1. Objet et périmètre

L'Encyclopédie des symboles est la base de connaissances qui relie une image onirique (« ce que le rêveur a vu ou fait ») à une ou plusieurs interprétations documentées. Elle sert le moteur d'interprétation de RESOUT et les fiches pédagogiques de l'application.

Trois principes la gouvernent :

1. **La source avant le sens.** Une interprétation n'existe dans RESOUT que si elle est rattachée à une source précise, avec son étiquette de fiabilité.
2. **Pas de dictionnaire fermé.** Un symbole n'a pas de sens unique : son sens dépend de l'action, du contexte, de la qualification du rêveur et de la source (voir 2.3).
3. **L'absence est une information.** Quand les sources ne donnent rien, la fiche le dit (NON DOCUMENTÉ) au lieu de combler le vide.

L'état actuel de la documentation impose une forte prudence. Le texte complet du manuel hiératique (Gardiner 1935) n'a pas été lu pendant la collecte, et le nombre d'entrées publié n'est pas fiable : les comptages 139/83/4, 143/91/4, 227 et 108 se contredisent [RES-000 : synthèse, constat 1 ; contradiction résolue n° 1]. Aucun chiffre d'entrées ne doit donc être affiché avant le recomptage prévu au plan de constitution (section 6).

# 2. Ontologie

## 2.1 Étiquettes de fiabilité

| Étiquette | Définition dans RESOUT | Condition d'emploi pour une signification |
|---|---|---|
| ATTESTÉ | Donnée lue dans une source égyptienne primaire ou une édition savante qui la cite. | Une signification n'est ATTESTÉ que si une **entrée de manuel de rêves** la donne explicitement (image, verdict, interprétation). |
| PARALLÈLE | Donnée attestée dans une autre tradition (Mésopotamie, Bible, Grèce, Byzance, islam, Afrique documentée) ou dans un contexte égyptien non oniromantique. | Ne vaut jamais preuve d'un sens égyptien ; aucune filiation n'est supposée. |
| HYPOTHÈSE | Reconstruction raisonnée de l'équipe ou d'un auteur, non confirmée par une entrée de manuel. | Toujours signalée comme telle ; s'applique notamment à toute transposition d'un récit vers une règle générale et à toute analogie contemporaine. |
| TRADITION ORALE | Interprétation recueillie dans une tradition vivante et documentée par une étude identifiée. | Réservée aux données ethnographiques publiées ; jamais présentée comme égyptienne. |
| NON DOCUMENTÉ | Aucune source des fichiers RES-000 ne donne d'information. | La fiche reste vide de contenu interprétatif et porte « À établir ». |

Règle de cohérence : aucune filiation entre l'oniromancie égyptienne et les traditions d'Afrique subsaharienne n'est démontrée [RES-000 : synthèse, constat 9 ; contradiction résolue n° 37]. Les données africaines ne peuvent recevoir que PARALLÈLE ou TRADITION ORALE [RES-000 : critique, périmètre].

## 2.2 Catégories de symboles

| Code | Catégorie | Contenu | Exemple documenté dans les fichiers |
|---|---|---|---|
| DIV | Divinités | Dieux et figures divines vues en rêve ou invoquées | Isis, Bès, Ptah (récit), Hathor (récit) |
| ANI | Animaux | Animaux vus, mangés, rencontrés | Âne (chair d'âne) ; faucon (récit de Bentresh) |
| ELE | Éléments | Feu, eau, terre, air | Feu (dans l'image du lit qui prend feu) |
| PER | Personnes | Proches, défunts, inconnus, spécialistes | Défunts (lettres aux morts) |
| LIE | Lieux | Temples, maisons, tombes, paysages | Sanctuaire (Hérodote II 141, récit) |
| ACT | Actions | Manger, regarder, tomber, s'unir, etc. | Manger ; regarder par une fenêtre |
| OBJ | Objets | Mobilier, outils, armes, statues | Lit ; épée (récit) ; statue (récit) |
| COR | Corps | Parties du corps, états corporels | Aucun exemple établi dans les fichiers |
| COU | Couleurs | Couleurs vues en rêve | Aucune entrée de manuel établie (voir fiche « Rouge ») |
| NOM | Nombres | Nombres et quantités | Aucune entrée de manuel établie |
| PHE | Phénomènes | Phénomènes naturels ou célestes | Aucun exemple établi dans les fichiers |
| CON | Objets contemporains | Objets sans équivalent antique (téléphone, voiture, ordinateur) | Traités par analogie fonctionnelle, toujours HYPOTHÈSE (section 5) |

Une image peut relever de plusieurs catégories : « manger de la chair d'âne » relève à la fois de ANI et de ACT.

## 2.3 Relations

Le modèle relie cinq types d'objets. Chaque interprétation est un **nœud d'interprétation** qui rassemble ces relations ; c'est lui, et non le symbole seul, qui porte un sens.

| Relation | Rôle | Exemple tiré des fichiers |
|---|---|---|
| Symbole | Ce qui est vu (entité de la taxonomie 2.2) | âne, fenêtre, lit |
| Action | Ce que fait le rêveur ou ce qui arrive au symbole | manger ; regarder par ; prendre feu |
| Contexte | Cadre du rêve : lieu, moment, type de rêve, section du manuel | section des « suivants d'Horus » ou des « suivants de Seth » du P. Chester Beatty III [RES-000 : Gardiner 1935, extrait] |
| Qualification | Qui rêve : sexe, statut, catégorie religieuse, état | rêveur classé parmi les « suivants de Seth » ; rêveuse (« si une femme rêve… », P. Carlsberg XIII, à vérifier) [RES-000 : manuels démotiques, fact_check a] |
| Source | Document, édition, ligne, étiquette | P. Chester Beatty III, r. 2,21 (ligne non revue) [RES-000 : contradiction résolue n° 2] |

Structure d'une entrée du manuel hiératique, telle que le British Museum la décrit : rêve, puis verdict (« bon » ou « mauvais »), puis interprétation ; le mot « mauvais » est écrit à l'encre rouge, « la couleur du mauvais présage » ; les rêves favorables viennent en premier [RES-000 : BM / Google Arts & Culture, The Dream Book]. RESOUT reprend cette structure dans ses champs (protase, verdict, apodose).

## 2.4 Règle du sens non unique

Un symbole n'a jamais une signification unique dans RESOUT. La règle se décline ainsi :

1. Le moteur ne recherche pas un « symbole », mais un **nœud d'interprétation** (symbole + action + contexte + qualification). « Lit » seul n'a aucun sens dans le manuel ; « lit qui prend feu » en a un [RES-000 : BM / Google Arts & Culture].
2. Un même symbole peut porter plusieurs nœuds, éventuellement contradictoires, issus de sources différentes. Ils sont affichés ensemble, chacun avec son étiquette.
3. Le mécanisme d'interprétation est documenté quand il est connu. Dans le manuel égyptien, le jeu de mots (paronomase) structure une partie des interprétations [RES-000 : Noegel et Szpakowska, SAK 35 ; Noegel 2007]. Exemple : ꜥꜣ « âne » / ꜥꜣ « grand » [RES-000 : contradiction résolue n° 2].
4. Une interprétation tirée d'un récit (stèle, conte, témoignage) n'est pas une règle générale. Elle est citée comme contexte ; sa transposition à un autre rêve est une HYPOTHÈSE.
5. Une interprétation PARALLÈLE ou TRADITION ORALE ne remplace jamais une entrée égyptienne absente : la fiche égyptienne reste NON DOCUMENTÉ.

# 3. Modèle de fiche symbole

Chaque fiche suit le gabarit ci-dessous. Les champs sans donnée portent « À établir ».

| Champ | Contenu attendu |
|---|---|
| Identifiant | Code stable : catégorie + numéro (ex. ANI-001) |
| Libellé | Nom français du symbole ; variantes |
| Terme égyptien | Translittération, si une source des fichiers la donne ; sinon « À établir » |
| Catégorie(s) | Codes de la section 2.2 |
| Nœud(s) d'interprétation | Pour chaque nœud : action, contexte, qualification |
| Protase | Formulation du rêve selon la source (traduite, sans reproduire une traduction protégée) |
| Verdict | « bon » / « mauvais » / sans objet |
| Apodose | Interprétation donnée par la source |
| Mécanisme | Jeu de mots, analogie, opposition, inconnu |
| Source primaire | Document, inventaire, colonne et ligne |
| Édition et traduction de référence | Avec statut des droits |
| Étiquette | ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE ou NON DOCUMENTÉ |
| Points à vérifier | Ce qui n'a pas été lu ou reste contradictoire |
| Parallèles | Renvois vers RES-010 (traditions comparées), toujours étiquetés |
| Historique | Version, date, relecteur |

Règle de citation : la fiche résume ou paraphrase. Elle ne recopie pas une traduction protégée (Gardiner 1935 est protégé jusqu'à fin 2033) [RES-000 : synthèse, tableau des droits].

# 4. Fiches initiales

Les fiches ci-dessous ne contiennent que ce que les fichiers RES-000 établissent. Les colonnes et lignes du manuel ne sont pas encore vérifiées dans l'édition, sauf mention contraire.

## 4.1 Fiches à signification attestée par un manuel

### ANI-001 — Âne (manger de la chair d'âne)

| Champ | Contenu |
|---|---|
| Libellé | Âne ; chair d'âne |
| Terme égyptien | ꜥꜣ « âne » [RES-000 : contradiction résolue n° 2] |
| Catégories | ANI, ACT |
| Nœud | Action : manger de la chair d'âne. Contexte : manuel hiératique, P. Chester Beatty III, recto. Qualification : non précisée dans les fichiers |
| Protase | Manger de la chair d'âne |
| Verdict | Bon |
| Apodose | Il deviendra grand |
| Mécanisme | Jeu de mots ꜥꜣ « âne » / ꜥꜣ « grand » |
| Source primaire | P. Chester Beatty III (BM EA 10683), recto, ligne donnée comme r. 2,21 par Noegel ; ligne et mot à mot non revus [RES-000 : passe 2, Chester Beatty III, fact_check 3] |
| Références | Noegel, article de 2006 (Noegel 45, TGD 2006) ; traduction allemande SAE Leipzig, page « Papyrus London BM EA 10683 rto » (licence non lue) [RES-000 : dedup, groupe 8 ; passe 2, source SAE] |
| Étiquette | ATTESTÉ |
| Correction | La paraphrase « être promu » vient d'un blog et ne doit pas être utilisée [RES-000 : synthèse, constat 4 ; manuels hiératiques, fact_check e] |
| Points à vérifier | Ligne exacte et formulation dans Gardiner 1935 ou dans la notice TLA OOJE2N5KYNAZ5HEVCBHGI233J4 |

### OBJ-001 — Fenêtre (regarder par une fenêtre)

| Champ | Contenu |
|---|---|
| Libellé | Fenêtre |
| Terme égyptien | À établir |
| Catégories | OBJ, ACT |
| Nœud | Action : regarder au-dehors par une fenêtre. Contexte : manuel hiératique. Qualification : non précisée |
| Protase | Regarder par une fenêtre |
| Verdict | Bon |
| Apodose | Son cri est entendu |
| Mécanisme | À établir |
| Source primaire | P. Chester Beatty III ; colonne et ligne à établir |
| Référence | Texte du British Museum sur Google Arts & Culture : « looking out of a window, good; it means the hearing of his cry » [RES-000 : manuels hiératiques, fact_check e] |
| Étiquette | ATTESTÉ |
| Points à vérifier | Localisation et formulation dans l'édition de Gardiner ou le TLA |

### OBJ-002 — Lit (lit qui prend feu) ; ELE-001 — Feu

| Champ | Contenu |
|---|---|
| Libellé | Lit ; feu |
| Terme égyptien | À établir |
| Catégories | OBJ, ELE, ACT |
| Nœud | Action : le lit prend feu. Contexte : manuel hiératique. Qualification : rêveur masculin, d'après l'apodose qui mentionne « sa femme » |
| Protase | Un lit qui prend feu |
| Verdict | Mauvais |
| Apodose | Il chassera son épouse |
| Mécanisme | À établir |
| Source primaire | P. Chester Beatty III ; colonne et ligne à établir |
| Référence | Texte du British Museum : « bed catching fire, bad; it means driving away his wife » [RES-000 : manuels hiératiques, fact_check e] |
| Étiquette | ATTESTÉ pour l'image composée « lit qui prend feu » |
| Règle d'usage | Le feu seul et le lit seul ne reçoivent pas cette signification : ils restent NON DOCUMENTÉ tant qu'aucune entrée de manuel ne les traite isolément |
| Points à vérifier | Localisation dans l'édition |

## 4.2 Divinités et objets du sommeil (contexte attesté, signification onirique non documentée)

### DIV-001 — Isis

| Champ | Contenu |
|---|---|
| Libellé | Isis |
| Contexte attesté 1 | Formule adressée à Isis, récitée au réveil, dans le P. Chester Beatty III ; incipit rapporté « Come to me, come to me, my mother Isis… » ; le dormeur est identifié à Horus protégé par Isis. Localisation probable dans les colonnes 8 à 10 du recto ; la référence « r. 10,10-19 » n'est PAS vérifiée [RES-000 : passe 2, Chester Beatty III, fact_check 0 ; contradiction résolue n° 0] |
| Contexte attesté 2 | Diodore I 25 : Isis se montre aux malades pendant leur sommeil et les guérit ; texte d'Oldfather non lu directement, verdict « nuancé » [RES-000 : passe 2, sources antiques, fact_check 4] |
| Signification de « voir Isis en rêve » | NON DOCUMENTÉ — aucune entrée de manuel dans les fichiers. À établir |
| Étiquette d'usage | Formule : voir RES-011. Toute interprétation de l'apparition d'Isis en rêve : HYPOTHÈSE |
| Piste | Section des rêves de divinités du livre des rêves démotique de Vienne (P. Vienna D 6633-6636) étudiée par Prada 2014 ; contenu non lu [RES-000 : passe 2, études, source 1] |

### DIV-002 — Bès

| Champ | Contenu |
|---|---|
| Libellé | Bès |
| Contexte attesté | Figure de Bès sur des appuie-tête : BM EA 63783 (Qenherkhepeshef, Deir el-Médineh, XIXᵉ dynastie) et BM 1887,0402.9 (Akhmim, XVIIIᵉ dynastie). Le rôle protecteur de Bès pour les dormeurs est confirmé [RES-000 : magie, fact_check 9] |
| Contexte hypothétique | « Chambres de Bès » de Saqqara comme lieu d'incubation : au mieux HYPOTHÈSE, rapport de Quibell non dépouillé [RES-000 : critique, source 16] |
| Signification de « voir Bès en rêve » | NON DOCUMENTÉ. À établir |
| Étiquette d'usage | Protection du sommeil : ATTESTÉ (preuve matérielle). Signification onirique : NON DOCUMENTÉ |

### OBJ-003 — Appuie-tête

| Champ | Contenu |
|---|---|
| Libellé | Appuie-tête (chevet) |
| Contexte attesté | Objets apotropaïques du sommeil décorés de Bès et de créatures protectrices (BM EA 63783 ; BM 1887,0402.9) ; un appuie-tête du Brooklyn Museum (objet 4039) porte deux images de Bès, inventaire et date non vérifiés [RES-000 : magie, sources 12 à 14] |
| Lien avec le manuel | BM EA 63783 appartenait au même Qenherkhepeshef que le P. Chester Beatty III [RES-000 : magie, source 12] |
| Signification de l'appuie-tête vu en rêve | NON DOCUMENTÉ. À établir |
| Étiquette d'usage | Objet de protection : ATTESTÉ. Signification onirique : NON DOCUMENTÉ |

### DIV-003 — Taouret

| Champ | Contenu |
|---|---|
| Libellé | Taouret |
| Contexte attesté | Protection des femmes enceintes, de l'accouchement et de la renaissance des défunts (notice du Met, amulette 04.2.365) ; aucune mention du sommeil [RES-000 : magie, source 16] |
| Lien avec le sommeil | Seuls des pieds de lit associant Bès et Taouret (Egypt Centre, Swansea, W2052) suggèrent un lien [RES-000 : magie, fact_check 8] |
| Étiquette d'usage | Lien avec le sommeil : HYPOTHÈSE ou PARALLÈLE, jamais ATTESTÉ. Signification onirique : NON DOCUMENTÉ |

## 4.3 Qualifications et sections du manuel

### QUA-001 — « Suivants de Seth »

| Champ | Contenu |
|---|---|
| Nature | Qualification du rêveur (section du manuel), non symbole |
| Contexte attesté | Section séparée du P. Chester Beatty III, ouverte en 11,1 selon l'extrait de Gardiner ; seuls quatre rêves y sont conservés [RES-000 : manuels hiératiques, fact_check c] |
| Contenu des quatre rêves | À établir (édition non lue) |
| Règle d'usage | Une même image peut recevoir un sens différent selon la section : la qualification fait partie du nœud |
| Étiquette | ATTESTÉ pour l'existence de la section ; contenu NON DOCUMENTÉ |

### QUA-002 — Rêves de femmes (P. Carlsberg XIII)

| Champ | Contenu |
|---|---|
| Nature | Qualification de la rêveuse |
| Donnée disponible | Une entrée rapportée par Wikipédia d'après Johnston 2010 concerne une femme qui rêve d'une relation avec une autre femme, avec un présage défavorable [RES-000 : manuels démotiques, fact_check a] |
| Statut | Source tertiaire seulement : non utilisable comme ATTESTÉ avant vérification dans Volten 1942 (p. 80-91), Quack (TUAT NF 4, p. 359-361) ou Szpakowska 2007 [RES-000 : passe 2, papyrus, fact_check 4] |
| Existence d'une section entière sur les femmes | Non confirmée. À établir |
| Étiquette | En attente de vérification ; ne pas afficher dans l'application |

## 4.4 Symboles présents dans des récits (pas d'entrée de manuel)

Ces images figurent dans des récits de songes (voir RES-009). Elles ne constituent pas des clés d'interprétation : la signification de manuel est NON DOCUMENTÉ et toute généralisation est une HYPOTHÈSE.

| Identifiant | Symbole | Récit | Ce que dit la source | Signification de manuel |
|---|---|---|---|---|
| ANI-002 | Faucon d'or | Stèle de Bentresh (Louvre C 284), composition tardive | Rêve du prince de Bakhtan : un faucon d'or quitte le naos de Khonsou, ce qui déclenche le retour du dieu [RES-000 : récits, source 3] | NON DOCUMENTÉ |
| ANI-003 | Deux serpents | Stèle du Songe de Tanoutamon | Rêve des deux serpents ; interprétation à lire dans les éditions [RES-000 : récits, source 5] | NON DOCUMENTÉ |
| OBJ-004 | Épée | Grande inscription de Karnak (Merenptah) | Ptah apparaît en rêve, tend une épée au roi et lui dit de bannir la peur [RES-000 : récits, fact_check 2] | NON DOCUMENTÉ |
| OBJ-005 | Statue colossale | Plutarque, De Iside 28 | Ptolémée Sôter voit en rêve la statue colossale de Pluton à Sinope [RES-000 : passe 2, sources antiques, source 8] | NON DOCUMENTÉ |
| DIV-004 | Sphinx | Stèle du Songe de Thoutmosis IV | Le Sphinx promet la royauté contre le désensablement [RES-000 : récits, source 0] | NON DOCUMENTÉ |
| DIV-005 | Hathor | Tombe de Djehutiemhab (TT 194) | Hathor apparaît au défunt et lui indique sa sépulture [RES-000 : critique, source 9] | NON DOCUMENTÉ |
| DIV-006 | Imhotep | Stèle de Taimhotep (BM EA 147) | Imhotep apparaît en rêve à Pasherenptah et lui promet un fils [RES-000 : critique, source 0] | NON DOCUMENTÉ |
| DIV-007 | Khnoum | Stèle de la Famine (Sehel) | Khnoum apparaît en rêve et promet la fin de sept années de famine [RES-000 : critique, source 7] | NON DOCUMENTÉ |
| PER-001 | Défunt | Lettre de Héni à son père défunt Merou | Lettre explicitement liée aux mauvais rêves ; détails à établir [RES-000 : passe 2, sources antiques, fact_check 8] | NON DOCUMENTÉ |
| NOM-001 | Sept (années) | Stèle de la Famine | Nombre présent dans le récit [RES-000 : critique, source 7] | NON DOCUMENTÉ |

## 4.5 Fiches ouvertes sans attestation

Ces fiches existent parce que les utilisateurs les demanderont. Elles ne contiennent aucun contenu interprétatif.

| Identifiant | Symbole | Catégorie | Étiquette | Contenu |
|---|---|---|---|---|
| COU-001 | Rouge | COU | NON DOCUMENTÉ | À établir. Remarque : l'encre rouge du mot « mauvais » est une convention de copie du manuel [RES-000 : BM / Google Arts & Culture], pas une signification de la couleur rouge vue en rêve |
| ANI-004 | Crocodile | ANI | NON DOCUMENTÉ | À établir |
| ANI-005 | Chat | ANI | NON DOCUMENTÉ | À établir |
| ANI-006 | Serpent (isolé, hors récit) | ANI | NON DOCUMENTÉ | À établir |
| ELE-002 | Eau, fleuve | ELE | NON DOCUMENTÉ | À établir |
| PHE-001 | Soleil, étoiles | PHE | NON DOCUMENTÉ | À établir |
| PHE-002 | Lune (« voir la lune quand elle s'est levée ») | PHE | ATTESTÉ, à contrôler | Entrée CB3-r.5.22 : « bon ; son dieu lui est clément », d'après Noegel 2009, trouvée par recherche web et non encore contrôlée sur les planches de Gardiner ni sur le TLA [RES-002, section des entrées vérifiées] |
| COR-001 | Dents, cheveux, mains | COR | NON DOCUMENTÉ | À établir |
| LIE-001 | Maison, tombe, temple (hors récit) | LIE | NON DOCUMENTÉ | À établir |
| OBJ-006 | Melon ou colocase (Setne II) | OBJ | NON DOCUMENTÉ | Le détail traditionnel de la plante dans le rêve de Mehusekhe n'est pas confirmé [RES-000 : contradiction résolue n° 9]. À établir |

# 5. Symboles contemporains : méthode de l'analogie fonctionnelle

## 5.1 Problème

Les utilisateurs rêvent de téléphones, de voitures, d'écrans ou d'avions. Aucune source antique n'en parle. Leur attribuer un « sens égyptien » serait une invention. RESOUT applique donc une méthode explicite, dont **tout résultat est étiqueté HYPOTHÈSE**.

## 5.2 Méthode en cinq étapes

1. **Décrire la fonction** de l'objet contemporain en termes simples (communiquer à distance, se déplacer, voir au loin, conserver, éclairer).
2. **Chercher dans l'encyclopédie** une entrée ATTESTÉ dont l'image remplit une fonction comparable. Seules les entrées de manuel comptent ; un récit ne suffit pas.
3. **Si une entrée existe**, proposer le rapprochement en l'affichant comme raisonnement : « par analogie avec l'entrée X du manuel (ATTESTÉ), on peut proposer… (HYPOTHÈSE) ».
4. **Si aucune entrée n'existe**, l'écrire : « aucun équivalent antique documenté ». L'application ne fabrique pas de correspondance.
5. **Tracer** chaque analogie (auteur, date, entrée de référence) pour relecture par un égyptologue.

Garde-fous : pas d'analogie fondée sur la forme seule ; pas d'analogie en chaîne (une HYPOTHÈSE ne sert jamais de base à une autre) ; pas de jeu de mots inventé, puisque les jeux de mots du manuel reposent sur la langue égyptienne [RES-000 : Noegel et Szpakowska, SAK 35].

## 5.3 Exemples de traitement

| Objet contemporain | Fonction | Entrée attestée comparable | Résultat | Étiquette |
|---|---|---|---|---|
| Téléphone | Être entendu, transmettre sa voix | Fenêtre (OBJ-001) : « son cri est entendu » | Rapprochement possible sur le thème « être entendu », présenté comme raisonnement de l'équipe, non comme sens égyptien | HYPOTHÈSE |
| Voiture | Se déplacer | Aucune entrée de manuel sur le déplacement dans les fichiers | « Aucun équivalent antique documenté » ; À établir après dépouillement du manuel | HYPOTHÈSE (aucune proposition à ce stade) |
| Incendie domestique (appareil, maison) | Destruction du foyer | Lit qui prend feu (OBJ-002) | Rapprochement possible uniquement si l'image porte sur le lit ; sinon pas d'extension | HYPOTHÈSE |

# 6. Plan de constitution

| Étape | Action | Source ou condition | Résultat attendu |
|---|---|---|---|
| 1 | Obtenir la confirmation écrite du TLA pour l'usage commercial des données (CC BY-SA 4.0, via exports et API, pas par extraction du site) | Contact BBAW, coordinateur D. A. Werning [RES-000 : synthèse, tableau des droits] | Droit d'exploiter la notice du recto |
| 2 | Dépouiller la notice TLA « Recto: Traumbuch » (OOJE2N5KYNAZ5HEVCBHGI233J4, Brose et al., d'après Gardiner) | [RES-000 : passe 2, Chester Beatty III, source 0] | Liste brute des entrées hiératiques avec colonne et ligne |
| 3 | Recompter les entrées (favorables, défavorables, section de Seth) et ne publier aucun chiffre avant | [RES-000 : synthèse, recommandation 2] | Comptage sourcé |
| 4 | Contrôler en bibliothèque Gardiner 1935, Szpakowska 2003 et les lignes douteuses (r. 2,21 ; formule à Isis) | [RES-000 : synthèse, recommandation 3] | Fiches ATTESTÉ vérifiées |
| 5 | Intégrer les manuels démotiques : Volten 1942 (P. Carlsberg XIII et XIV verso), Quack, TUAT NF 4, p. 359-361, The Carlsberg Papyri 11 (2019, p. 185-241), Zauzich 1980 (Berlin P 15683) | [RES-000 : dedup, groupes 11, 12, 14 ; passe 2, études, sources 5 et 6] | Nœuds tardifs, distingués des nœuds ramessides |
| 6 | Intégrer les livres des rêves hiératiques tardifs de Berlin (P. 29009 et 23058, Quack 2010) | [RES-000 : passe 2, Chester Beatty III, source 6] | Nœuds hiératiques tardifs |
| 7 | Solliciter le projet « Dr Freud along the Nile » (L. Prada, Uppsala, RJ SAB25-0102) pour relecture et accès aux manuels démotiques inédits | [RES-000 : synthèse, recommandation 4] | Validation scientifique |
| 8 | Ajouter les parallèles étiquetés (RES-010) et les analogies contemporaines tracées (section 5) | RES-010 | Couche PARALLÈLE et HYPOTHÈSE séparée |
| 9 | Relecture par un égyptologue et un juriste avant toute commercialisation | [RES-000 : synthèse, recommandation 5] | Passage en version 1.0 |

Critère de sortie de la version 0.1 : chaque fiche ATTESTÉ porte une référence de colonne et de ligne vérifiée dans l'édition.
