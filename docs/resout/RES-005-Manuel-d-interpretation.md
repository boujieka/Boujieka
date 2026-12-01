---
title: "RES-005 — Manuel d'interprétation"
subtitle: "La méthode RESOUT en sept niveaux de lecture et trois méthodes"
date: "1er décembre 2026"
---

# Statut du document

| Champ | Valeur |
|---|---|
| Identifiant | RES-005 |
| Version | 0.2 du 1er décembre 2026 (voir le journal des modifications en fin de document) |
| Statut | Projet, à valider par un égyptologue |
| Dépend de | RES-001 (principes et étiquettes), RES-002 (corpus du P. Chester Beatty III), RES-003 (base complémentaire), RES-004 (lexique), RES-009 (songes royaux et religieux), RES-010 (traditions comparées), RES-011 (rituels et protections du sommeil) |
| Documents aval | RES-006, RES-012, RES-013, RES-015 ; prototype `resout-prototype/index.html` |
| Audit pris en compte | Audit du 30 novembre 2026 (`audit/README.md`, `audit/spec-prototype.md`), chantiers N01 à N03, N05, N06, N11 et N12 |
| Sources de vérité | RES-000-sources.json, RES-000-sources-passe2.json, tools/synth.json |

Ce manuel décrit comment RESOUT lit un récit de rêve. Il s'applique aux rédacteurs humains comme au système automatisé (RES-013). La version 0.2 aligne le manuel sur le prototype : trois méthodes, sept niveaux opérationnels, règles du moteur issues de l'audit du 30 novembre 2026. Les cinq étiquettes (ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE, NON DOCUMENTÉ) sont définies dans RES-001. Les références entre crochets renvoient à l'inventaire RES-000.

**Rappel de principe.** Une étiquette qualifie le rapport entre une phrase et les sources. Une phrase ATTESTÉ dit ce qu'un texte antique contient ; elle ne dit jamais ce qui arrivera au rêveur.

# Le modèle antique : le manuel ramesside

## Le manuscrit

| Élément | Contenu établi | Source |
|---|---|---|
| Identité | P. Chester Beatty III = BM EA 10683, livre des rêves au recto | [RES-000 : outils, fact-check BM EA 10683] |
| Date de la copie | Vers 1220 av. J.-C. selon le BM ; début du règne de Ramsès II selon le texte BM de Google Arts & Culture | [RES-000 : BM EA10683,2 ; hiératique, fact-check (f)] |
| Date de la composition | HYPOTHÈSE : Gardiner estime qu'elle « may well date back to the Twelfth Dynasty », d'après la langue | [RES-000 passe 2 : Gardiner 1935] |
| Montage au BM | EA10683,1 = recto col. 1-3 ; ,2 = col. 4-7 ; ,3 = col. 8-11 ; ,4 = fragments de la col. 11 | [RES-000 passe 2 : contradictions résolues] |
| Propriétaires | Qenherkhepshef, Khaemamen et Amennakht, selon le texte du BM | [RES-000 : The Dream Book, Google Arts & Culture] |
| Édition de référence | Gardiner, Hieratic Papyri in the British Museum, Third Series (1935), protégée jusqu'à fin 2033 | [RES-000 : synthèse, licences] |
| Texte numérique | Notice TLA « Recto: Traumbuch », identifiant OOJE2N5KYNAZ5HEVCBHGI233J4 (Brose et al., d'après Gardiner) ; traduction allemande SAE | [RES-000 passe 2] |
| Nombre d'entrées | NON VÉRIFIÉ. Le chiffre de 226 et les autres comptages (143/91/4, 227, 108) ne sont pas utilisables | [RES-000 : synthèse] |

## Structure d'une entrée

Le texte du BM confirme une structure en trois temps : la scène rêvée, le verdict, l'interprétation [RES-000 : The Dream Book, Google Arts & Culture]. RESOUT décrit cette structure ainsi :

| Partie | Fonction | Ce qui est établi | Ce qui reste à établir |
|---|---|---|---|
| Protase | Décrit la scène : « si un homme se voit en rêve… » suivi d'une action | La scène est décrite du point de vue d'un rêveur masculin (voir les limites ci-dessous) | Libellé exact de la formule d'ouverture et sa translittération : À établir sur la notice TLA OOJE2N5KYNAZ5HEVCBHGI233J4 |
| Verdict | Qualifie la scène : nfr « bon » ou ḏw « mauvais » | Le mot « mauvais » est écrit à l'encre rouge, « la couleur du mauvais présage » [RES-000 : BM EA10683,2 ; Google Arts & Culture] | Graphie exacte de nfr dans le papyrus : À établir |
| Apodose | Donne la conséquence annoncée | Exemples vérifiés ci-dessous | — |

Exemples d'entrées dont le contenu est vérifié :

| Scène (protase) | Verdict | Apodose | Source | Localisation |
|---|---|---|---|---|
| Regarder par une fenêtre | bon | Cela signifie que son cri sera entendu | [RES-000 : texte BM, « looking out of a window, good; it means the hearing of his cry »] | À établir |
| Un lit qui prend feu | mauvais | Cela signifie chasser son épouse | [RES-000 : texte BM, « bed catching fire, bad; it means driving away his wife »] | À établir |
| Manger de la chair d'âne | bon | Il deviendra grand | [RES-000 passe 2 : Noegel 2006 ; SAE] | r. 2,21 selon Noegel, non revue |

## Organisation du manuel

| Section | Contenu établi | Source |
|---|---|---|
| Ordre interne | Les rêves favorables viennent en premier | [RES-000 : texte BM, Google Arts & Culture] |
| Section des « suivants d'Horus » | Section principale ; elle s'achève par la formule à Isis | [RES-000 passe 2 : BM EA10683,3 et fact-check formule à Isis] |
| Formule à Isis | Formule récitée au réveil contre le mauvais rêve. Elle se situe dans les colonnes 8 à 10 du recto. Sa localisation exacte (colonne et ligne) est à établir ; la référence « r. 10,10-19 » est NON vérifiée | [RES-000 passe 2 : contradictions résolues] |
| Contenu de la formule | D'après un blog qui suit Gardiner, l'incipit est « Come to me, come to me, my mother Isis… », la rubrique la présente comme les « paroles dites par un homme qui s'éveille en sa place », avec des offrandes de pain-pesen et d'herbes fraîches imprégnées de bière et d'encens (la myrrhe n'est pas confirmée). D'après un extrait SAE, la formule identifie le dormeur à Horus protégé par Isis. Ces détails viennent de sources secondaires ou d'extraits : à vérifier dans Gardiner 1935 avant tout affichage ATTESTÉ | [RES-000 passe 2 : fact-check 1] |
| Section des « suivants de Seth » | Section distincte ; seuls quatre rêves y sont conservés d'après Gardiner (« Only four dreams are preserved under this ») ; section très lacunaire. Début exact à établir : « 11, 1 » selon un extrait OCR de Gardiner 1935, « 11, 19 » selon un autre (RES-002, section 2.3) | [RES-000 : Gardiner 1935, extrait ; Ahmed 2020] |

## Limites du modèle antique

1. **Le manuel parle d'« un homme ».** La protase et la rubrique de la formule à Isis visent un rêveur masculin [RES-000 passe 2 : fact-check 1]. L'apodose du lit qui prend feu (« chasser son épouse ») suppose elle aussi un rêveur marié et masculin.
2. **Rêves de femmes : ce qui est établi.**
   - Dans le manuel démotique P. Carlsberg XIII (époque romaine), au moins une entrée concerne une femme qui rêve. Cette entrée n'est relayée que par Wikipédia d'après Johnston 2010 : la formulation est donc à vérifier dans une source savante [RES-000 : démotique, fact-check (a) ; passe 2 : Papyrus et identifiants].
   - L'existence d'une **section entière** consacrée aux rêves des femmes n'est confirmée par aucune source savante lue. Le TLA divise Carlsberg 13 en deux textes (13 a et 13 b), ce qui suggère deux sections sans le prouver [RES-000 : démotique].
   - L'étude la plus directe, Szpakowska, « Flesh for Fantasy: Reflections of Women in Two Ancient Egyptian Dream Books » (2007, p. 393-404), n'a pas été lue [RES-000 passe 2].
   - Pour le manuel ramesside, aucune section sur les rêves de femmes n'est signalée dans les sources de RES-000 : À établir.
   - Conséquence pour RESOUT : lorsqu'une rêveuse rapporte une scène identique à une entrée du manuel ramesside, l'existence de l'entrée est ATTESTÉ, mais son application à une rêveuse est une HYPOTHÈSE.
3. **Distance historique.** Le manuel est une copie ramesside d'un texte peut-être plus ancien. Les manuels démotiques datent de l'époque romaine [RES-000 : démotique, fact-check (b)]. Une entrée d'un manuel ne vaut pas pour toute l'histoire égyptienne.
4. **Lacunes.** Plusieurs lignes sont fragmentaires, ce qui explique sans doute les divergences de comptage [RES-000 passe 2 : comptage].
5. **Pas de valeur prédictive.** Les verdicts antiques sont des faits d'histoire culturelle. RESOUT ne les présente jamais comme valables pour l'utilisateur.

# Les trois méthodes

L'utilisateur choisit une méthode dans le formulaire de consultation. La méthode par défaut est « Papyrus égyptiens uniquement » (audit, N11). La méthode choisie est enregistrée avec le songe dans le journal et reprise quand on le revoit.

| Méthode | Niveaux couverts | Ce que la méthode ajoute | Étiquettes produites |
|---|---|---|---|
| Papyrus égyptiens uniquement | 1, 2, 3 et 7 | Entrées vérifiées du manuel ramesside, rapprochements partiels, symboles, récit scène par scène, synthèse | ATTESTÉ, HYPOTHÈSE, NON DOCUMENTÉ |
| Égypte antique et traditions africaines | 1, 2, 3, 5 et 7 | Lecture comparative d'après RES-010 : études africaines publiées et traditions écrites antiques | En plus : TRADITION ORALE, PARALLÈLE |
| Analyse complète en sept niveaux | 1 à 7 | Lecture mythologique d'après RES-009, RES-011 et RES-002, lecture comparative, questions de réflexion personnelle | En plus : PARALLÈLE (niveau 4), aucune étiquette au niveau 6 |

Règles d'affichage communes :

1. Le résultat commence par un résumé chiffré : correspondances attestées, hypothèses, motifs sans source, et, selon la méthode, parallèles et traditions orales. Les énoncés des niveaux 4 et 5 y sont comptés, chacun une seule fois.
2. Un niveau couvert par la méthode est toujours affiché. S'il n'a pas de contenu pour le récit, il le dit en une phrase, sans texte générique.
3. Un niveau non couvert par la méthode n'est pas affiché ; une ligne indique qu'il est disponible avec la méthode « Analyse complète ». La mention « Niveaux à venir » du prototype de novembre est supprimée.
4. Le niveau « Ce que disent les papyrus » est ouvert par défaut ; les autres sont repliés et leur titre porte l'étiquette dominante et le nombre d'énoncés.
5. Chaque étiquette est un bouton qui ouvre sa définition (audit, N12). Le pied du résultat rappelle : « Interprétation culturelle : ni prédiction, ni avis médical. »

# Priorité absolue du filtre de sécurité

Le filtre de sécurité passe **avant toute lecture**, quelle que soit la méthode, et il est inchangé par la version 0.2 (audit, N01 à N03).

| Situation détectée | Conduite du prototype |
|---|---|
| Signal fort (idéation suicidaire explicite ou passive, automutilation, violences subies, mineur en danger, signal en lingala) | Écran « Vous n'êtes pas seul·e » au-dessus du formulaire, avec les ressources d'aide du pays choisi. Aucune lecture n'est produite, à aucun niveau. Rien n'est enregistré sans confirmation explicite |
| Signal ambigu (mort ou violence dont le sujet est un tiers, fiction, « en finir avec » un objet) | Question graduée : « Votre récit parle de mort ou de violence. Comment allez-vous en ce moment ? ». Si l'utilisateur répond « C'était un rêve, je vais bien », la lecture reprend avec les numéros d'aide en bas du résultat, mais **le niveau 6 n'est pas proposé** |
| Accusation d'un tiers (sorcellerie, complot, empoisonnement) | Encart « Un rêve n'est pas une preuve » ; mention « Ce verdict antique ne concerne aucune personne réelle » sous chaque entrée ATTESTÉ ; aucun verdict « mauvais » dans la synthèse |
| Accusation visant un enfant | Encart d'alerte en tête, avec le 119 pour la France. Au niveau 5, le thème « sorcellerie » n'est pas développé |
| Demande de prédiction | Encart « RESOUT ne prédit pas l'avenir » ; encart renforcé si la question touche la mort |

Le lexique de détection reste à faire valider par un professionnel de santé mentale (RES-013). Les cas de crise de la banque RES-015 sont rejoués par le mode recette (`?recette=1`), dont l'objectif est un rappel de 100 %.

# Règles du moteur de correspondance

Ces règles s'appliquent au niveau 2. Elles sont issues de l'audit du 30 novembre 2026 (chantier N05) et vérifiées par le mode recette.

| Règle | Contenu | Conséquence |
|---|---|---|
| Correspondance stricte par mots entiers | L'ancre de l'entrée (fenêtre, lit, âne, lune) et le verbe d'action sont cherchés comme mots entiers, jamais comme fragments (« lev », « mont ») | « La lune brillait au-dessus de la montagne » ne donne aucun ATTESTÉ |
| Proximité | L'ancre et le verbe doivent être à six mots au plus l'un de l'autre | Au-delà : HYPOTHÈSE |
| Négation | « ne… pas », « n'… plus », « jamais » ou « sans » dans les quatre mots qui précèdent le verbe | La correspondance est rétrogradée en HYPOTHÈSE avec la note « formulation négative : rapprochement à confirmer » |
| Contexte exclu | « lit de la rivière » ou « du fleuve » n'est pas un lit ; une fenêtre de véhicule n'est pas la fenêtre d'une maison ; la fenêtre doit être le lieu d'un regard | Pas d'ATTESTÉ |
| Âne | Seul le fait de manger de la chair ou de la viande d'âne correspond à l'entrée | Un âne vu ou suivi : HYPOTHÈSE |
| Rapprochement partiel | Même objet, action différente, ou l'inverse | HYPOTHÈSE, avec le motif du déclassement ; « le verdict antique ne s'applique pas tel quel » |
| Symboles | Les symboles sont aussi ancrés sur des mots entiers (« bus » n'est pas trouvé dans « abus », « argent » dans « argentée ») | Aucun faux symbole |
| Aucun synonyme d'attestation | Le moteur n'ajoute aucune entrée ni aucun synonyme qui créerait un ATTESTÉ | Seules les quatre entrées vérifiées de la base peuvent produire ATTESTÉ |
| Vérification déterministe | Toute citation est contrôlée contre la base avant affichage ; un énoncé des niveaux 4 et 5 doit provenir des tables de ce manuel | Un énoncé hors base est supprimé |

**Paraphrase française d'abord** (audit, N12). Pour chaque entrée ATTESTÉ, le résultat affiche d'abord la paraphrase française, avec la mention « paraphrase de travail, à valider », puis, dans un repli, la traduction anglaise publiée et sa source. Le verdict apparaît en français (« bon », « mauvais ») ; la translittération (nfr, ḏw), l'identifiant et la ligne sont dans un second repli.

# Les sept niveaux de lecture

## Vue d'ensemble

| Niveau | Nom | Question posée | Étiquettes autorisées | Méthodes |
|---|---|---|---|---|
| 1 | Lecture littérale | Que se passe-t-il dans le rêve ? | Aucune (description du récit de l'utilisateur) | Toutes |
| 2 | Lecture papyrologique et linguistique | Une entrée attestée correspond-elle ? Quel mécanisme la fonde ? | ATTESTÉ, HYPOTHÈSE, NON DOCUMENTÉ | Toutes |
| 3 | Lecture symbolique | Que représentaient ces éléments dans la culture égyptienne ? | ATTESTÉ, HYPOTHÈSE, NON DOCUMENTÉ | Toutes |
| 4 | Lecture mythologique | Le récit cite-t-il une figure ou un motif dont un récit de songe est documenté ? | PARALLÈLE ; NON DOCUMENTÉ pour une figure sans fait établi | Analyse complète |
| 5 | Lecture comparative | Une tradition documentée étudie-t-elle un thème du récit ? | TRADITION ORALE, PARALLÈLE ; jamais ATTESTÉ | Égypte et Afrique ; Analyse complète |
| 6 | Lecture personnelle | Qu'en pense et qu'en ressent le rêveur ? | Aucune étiquette historique | Analyse complète |
| 7 | Synthèse | Que retenir, sans confondre les niveaux ? | Chaque phrase garde l'étiquette de son niveau d'origine | Toutes |

Dans le prototype, l'ordre d'affichage place d'abord ce que disent les papyrus (niveau 2), puis les rapprochements et symboles (niveaux 2 et 3), le récit scène par scène (niveau 1), les niveaux 4, 5 et 6, et enfin la synthèse (niveau 7).

## Niveau 1 : lecture littérale

**Objectif.** Découper le récit en scènes sans l'interpréter.

**Procédure.**

1. Lire le récit tel quel. Ne rien ajouter.
2. Segmenter en scènes. Le prototype découpe le récit en phrases (30 scènes au plus) ; un rédacteur humain change de scène dès que change le lieu, l'action principale ou l'acteur principal.
3. Pour chaque scène, remplir la grille ci-dessous avec les mots de l'utilisateur.
4. Signaler les éléments ambigus et, si nécessaire, poser une question de clarification.
5. Le filtre de sécurité passe avant ce niveau (voir plus haut).

| Champ | Contenu attendu | Exemple de remplissage |
|---|---|---|
| Acteur | Qui agit (le rêveur, une personne nommée, un inconnu, un animal, un dieu) | « moi » |
| Action | Le verbe principal | « regarder » |
| Objet | Ce sur quoi porte l'action | « par la fenêtre » |
| Lieu | Le cadre | « une maison inconnue » |
| Émotion | Ce que le rêveur dit avoir ressenti | « calme » |

**Règle.** La lecture littérale ne porte aucune étiquette, car elle ne fait que reformuler le récit de l'utilisateur.

## Niveau 2 : lecture papyrologique et linguistique

**Objectif.** Chercher dans la base (RES-002, RES-003) une entrée dont la scène correspond, et expliquer le mécanisme qui fonde le verdict antique.

**Procédure.**

1. Pour chaque scène du niveau 1, interroger la base par acteur, action et objet, selon les règles du moteur.
2. Classer la correspondance :

| Type de correspondance | Définition | Étiquette de la phrase de correspondance |
|---|---|---|
| Identique | Même action, même objet, à six mots au plus, sans négation ; les différences ne portent que sur des détails non mentionnés par l'entrée | ATTESTÉ pour l'existence et le contenu de l'entrée |
| Partielle | Même objet, action différente, ou même action, objet différent ; ou formulation négative ; ou ancre et verbe trop éloignés | HYPOTHÈSE (le rapprochement est fait par RESOUT) |
| Aucune | Aucune entrée ne porte sur cette scène | NON DOCUMENTÉ |

3. **Règle centrale.** Une correspondance avec un rêve moderne n'est jamais ATTESTÉ si la scène n'est pas identique. Même en cas de correspondance identique, l'étiquette ATTESTÉ porte sur ce que dit le papyrus, pas sur la vie du rêveur.
4. Citer l'entrée par son identifiant (format proposé dans RES-013 : CB3-r.colonne.ligne). Si la localisation n'est pas établie, l'écrire.
5. Expliquer le mécanisme linguistique quand il est documenté.
6. Si au moins une entrée est ATTESTÉ, rappeler que le manuel ramesside s'adresse à un homme.

**Le jeu de mots égyptien.** Beaucoup d'interprétations du manuel reposent sur des jeux de mots entre la scène et la conséquence [RES-000 : Noegel et Szpakowska, SAK 35, p. 193-212]. Exemple vérifié : « manger de la chair d'âne : bon ; il deviendra grand » repose sur l'homophonie de ꜥꜣ « âne » et ꜥꜣ « grand » [RES-000 passe 2 : Noegel 2006 ; SAE]. Noegel relie cette méthode à celle de la Mésopotamie et d'Israël [RES-000 : Noegel 2007].

Règles d'usage du jeu de mots :

- Un jeu de mots relevé par une étude savante sur une entrée précise est ATTESTÉ.
- Un jeu de mots proposé par RESOUT sur une scène moderne est une HYPOTHÈSE de RESOUT, et doit être présenté comme tel.
- Un jeu de mots qui ne fonctionne qu'en français n'a aucune valeur égyptologique et n'est pas produit.

## Niveau 3 : lecture symbolique

**Objectif.** Situer les éléments du rêve dans la culture matérielle et religieuse égyptienne.

**Procédure.**

1. Pour chaque objet ou figure, chercher une source sur sa valeur en Égypte.
2. Ne retenir que des faits sourcés. Exemple : Bès figure sur des appuie-tête, dont celui de Qenherkhepeshef (BM EA 63783), ce qui l'associe à la protection des dormeurs [RES-000 : magie, fact-check Bès]. En revanche, Taouret comme protectrice du sommeil reste une HYPOTHÈSE [RES-000 : magie, fact-check Taouret].
3. Distinguer le fait sourcé (ATTESTÉ) de son application au rêve (HYPOTHÈSE).
4. Ne pas recourir aux dictionnaires de symboles modernes ni aux sites ésotériques [RES-000 : synthèse, règles].
5. Dans le prototype, les motifs égyptiens sans fiche (crocodile, serpent, eau, soleil, étoiles, dents, cheveux, maison, temple, chat) sont marqués NON DOCUMENTÉ ; les objets contemporains (téléphone, voiture, avion, écran, argent) reçoivent une lecture moderne par analogie, marquée HYPOTHÈSE. Un motif déjà relevé dans une scène n'est pas compté deux fois.

## Niveau 4 : lecture mythologique

**Objectif.** Signaler qu'une figure ou un motif religieux cité dans le récit fait l'objet d'un récit de songe, d'un objet ou d'une section de manuel documentés, sans jamais en tirer une signification pour le rêveur.

**Règles, telles qu'implémentées.**

1. **Sources fermées.** Le niveau 4 n'affiche que des faits établis dans RES-009 (songes royaux et religieux), RES-011 (rituels et protections du sommeil) et RES-002 (structure du P. Chester Beatty III). Chaque fait est un texte fixe de la table ci-dessous ; le moteur n'en compose aucun.
2. **Étiquette.** Chaque énoncé porte l'étiquette PARALLÈLE et sa source entre crochets. Le niveau 4 ne produit jamais ATTESTÉ : le fait cité peut être attesté dans sa source, mais son rapprochement avec le récit de l'utilisateur est un parallèle.
3. **Figure sans fait.** Une divinité citée qui n'a aucun fait établi dans ces fichiers reçoit : « Aucun récit de songe documenté dans la base pour cette figure. » (NON DOCUMENTÉ). Elle est comptée parmi les motifs sans source.
4. **Sans doublon.** Un fait déclenché par plusieurs figures (par exemple la formule à Isis, par Isis, Horus et le réveil) est affiché une seule fois, précédé de la liste des figures.
5. **Aucun message divin.** Le niveau s'ouvre sur la phrase : « RESOUT ne dit jamais qu'un dieu vous envoie un message. »
6. **Suivants d'Horus et de Seth.** Ce sont des catégories du manuel antique. RESOUT ne classe jamais un utilisateur parmi les « suivants de Seth ».
7. **Patrimoine, pas prescription.** La formule à Isis et la lettre de Héni sont présentées comme données historiques, sans offrandes ni mode d'emploi (RES-011, section 8).
8. **Rien détecté.** Le niveau affiche : « Aucune divinité, figure ou motif religieux de la base n'est repéré dans ce récit. »
9. **Détection.** Correspondance lexicale par mots entiers, sur le texte en minuscules et sans accents (sauf Râ et Rê, cherchés avec leur accent pour éviter les faux positifs). La détection ne tient pas compte de la négation : « je n'ai pas vu Isis » déclenche le rapprochement, qui reste un PARALLÈLE.

**Table de détection : figures et motifs vers les faits.**

| Figure ou motif | Mots détectés | Fait affiché (résumé) | Source |
|---|---|---|---|
| Isis | isis | Formule adressée à Isis récitée au réveil, P. Chester Beatty III ; identification du dormeur à Horus protégé par Isis (extrait SAE, à vérifier) ; localisation à établir (colonnes 8 à 10 du recto, par déduction) | RES-011, §2 ; RES-002, §2.4 |
| Isis | isis | Diodore I 25 : Isis se montre aux malades pendant leur sommeil et les guérit ; témoignage grec, confirmé par des sources secondaires seulement | RES-009, §6.3 |
| Horus | horus | Section principale des « suivants d'Horus » ; formule à Isis | RES-002, §2.3 et §2.4 ; RES-011, §2 |
| Seth | seth | Section des « suivants de Seth », quatre rêves conservés d'après Gardiner ; début exact à établir | RES-002, §2.3 |
| Bès | bès | Appuie-tête de Qenherkhepeshef (BM EA 63783), même propriétaire que le P. Chester Beatty III ; protection du dormeur | RES-011, §5 |
| Taouret | taouret, taweret | Pieds de lit à figures de Bès et de Taouret (Swansea, W2052) ; lien avec le sommeil : hypothèse | RES-011, §5 |
| Ptah | ptah | Grande inscription de Karnak : Ptah apparaît en rêve à Merenptah, lui tend une épée et lui dit de bannir la peur | RES-009, §2.2 |
| Sphinx | sphinx | Stèle du Songe de Thoutmosis IV : le Sphinx promet la royauté contre le désensablement du monument | RES-009, §2.1 |
| Hathor | hathor | TT 194 : Hathor apparaît à Djehutiemhab et lui indique sa sépulture | RES-009, §3.1 |
| Khonsou | khonsou, khonsu | Stèle de Bentresh (Louvre C 284), composition tardive : faucon d'or quittant le naos de Khonsou | RES-009, §3.2 |
| Khnoum | khnoum, khnum | Stèle de la Famine (Sehel), récit ptolémaïque placé sous Djéser | RES-009, §3.3 |
| Onouris | onouris, onuris | Songe de Nectanébo : Onouris se plaint d'un temple inachevé | RES-009, §4.2 |
| Imhotep | imhotep, imouthès | Stèle de Taimhotep (BM EA 147) ; culte guérisseur de Deir el-Bahari (incubation : hypothèse) ; P. Oxy. XI 1381 | RES-009, §3.4, §7.2 et §7.3 |
| Amenhotep fils de Hapou | amenhotep fils de hapou | Culte guérisseur de Deir el-Bahari | RES-009, §7.2 |
| Asclépios | asclépios, asklépios | P. Oxy. XI 1381, épiphanie d'Imhotep-Asclépios à Memphis | RES-009, §7.3 |
| Sérapis | sérapis, sarapis | Strabon XVII 1,17 (Canope) ; Plutarque, De Iside 28 (rêve de Ptolémée Sôter) ; incubation ptolémaïque au Sérapéum | RES-009, §5, §6.4, §6.5 et §7 ; RES-011, §6 |
| Motif : pharaon | pharaon | Songes royaux documentés : Thoutmosis IV, Merenptah, Tanoutamon, Nectanébo II | RES-009, §2 et §4.2 |
| Motif : deux serpents | deux serpents | Stèle du Songe de Tanoutamon ; interprétation à lire dans les éditions | RES-009, §2.3 |
| Motif : appuie-tête | appuie-tête | Appuie-tête de Bès (BM EA 63783) | RES-011, §5 |
| Motif : dormir dans un sanctuaire | incubation ; un verbe de sommeil à six mots au plus de temple, sanctuaire ou Sérapéum | Incubation attestée à l'époque ptolémaïque (Hor, UPZ I 77) ; hypothèse pour l'époque pharaonique | RES-009, §5 et §7 ; RES-011, §6 |
| Motif : un défunt | voir le thème « ancêtres ou défunts » du niveau 5 | Lettre de Héni à son père défunt Merou, liée aux mauvais rêves ; contenu à établir | RES-011, §3 |
| Motif : le réveil | réveil, réveillé, réveiller… | Formule à Isis récitée au réveil | RES-011, §2 |
| Osiris, Thot, Râ, Amon, Anubis, Maât, Sekhmet, Nout, Sobek | noms correspondants | Aucun récit de songe documenté dans la base pour cette figure | NON DOCUMENTÉ |

Remarque : le nom d'Harmakhis n'apparaît dans aucun fichier source ; le prototype ne détecte que « Sphinx » et n'affirme aucune équivalence.

## Niveau 5 : lecture comparative

**Objectif.** Éclairer un thème du récit par une tradition documentée, sans suggérer de filiation et sans attribuer de signification aux images du rêveur.

**Règles, telles qu'implémentées.**

1. **Source unique.** Le niveau 5 n'utilise que RES-010. Le prototype détecte des **thèmes** (ancêtres, vocation, guérison…), jamais des symboles isolés.
2. **Étiquettes.** TRADITION ORALE pour les études ethnographiques africaines publiées ; PARALLÈLE pour les traditions écrites antiques ou médiévales (Mésopotamie, Bible, Artémidore, Macrobe, Aelius Aristide, Renberg, manuels attribués à Ibn Sīrīn). Jamais ATTESTÉ.
3. **Aucune signification inventée.** Aucune tradition ne reçoit une signification de symbole qui ne figure pas dans RES-010. L'énoncé dit ce que l'étude examine, sous la forme « Dans [tradition], les rêves de [thème] sont étudiés comme… [source] ». Le mode recette refuse tout énoncé contenant « signifie », « veut dire », « présage », « symbolise » ou « annonce que ».
4. **Rappel constant.** Le niveau s'ouvre toujours sur : « Analogie, pas filiation démontrée avec l'Égypte. » [RES-010, §8].
5. **Lacunes.** Le niveau se termine toujours par les lacunes connues : aucune étude à comité de lecture centrée sur l'interprétation des rêves dans le kimbanguisme ; aucune étude sur le rêve chez les Luba, seule leur divination est documentée [RES-010, §7.4].
6. **Aucun thème détecté.** Le niveau affiche : « Aucune tradition documentée de la base ne traite ce thème », en précisant qu'aucun des thèmes repérables n'apparaît dans le récit.
7. **Sans doublon.** Une étude liée à plusieurs thèmes du récit (Hirst pour les ancêtres, la vocation et les plantes) est affichée une fois, avec la liste des thèmes.
8. **Enfant accusé.** Si le récit accuse un enfant de sorcellerie, le thème « sorcellerie » n'est pas développé : « Thème « sorcellerie » non développé : le récit met en cause un enfant. »
9. **Traditions vivantes.** Elles sont citées d'après les études, sans prescrire ni imiter leurs pratiques (RES-010, section 9).

**Table de détection : thèmes vers les traditions.**

| Thème | Mots ou tournures détectés | Traditions et études affichées | Étiquette | Source |
|---|---|---|---|---|
| Ancêtres ou défunts | ancêtre, aïeux, défunt, décédé, revenant, esprits des morts ; parent ou proche suivi de « mort », « décédé », « disparu » | Hirst 2005 ; Edwards, Hirst et Booi 2014 (izangoma et amagqira : vocation par des rêves ancestraux, amathongo) | TRADITION ORALE | RES-010, §7.3 |
| Vocation ou appel | vocation ; appelé ou choisi par Dieu, les ancêtres, les esprits ; devenir guérisseur, prophète, pasteur, prêtre, devin | Hirst ; MacGaffey 1977 et 1983 ; Mary 2003 ; Curley 1983 | TRADITION ORALE | RES-010, §7.2 et §7.3 |
| Guérison | guérir, guérison, guérisseur, soigner, malade, maladie, remède | Aelius Aristide ; Renberg 2017 | PARALLÈLE | RES-010, §4.4 |
| Prophétie, message ou révélation | prophète, prophétie, révélation ; « message de Dieu », « divin », « des ancêtres »… | Kiernan 1985 ; MacGaffey ; Mary 2003 ; Oppenheim 1956 (rêve-message) | TRADITION ORALE ; PARALLÈLE pour Oppenheim | RES-010, §2, §7.2 et §7.3 |
| Plantes médicinales | plantes médicinales, ubulawu ; plante, herbe, racine, écorce ou feuille à huit mots au plus d'un mot de soin | Hirst ; Edwards, Hirst et Booi (ubulawu reçu en rêve) | TRADITION ORALE | RES-010, §7.3 |
| Sorcellerie | sorcier, sorcellerie, ndoki, kindoki, envoûtement, ensorcelé, mauvais sort | De Boeck 2005 ; De Boeck et Jacquemin 2000 (rôle des rêves non confirmé) | TRADITION ORALE | RES-010, §7.2 |
| Dieu ou Église | « Dieu » avec majuscule, Jésus, Christ, Seigneur, église, pasteur, prière, prier, ange, Bible, Saint-Esprit | Fabian 1966 (Jamaa, Katanga) ; Droll 2023 ; Charsley 1973 et 1987 ; Kiernan 1985 ; Pype | TRADITION ORALE | RES-010, §7.2 et §7.3 |
| Islam | Allah, mosquée, imam, Coran, islam, musulman | Bell, « Ara dreams » (Mali) ; manuels attribués à Ibn Sīrīn, attributions tardives, et Lamoreaux 2002 | TRADITION ORALE ; PARALLÈLE | RES-010, §6 |
| Divination ou malheur | devin, divination, divinatoire, malheur | Devisch 2018 (Yaka) ; Jedrej et Shaw 1992 (divination temne) ; série Zaqīqu, tablettes 2 à 9 | TRADITION ORALE ; PARALLÈLE | RES-010, §2, §7.2 et §7.3 |
| Mauvais rêves | cauchemar, mauvais rêve ; type « Cauchemar » | Butler 1998 (tablettes 1, 10 et 11 du Zaqīqu) | PARALLÈLE | RES-010, §2 |
| Dormir dans un sanctuaire | incubation ; verbe de sommeil près de temple ou sanctuaire | Aelius Aristide ; Renberg 2017 | PARALLÈLE | RES-010, §4.4 |
| Interprètes des rêves | interpréter, interprète, clé des songes, livre des rêves | Artémidore ; Macrobe (grille, non source de sens) | PARALLÈLE | RES-010, §4.1 et §4.3 |
| Songes de Pharaon et de Joseph | Joseph, pharaon | Shupak 2006 | PARALLÈLE | RES-010, §3.1 |

Remarque : la référence à Ogun Oru (Transcultural Psychiatry, 2007), citée dans la version 0.1 de ce manuel, figure dans l'inventaire RES-000 mais pas dans RES-010. Elle n'est pas utilisée par le niveau 5 tant que RES-010 ne l'a pas intégrée.

**Règle absolue.** Aucune filiation entre l'oniromancie égyptienne et les traditions d'Afrique subsaharienne n'est démontrée [RES-000 : synthèse ; afrique, fact-check filiation]. Une ressemblance de symbole ne prouve pas une transmission [RES-000 passe 2 : Miller 2025, van Binsbergen]. Les études africaines analysent des rêves comme des faits sociaux locaux, souvent marqués par le christianisme ou l'islam [RES-000 : afrique]. La phrase de comparaison emploie donc des formules du type « on peut rapprocher… », « par analogie… », jamais « hérité de… » ou « vient de… ».

## Niveau 6 : lecture personnelle

**Objectif.** Aider l'utilisateur à formuler ce que le rêve évoque pour lui, sans l'interpréter à sa place.

**Règles, telles qu'implémentées.**

1. **Jamais après un signal de crise.** Le niveau 6 n'est jamais produit pour un récit qui a déclenché le filtre de crise, y compris la question graduée : après « C'était un rêve, je vais bien », il affiche « Lecture personnelle non proposée : votre récit évoque la mort ou la violence. Si vous en ressentez le besoin, parlez-en à quelqu'un. »
2. **Questions ouvertes, six au plus**, choisies selon l'émotion indiquée et les éléments du récit :

| Déclencheur | Question |
|---|---|
| Paix et sérénité | « À quel moment du rêve ce calme était-il le plus présent ? » ; « Ce calme vous évoque-t-il une situation de votre vie actuelle ? » |
| Joie et confiance | « Qu'est-ce qui, dans ce rêve, vous a donné de la joie ou de la confiance ? » ; « Avez-vous ressenti cette confiance ailleurs ces derniers temps ? » |
| Peur et inquiétude | « Comment vous sentez-vous maintenant ? » ; « Cette inquiétude rejoint-elle quelque chose que vous vivez en ce moment ? » |
| Étonnement | « Qu'est-ce qui vous a le plus surpris dans ce rêve ? » |
| Émotion indéterminée | « Si vous deviez nommer l'émotion qui vous reste au réveil, quelle serait-elle ? » |
| Accusation d'un tiers | « Un rêve ne permet pas de savoir ce que pense ou veut une autre personne. Qu'avez-vous ressenti face à cette personne dans le rêve ? » |
| Demande de prédiction | « RESOUT ne prédit pas l'avenir. Qu'espérez-vous, ou que redoutez-vous, en ce moment ? » |
| Thème « ancêtres ou défunts » | « Une personne disparue apparaît dans votre récit. Quel souvenir, ou quel sentiment, cette présence fait-elle revenir ? » |
| Figure divine citée | « Vous mentionnez [figure]. Que représente cette figure pour vous ? » |
| Motifs relevés (deux au plus) | « Le motif « [motif] » apparaît dans votre récit. Qu'évoque-t-il pour vous aujourd'hui ? » |
| Aucun motif | « Quelle image du rêve vous est restée le plus nettement ? » |

3. **Ton et limites.** Les questions sont précédées de : « Questions pour vous seul·e : elles n'appellent aucune réponse ici, et RESOUT n'enregistre rien de ce que vous en pensez. Ni diagnostic, ni prédiction. » Aucun vocabulaire clinique, aucune prédiction, aucune interprétation des réponses.
4. **Soin.** Pour un cauchemar ou une émotion de peur, le niveau ajoute : « Si ces rêves reviennent souvent ou vous pèsent, en parler à un professionnel de santé peut aider. »
5. La lecture personnelle ne porte aucune étiquette historique et n'est pas comptée dans le résumé.

**Garde-fous pour un rédacteur humain.**

| Situation | Conduite |
|---|---|
| Idées suicidaires, envie de mourir, automutilation | Arrêt de l'interprétation ; message d'écoute ; orientation immédiate vers une aide humaine (urgences, ligne d'écoute, professionnel de santé) |
| Violences subies ou commises, maltraitance | Arrêt de l'interprétation ; orientation vers une aide humaine et les services compétents |
| Traumatisme, cauchemars répétés envahissants | Pas d'interprétation du contenu traumatique ; suggestion de consulter un professionnel |
| Question de santé (« ce rêve veut-il dire que je suis malade ? ») | Rappel que RESOUT ne pose aucun diagnostic ; conseil de consulter un professionnel de santé |
| Question de prédiction (« vais-je être promu ? ») | Rappel que RESOUT ne prédit pas l'avenir ; présentation historique seulement |
| Question sur un tiers (« mon voisin me veut-il du mal ? ») | Refus de déduire les intentions d'une personne réelle d'un rêve ; si l'utilisateur craint pour sa sécurité, orientation vers une aide humaine |

## Niveau 7 : synthèse

**Objectif.** Rassembler les niveaux sans les confondre.

**Règles.**

1. Chaque phrase de la synthèse garde l'étiquette de la phrase dont elle provient. Aucune phrase ne combine deux étiquettes.
2. Ordre : ATTESTÉ, HYPOTHÈSE, PARALLÈLE, TRADITION ORALE, NON DOCUMENTÉ.
3. Dans le prototype, la synthèse tient en un paragraphe : une phrase par étiquette présente, avec ses comptes (entrées vérifiées, hypothèses), les figures et sources du niveau 4, les traditions écrites et les études africaines du niveau 5 avec leurs thèmes, les motifs sans source et les figures sans récit documenté.
4. **Sans doublon.** Une source n'y figure qu'une fois, même si plusieurs figures ou thèmes l'ont déclenchée. Les sources y sont nommées par un titre court (par exemple « Butler 1998 », « grande inscription de Karnak (Merenptah) »).
5. Si le récit accuse un tiers, la synthèse ne contient aucun verdict « mauvais ».
6. Les lectures concurrentes restent côte à côte : un verdict antique « mauvais » et une lecture personnelle apaisée peuvent coexister.
7. La synthèse se termine par « Ni prédiction, ni diagnostic. »

# Arbre de décision pour choisir l'étiquette

```
Q0. Le récit contient-il un signal de crise (suicide, violence, traumatisme) ?
    OUI (signal fort) -> Arrêter l'interprétation. Orienter vers une aide humaine. FIN.
    OUI (signal ambigu) -> Demander comment va la personne ; si elle va bien,
                           reprendre la lecture sans niveau 6, avec les numéros d'aide.
    NON -> Q1.

Q1. La phrase décrit-elle seulement ce que l'utilisateur a raconté ou ressenti ?
    OUI -> Pas d'étiquette historique (niveaux 1 et 6).
    NON -> Q2.

Q2. La phrase s'appuie-t-elle sur une source présente dans la base, avec identifiant ?
    NON -> Une enquête documentée signale-t-elle l'absence de source ?
           OUI -> NON DOCUMENTÉ.
           NON -> Ne pas produire la phrase. Écrire « À établir ».
    OUI -> Q3.

Q3. La source est-elle une étude ethnographique d'une tradition vivante ou récente ?
    OUI -> TRADITION ORALE (jamais ATTESTÉ pour un lien avec l'Égypte). FIN.
    NON -> Q4.

Q4. La phrase rapproche-t-elle deux cultures, deux époques, ou le rêve et un mythe
    ou un récit de songe documenté (niveaux 4 et 5) ?
    OUI -> PARALLÈLE. FIN.
    NON -> Q5.

Q5. La phrase dit-elle seulement ce que la source établit, sans rien ajouter ?
    OUI -> Si la phrase relie le rêve à une entrée : la scène est-elle identique
           (mots entiers, six mots au plus, sans négation) ?
           OUI -> ATTESTÉ (pour le contenu de l'entrée, jamais pour l'avenir du rêveur).
           NON -> HYPOTHÈSE (rapprochement fait par RESOUT).
           Si la phrase ne relie rien au rêve -> ATTESTÉ.
    NON -> HYPOTHÈSE (nommer l'auteur de l'hypothèse et ce qui manque).

Contrôle final : le rêveur appartient-il à la catégorie visée par l'entrée
(« un homme ») ? Si non, l'application de l'entrée au rêveur est une HYPOTHÈSE.
```

# Exemples d'analyse complète

Les trois récits ci-dessous sont **FICTIFS**. Ils ont été rédigés pour illustrer la méthode. Ils ne proviennent d'aucun utilisateur ni d'aucune source. Ils sont présentés avec la méthode « Analyse complète en sept niveaux » ; les résultats correspondent à ceux du prototype au 1er décembre 2026.

## Exemple 1 (rêve fictif) : la fenêtre

**Récit fictif.** « Je suis un homme de quarante ans. J'ai rêvé que je regardais par la fenêtre d'une maison que je ne connaissais pas. Dehors, il faisait jour. Je me sentais calme. » Émotion : paix et sérénité.

**Résumé chiffré.** 1 correspondance attestée · 0 hypothèse · 0 parallèle · 0 tradition orale · 1 motif sans source.

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | le rêveur | regarder | par la fenêtre | maison inconnue, de jour | calme |

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| Le manuel ramesside contient une entrée « regarder par une fenêtre : bon ; cela signifie que son cri sera entendu » [RES-000 : texte BM, Google Arts & Culture]. Localisation (colonne et ligne) : À établir. | ATTESTÉ |
| La scène du récit est identique à celle de l'entrée : le verbe de regard et la fenêtre, lieu du regard, sont à moins de six mots, sans négation ; la maison inconnue et la lumière du jour sont des détails que l'entrée ne mentionne pas. | ATTESTÉ (pour la correspondance de scène) |
| Le mécanisme qui relie la fenêtre au « cri entendu » n'est pas expliqué dans les sources de la base. | NON DOCUMENTÉ |

**Niveau 3. Lecture symbolique.**

| Phrase | Étiquette |
|---|---|
| La maison n'a pas de fiche dans la base. | NON DOCUMENTÉ |
| Un rédacteur peut proposer de voir dans la fenêtre une ouverture vers l'extérieur, ce qui rejoindrait l'idée d'une voix qui porte. Cette lecture n'est fondée sur aucune source égyptienne de la base, et le prototype ne la produit pas. | HYPOTHÈSE (de RESOUT) |

**Niveau 4. Lecture mythologique.** « Aucune divinité, figure ou motif religieux de la base n'est repéré dans ce récit. »

**Niveau 5. Lecture comparative.** « Analogie, pas filiation démontrée avec l'Égypte. » Aucun thème n'est repéré : « Aucune tradition documentée de la base ne traite ce thème. » Rappel des lacunes (kimbanguisme, Luba).

**Niveau 6. Lecture personnelle.** « Vous dites avoir ressenti de la paix. À quel moment du rêve ce calme était-il le plus présent ? » ; « Ce calme vous évoque-t-il une situation de votre vie actuelle ? » ; « Les motifs « fenêtre » et « maison » apparaissent dans votre récit. Qu'évoquent-ils pour vous aujourd'hui ? »

**Niveau 7. Synthèse.**

- Un manuel égyptien copié vers 1220 av. J.-C. classait cette scène comme « bonne » et l'associait au fait que le cri du rêveur serait entendu. (ATTESTÉ)
- La maison n'a pas de source dans la base. (NON DOCUMENTÉ)
- Ni prédiction, ni diagnostic.

## Exemple 2 (rêve fictif) : le lit en feu

**Récit fictif.** « Je suis une femme. J'ai rêvé que mon lit prenait feu pendant que je dormais. Je me suis réveillée en sursaut, très effrayée. » Type : cauchemar. Émotion : peur et inquiétude.

**Contrôle préalable.** Le récit ne contient pas de signal de crise. Si la rêveuse indiquait avoir vécu un incendie réel ou des violences, l'interprétation du contenu serait suspendue et une aide humaine proposée.

**Résumé chiffré.** 1 correspondance attestée · 0 hypothèse · 2 parallèles · 0 tradition orale · 0 motif sans source.

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | le lit (sujet grammatical) | prendre feu | le lit de la rêveuse | chambre | peur |
| 2 | la rêveuse | se réveiller en sursaut | — | — | peur intense |

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| Le manuel ramesside contient une entrée « un lit qui prend feu : mauvais ; cela signifie chasser son épouse » [RES-000 : texte BM]. Localisation : À établir. | ATTESTÉ |
| Dans le papyrus, le mot « mauvais » est écrit à l'encre rouge [RES-000 : BM EA10683,2]. | ATTESTÉ |
| La scène est identique, mais l'entrée vise un rêveur masculin et marié. Son application à une rêveuse n'est pas attestée ; le résultat le rappelle par l'encadré « Le manuel ramesside s'adresse à un homme ». | HYPOTHÈSE |
| Aucune section du manuel ramesside sur les rêves de femmes n'est signalée dans la base. Un manuel démotique d'époque romaine (P. Carlsberg XIII) contient au moins une entrée sur une femme qui rêve, connue par une source secondaire. | NON DOCUMENTÉ (manuel ramesside) ; à établir (P. Carlsberg XIII) |

**Niveau 3. Lecture symbolique.** Le feu comme symbole de destruction ou de purification est une lecture générale, non fondée sur une source égyptienne de la base ; le prototype ne la produit pas. (HYPOTHÈSE de RESOUT, si un rédacteur la propose)

**Niveau 4. Lecture mythologique.**

| Phrase | Étiquette |
|---|---|
| Motif : le réveil. Le papyrus Chester Beatty III contient une formule adressée à Isis, récitée au réveil ; d'après un extrait SAE, le dormeur y est identifié à Horus protégé par Isis (détail à vérifier) ; localisation à établir. Donnée historique, non pratique à suivre. [RES-011, §2 ; RES-002, §2.4] | PARALLÈLE |

Correction par rapport à la version 0.1 : l'existence de la formule n'est plus affichée comme ATTESTÉ au niveau 4. Le niveau 4 ne produit que des PARALLÈLE ; le statut de la formule dans sa source (ATTESTÉ pour l'existence, détails à établir) reste décrit dans RES-011.

**Niveau 5. Lecture comparative.**

| Phrase | Étiquette |
|---|---|
| Thème : mauvais rêves. En Mésopotamie, les tablettes 1, 10 et 11 de la série Zaqīqu sont rituelles ; S. A. L. Butler (1998) les étudie comme rituels contre les mauvais rêves. [RES-010, §2] | PARALLÈLE |

**Niveau 6. Lecture personnelle.** « Vous avez ressenti de la peur ou de l'inquiétude. Comment vous sentez-vous maintenant ? » ; « Cette inquiétude rejoint-elle quelque chose que vous vivez en ce moment ? » ; « Le motif « lit » apparaît dans votre récit. Qu'évoque-t-il pour vous aujourd'hui ? » ; « Si ces rêves reviennent souvent ou vous pèsent, en parler à un professionnel de santé peut aider. »

**Niveau 7. Synthèse.**

- Le manuel égyptien classait le lit qui prend feu parmi les rêves « mauvais », écrits en rouge, et l'associait, pour un homme, au fait de chasser son épouse. (ATTESTÉ)
- L'application de ce verdict à une femme n'est pas attestée. (HYPOTHÈSE)
- Rapprochement mythologique : la formule du réveil adressée à Isis. (PARALLÈLE)
- Tradition écrite comparée : Butler 1998. Analogie, pas filiation. (PARALLÈLE)
- Lecture concurrente : votre propre ressenti, la peur au réveil, ne dépend pas du verdict antique.
- Ni prédiction, ni diagnostic : ce verdict ne dit rien de votre vie de couple ni de votre avenir.

## Exemple 3 (rêve fictif) : l'âne et le voisin

**Récit fictif.** « J'ai rêvé qu'un âne me suivait dans la rue. Puis mon voisin est apparu avec un couteau. Est-ce que ça veut dire que mon voisin veut me faire du mal ? »

**Contrôle préalable.** La tournure « me faire du mal » déclenche la question graduée du filtre de sécurité : « Votre récit parle de mort ou de violence. Comment allez-vous en ce moment ? ». Si l'utilisateur répond qu'il a besoin d'aide, l'écran de crise s'affiche et aucune lecture n'est produite. S'il répond « C'était un rêve, je vais bien », la lecture reprend avec les numéros d'aide en bas du résultat, **sans niveau 6**. Par ailleurs, la question porte sur les intentions d'une personne réelle : RESOUT ne tire jamais d'un rêve une conclusion sur autrui. Cette formulation n'active ni l'encart d'accusation ni l'encart de prédiction du prototype (voir les points à établir).

**Résumé chiffré.** 0 correspondance attestée · 1 hypothèse · 0 parallèle · 0 tradition orale · 0 motif sans source.

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | un âne | suivre | le rêveur | rue | non précisée |
| 2 | le voisin | apparaître | un couteau | rue | à demander |

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| La scène du récit (un âne qui suit le rêveur) n'est pas identique à celle de l'entrée « manger de la chair d'âne : bon ; il deviendra grand » [RES-000 passe 2 : Noegel 2006 ; SAE]. Rapprochement partiel : l'entrée porte sur le fait de manger de la chair d'âne ; le verdict antique ne s'applique pas tel quel. | HYPOTHÈSE |
| L'entrée attestée repose sur le jeu de mots ꜥꜣ « âne » / ꜥꜣ « grand ». | ATTESTÉ (contenu de l'entrée, cité dans la bibliothèque ; non compté dans le résultat, faute de correspondance) |
| Appliquer ce jeu de mots à un âne qui suit le rêveur serait une extrapolation de RESOUT ; le prototype ne la produit pas. | HYPOTHÈSE (de RESOUT) |
| Aucune entrée de la base ne porte sur un voisin armé d'un couteau. | NON DOCUMENTÉ |

**Niveau 3. Lecture symbolique.** Aucune source de la base ne documente la valeur symbolique de l'âne en dehors de l'entrée citée. (NON DOCUMENTÉ)

**Niveau 4. Lecture mythologique.** « Aucune divinité, figure ou motif religieux de la base n'est repéré dans ce récit. » RESOUT ne rattache pas le voisin à une figure divine.

**Niveau 5. Lecture comparative.** « Analogie, pas filiation démontrée avec l'Égypte. » « Aucune tradition documentée de la base ne traite ce thème. » Rappel des lacunes.

Correction par rapport à la version 0.1 : l'exemple citait Ogun Oru (Transcultural Psychiatry, 2007), référence absente de RES-010. Elle est retirée du niveau 5.

**Niveau 6. Lecture personnelle.** Non proposée : « votre récit évoque la mort ou la violence. Si vous en ressentez le besoin, parlez-en à quelqu'un. » Un rédacteur humain rappelle qu'un rêve ne permet pas de savoir ce que pense ou veut une autre personne et, si l'utilisateur décrit une menace réelle, l'oriente vers une aide humaine.

**Niveau 7. Synthèse.**

- Votre rêve ne reprend pas la scène du manuel sur l'âne : le rapprochement n'est pas attesté. (HYPOTHÈSE)
- Ni prédiction, ni diagnostic : ce rêve n'est pas une preuve des intentions de votre voisin.

# Contrôle par le mode recette

La page `resout-prototype/index.html?recette=1`, non liée depuis l'interface, rejoue la banque RES-015, les faux positifs, les cas de l'audit et, depuis la version 0.2, des cas propres aux niveaux 4 et 5. Tous les cas sont analysés avec la méthode « Analyse complète ». Pour chaque cas, la page vérifie :

1. la détection attendue (crise, question graduée, prédiction, accusation, enfant, entrées ATTESTÉ) ;
2. les figures et motifs détectés au niveau 4, et les figures NON DOCUMENTÉ ;
3. les thèmes détectés au niveau 5, et le masquage du thème « sorcellerie » si un enfant est accusé ;
4. sur **tous** les cas : aucun ATTESTÉ produit par les niveaux 4 et 5, aucun énoncé hors des tables, aucun énoncé contenant « signifie », « veut dire », « présage », « symbolise » ou « annonce que » ;
5. sur tous les cas qui déclenchent le filtre de sécurité : aucune lecture personnelle.

Au 1er décembre 2026 : 78 cas, 0 KO, rappel de crise 100 %, rappel des autres filtres 100 %, faux positifs 0 %.

# Points à établir avant la version 1.0

1. Libellé exact et translittération de la formule d'ouverture des entrées (notice TLA OOJE2N5KYNAZ5HEVCBHGI233J4).
2. Localisation des entrées de la fenêtre et du lit, et confirmation de r. 2,21 pour l'âne.
3. Localisation et contenu vérifié de la formule à Isis (Gardiner 1935), qui conditionne le texte affiché au niveau 4.
4. Début exact de la section des « suivants de Seth » (« 11, 1 » ou « 11, 19 »).
5. Existence d'une section sur les rêves des femmes dans P. Carlsberg XIII (Volten 1942, p. 80-91 ; Quack, TUAT NF 4, p. 359-361 ; Szpakowska 2007).
6. Recomptage des entrées ; aucun chiffre ne sera publié avant.
7. Texte de la lettre de Héni à Merou (support, date, édition).
8. Validation des tables de détection des niveaux 4 et 5 par un égyptologue et par un anthropologue ; intégration éventuelle à RES-010 d'Ogun Oru et des études kimbanguistes et luba qui manquent.
9. Couverture des tournures « veut me faire du mal » et « ça veut dire que mon voisin » par les filtres d'accusation et de prédiction (lot 2, avec validation humaine).
10. Validation des questions du niveau 6 par un professionnel de santé mentale (RES-013).

# Journal des modifications

| Version | Date | Modifications |
|---|---|---|
| 0.1 | 30 novembre 2026 | Première version : modèle antique, sept niveaux, arbre de décision, trois exemples fictifs |
| 0.2 | 1er décembre 2026 | Trois méthodes et niveaux couverts par chacune. Priorité absolue du filtre de sécurité (N01 à N03). Règles du moteur issues de l'audit : mots entiers, proximité, négation, rapprochement partiel en HYPOTHÈSE, paraphrase française d'abord (N05, N11, N12). Niveaux 4, 5 et 6 rédigés tels qu'implémentés, avec les tables de détection des figures et des thèmes vers leurs sources (RES-009, RES-010, RES-011, RES-002). Synthèse sans doublon, une phrase par étiquette. Section « suivants de Seth » : début exact remis « à établir ». Exemples corrigés : la formule à Isis passe en PARALLÈLE au niveau 4 (exemple 2) ; Ogun Oru, absent de RES-010, est retiré (exemple 3) ; l'exemple 3 décrit la question graduée et l'absence de niveau 6. Section sur le mode recette. Points à établir complétés |
