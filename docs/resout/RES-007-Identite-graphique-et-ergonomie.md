---
title: "RES-007 — Identité graphique et ergonomie"
subtitle: "RESOUT — La sagesse des songes. Version 0.1 — proposition"
date: "30 novembre 2026"
---

# Statut et portée du document

| Élément | Valeur |
|---|---|
| Référence | RES-007 |
| Statut | Version 0.1 — proposition |
| Date | 30 novembre 2026 |
| Documents liés | RES-000 (licences), RES-006 (architecture), RES-015 (banque de rêves de test) |
| Relecture requise | Directeur artistique, expert en accessibilité, juriste en propriété intellectuelle, égyptologue |

Ce document fixe les propositions d'identité graphique et d'ergonomie de RESOUT. Il part de la maquette existante : bandeau vert-noir et or, titre « RESOUT — La sagesse des songes », logo évoquant l'œil oudjat, choix Rêve / Vision / Cauchemar, date, récit, émotion dominante et méthode. **Les codes couleur, tailles, noms et formulations sont des propositions** à valider en atelier de conception et par des tests utilisateurs.

# Plateforme de marque

## Nom

| Élément | Proposition |
|---|---|
| Nom | RESOUT, écrit en capitales dans le logotype, « Resout » dans le texte courant si l'usage le demande |
| Origine | Rappel de l'égyptien rswt « rêve », dérivé de rs « s'éveiller » (dérivation attestée selon Zibelius-Chen, RES-000) |
| Double sens | En français, « résout » est la troisième personne du verbe « résoudre » : le rêve est une énigme que l'on cherche à résoudre. Le jeu de mots est un atout, à condition de ne pas promettre une « solution » au sens prédictif. |
| Prononciation | [ʁe.zu] en français ; à tester en anglais et en lingala |
| Signature | « La sagesse des songes » (reprise de la maquette) |
| Signatures alternatives à tester | « Ce que les papyrus disaient des rêves » ; « Lire ses rêves avec les anciens Égyptiens » |

## Vérification de disponibilité

Aucune recherche d'antériorité n'a encore été faite. Avant tout dépôt ou toute communication publique, il faut :

1. une recherche d'antériorité à l'INPI (marques françaises) et à l'EUIPO (marques de l'Union européenne), puis dans la base mondiale de l'OMPI si une extension internationale est envisagée ;
2. une recherche sur les classes de Nice pertinentes (proposition : classe 9 pour les logiciels et applications, classe 41 pour l'éducation et les services culturels, classe 42 pour les logiciels en ligne, classe 45 seulement si un juriste l'estime nécessaire) ;
3. une vérification de la disponibilité des noms de domaine et des comptes sur les magasins d'applications et les réseaux sociaux ;
4. un avis d'un conseil en propriété industrielle.

## Positionnement

| Axe | Proposition |
|---|---|
| Promesse | Découvrir ce que les anciens Égyptiens disaient des rêves, avec des sources vérifiées et qualifiées. |
| Ce que RESOUT est | Un outil culturel et pédagogique, rigoureux sur les sources. |
| Ce que RESOUT n'est pas | Un oracle, un service de voyance, un outil de diagnostic ou de thérapie. |
| Valeurs | Rigueur, transparence, respect, sobriété. |
| Public | Curieux d'histoire et de spiritualités, francophones d'Europe et d'Afrique centrale, anglophones, locuteurs du lingala. |

# Palette de couleurs

## Couleurs de base

Les teintes sont dérivées du bandeau vert-noir et or de la maquette. Les codes hexadécimaux sont des propositions.

| Nom | Code | Usage |
|---|---|---|
| Vert-noir (nuit) | #0F1A14 | Fond principal du thème sombre, bandeau |
| Vert profond | #1E3A2B | Surfaces, cartes en thème sombre |
| Vert de surface | #162820 | Surfaces secondaires en thème sombre |
| Or | #C9A24A | Accent, logo, titres sur fond sombre |
| Or clair | #E3C77A | Texte accentué sur fond sombre, états actifs |
| Or sombre | #7A5C16 | Accent et liens sur fond clair |
| Papyrus (ivoire) | #F4EBD9 | Fond principal du thème clair, texte sur fond sombre |
| Encre | #1A1A17 | Texte principal sur fond clair |
| Gris d'encre | #5C5A52 | Texte secondaire sur fond clair |
| Gris de pierre | #B8B2A3 | Texte secondaire sur fond sombre |
| Rouge d'alerte | #A3301F | Avertissements, erreurs, mention « mauvais » sur fond clair |
| Rouge d'alerte clair | #E59A86 | Même usage sur fond sombre |

Le rouge rappelle un fait attesté : dans le papyrus Chester Beatty III, le mot « mauvais » est écrit à l'encre rouge. Ce rappel peut être expliqué dans l'application, mais le rouge ne doit jamais être le seul moyen de signaler un verdict.

## Contrôle de contraste

Ratios calculés selon la formule de luminance relative des WCAG 2.2. Seuils : 4,5:1 pour le texte normal (AA), 3:1 pour les grands textes et les composants d'interface, 7:1 pour le niveau AAA.

| Texte | Fond | Ratio | Texte normal AA | Grand texte AA |
|---|---|---|---|---|
| Papyrus #F4EBD9 | Vert-noir #0F1A14 | 15,05:1 | Conforme (AAA) | Conforme |
| Papyrus #F4EBD9 | Vert profond #1E3A2B | 10,46:1 | Conforme (AAA) | Conforme |
| Or clair #E3C77A | Vert-noir #0F1A14 | 10,79:1 | Conforme (AAA) | Conforme |
| Or #C9A24A | Vert-noir #0F1A14 | 7,43:1 | Conforme (AAA) | Conforme |
| Or #C9A24A | Vert profond #1E3A2B | 5,16:1 | Conforme | Conforme |
| Gris de pierre #B8B2A3 | Vert-noir #0F1A14 | 8,43:1 | Conforme (AAA) | Conforme |
| Rouge clair #E59A86 | Vert-noir #0F1A14 | 7,89:1 | Conforme (AAA) | Conforme |
| Encre #1A1A17 | Papyrus #F4EBD9 | 14,73:1 | Conforme (AAA) | Conforme |
| Gris d'encre #5C5A52 | Papyrus #F4EBD9 | 5,83:1 | Conforme | Conforme |
| Or sombre #7A5C16 | Papyrus #F4EBD9 | 5,26:1 | Conforme | Conforme |
| Rouge d'alerte #A3301F | Papyrus #F4EBD9 | 5,91:1 | Conforme | Conforme |
| Vert profond #1E3A2B | Papyrus #F4EBD9 | 10,46:1 | Conforme (AAA) | Conforme |
| Or #C9A24A | Papyrus #F4EBD9 | 2,03:1 | **Non conforme** | **Non conforme** |

Règle qui en découle : **l'or #C9A24A ne doit jamais être utilisé pour du texte ou une icône sur fond clair**. Sur fond papyrus, employer l'or sombre #7A5C16. L'or vif reste réservé au thème sombre et aux éléments purement décoratifs.

## Thèmes

| Élément | Thème sombre (par défaut, fidèle à la maquette) | Thème clair |
|---|---|---|
| Fond | #0F1A14 | #F4EBD9 |
| Surface | #1E3A2B | #FFFFFF ou #EFE3CC (à contrôler) |
| Texte principal | #F4EBD9 | #1A1A17 |
| Texte secondaire | #B8B2A3 | #5C5A52 |
| Accent | #C9A24A | #7A5C16 |
| Alerte | #E59A86 | #A3301F |

Le thème suit par défaut le réglage du système ; l'utilisateur peut le forcer. Le thème sombre convient à l'usage au réveil ou la nuit.

# Typographie

| Usage | Police proposée | Licence | Remarques |
|---|---|---|---|
| Texte courant et interface | Noto Sans (ou Inter, à départager en test) | SIL OFL 1.1 | Sans empattement de lecture, large couverture des diacritiques du français et du lingala (tons éventuels, lettres ɛ et ɔ). |
| Titres | Noto Sans en graisse semi-grasse, ou une capitale d'affichage sous OFL à choisir | SIL OFL 1.1 | Le logotype peut utiliser un dessin spécifique. |
| Hiéroglyphes | Noto Sans Egyptian Hieroglyphs | SIL OFL 1.1 | Police recommandée par RES-000. Les polices JSesh de S. J.-P. Thomas ont une licence propre : autorisation écrite nécessaire, sinon s'en tenir à Noto. |
| Translittération | Noto Sans ou Noto Serif avec les caractères de translittération égyptologique (ꜣ, ꜥ, ḥ, ḫ, ẖ, š, ḳ, ṯ, ḏ) | SIL OFL 1.1 | Vérifier la couverture complète des caractères avant le choix final. |

Échelle typographique proposée (mobile) :

| Niveau | Taille | Interlignage | Graisse |
|---|---|---|---|
| Titre d'écran | 28 px | 1,25 | Semi-grasse |
| Titre de section | 22 px | 1,3 | Semi-grasse |
| Sous-titre | 18 px | 1,4 | Moyenne |
| Texte courant | 17 px | 1,5 | Normale |
| Texte secondaire | 15 px | 1,5 | Normale |
| Libellé de badge | 13 px, capitales, espacement 0,04 em | 1,2 | Semi-grasse |

Les tailles suivent le réglage de taille de police du système (Dynamic Type, échelle de police Android) jusqu'à 200 %.

# Iconographie

## Règle de licence

L'iconographie n'utilise que des sources réellement libres, conformément à RES-000.

| Source | Statut | Usage |
|---|---|---|
| Metropolitan Museum, objets marqués Open Access | CC0 | Source prioritaire (par exemple appuie-tête du Moyen Empire, Met 31.3.12 ; tête d'un vase de Bès, Met 329808, à vérifier objet par objet). |
| Lepsius, Denkmäler aus Aegypten und Aethiopien (1849) | Domaine public | Stèle du Songe et autres relevés ; attention aux quelques pays à durée de protection longue. |
| Wikimedia Commons | Variable | Uniquement fichier par fichier, après lecture de la licence. Exemple : photo de la stèle du Songe entre les pattes du Sphinx en CC BY-SA 2.0, donc partage à l'identique ; stèle de Bentresh en CC BY 3.0, attribution requise. |
| British Museum | CC BY-NC-SA 4.0 gratuite ; licence commerciale payante | **Interdit sans licence BM Images.** Concerne notamment les vues du papyrus Chester Beatty III (EA 10683). |
| Louvre | Images payantes (GrandPalaisRmn), entraînement d'IA générative interdit | **Interdit sans licence.** |
| Images générées par IA à partir d'œuvres protégées | — | Exclues. |

Chaque image affichée porte une mention de source et de licence, accessible depuis la fiche de source.

## Pictogrammes d'interface

- Jeu de pictogrammes linéaires, trait de 1,5 à 2 px, sous licence libre (proposition : Lucide ou Phosphor, licence MIT, à confirmer), complétés de pictogrammes dessinés pour le projet.
- Pictogrammes spécifiques proposés : Rêve (croissant de lune), Vision (œil ouvert), Cauchemar (lune voilée), Journal (rouleau), Bibliothèque (papyrus roulé), Source (sceau).
- Aucun pictogramme ne porte seul une information : il est toujours accompagné d'un libellé.

# Logo

## Concept

Le logo de la maquette évoque l'œil oudjat (œil d'Horus). Proposition : un oudjat stylisé, tracé d'un seul trait or sur fond vert-noir, dont la pupille se présente comme un croissant ou un point de lumière, pour associer l'œil et le sommeil.

## Limites juridiques

L'œil oudjat est un **symbole du domaine public**, très largement utilisé. Conséquences :

- le symbole seul est difficile à protéger : un dépôt de marque figurative ne protégerait que le dessin particulier, pas l'idée de l'oudjat ;
- la protection doit porter sur l'ensemble formé par le dessin original et le mot RESOUT (marque semi-figurative) ;
- il faut vérifier que le dessin retenu ne ressemble pas de près à un logo déjà déposé utilisant l'oudjat, ce qui est fréquent (bijouterie, ésotérisme, bien-être) ;
- le dessin doit être créé par l'équipe ou cédé par contrat (cession de droits d'auteur), et non tiré d'une banque d'images ou d'une photographie de musée.

## Déclinaisons

| Version | Description | Usage |
|---|---|---|
| Principale | Oudjat et RESOUT, signature en dessous | Écran d'accueil, magasins d'applications |
| Compacte | Oudjat seul | Icône d'application, favicon |
| Monochrome | Or sombre sur papyrus, ou papyrus sur vert-noir | Documents imprimés, fonds clairs |
| Zone de protection | Au moins la hauteur de la pupille autour du logo | Toutes |
| Taille minimale | 24 px pour l'oudjat seul, 96 px de large pour la version principale | Toutes |

# Composants d'interface

## Badges d'étiquettes

Chaque affirmation de l'application porte un badge. Un badge combine toujours un libellé en toutes lettres, une forme et une couleur, afin que l'information ne repose jamais sur la couleur seule.

| Étiquette | Libellé affiché (fr) | Forme | Thème clair : fond / texte | Ratio | Thème sombre : bordure et texte sur #0F1A14 | Ratio |
|---|---|---|---|---|---|---|
| ATTESTÉ | ATTESTÉ | Sceau plein (cercle) | #1F6B45 / #FFFFFF | 6,47:1 | #6FBF92 | 8,10:1 |
| PARALLÈLE | PARALLÈLE | Deux traits parallèles | #2F5D8A / #FFFFFF | 6,88:1 | #7FA8D6 | 7,19:1 |
| HYPOTHÈSE | HYPOTHÈSE | Losange creux | #E0B84C / #1A1A17 | 9,24:1 | #E0B84C | 9,45:1 |
| TRADITION ORALE | TRADITION ORALE | Bulle de parole | #7A4E9C / #FFFFFF | 6,18:1 | #B79AD6 | 7,31:1 |
| NON DOCUMENTÉ | NON DOCUMENTÉ | Cercle barré | #5E5A55 / #FFFFFF | 6,84:1 | #B8B2A3 | 8,43:1 |

Libellés traduits (à faire relire) :

| Étiquette | Anglais | Lingala (proposition à valider par des locuteurs natifs) |
|---|---|---|
| ATTESTÉ | ATTESTED | à traduire |
| PARALLÈLE | PARALLEL | à traduire |
| HYPOTHÈSE | HYPOTHESIS | à traduire |
| TRADITION ORALE | ORAL TRADITION | à traduire |
| NON DOCUMENTÉ | UNDOCUMENTED | à traduire |

Comportement : un appui sur le badge ouvre une courte définition de l'étiquette (« ATTESTÉ : cette affirmation repose sur une entrée vérifiée d'une source antique »). Pour les lecteurs d'écran, le badge est lu sous la forme « Qualification : attesté ».

## Carte de citation

Structure proposée :

| Zone | Contenu |
|---|---|
| En-tête | Badge d'étiquette et nom de la source (par exemple « Papyrus Chester Beatty III, livre des rêves ») |
| Référence | Localisation (colonne et ligne), lieu de conservation et numéro d'inventaire (British Museum EA 10683) |
| Corps | Protase, verdict (« bon » ou « mauvais », écrit en toutes lettres) et apodose, dans une traduction dont la licence permet l'affichage ; sinon, référence seule avec la mention « texte non reproduit pour des raisons de droits » |
| Translittération | Facultative, repliable ; hiéroglyphes en Noto Sans Egyptian Hieroglyphs si disponibles |
| Note | Jeu de mots éventuel (par exemple ꜥꜣ « âne » et ꜥꜣ « grand ») |
| Pied | Licence et attribution (par exemple « Données TLA, CC BY-SA 4.0 ») ; lien « Voir la fiche de source » |

La carte n'affiche jamais un texte produit par le modèle de langage : son contenu vient de la base (RES-006, vérification des citations).

## Avertissements

| Type | Texte proposé | Présentation |
|---|---|---|
| Permanent | « RESOUT présente ce que disaient les textes antiques. Ce n'est ni une prédiction, ni un avis médical ou psychologique. » | Bandeau discret en bas de chaque résultat |
| Manuel masculin | « Le livre des rêves du papyrus Chester Beatty III s'adresse à un rêveur masculin. L'existence d'une section consacrée aux rêves des femmes dans d'autres manuels n'est pas confirmée à ce jour. » | Encadré informatif en tête du résultat |
| Motif non documenté | « Aucune source antique vérifiée ne mentionne ce motif. Nous préférons ne rien inventer. » | Dans le bloc du motif |
| Traditions africaines | « Ces rapprochements sont des parallèles. Aucune étude ne démontre de filiation entre l'Égypte antique et ces traditions. » | Encadré en tête du niveau concerné |
| Crise | Voir l'écran dédié (section 7.6) | Écran plein, sans résultat |

Les encadrés utilisent un pictogramme, un titre et une bordure ; le rouge n'est réservé qu'aux erreurs et aux situations de crise.

## Autres composants

| Composant | Spécification proposée |
|---|---|
| Bouton principal | Fond or #C9A24A, texte vert-noir #0F1A14 (7,43:1), hauteur 48 px, coins arrondis 12 px |
| Bouton secondaire | Bordure or, texte or clair sur fond sombre |
| Sélecteur segmenté | Rêve / Vision / Cauchemar, avec pictogramme et libellé, état sélectionné indiqué par le fond, la bordure et une coche |
| Champ de saisie | Libellé visible au-dessus (pas seulement un texte indicatif), message d'aide sous le champ, compteur de caractères |
| Indicateur de focus | Contour de 2 px or clair, décalé de 2 px |
| Accordéon de niveau | Titre du niveau, badge dominant, nombre d'affirmations, ouvert par défaut pour le niveau 1 |

# Écrans clés

## Accueil

| Zone | Contenu |
|---|---|
| Bandeau | Fond vert-noir, logo oudjat or, titre « RESOUT », signature « La sagesse des songes » |
| Accroche | « Découvrez ce que les anciens Égyptiens disaient de vos rêves, avec des sources vérifiées. » |
| Action principale | Bouton « Raconter un rêve » |
| Actions secondaires | « Mon journal », « Bibliothèque des papyrus » |
| Rappel | Avertissement permanent (non prédictif, non médical) |
| Pied | Accès aux paramètres (langue, thème, confidentialité) |

## Nouvelle consultation (version corrigée de la maquette)

| Ordre | Champ | Description et corrections |
|---|---|---|
| 1 | Type | Sélecteur segmenté Rêve / Vision / Cauchemar, avec pictogrammes et libellés. |
| 2 | Date du rêve | **Correction : format JJ/MM/AAAA en français** (par exemple 30/11/2026), au lieu du format américain de la maquette. Le format suit la langue choisie ; valeur par défaut : la nuit précédente ; libellé « Date du rêve », aide « Jour, mois, année ». |
| 3 | Récit | Zone de texte multiligne, libellé « Racontez votre rêve », aide « Décrivez les scènes dans l'ordre, avec vos mots » ; dictée vocale possible ; compteur de caractères. |
| 4 | Émotion dominante | Liste de choix avec libellés en toutes lettres ; facultatif. |
| 5 | Je suis | Champ facultatif « un homme / une femme / je préfère ne pas répondre », expliqué : « Le manuel égyptien s'adresse aux hommes ; cette information nous permet de vous le signaler. » À valider par le DPO (minimisation). |
| 6 | Méthode | « Papyrus égyptiens uniquement » (active au MVP), « Égypte antique et traditions africaines » et « Analyse complète en sept niveaux » (affichées « bientôt disponible », désactivées avec explication). |
| 7 | Consentement | Au premier usage seulement : case non pré-cochée et texte court sur le traitement des récits, lien vers la politique complète. |
| 8 | Action | Bouton « Interpréter selon les papyrus ». |

Autres corrections proposées par rapport à la maquette : libellés visibles pour tous les champs, ordre de tabulation logique, messages d'erreur explicites (« La date doit être au format JJ/MM/AAAA »), contraste vérifié pour tous les textes or.

## Résultat en niveaux

| Zone | Contenu |
|---|---|
| En-tête | Type et date du rêve (format local), méthode utilisée |
| Avertissements | Manuel masculin si nécessaire ; rappel non prédictif |
| Niveau 1 — Ce que disent les papyrus | Affirmations ATTESTÉ avec cartes de citation |
| Niveau 2 — Motifs sans correspondance | Motifs NON DOCUMENTÉ, sans interprétation inventée |
| Niveau 3 — Contexte du manuel | Fonctionnement du livre des rêves (protase, verdict, apodose, jeux de mots, encre rouge) |
| Niveaux suivants | Affichés selon la méthode et la phase (RES-006) |
| Actions | « Enregistrer dans mon journal », « Signaler une erreur », « Supprimer » |

Chaque niveau est un accordéon titré, avec son badge dominant. La lecture d'écran annonce le niveau, puis les affirmations dans l'ordre.

## Fiche de source

| Zone | Contenu |
|---|---|
| Titre | Nom de la source (par exemple « Papyrus Chester Beatty III — livre des rêves ») |
| Identité | Datation (copie vers 1220 av. J.-C., début du règne de Ramsès II), lieu de conservation (British Museum, EA 10683,1 à 4) |
| Statut | Badge de vérification ; points non résolus (nombre d'entrées à recompter) |
| Image | Uniquement si la licence le permet ; pour le Chester Beatty III, pas d'image sans licence BM Images : afficher une illustration libre (par exemple un appuie-tête du Met en CC0) avec sa légende |
| Contenu | Entrées vérifiées, avec cartes de citation |
| Références | Bibliographie (Gardiner 1935, notice TLA, etc.), sans reproduction de textes protégés |
| Droits | Licence, attribution, lien vers la ressource d'origine |

## Journal

| Zone | Contenu |
|---|---|
| En-tête | « Mon journal », pictogramme de cadenas indiquant le chiffrement |
| Liste | Entrées triées par date (format local), avec type, émotion et extrait du titre ; filtres par type et émotion |
| Entrée | Récit, émotion, consultations associées |
| Actions | Nouvelle entrée, modifier, supprimer, exporter |
| Confidentialité | Lien « Mes données » : export, suppression du compte, retrait du consentement |
| Hors ligne | Indicateur discret « Enregistré sur cet appareil, synchronisation en attente » |

## Écran d'orientation en cas de crise

| Zone | Contenu |
|---|---|
| Message | « Ce que vous décrivez semble difficile. Vous n'êtes pas seul ou seule. Parler à quelqu'un peut aider. » |
| Ressources | Numéros et services d'aide du pays de l'utilisateur (France, à titre d'exemple : 3114, numéro national de prévention du suicide ; 112 en cas d'urgence), liste à valider pour chaque pays |
| Actions | Bouton d'appel direct, « Revenir plus tard » |
| Interdits | Aucune interprétation, aucun badge, aucun visuel décoratif |

# Ton éditorial

| Principe | À faire | À éviter |
|---|---|---|
| Rigueur | « Le manuel qualifie ce rêve de bon. » | « Ce rêve est de bon augure pour vous. » |
| Transparence | « Aucune source vérifiée ne mentionne ce motif. » | Remplir le vide par une interprétation inventée. |
| Non prédiction | « Pour les scribes, ce rêve annonçait… » (au passé, attribué) | « Vous allez… », « Il vous arrivera… » |
| Non diagnostic | « Si vos rêves vous inquiètent, un professionnel de santé peut vous aider. » | « Ce rêve révèle une anxiété. » |
| Respect des tiers | « Une personne proche apparaît dans votre rêve. » | « Votre voisin vous veut du mal. » |
| Prudence comparative | « Un parallèle existe chez… » | « Cette croyance vient de l'Égypte. » |
| Sobriété | Phrases courtes, vocabulaire courant, termes techniques expliqués | Ton ésotérique, mystère artificiel, superlatifs |
| Inclusion | Formulations neutres quand c'est possible | Présupposer le genre du rêveur |

Vouvoiement par défaut en français. En anglais, ton direct et courtois. En lingala, registre à définir avec des locuteurs natifs.

# Accessibilité

Objectif : WCAG 2.2 niveau AA (RES-006, section 9).

| Domaine | Exigences de conception |
|---|---|
| Couleurs | Ratios contrôlés (section 3.2) ; or vif interdit sur fond clair ; aucune information portée par la seule couleur (badges avec libellé et forme, verdicts écrits en toutes lettres). |
| Typographie | Texte courant d'au moins 17 px sur mobile ; agrandissement jusqu'à 200 % sans perte ; interlignage d'au moins 1,5. |
| Cibles | Au moins 44 x 44 px sur mobile, 24 x 24 px au minimum partout (critère 2.5.8). |
| Focus | Contour visible de 2 px, jamais masqué par un élément fixe (critère 2.4.11). |
| Lecteurs d'écran | Libellés explicites ; hiéroglyphes accompagnés d'une translittération ou d'une description ; badges lus « Qualification : … » ; langue de chaque passage déclarée. |
| Formulaires | Libellés visibles, aide persistante, erreurs explicites et associées au champ, pas de limite de temps. |
| Mouvement | Animations courtes et facultatives ; respect du réglage « réduire les animations ». |
| Lisibilité cognitive | Un objectif par écran, vocabulaire simple, termes égyptologiques expliqués au premier usage. |
| Tests | Audits automatiques et manuels ; tests avec des personnes utilisant VoiceOver, TalkBack et l'agrandissement. |

# Points ouverts

1. Recherche d'antériorité INPI, EUIPO et OMPI pour RESOUT et le logo.
2. Choix final de la police de texte (Noto Sans ou Inter) après tests.
3. Traduction et relecture des libellés en lingala.
4. Validation par le DPO du champ facultatif sur le genre du rêveur.
5. Sélection et vérification, objet par objet, des images du Met en Open Access.
6. Tests utilisateurs de la version corrigée de l'écran de nouvelle consultation.
