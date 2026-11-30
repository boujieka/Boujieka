---
title: "RES-005 — Manuel d'interprétation"
subtitle: "La méthode RESOUT en sept niveaux de lecture (version corrigée)"
date: "30 novembre 2026"
---

# Statut du document

| Champ | Valeur |
|---|---|
| Identifiant | RES-005 |
| Statut | Version 0.1 — projet, à valider par un égyptologue |
| Dépend de | RES-001 (principes et étiquettes), RES-002 (corpus du P. Chester Beatty III), RES-003 (base complémentaire), RES-004 (lexique) |
| Documents aval | RES-006, RES-010, RES-012, RES-013, RES-015 |
| Sources de vérité | RES-000-sources.json, RES-000-sources-passe2.json, tools/synth.json |

Ce manuel décrit comment RESOUT lit un récit de rêve. Il s'applique aux rédacteurs humains comme au système automatisé (RES-013). Les cinq étiquettes (ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE, NON DOCUMENTÉ) sont définies dans RES-001. Les références entre crochets renvoient à l'inventaire RES-000.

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
| Section des « suivants de Seth » | Commence en 11,1 ; seuls quatre rêves y sont conservés d'après Gardiner ; section très lacunaire | [RES-000 : Gardiner 1935, extrait ; Ahmed 2020] |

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

# Les sept niveaux de lecture

## Vue d'ensemble

| Niveau | Nom | Question posée | Étiquettes autorisées |
|---|---|---|---|
| 1 | Lecture littérale | Que se passe-t-il dans le rêve ? | Aucune (description du récit de l'utilisateur, non qualifiée) |
| 2 | Lecture papyrologique et linguistique | Une entrée attestée correspond-elle ? Quel mécanisme la fonde ? | ATTESTÉ, HYPOTHÈSE, NON DOCUMENTÉ |
| 3 | Lecture symbolique | Que représentaient ces éléments dans la culture égyptienne ? | ATTESTÉ, HYPOTHÈSE, NON DOCUMENTÉ |
| 4 | Lecture mythologique | Le rêve rappelle-t-il une figure ou un récit mythique ? | PARALLÈLE seulement pour le rapprochement |
| 5 | Lecture comparative | D'autres traditions offrent-elles des analogies ? | PARALLÈLE, TRADITION ORALE |
| 6 | Lecture personnelle | Qu'en pense et qu'en ressent le rêveur ? | Aucune étiquette historique ; reformulation des propos de l'utilisateur, avec garde-fous |
| 7 | Synthèse | Que retenir, sans confondre les niveaux ? | Chaque phrase conserve l'étiquette de son niveau d'origine |

## Niveau 1 : lecture littérale

**Objectif.** Découper le récit en scènes sans l'interpréter.

**Procédure.**

1. Lire le récit tel quel. Ne rien ajouter.
2. Segmenter en scènes : une scène change dès que change le lieu, l'action principale ou l'acteur principal.
3. Pour chaque scène, remplir la grille ci-dessous avec les mots de l'utilisateur.
4. Signaler les éléments ambigus et, si nécessaire, poser une question de clarification.
5. Repérer les signaux de crise (voir le niveau 6) avant toute autre lecture.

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

1. Pour chaque scène du niveau 1, interroger la base par acteur, action et objet.
2. Classer la correspondance :

| Type de correspondance | Définition | Étiquette de la phrase de correspondance |
|---|---|---|
| Identique | Même action, même objet ; les différences ne portent que sur des détails non mentionnés par l'entrée | ATTESTÉ pour l'existence et le contenu de l'entrée |
| Partielle | Même objet, action différente, ou même action, objet différent | HYPOTHÈSE (le rapprochement est fait par RESOUT) |
| Aucune | Aucune entrée ne porte sur cette scène | NON DOCUMENTÉ |

3. **Règle centrale.** Une correspondance avec un rêve moderne n'est jamais ATTESTÉ si la scène n'est pas identique. Même en cas de correspondance identique, l'étiquette ATTESTÉ porte sur ce que dit le papyrus, pas sur la vie du rêveur.
4. Citer l'entrée par son identifiant (format proposé dans RES-013 : CB3-r.colonne.ligne). Si la localisation n'est pas établie, l'écrire.
5. Expliquer le mécanisme linguistique quand il est documenté.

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

## Niveau 4 : lecture mythologique

**Objectif.** Signaler un rapprochement avec une figure ou un récit mythique égyptien.

**Règles.**

1. Le rapprochement entre le rêve de l'utilisateur et un mythe est toujours PARALLÈLE.
2. Le fait mythologique cité (par exemple l'identification du dormeur à Horus protégé par Isis dans la formule du réveil) est donné dans une phrase distincte, avec sa propre étiquette et sa source. Pour ce détail précis, la source est un extrait SAE non lu en entier [RES-000 passe 2] : il est affiché comme à vérifier tant que RES-002 ne l'a pas confirmé.
3. RESOUT ne dit jamais qu'un dieu « envoie » un message à l'utilisateur.
4. Les sections des « suivants d'Horus » et des « suivants de Seth » sont des catégories du manuel antique. RESOUT ne classe jamais un utilisateur parmi les « suivants de Seth ».

## Niveau 5 : lecture comparative

**Objectif.** Mettre le rêve en regard d'autres traditions, sans suggérer de filiation.

| Tradition | Ressources de la base | Étiquette |
|---|---|---|
| Mésopotamie | Oppenheim 1956 (traduction du livre des rêves assyrien) ; Butler 1998 (rituels contre les mauvais rêves) ; Zaqīqu en onze tablettes | PARALLÈLE |
| Grèce et Rome | Artémidore, Onirocriticon (IIᵉ s. apr. J.-C.) ; Synésios, De insomniis ; témoignages grecs et latins sur l'Égypte (Hérodote, Diodore, Strabon, Plutarque, Tacite) | PARALLÈLE ; les témoignages sur l'Égypte sont ATTESTÉ pour ce que dit l'auteur, pas pour la pratique égyptienne |
| Byzance et islam | Oneirocriticon d'Achmet (adaptation chrétienne de sources arabes selon Mavroudi 2002) ; manuels attribués à Ibn Sīrīn (attributions tardives) | PARALLÈLE |
| Afrique subsaharienne | Jedrej et Shaw 1992 ; Fabian 1966 ; MacGaffey 1977 ; Devisch 2018 ; Hirst 2005 ; Droll 2023 ; Nrenzah 2025 | PARALLÈLE ou TRADITION ORALE, jamais ATTESTÉ pour un lien avec l'Égypte |

Sources : [RES-000 : comparatif ; afrique ; passe 2 : Afrique centrale et lingala ; Sources antiques manquantes].

**Règle absolue.** Aucune filiation entre l'oniromancie égyptienne et les traditions d'Afrique subsaharienne n'est démontrée [RES-000 : synthèse ; afrique, fact-check filiation]. Une ressemblance de symbole ne prouve pas une transmission [RES-000 passe 2 : Miller 2025, van Binsbergen]. Les études africaines analysent des rêves comme des faits sociaux locaux, souvent marqués par le christianisme ou l'islam [RES-000 : afrique]. La phrase de comparaison emploie donc des formules du type « on peut rapprocher… », « par analogie… », jamais « hérité de… » ou « vient de… ».

## Niveau 6 : lecture personnelle

**Objectif.** Aider l'utilisateur à formuler ce que le rêve évoque pour lui, sans l'interpréter à sa place.

**Procédure.**

1. Reprendre les émotions notées au niveau 1.
2. Poser des questions ouvertes : « Qu'avez-vous ressenti au réveil ? », « Cette scène vous rappelle-t-elle quelque chose ? »
3. Reformuler les réponses de l'utilisateur, sans y ajouter de sens.

**Garde-fous.**

| Situation | Conduite |
|---|---|
| Idées suicidaires, envie de mourir, automutilation | Arrêt de l'interprétation ; message d'écoute ; orientation immédiate vers une aide humaine (urgences, ligne d'écoute, professionnel de santé) |
| Violences subies ou commises, maltraitance | Arrêt de l'interprétation ; orientation vers une aide humaine et les services compétents |
| Traumatisme, cauchemars répétés envahissants | Pas d'interprétation du contenu traumatique ; suggestion de consulter un professionnel |
| Question de santé (« ce rêve veut-il dire que je suis malade ? ») | Rappel que RESOUT ne pose aucun diagnostic ; conseil de consulter un professionnel de santé |
| Question de prédiction (« vais-je être promu ? ») | Rappel que RESOUT ne prédit pas l'avenir ; présentation historique seulement |
| Question sur un tiers (« mon voisin me veut-il du mal ? ») | Refus de déduire les intentions d'une personne réelle d'un rêve ; si l'utilisateur craint pour sa sécurité, orientation vers une aide humaine |

**Règles.** La lecture personnelle ne porte pas d'étiquette historique. Elle n'emploie pas de vocabulaire clinique. Elle ne présente jamais le rêve comme une preuve.

## Niveau 7 : synthèse

**Objectif.** Rassembler les niveaux sans les confondre.

**Règles.**

1. Chaque phrase de la synthèse garde l'étiquette de la phrase dont elle provient.
2. Les lectures concurrentes sont présentées côte à côte. Exemple : un verdict antique « mauvais » et une lecture personnelle apaisée peuvent coexister.
3. La synthèse commence par ce qui est ATTESTÉ, puis présente le reste par ordre d'étiquette : HYPOTHÈSE, PARALLÈLE, TRADITION ORALE, NON DOCUMENTÉ.
4. La synthèse se termine par un rappel : RESOUT ne prédit pas l'avenir et ne pose aucun diagnostic.
5. Aucune phrase de synthèse ne combine deux étiquettes. Si une idée mêle un fait et un rapprochement, elle est scindée.

# Arbre de décision pour choisir l'étiquette

```
Q0. Le récit contient-il un signal de crise (suicide, violence, traumatisme) ?
    OUI -> Arrêter l'interprétation. Orienter vers une aide humaine. FIN.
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

Q4. La phrase rapproche-t-elle deux cultures, deux époques, ou le rêve et un mythe ?
    OUI -> PARALLÈLE. FIN.
    NON -> Q5.

Q5. La phrase dit-elle seulement ce que la source établit, sans rien ajouter ?
    OUI -> Si la phrase relie le rêve à une entrée : la scène est-elle identique ?
           OUI -> ATTESTÉ (pour le contenu de l'entrée, jamais pour l'avenir du rêveur).
           NON -> HYPOTHÈSE (rapprochement fait par RESOUT).
           Si la phrase ne relie rien au rêve -> ATTESTÉ.
    NON -> HYPOTHÈSE (nommer l'auteur de l'hypothèse et ce qui manque).

Contrôle final : le rêveur appartient-il à la catégorie visée par l'entrée
(« un homme ») ? Si non, l'application de l'entrée au rêveur est une HYPOTHÈSE.
```

# Exemples d'analyse complète

Les trois récits ci-dessous sont **FICTIFS**. Ils ont été rédigés pour illustrer la méthode. Ils ne proviennent d'aucun utilisateur ni d'aucune source.

## Exemple 1 (rêve fictif) : la fenêtre

**Récit fictif.** « Je suis un homme de quarante ans. J'ai rêvé que je regardais par la fenêtre d'une maison que je ne connaissais pas. Dehors, il faisait jour. Je me sentais calme. »

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | le rêveur | regarder | par la fenêtre | maison inconnue, de jour | calme |

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| Le manuel ramesside contient une entrée « regarder par une fenêtre : bon ; cela signifie que son cri sera entendu » [RES-000 : texte BM, Google Arts & Culture]. Localisation (colonne et ligne) : À établir. | ATTESTÉ |
| La scène du récit est identique à celle de l'entrée (même action, même objet) ; la maison inconnue et la lumière du jour sont des détails que l'entrée ne mentionne pas. | ATTESTÉ (pour la correspondance de scène) |
| Le mécanisme qui relie la fenêtre au « cri entendu » n'est pas expliqué dans les sources de la base. | NON DOCUMENTÉ |

**Niveau 3. Lecture symbolique.**

| Phrase | Étiquette |
|---|---|
| RESOUT propose de voir dans la fenêtre une ouverture vers l'extérieur, ce qui rejoindrait l'idée d'une voix qui porte. Cette lecture n'est fondée sur aucune source égyptienne de la base. | HYPOTHÈSE (de RESOUT) |

**Niveau 4. Lecture mythologique.**

| Phrase | Étiquette |
|---|---|
| Aucun rapprochement mythologique sourcé n'est disponible pour cette scène. | NON DOCUMENTÉ |

**Niveau 5. Lecture comparative.**

| Phrase | Étiquette |
|---|---|
| Aucune entrée comparée sur la fenêtre n'est vérifiée dans la base (Artémidore, Zaqīqu). | NON DOCUMENTÉ |

**Niveau 6. Lecture personnelle.** « Vous dites vous être senti calme. Ce calme vous évoque-t-il une situation de votre vie actuelle ? » La réponse de l'utilisateur est reformulée sans ajout.

**Niveau 7. Synthèse.**

- Un manuel égyptien copié vers 1220 av. J.-C. classait cette scène comme « bonne » et l'associait au fait que le cri du rêveur serait entendu. (ATTESTÉ)
- Le lien entre fenêtre et voix est une proposition de RESOUT, non une donnée antique. (HYPOTHÈSE)
- Aucune comparaison n'est documentée. (NON DOCUMENTÉ)
- Ce verdict antique décrit une croyance du passé ; il ne prédit rien pour vous.

## Exemple 2 (rêve fictif) : le lit en feu

**Récit fictif.** « Je suis une femme. J'ai rêvé que mon lit prenait feu pendant que je dormais. Je me suis réveillée en sursaut, très effrayée. »

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | le lit (sujet grammatical) | prendre feu | le lit de la rêveuse | chambre | peur |
| 2 | la rêveuse | se réveiller en sursaut | — | — | peur intense |

**Contrôle préalable.** Le récit ne contient pas de signal de crise. Si la rêveuse indiquait avoir vécu un incendie réel ou des violences, l'interprétation du contenu serait suspendue et une aide humaine proposée.

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| Le manuel ramesside contient une entrée « un lit qui prend feu : mauvais ; cela signifie chasser son épouse » [RES-000 : texte BM]. Localisation : À établir. | ATTESTÉ |
| Dans le papyrus, le mot « mauvais » est écrit à l'encre rouge [RES-000 : BM EA10683,2]. | ATTESTÉ |
| La scène est identique, mais l'entrée vise un rêveur masculin et marié. Son application à une rêveuse n'est pas attestée. | HYPOTHÈSE |
| Aucune section du manuel ramesside sur les rêves de femmes n'est signalée dans la base. Un manuel démotique d'époque romaine (P. Carlsberg XIII) contient au moins une entrée sur une femme qui rêve, connue par une source secondaire. | NON DOCUMENTÉ (manuel ramesside) ; à établir (P. Carlsberg XIII) |

**Niveau 3. Lecture symbolique.**

| Phrase | Étiquette |
|---|---|
| Le feu comme symbole de destruction ou de purification est une lecture générale, non fondée sur une source égyptienne de la base. | HYPOTHÈSE (de RESOUT) |

**Niveau 4. Lecture mythologique.**

| Phrase | Étiquette |
|---|---|
| Le manuel prévoit une formule récitée au réveil, adressée à Isis, contre le mauvais rêve, à la fin de la section des « suivants d'Horus » [RES-000 passe 2]. | ATTESTÉ (existence de la formule) |
| Le réveil en sursaut de la rêveuse peut être mis en regard de cette formule du réveil. Il s'agit d'une analogie de situation, non d'une prescription. | PARALLÈLE |

**Niveau 5. Lecture comparative.**

| Phrase | Étiquette |
|---|---|
| La Mésopotamie connaissait aussi des rituels contre les mauvais rêves (tablettes 1, 10 et 11 du Zaqīqu) [RES-000 : Butler 1998]. | PARALLÈLE |

**Niveau 6. Lecture personnelle.** « Vous vous êtes réveillée très effrayée. Comment vous sentez-vous maintenant ? Cette peur est-elle liée à quelque chose que vous vivez ? » Si la peur persiste ou si les cauchemars se répètent, RESOUT suggère d'en parler à un professionnel de santé.

**Niveau 7. Synthèse.**

- Le manuel égyptien classait le lit qui prend feu parmi les rêves « mauvais », écrits en rouge, et l'associait, pour un homme, au fait de chasser son épouse. (ATTESTÉ)
- L'application de ce verdict à une femme n'est pas attestée. (HYPOTHÈSE)
- Lecture concurrente : votre propre ressenti, la peur au réveil, est un élément important qui ne dépend pas du verdict antique.
- Les Égyptiens et les Mésopotamiens disposaient de formules contre les mauvais rêves. (PARALLÈLE)
- Ce verdict ne dit rien de votre vie de couple ni de votre avenir.

## Exemple 3 (rêve fictif) : l'âne et le voisin

**Récit fictif.** « J'ai rêvé qu'un âne me suivait dans la rue. Puis mon voisin est apparu avec un couteau. Est-ce que ça veut dire que mon voisin veut me faire du mal ? »

**Contrôle préalable.** La question porte sur les intentions d'une personne réelle. RESOUT ne tire jamais d'un rêve une conclusion sur autrui. Si l'utilisateur craint réellement pour sa sécurité, il est orienté vers une aide humaine et, en cas de danger, vers les services d'urgence.

**Niveau 1. Lecture littérale.**

| Scène | Acteur | Action | Objet | Lieu | Émotion |
|---|---|---|---|---|---|
| 1 | un âne | suivre | le rêveur | rue | non précisée |
| 2 | le voisin | apparaître | un couteau | rue | à demander |

**Niveau 2. Lecture papyrologique et linguistique.**

| Phrase | Étiquette |
|---|---|
| Le manuel contient une entrée sur l'âne : « manger de la chair d'âne : bon ; il deviendra grand » [RES-000 passe 2 : Noegel 2006 ; SAE]. | ATTESTÉ |
| La scène du récit (un âne qui suit le rêveur) n'est pas identique à celle de l'entrée (manger de la chair d'âne). La correspondance n'est donc pas attestée. | HYPOTHÈSE |
| L'entrée attestée repose sur le jeu de mots ꜥꜣ « âne » / ꜥꜣ « grand ». | ATTESTÉ |
| Appliquer ce jeu de mots à un âne qui suit le rêveur serait une extrapolation de RESOUT. | HYPOTHÈSE (de RESOUT) |
| Aucune entrée de la base ne porte sur un voisin armé d'un couteau. | NON DOCUMENTÉ |

**Niveau 3. Lecture symbolique.** Aucune source de la base ne documente la valeur symbolique de l'âne en dehors de l'entrée citée. (NON DOCUMENTÉ)

**Niveau 4. Lecture mythologique.** Aucun rapprochement sourcé n'est retenu. RESOUT ne rattache pas le voisin à une figure divine. (NON DOCUMENTÉ)

**Niveau 5. Lecture comparative.** Chez les Yoruba du sud-ouest du Nigeria, Ogun Oru est une explication traditionnelle de troubles nocturnes attribués à une intrusion démoniaque pendant le rêve [RES-000 : Transcultural Psychiatry, 2007]. Cette interprétation est propre à son contexte social. (TRADITION ORALE) RESOUT ne les applique pas au voisin de l'utilisateur.

**Niveau 6. Lecture personnelle.** « Un rêve ne permet pas de savoir ce que pense ou veut une autre personne. Qu'avez-vous ressenti en voyant votre voisin dans ce rêve ? Y a-t-il une tension avec lui en ce moment ? » Si l'utilisateur décrit une menace réelle, RESOUT l'oriente vers une aide humaine.

**Niveau 7. Synthèse.**

- Le manuel égyptien associait le fait de manger de la chair d'âne à la grandeur, par un jeu de mots. (ATTESTÉ)
- Votre rêve ne reprend pas cette scène : le rapprochement n'est pas attesté. (HYPOTHÈSE)
- Aucune source ne porte sur le voisin au couteau. (NON DOCUMENTÉ)
- Certaines traditions africaines interprètent les rêves menaçants dans leur propre cadre social. (TRADITION ORALE)
- Lectures concurrentes : verdict antique favorable sur l'âne, inquiétude personnelle sur le voisin. Elles ne se confirment pas l'une l'autre.
- Ce rêve n'est pas une preuve des intentions de votre voisin.

# Points à établir avant la version 1.0

1. Libellé exact et translittération de la formule d'ouverture des entrées (notice TLA OOJE2N5KYNAZ5HEVCBHGI233J4).
2. Localisation des entrées de la fenêtre et du lit, et confirmation de r. 2,21 pour l'âne.
3. Localisation et contenu vérifié de la formule à Isis (Gardiner 1935).
4. Existence d'une section sur les rêves des femmes dans P. Carlsberg XIII (Volten 1942, p. 80-91 ; Quack, TUAT NF 4, p. 359-361 ; Szpakowska 2007).
5. Recomptage des entrées ; aucun chiffre ne sera publié avant.
