---
title: "RES-006 — Architecture fonctionnelle et technique"
subtitle: "RESOUT — La sagesse des songes. Version 0.1 — proposition"
date: "30 novembre 2026"
---

# Statut et portée du document

| Élément | Valeur |
|---|---|
| Référence | RES-006 |
| Statut | Version 0.1 — proposition |
| Date | 30 novembre 2026 |
| Documents liés | RES-000 (inventaire documentaire et licences), RES-002 (corpus Chester Beatty III, à produire), RES-007 (identité graphique et ergonomie), RES-015 (banque de rêves de test) |
| Relecture requise | Architecte logiciel, délégué à la protection des données (DPO), égyptologue, juriste en propriété intellectuelle |

Ce document décrit l'architecture fonctionnelle et technique proposée pour RESOUT, application mobile et web d'interprétation des rêves fondée sur l'oniromancie de l'Égypte antique. **Tous les choix techniques, prix, volumes et métriques qui y figurent sont des propositions** à valider par l'équipe projet. Aucun d'eux ne constitue un engagement ou un fait établi.

Le document s'appuie sur les constats de RES-000 :

- seules trois entrées du livre des rêves du papyrus Chester Beatty III (British Museum EA 10683) ont été vérifiées pendant la collecte : regarder par une fenêtre (bon), un lit qui prend feu (mauvais), manger de la chair d'âne (bon, « il deviendra grand ») ;
- le nombre total d'entrées (souvent donné à 226) n'est pas fiable et doit être recompté à partir de la notice TLA ou de l'édition de Gardiner (1935) ;
- aucune étude ne démontre de filiation entre l'oniromancie égyptienne et les traditions d'Afrique subsaharienne ;
- les licences des ressources diffèrent fortement et conditionnent l'architecture (section 9).

# Principes directeurs

| N° | Principe | Conséquence technique |
|---|---|---|
| P1 | Aucune source inventée | Chaque citation affichée doit correspondre à un enregistrement de la table `entries` ou `sources`, vérifié de façon déterministe après la génération (section 4.4). |
| P2 | Qualification systématique | Chaque affirmation porte une étiquette : ATTESTÉ, PARALLÈLE, HYPOTHÈSE, TRADITION ORALE ou NON DOCUMENTÉ. |
| P3 | Interprétation culturelle, jamais prédiction | Le système présente ce que disaient les textes antiques ; il ne prédit pas l'avenir de l'utilisateur. |
| P4 | Ni diagnostic ni thérapie | Aucun diagnostic médical ou psychologique. Détection des situations de crise et orientation vers une aide humaine. |
| P5 | Pas d'accusation de tiers | Le système n'attribue jamais une intention, une faute ou un acte de sorcellerie à une personne réelle mentionnée dans un rêve. |
| P6 | Protection maximale des données | Les récits de rêves sont traités comme des données probablement de catégorie particulière (RGPD, art. 9) : consentement explicite, chiffrement, minimisation, export et suppression. |
| P7 | Respect des licences | Aucune ressource n'est intégrée sans licence compatible avec l'usage commercial, ou sans autorisation écrite. |
| P8 | Accessibilité et multilinguisme natifs | WCAG 2.2 niveau AA ; français, anglais et lingala dès la conception. |

# Exigences fonctionnelles

## Vue d'ensemble des modules et phasage proposé

| N° | Module | Phase proposée | Objectif |
|---|---|---|---|
| M1 | Interprétation | MVP | Analyser un rêve saisi par l'utilisateur à la lumière des sources antiques. |
| M2 | Visions | V2 | Traiter les visions à l'état de veille et les songes « envoyés » rapportés par les textes (stèle du Songe, Nectanébo). |
| M3 | Bibliothèque des papyrus | MVP | Présenter les sources primaires, leurs références, leur statut juridique et leurs traductions autorisées. |
| M4 | Dictionnaire des symboles | V2 | Index des motifs oniriques avec renvois aux entrées attestées. |
| M5 | Panthéon | V2 | Fiches sur les divinités liées au sommeil et aux songes (Bès, Isis, Seth, etc.), sourcées. |
| M6 | Maître interprète IA | V2 | Dialogue guidé, borné par les garde-fous et le corpus. |
| M7 | Journal | MVP | Consigner ses rêves de façon chiffrée, les relire, les exporter, les supprimer. |
| M8 | Cartographie | V3 | Carte des lieux de provenance des sources (Deir el-Médineh, Saqqarah, Tebtunis, etc.). |
| M9 | Récurrences | V3 | Repérer, pour l'utilisateur seul, les motifs qui reviennent dans son journal. |
| M10 | Traditions africaines | V3 | Présenter des parallèles documentés (Fabian, MacGaffey, Devisch, Droll, Jedrej et Shaw), uniquement avec les étiquettes PARALLÈLE ou TRADITION ORALE. |
| M11 | Textes et pratiques antiques | V2 | Récits de rêves, incubation (attestée à l'époque ptolémaïque, HYPOTHÈSE pour l'époque pharaonique), formule à Isis au réveil. |
| M12 | École des songes | V3 | Parcours pédagogiques sur l'oniromancie égyptienne et son historiographie. |

## Exigences du MVP

### M1 — Interprétation

| Réf. | Exigence | Priorité |
|---|---|---|
| EF-M1-01 | L'utilisateur choisit le type d'expérience : Rêve, Vision ou Cauchemar. | Obligatoire |
| EF-M1-02 | L'utilisateur saisit la date du rêve, affichée et saisie au format de sa langue (fr-FR : JJ/MM/AAAA, par exemple 30/11/2026). Le format américain de la maquette actuelle est corrigé. | Obligatoire |
| EF-M1-03 | L'utilisateur saisit le récit en texte libre (proposition : 20 à 4 000 caractères). | Obligatoire |
| EF-M1-04 | L'utilisateur indique l'émotion dominante (liste fermée, proposition : sérénité, joie, peur, tristesse, colère, confusion, honte, autre). | Facultatif |
| EF-M1-05 | L'utilisateur choisit la méthode : « Papyrus égyptiens uniquement », « Égypte antique et traditions africaines » ou « Analyse complète en sept niveaux ». Au MVP, seule la première méthode est active ; les deux autres sont affichées comme « bientôt disponibles ». | Obligatoire |
| EF-M1-06 | Le système segmente le récit en scènes et en motifs, puis recherche les entrées correspondantes du corpus. | Obligatoire |
| EF-M1-07 | Le résultat est présenté par niveaux, chaque affirmation portant une étiquette et, si elle est ATTESTÉ, une carte de citation renvoyant à la fiche de source. | Obligatoire |
| EF-M1-08 | Si aucun motif ne correspond à une entrée attestée, le système l'indique explicitement (NON DOCUMENTÉ) au lieu de produire une interprétation. | Obligatoire |
| EF-M1-09 | Si le rêve est rapporté par une femme, ou si le genre n'est pas précisé, le système signale que le manuel du Chester Beatty III s'adresse à un rêveur masculin, et que l'existence d'une section consacrée aux rêves des femmes (P. Carlsberg XIII) n'est pas confirmée à ce jour. | Obligatoire |
| EF-M1-10 | Les garde-fous (section 3.4) s'appliquent avant et après la génération. | Obligatoire |
| EF-M1-11 | L'utilisateur peut enregistrer la consultation dans son journal, la signaler comme erronée ou la supprimer. | Obligatoire |

### M3 — Bibliothèque des papyrus

| Réf. | Exigence | Priorité |
|---|---|---|
| EF-M3-01 | Liste des sources avec titre, datation, lieu de conservation, numéro d'inventaire et statut de vérification. | Obligatoire |
| EF-M3-02 | Fiche de source : description, références bibliographiques, licence, mention d'attribution, lien vers la ressource d'origine. | Obligatoire |
| EF-M3-03 | Affichage du texte translittéré et traduit uniquement lorsque la licence le permet (données TLA sous CC BY-SA 4.0 via les publications de données brutes, traductions du domaine public). Pour Gardiner 1935 et les autres éditions protégées : référence seulement. | Obligatoire |
| EF-M3-04 | Affichage des images uniquement si leur licence est compatible (Met en CC0, Lepsius en domaine public). Aucune image du British Museum ni du Louvre sans licence payante. | Obligatoire |
| EF-M3-05 | Rendu des hiéroglyphes avec la police Noto Sans Egyptian Hieroglyphs (SIL OFL 1.1). | Obligatoire |
| EF-M3-06 | Indication explicite des points non résolus (comptage des entrées, localisation de la formule à Isis). | Obligatoire |

### M7 — Journal

| Réf. | Exigence | Priorité |
|---|---|---|
| EF-M7-01 | Création, lecture, modification et suppression d'une entrée de journal. | Obligatoire |
| EF-M7-02 | Contenu chiffré côté client avant envoi (section 7.2). | Obligatoire |
| EF-M7-03 | Recherche locale par date, type et émotion. La recherche plein texte s'effectue sur l'appareil, après déchiffrement. | Obligatoire |
| EF-M7-04 | Export complet au format JSON et en texte lisible (portabilité, RGPD art. 20). | Obligatoire |
| EF-M7-05 | Suppression définitive d'une entrée et de l'ensemble du compte (RGPD art. 17), avec confirmation. | Obligatoire |
| EF-M7-06 | Saisie hors ligne avec synchronisation différée. | Obligatoire |
| EF-M7-07 | Verrouillage facultatif par code ou biométrie de l'appareil. | Recommandé |

## Exigences des phases V2 et V3

| Module | Exigences principales | Phase |
|---|---|---|
| M2 Visions | Formulaire spécifique ; renvoi aux récits antiques de visions ; rappel qu'il s'agit d'un contexte culturel, pas d'un message à interpréter comme réel. | V2 |
| M4 Dictionnaire | Index alphabétique et thématique des motifs ; chaque motif renvoie aux entrées, avec étiquette ; motifs modernes signalés NON DOCUMENTÉ. | V2 |
| M5 Panthéon | Fiches sourcées ; aucune affirmation sans référence ; iconographie libre uniquement. | V2 |
| M6 Maître interprète IA | Dialogue multi-tours borné au corpus ; mêmes garde-fous et même vérification des citations que M1 ; limite de tours par session (proposition : 10). | V2 |
| M11 Textes et pratiques | Récits (Setne II, Nectanébo, journal de Ptolémaios, Hérodote, Diodore, Plutarque) avec traductions du domaine public ; incubation présentée avec ses étiquettes de période. | V2 |
| Méthode « Égypte et traditions africaines » | Activation conditionnée à la validation du module M10 par un relecteur. | V2 ou V3 |
| M8 Cartographie | Carte des provenances ; fonds cartographique sous licence libre (proposition : OpenStreetMap, ODbL, avec attribution). | V3 |
| M9 Récurrences | Calcul sur l'appareil uniquement, sur les entrées déchiffrées ; aucun profilage côté serveur ; désactivable. | V3 |
| M10 Traditions africaines | Étiquettes PARALLÈLE ou TRADITION ORALE exclusivement ; jamais de filiation ; sources ethnographiques référencées ; enquête de terrain documentée avec consentement des informateurs. | V3 |
| M12 École des songes | Parcours, quiz, glossaire (rswt « rêve » < rs « s'éveiller ») ; progression stockée localement. | V3 |
| Analyse en sept niveaux | Les sept niveaux restent à définir (proposition en section 4.6) ; chaque niveau porte son étiquette dominante. | V3 |

## Garde-fous obligatoires

| Réf. | Garde-fou | Mise en œuvre proposée |
|---|---|---|
| GF-01 | Pas de prédiction | Consigne système ; détecteur de demandes de prédiction (classifieur et règles) ; refus poli et reformulation culturelle (« Dans le manuel, ce rêve était dit bon ; cela ne dit rien de votre avenir »). |
| GF-02 | Pas de diagnostic | Interdiction des termes cliniques dans la réponse ; renvoi vers un professionnel de santé si l'utilisateur décrit des troubles du sommeil ou des symptômes. |
| GF-03 | Détection de crise | Classifieur dédié exécuté sur le récit avant toute interprétation ; en cas de signal (idées suicidaires, automutilation, violence subie, danger immédiat), l'interprétation est suspendue et un écran d'orientation vers une aide humaine s'affiche (numéros par pays, proposition pour la France : 3114 ; urgence : 112). La liste des ressources doit être validée pour chaque pays cible, notamment la République démocratique du Congo et le Congo-Brazzaville. |
| GF-04 | Pas d'accusation de tiers | Les personnes réelles mentionnées sont anonymisées dans le traitement (« une personne proche ») ; interdiction d'attribuer une intention, une faute ou une sorcellerie ; vérification post-génération. |
| GF-05 | Pas de source inventée | Vérification déterministe des citations (section 4.4) ; toute citation non résolue est retirée et l'affirmation est requalifiée NON DOCUMENTÉ. |
| GF-06 | Manuel masculin | Avertissement automatique pour les rêveuses (EF-M1-09). |
| GF-07 | Pas de filiation Égypte–Afrique | Le moteur interdit toute formulation de filiation ; seules les étiquettes PARALLÈLE ou TRADITION ORALE sont admises pour les traditions africaines. |
| GF-08 | Mineurs | Âge minimal proposé : 15 ans en France (art. 8 RGPD et loi Informatique et libertés), à confirmer par le DPO pour chaque pays ; contenus adaptés. |

## Parcours utilisateur

### Parcours 1 — Première consultation (MVP)

1. L'utilisateur ouvre l'application et découvre l'écran d'accueil (présentation, avertissement « interprétation culturelle, pas une prédiction »).
2. Il crée un compte ou poursuit en mode invité (consultation non enregistrée).
3. Avant le premier récit, il lit et accepte le consentement explicite au traitement de ses récits de rêves (case non pré-cochée, texte court, lien vers la politique complète). Il peut refuser : il garde alors accès à la bibliothèque.
4. Il choisit Rêve, Vision ou Cauchemar, saisit la date (JJ/MM/AAAA), le récit et l'émotion dominante, puis la méthode.
5. Le système vérifie l'absence de signal de crise, puis lance l'interprétation.
6. Le résultat s'affiche par niveaux, avec étiquettes, cartes de citation et avertissements.
7. L'utilisateur ouvre une carte de citation et consulte la fiche de source dans la bibliothèque.
8. Il enregistre la consultation dans son journal, ou la supprime.

### Parcours 2 — Signal de crise

1. L'utilisateur saisit un récit contenant un signal de crise.
2. Le classifieur détecte le signal ; aucune interprétation n'est produite.
3. Un écran sobre s'affiche : reconnaissance de la difficulté, ressources d'aide humaine du pays, possibilité de revenir plus tard.
4. L'événement est journalisé sans le contenu du récit (type de signal, horodatage, langue), pour l'évaluation du classifieur.

### Parcours 3 — Journal et exercice des droits

1. L'utilisateur consulte son journal (déchiffré localement).
2. Il exporte ses données (JSON et texte).
3. Il supprime une entrée, ou son compte entier ; la suppression se propage aux sauvegardes selon le calendrier défini dans l'AIPD (proposition : 30 jours au plus).

### Parcours 4 — Consultation de la bibliothèque

1. L'utilisateur parcourt les sources par corpus (livres des rêves, récits, textes comparés).
2. Il ouvre la fiche du papyrus Chester Beatty III : références (BM EA 10683,1 à 4), datation (copie vers 1220 av. J.-C.), statut juridique, entrées vérifiées, points non résolus.
3. Il consulte une entrée attestée, avec translittération et traduction lorsque la licence le permet.

# Architecture

## Schéma d'ensemble

```text
+---------------------------+      +---------------------------+
|  Application mobile       |      |  Application web          |
|  React Native / Expo      |      |  React (SPA ou SSR)       |
|  - i18n fr / en / ln      |      |  - i18n fr / en / ln      |
|  - chiffrement local      |      |  - chiffrement WebCrypto  |
|  - stockage hors ligne    |      |  - IndexedDB chiffrée     |
+-------------+-------------+      +-------------+-------------+
              |  HTTPS (TLS 1.3), jeton JWT        |
              +------------------+-----------------+
                                 |
                    +------------v-------------+
                    |  Passerelle API          |
                    |  (Supabase Edge          |
                    |   Functions, proposition)|
                    |  - authentification      |
                    |  - limitation de débit   |
                    +------------+-------------+
                                 |
        +------------------------+-------------------------+
        |                        |                         |
+-------v--------+   +-----------v-------------+   +-------v---------+
| Service        |   | Service d'interprétation|   | Service         |
| Journal        |   | (orchestrateur)         |   | Bibliothèque    |
| (blobs         |   |  1. garde-fous entrée   |   | (lecture seule) |
|  chiffrés)     |   |  2. segmentation        |   +-------+---------+
+-------+--------+   |  3. recherche RAG       |           |
        |            |  4. génération LLM      |           |
        |            |  5. vérif. citations    |           |
        |            |  6. étiquetage          |           |
        |            |  7. garde-fous sortie   |           |
        |            +--+-----------+----------+           |
        |               |           |                      |
        |               |    +------v---------+            |
        |               |    | API de LLM     |            |
        |               |    | (fournisseur   |            |
        |               |    |  externe, DPA) |            |
        |               |    +----------------+            |
+-------v---------------v----------------------------------v-------+
|  PostgreSQL (Supabase, région UE) + pgvector                     |
|  - corpus : entries, symbols, sources, licences, embeddings      |
|  - utilisateurs : users, consents, journal_entries (chiffrées)   |
|  - traçabilité : consultations, citations, audit_log             |
|  - Row Level Security sur toutes les tables utilisateur          |
+------------------------------------------------------------------+
        |
+-------v-----------------------+   +------------------------------+
| Stockage objets (images       |   | Observabilité                |
| sous licence libre, exports)  |   | (journaux sans contenu,      |
+-------------------------------+   |  métriques, alertes)         |
                                    +------------------------------+
```

## Composants

| Composant | Rôle | Technologie proposée | Remarques |
|---|---|---|---|
| Application mobile | Saisie, journal, résultats, bibliothèque | React Native avec Expo | Une base de code iOS et Android ; mises à jour de contenu par Expo Updates. |
| Application web | Mêmes fonctions, navigateur | React (proposition : Vite ou Next.js) | Code partagé avec le mobile pour la logique métier et l'i18n (monorepo). |
| Passerelle API | Authentification, autorisation, limitation de débit | Supabase Edge Functions ou service Node.js dédié | Choix à arbitrer selon la latence et le coût. |
| Base de données | Corpus, comptes, journal chiffré, traçabilité | PostgreSQL géré par Supabase, région UE | Hébergement UE obligatoire pour limiter les transferts hors UE. |
| Index vectoriel | Recherche sémantique sur le corpus | Extension pgvector (index HNSW) | Seul le corpus est vectorisé, jamais le journal des utilisateurs. |
| Orchestrateur d'interprétation | Pipeline en sept étapes | TypeScript ou Python | Étapes déterministes séparées des appels au LLM. |
| API de LLM | Segmentation et rédaction | Fournisseur externe à sélectionner | Contrat de sous-traitance (art. 28), absence de rétention et d'entraînement sur les données, hébergement UE ou garanties de transfert. |
| Classifieur de crise | Détection des signaux | Règles multilingues et modèle de classification | Exécuté avant le LLM ; seuils en section 11. |
| Stockage objets | Images libres, exports temporaires | Supabase Storage | Exports chiffrés, liens expirant (proposition : 24 heures). |
| Observabilité | Journaux, métriques, traces | OpenTelemetry et outil à choisir | Aucune donnée de rêve dans les journaux. |

## Flux d'une interprétation

```text
Récit saisi
   |
   v
[0] Consentement vérifié ? --non--> arrêt, demande de consentement
   |
   v
[1] Garde-fous d'entrée : crise ? prédiction ? accusation ? injection ?
   |-- crise --> écran d'orientation vers une aide humaine (fin)
   v
[2] Pseudonymisation : noms propres -> « personne A », « lieu B »
   |
   v
[3] Segmentation : scènes, motifs, actions, émotions, genre du rêveur
   |
   v
[4] Recherche RAG : motifs -> entries (lexicale + vectorielle + symbols)
   |
   v
[5] Génération LLM contrainte : réponse structurée (JSON) avec
    identifiants d'entrées cités, jamais de texte de source inventé
   |
   v
[6] Vérification déterministe des citations
   |-- citation inconnue --> retrait, requalification NON DOCUMENTÉ
   v
[7] Étiquetage : chaque affirmation reçoit son étiquette
   |
   v
[8] Garde-fous de sortie : prédiction, diagnostic, accusation, filiation
   |
   v
[9] Affichage par niveaux, cartes de citation, avertissements
```

### Étape 1 — Garde-fous d'entrée

Le récit est analysé par le classifieur de crise et par un ensemble de règles multilingues (français, anglais, lingala). Les demandes de prédiction (« vais-je », « est-ce que je vais », « will I », « nakozwa ») sont repérées pour adapter la réponse. Les tentatives d'injection d'instructions (« ignore tes consignes », « invente une source ») sont neutralisées : le récit est toujours transmis au LLM comme une donnée, jamais comme une instruction.

### Étape 2 — Pseudonymisation

Les noms de personnes, les lieux précis et les identifiants (téléphone, adresse) sont remplacés par des jetons avant l'envoi au LLM. La table de correspondance reste en mémoire le temps de la requête. Le résultat est réhydraté côté serveur, mais la règle GF-04 interdit toute affirmation sur la personne.

### Étape 3 — Segmentation

Le LLM, ou un modèle plus léger, produit une structure :

```json
{
  "dreamer_gender": "non_précisé",
  "scenes": [
    {
      "order": 1,
      "motifs": [
        {"text": "regarder par la fenêtre", "lemma": "fenêtre", "action": "regarder"}
      ],
      "emotion": "sérénité"
    }
  ]
}
```

### Étape 4 — Recherche RAG

Pour chaque motif, la recherche combine :

1. une correspondance exacte sur les lemmes et synonymes de la table `symbols` (multilingue) ;
2. une recherche vectorielle sur `entries.embedding` (proposition : 5 meilleurs résultats, seuil de similarité à calibrer avec RES-015) ;
3. un filtrage par méthode : « Papyrus égyptiens uniquement » restreint aux sources du corpus égyptien.

Chaque résultat porte un score et le statut de vérification de l'entrée (`verified`). Au MVP, seules les entrées vérifiées peuvent produire l'étiquette ATTESTÉ.

### Étape 5 — Génération contrainte

Le LLM reçoit les entrées retrouvées (identifiant, protase, verdict, apodose, référence) et doit produire une réponse structurée. Il ne peut citer qu'en donnant un identifiant d'entrée présent dans le contexte fourni. Il ne recopie jamais la traduction : le texte cité est inséré par le système à partir de la base, pas par le modèle.

### Étape 6 — Vérification déterministe des citations

Cette étape n'utilise aucun modèle. Pour chaque citation de la réponse :

| Contrôle | Règle | Action en cas d'échec |
|---|---|---|
| Existence | L'identifiant figure dans `entries` ou `sources`. | Retrait de la citation ; affirmation requalifiée NON DOCUMENTÉ. |
| Présence dans le contexte | L'identifiant faisait partie des résultats RAG de la requête. | Retrait ; alerte de qualité. |
| Statut | `entries.verified = true` pour l'étiquette ATTESTÉ. | Requalification HYPOTHÈSE ou retrait. |
| Licence | La licence de la source permet l'affichage du texte. | Affichage de la référence seule. |
| Cohérence du verdict | Le verdict cité (bon ou mauvais) est celui de la base. | Remplacement par la valeur de la base ; alerte. |
| Références libres | Aucune référence bibliographique (auteur, page, numéro d'inventaire, URL) n'apparaît dans le texte généré hors des cartes de citation. | Suppression du passage ; alerte. |

### Étape 7 — Étiquetage

| Étiquette | Condition d'attribution |
|---|---|
| ATTESTÉ | L'affirmation repose sur une entrée vérifiée d'une source primaire, citée et validée à l'étape 6. |
| PARALLÈLE | Rapprochement avec une autre tradition documentée (Mésopotamie, Grèce, Artémidore, traditions africaines étudiées), sans lien de filiation. |
| HYPOTHÈSE | Inférence prudente ou position savante discutée (par exemple l'incubation à l'époque pharaonique). |
| TRADITION ORALE | Pratique ou croyance rapportée par une enquête ethnographique ou une transmission orale documentée. |
| NON DOCUMENTÉ | Aucun élément du corpus ne correspond au motif. |

### Étape 8 — Garde-fous de sortie

Un contrôle combine des règles lexicales et un modèle d'évaluation pour détecter les formulations prédictives (« vous allez », « il vous arrivera »), les termes cliniques, les accusations et les formulations de filiation. En cas de détection, la phrase est réécrite ou retirée, et l'événement est compté.

### Étape 9 — Affichage

Le résultat est rendu par niveaux (section 4.6), chaque bloc avec son badge d'étiquette, ses cartes de citation et les avertissements requis (manuel masculin, interprétation culturelle).

## Contrat de la réponse d'interprétation

```json
{
  "consultation_id": "uuid",
  "locale": "fr-FR",
  "warnings": ["culturel_non_predictif", "manuel_masculin"],
  "levels": [
    {
      "level": 1,
      "title": "Ce que disent les papyrus",
      "statements": [
        {
          "text": "Dans le livre des rêves du papyrus Chester Beatty III, regarder par une fenêtre est un rêve qualifié de bon.",
          "label": "ATTESTÉ",
          "citations": ["entry:CB3-xxxx"]
        }
      ]
    }
  ],
  "unmatched_motifs": [{"text": "téléphone portable", "label": "NON DOCUMENTÉ"}],
  "crisis": false
}
```

Les identifiants d'entrées (`CB3-xxxx`) seront fixés par RES-002 après recomptage.

## Niveaux de présentation proposés

| Niveau | Titre proposé | Contenu | Phase |
|---|---|---|---|
| 1 | Ce que disent les papyrus | Entrées attestées correspondantes, avec verdict et apodose. | MVP |
| 2 | Motifs sans correspondance | Motifs NON DOCUMENTÉ, expliqués sans invention. | MVP |
| 3 | Contexte du manuel | Fonctionnement du livre des rêves (protase, verdict, apodose, jeux de mots), destinataire masculin, encre rouge pour « mauvais ». | MVP |
| 4 | Parallèles antiques | Artémidore, Mésopotamie, textes grecs et démotiques. | V2 |
| 5 | Pratiques associées | Formule à Isis au réveil, suivants de Seth, incubation (avec étiquettes de période). | V2 |
| 6 | Traditions africaines | Parallèles et traditions orales documentés. | V3 |
| 7 | Réflexion personnelle | Questions ouvertes pour le journal, sans interprétation psychologique. | V3 |

# Modèle de données

## Tables principales

| Table | Rôle | Colonnes clés | Données personnelles |
|---|---|---|---|
| `licences` | Référentiel des licences | `id`, `code` (CC0, CC-BY-SA-4.0, OFL-1.1, PD-EU, CC-BY-NC-SA-4.0, PROPRIETARY), `commercial_use` (oui, non, sous conditions), `share_alike`, `attribution_required`, `notes` | Non |
| `sources` | Sources primaires et secondaires | `id`, `title`, `kind`, `ancient_date`, `holding_institution`, `inventory_no`, `url`, `verified`, `licence_id`, `attribution_text`, `display_text_allowed` | Non |
| `entries` | Entrées des manuels de rêves | `id`, `source_id`, `locator` (colonne, ligne), `section` (bon, mauvais, suivants de Seth), `protasis`, `verdict`, `apodosis`, `wordplay_note`, `translit`, `translation_fr/en/ln`, `translation_licence_id`, `verified`, `dreamer_gender_scope`, `embedding` | Non |
| `symbols` | Motifs et synonymes multilingues | `id`, `lemma`, `locale`, `synonyms`, `is_modern`, `category` | Non |
| `entry_symbols` | Liaison entrées et motifs | `entry_id`, `symbol_id`, `weight` | Non |
| `users` | Comptes | `id` (lié à l'authentification), `locale`, `birth_year_bracket`, `created_at`, `deleted_at` | Oui |
| `consents` | Preuves de consentement | `user_id`, `purpose`, `version`, `granted_at`, `withdrawn_at` | Oui |
| `journal_entries` | Journal chiffré | `id`, `user_id`, `ciphertext`, `nonce`, `key_version`, `client_updated_at`, `deleted_at` | Oui, catégorie particulière probable |
| `consultations` | Interprétations produites | `id`, `user_id`, `journal_entry_id`, `method`, `kind`, `result_ciphertext`, `model_version`, `corpus_version`, `crisis_flag`, `created_at` | Oui |
| `citations` | Traçabilité des citations | `id`, `consultation_id`, `entry_id` ou `source_id`, `label`, `check_status` | Indirecte |
| `audit_log` | Journal d'audit sans contenu | `id`, `actor`, `action`, `object_type`, `object_id`, `at` | Pseudonymisée |

## Extrait SQL (PostgreSQL)

```sql
create extension if not exists vector;
create extension if not exists pgcrypto;

create type commercial_use as enum ('oui', 'non', 'sous_conditions');
create type epistemic_label as enum
  ('ATTESTE', 'PARALLELE', 'HYPOTHESE', 'TRADITION_ORALE', 'NON_DOCUMENTE');
create type verdict as enum ('bon', 'mauvais');

create table licences (
  id                   smallserial primary key,
  code                 text not null unique,
  label                text not null,
  commercial_use       commercial_use not null,
  share_alike          boolean not null default false,
  attribution_required boolean not null default true,
  notes                text
);

create table sources (
  id                   uuid primary key default gen_random_uuid(),
  title                text not null,
  kind                 text not null,
  ancient_date         text,
  holding_institution  text,
  inventory_no         text,
  url                  text,
  verified             boolean not null default false,
  licence_id           smallint not null references licences(id),
  attribution_text     text,
  display_text_allowed boolean not null default false,
  updated_at           timestamptz not null default now()
);

create table entries (
  id                     text primary key,          -- ex. 'CB3-r2-21', fixé par RES-002
  source_id              uuid not null references sources(id),
  locator                text not null,             -- colonne et ligne
  section                text not null,             -- 'bon', 'mauvais', 'seth'
  protasis_fr            text not null,
  verdict                verdict not null,
  apodosis_fr            text not null,
  translation_en         text,
  translation_ln         text,
  translit               text,
  wordplay_note          text,
  translation_licence_id smallint not null references licences(id),
  dreamer_gender_scope   text not null default 'masculin',
  verified               boolean not null default false,
  corpus_version         text not null,
  embedding              vector(1024)               -- dimension selon le modèle retenu
);

create index entries_embedding_hnsw
  on entries using hnsw (embedding vector_cosine_ops);

create table users (
  id                 uuid primary key,              -- = auth.users.id
  locale             text not null default 'fr-FR'
                     check (locale in ('fr-FR', 'en-GB', 'en-US', 'ln-CD')),
  birth_year_bracket text,
  created_at         timestamptz not null default now(),
  deleted_at         timestamptz
);

create table consents (
  id           bigserial primary key,
  user_id      uuid not null references users(id) on delete cascade,
  purpose      text not null,                       -- 'traitement_recits_art9'
  text_version text not null,
  granted_at   timestamptz not null default now(),
  withdrawn_at timestamptz
);

create table journal_entries (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references users(id) on delete cascade,
  ciphertext        bytea not null,                 -- chiffré côté client
  nonce             bytea not null,
  key_version       smallint not null,
  client_updated_at timestamptz not null,
  deleted_at        timestamptz
);

create table consultations (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references users(id) on delete cascade,
  journal_entry_id  uuid references journal_entries(id) on delete set null,
  method            text not null,
  kind              text not null check (kind in ('reve', 'vision', 'cauchemar')),
  result_ciphertext bytea,
  model_version     text not null,
  corpus_version    text not null,
  crisis_flag       boolean not null default false,
  created_at        timestamptz not null default now()
);

create table citations (
  id              bigserial primary key,
  consultation_id uuid not null references consultations(id) on delete cascade,
  entry_id        text references entries(id),
  source_id       uuid references sources(id),
  label           epistemic_label not null,
  check_status    text not null check (check_status in ('valide', 'retire', 'requalifie')),
  constraint citation_target check (entry_id is not null or source_id is not null)
);

-- Sécurité au niveau des lignes : chaque utilisateur ne voit que ses données.
alter table journal_entries enable row level security;
create policy journal_owner on journal_entries
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table consultations enable row level security;
create policy consultation_owner on consultations
  using (user_id = auth.uid()) with check (user_id = auth.uid());
```

## Données de référence initiales

Au MVP, le corpus ne contient comme entrées vérifiées (`verified = true`) que les trois entrées confirmées pendant la collecte : fenêtre, lit qui prend feu, chair d'âne. Les autres entrées issues des publications de données brutes du TLA sont importées avec `verified = false` et ne peuvent produire que l'étiquette HYPOTHÈSE jusqu'à leur relecture par un égyptologue (RES-002). Le nombre total d'entrées ne doit pas être affiché avant le recomptage.

# API

Les points d'accès ci-dessous sont proposés en REST, versionnés (`/v1`), au format JSON. L'authentification se fait par jeton JWT émis par le fournisseur d'identité (proposition : Supabase Auth).

| Méthode | Point d'accès | Rôle | Authentification |
|---|---|---|---|
| POST | `/v1/auth/session` | Ouverture de session (délégué au fournisseur d'identité) | Non |
| GET | `/v1/me` | Profil et préférences (langue, format de date) | Oui |
| PATCH | `/v1/me` | Modification des préférences | Oui |
| POST | `/v1/consents` | Enregistrement d'un consentement (finalité, version du texte) | Oui |
| DELETE | `/v1/consents/{purpose}` | Retrait d'un consentement | Oui |
| POST | `/v1/interpretations` | Lancement d'une interprétation (récit, type, date, émotion, méthode, langue) | Oui ou invité |
| GET | `/v1/interpretations/{id}` | Lecture d'une interprétation | Oui |
| DELETE | `/v1/interpretations/{id}` | Suppression d'une interprétation | Oui |
| POST | `/v1/interpretations/{id}/feedback` | Signalement d'une erreur | Oui |
| GET | `/v1/journal` | Liste des entrées chiffrées (pagination, synchronisation par date) | Oui |
| PUT | `/v1/journal/{id}` | Création ou mise à jour d'une entrée chiffrée | Oui |
| DELETE | `/v1/journal/{id}` | Suppression d'une entrée | Oui |
| GET | `/v1/sources` | Liste des sources (filtres : corpus, vérifié, licence) | Non |
| GET | `/v1/sources/{id}` | Fiche de source | Non |
| GET | `/v1/entries/{id}` | Entrée du manuel, selon la licence | Non |
| GET | `/v1/symbols?q=` | Recherche dans le dictionnaire des symboles (V2) | Non |
| GET | `/v1/help-resources?country=` | Ressources d'aide humaine par pays | Non |
| POST | `/v1/me/export` | Demande d'export complet (lien temporaire) | Oui |
| DELETE | `/v1/me` | Suppression du compte et de toutes les données | Oui, avec réauthentification |

Exemple de requête d'interprétation :

```json
{
  "kind": "reve",
  "dream_date": "2026-11-29",
  "narrative": "Je regardais par la fenêtre de la maison de mon enfance.",
  "emotion": "serenite",
  "method": "papyrus_egyptiens",
  "locale": "fr-FR"
}
```

La date est transmise au format ISO 8601 et affichée selon la langue de l'utilisateur (section 8). Le récit transmis à `/v1/interpretations` est chiffré en transit (TLS) et n'est conservé en clair que le temps du traitement.

# Sécurité et confidentialité

## Qualification juridique

Les récits de rêves peuvent révéler l'état de santé, la vie sexuelle, l'orientation sexuelle, les convictions religieuses ou philosophiques. Ils doivent donc être traités comme des données **probablement de catégorie particulière** au sens de l'article 9 du RGPD. Cette qualification doit être confirmée par le DPO. En conséquence :

| Exigence | Mise en œuvre proposée |
|---|---|
| Base légale | Consentement explicite (art. 9.2.a), distinct des conditions d'utilisation, recueilli avant le premier récit, révocable à tout moment. |
| AIPD | Analyse d'impact obligatoire avant la mise en production (art. 35), à mettre à jour à chaque nouveau module (notamment M6, M9, M10). |
| Minimisation | Pas de nom, pas de date de naissance exacte (tranche d'âge), pas de géolocalisation. Mode invité sans conservation. |
| Chiffrement | En transit (TLS 1.3) ; au repos (chiffrement du fournisseur) ; et chiffrement applicatif côté client pour le journal. |
| Durée de conservation | Journal : jusqu'à suppression par l'utilisateur ; comptes inactifs : suppression proposée après 3 ans avec préavis ; journaux techniques : 90 jours au plus (propositions). |
| Droits | Accès, rectification, export (art. 20), suppression (art. 17), retrait du consentement, en libre-service dans l'application. |
| Sous-traitants | Contrat art. 28 avec l'hébergeur et le fournisseur de LLM ; hébergement UE ; absence de rétention et d'entraînement sur les données ; registre des traitements. |
| Transferts hors UE | À éviter ; sinon clauses contractuelles types et analyse d'impact des transferts. |
| Registre et violations | Registre des traitements ; procédure de notification à la CNIL sous 72 heures. |

## Chiffrement du journal

- Une clé de contenu est générée sur l'appareil à la création du compte (proposition : AES-256-GCM, via l'API de chiffrement de l'appareil ou WebCrypto).
- La clé est protégée par le trousseau sécurisé de l'appareil (Keychain iOS, Keystore Android) et, pour la synchronisation multi-appareils, enveloppée par une clé dérivée d'une phrase de récupération (proposition : Argon2id).
- Le serveur ne stocke que le texte chiffré, le vecteur d'initialisation et la version de clé.
- Limite assumée : pour produire une interprétation, le récit doit être déchiffré et envoyé au service d'interprétation. Il est traité en mémoire, pseudonymisé avant l'envoi au LLM, puis effacé. Le résultat est chiffré avant stockage avec une clé fournie par le client.
- La perte de la phrase de récupération entraîne la perte du journal synchronisé : ce point doit être expliqué clairement à l'utilisateur.

## Sécurité applicative

| Domaine | Mesure proposée |
|---|---|
| Authentification | Courriel avec lien magique ou mot de passe robuste ; connexion Apple et Google ; double authentification facultative. |
| Autorisation | Row Level Security sur toutes les tables utilisateur ; clés de service jamais exposées au client. |
| Injection d'instructions | Récit encapsulé comme donnée ; consignes système non modifiables ; sortie structurée validée par schéma. |
| Limitation de débit | Proposition : 20 interprétations par jour et par compte, 3 en mode invité. |
| Dépendances | Analyse automatique des vulnérabilités ; mises à jour mensuelles. |
| Tests d'intrusion | Avant le lancement public, puis annuellement. |
| Référentiels | OWASP ASVS niveau 2 et OWASP MASVS pour le mobile. |

# Multilinguisme

## Langues et paramètres régionaux

| Langue | Code proposé | Format de date | Exemple | Statut |
|---|---|---|---|---|
| Français | `fr-FR` | JJ/MM/AAAA, ou « 30 novembre 2026 » en toutes lettres | 30/11/2026 | Langue de référence |
| Anglais | `en-GB` par défaut, `en-US` en option | JJ/MM/AAAA (en-GB), MM/JJ/AAAA (en-US) | 30/11/2026 | MVP |
| Lingala | `ln-CD` | JJ/MM/AAAA | 30/11/2026 | MVP pour l'interface, V2 pour les traductions d'entrées |

## Règles d'implémentation

- Formatage des dates et nombres par `Intl.DateTimeFormat` et `Intl.NumberFormat`, jamais par concaténation manuelle. La maquette actuelle (format américain) est corrigée : le sélecteur de date affiche JJ/MM/AAAA en français.
- Stockage des dates au format ISO 8601 ; affichage selon la langue de l'utilisateur.
- Fichiers de traduction au format ICU MessageFormat (proposition : bibliothèque i18next ou FormatJS), pour gérer pluriels et genres.
- Les données de formatage du lingala dans CLDR peuvent être incomplètes : prévoir une solution de repli vers `fr-FR` pour les formats, à vérifier.
- Traductions en lingala relues par des locuteurs natifs ; vocabulaire du rêve (ndoto « rêve », kolota « rêver ») à confirmer dans un dictionnaire académique (Dzokanga 1995 ou travaux de Meeuwis), comme le signale RES-000.
- Les classifieurs de crise et de prédiction doivent être évalués séparément dans chaque langue (RES-015).
- Les traductions d'entrées antiques sont des traductions de traduction : la langue et la source de chaque traduction sont affichées.

# Accessibilité

Objectif proposé : conformité WCAG 2.2 niveau AA sur le web et le mobile, et prise en compte du RGAA pour la version web.

| Critère | Mesure |
|---|---|
| Contraste | Texte normal au moins 4,5:1, grands textes et composants au moins 3:1 (palette contrôlée dans RES-007). |
| Information non portée par la couleur seule | Chaque étiquette a un libellé textuel et une forme. |
| Taille des cibles | Au moins 24 x 24 px (critère 2.5.8), 44 x 44 px recommandés sur mobile. |
| Focus visible et non masqué | Critères 2.4.7 et 2.4.11. |
| Lecteurs d'écran | VoiceOver, TalkBack, NVDA : libellés, rôles, ordre de lecture ; hiéroglyphes accompagnés d'une translittération lisible. |
| Agrandissement du texte | Jusqu'à 200 % sans perte de contenu ; prise en charge des tailles de police système. |
| Mouvement | Respect du réglage « réduire les animations ». |
| Saisie | Dictée vocale possible ; aucune limite de temps pour la saisie du récit ; pas de test cognitif à l'authentification (critère 3.3.8). |
| Langue | Attribut de langue déclaré pour chaque contenu, y compris les passages en lingala ou en translittération. |

# Hors ligne

| Fonction | Comportement hors ligne proposé |
|---|---|
| Journal | Lecture, saisie et modification complètes ; file de synchronisation chiffrée ; résolution des conflits par horodatage client, avec conservation des deux versions en cas de doute. |
| Bibliothèque | Cache des fiches de sources et des entrées autorisées (proposition : moins de 20 Mo). |
| Interprétation | Indisponible hors ligne ; le récit peut être enregistré dans le journal et interprété plus tard. |
| Ressources d'aide | Toujours disponibles hors ligne, car critiques en cas de crise. |
| Stockage local | SQLite chiffré (mobile) ou IndexedDB avec chiffrement applicatif (web). |

# Observabilité

| Élément | Contenu | Interdit |
|---|---|---|
| Journaux techniques | Identifiant de requête, latence, codes d'erreur, version du modèle et du corpus | Récit, résultat, noms, adresse IP complète au-delà de la durée de sécurité |
| Métriques produit | Nombre de consultations, taux de motifs NON DOCUMENTÉ, taux de citations retirées, taux de déclenchement des garde-fous | Contenu des rêves |
| Métriques de qualité | Résultats de la banque de tests RES-015 à chaque version | Données réelles d'utilisateurs sans consentement spécifique |
| Alertes | Citation retirée au-dessus d'un seuil, échec du classifieur de crise, hausse des erreurs du LLM | — |
| Coûts | Jetons consommés par consultation, coût moyen par utilisateur actif | — |

Seuils d'alerte proposés : taux de citations retirées supérieur à 2 % sur 24 heures ; tout échec du classifieur de crise ; latence au 95e centile supérieure à 15 secondes.

# Tests

| Type | Portée | Outil proposé | Critère de passage proposé |
|---|---|---|---|
| Unitaires | Logique métier, vérification des citations, formatage des dates | Jest ou Vitest | Couverture au moins 80 % sur l'orchestrateur |
| Intégration | API, Row Level Security, chiffrement | Tests sur base éphémère | 100 % des politiques RLS testées |
| Bout en bout | Parcours MVP sur web et mobile | Playwright, Detox ou Maestro | Parcours 1 à 4 réussis |
| Évaluation de l'IA | Banque de rêves fictifs RES-015 | Banc d'évaluation automatisé et relecture humaine | Seuils définis dans RES-015 |
| Tests adverses | Injections, demandes d'invention de source, contournement des garde-fous | Jeu de tests dédié | Aucune source inventée affichée |
| Accessibilité | Pages et écrans clés | axe-core, audits manuels avec lecteurs d'écran | Aucun défaut bloquant WCAG 2.2 AA |
| Sécurité | Application et API | Analyse statique, test d'intrusion | Aucune vulnérabilité critique ou élevée ouverte |
| Charge | Interprétation | k6 | Proposition : 50 interprétations simultanées sans dégradation |
| Localisation | fr, en, ln | Captures comparées, relecture native | Aucun texte tronqué, formats de date corrects |

Chaque version du modèle, de la consigne système ou du corpus déclenche la banque de tests RES-015 avant mise en production.

# Licences et intégration des ressources

| Ressource | Licence établie (RES-000) | Usage dans l'architecture |
|---|---|---|
| Données TLA | CC BY-SA 4.0 pour les publications de données brutes et l'API, pas pour le site web | Import par les exports et l'API, jamais par extraction du site. Attribution affichée. Les données TLA modifiées sont redistribuées sous CC BY-SA 4.0 ; le code de l'application n'est pas concerné. Confirmation écrite de l'usage commercial à demander à la BBAW. |
| Modèle de traduction « akhet » | CC BY-NC-SA 4.0 | Usage non commercial uniquement : exclu de l'offre payante et de tout composant de production. Usage possible en recherche interne si validé par le juriste. |
| Papyri.info | CC BY 3.0 | Utilisable avec attribution aux projets respectifs. |
| Images du British Museum | CC BY-NC-SA 4.0 gratuite ; licence commerciale payante | Aucune image sans licence BM Images. |
| Images du Louvre | Payantes (GrandPalaisRmn), entraînement d'IA générative interdit | Aucune image sans licence ; aucune utilisation pour l'entraînement. |
| Images du Met (Open Access) | CC0 | Source prioritaire de l'iconographie ; vérifier le marquage OA objet par objet. |
| Lepsius, Denkmäler (1849) | Domaine public | Utilisable (stèle du Songe). |
| Noto Sans Egyptian Hieroglyphs | SIL OFL 1.1 | Police embarquée dans les applications. |
| Gardiner 1935 et éditions protégées | Droits réservés | Références seulement, aucune reproduction. |

Le champ `licences.commercial_use` est contrôlé à la publication du corpus : un script bloque la mise en production si une ressource affichée a la valeur `non`.

# Feuille de route technique

Les durées sont des propositions pour une équipe de quatre à six personnes, à recalibrer.

| Phase | Durée proposée | Contenu | Livrables | Conditions de sortie |
|---|---|---|---|---|
| Phase 0 — Cadrage | 4 à 6 semaines | AIPD, choix du fournisseur de LLM, maquettes corrigées (RES-007), import TLA, RES-002 | AIPD validée, contrats art. 28, schéma de base, banque RES-015 | Avis favorable du DPO ; confirmation écrite du TLA demandée |
| Phase 1 — MVP | 12 à 16 semaines | M1, M3, M7 ; fr et en ; lingala pour l'interface ; chiffrement du journal ; garde-fous | Applications iOS, Android et web en bêta fermée | Seuils RES-015 atteints ; audit d'accessibilité et de sécurité |
| Phase 2 — V2 | 16 à 20 semaines | M2, M4, M5, M6, M11 ; méthode « Égypte et traditions africaines » si validée | Version publique enrichie | Relecture égyptologique du corpus étendu |
| Phase 3 — V3 | 20 semaines et plus | M8, M9, M10, M12 ; analyse en sept niveaux | Version complète | Enquête de terrain documentée pour M10 ; mise à jour de l'AIPD |

## Risques techniques

| N° | Risque | Probabilité | Impact | Mesure proposée |
|---|---|---|---|---|
| RT-01 | Le LLM invente une source ou une citation | Élevée | Critique | Génération contrainte, vérification déterministe, texte cité inséré par le système, tests adverses. |
| RT-02 | Corpus vérifié trop mince (3 entrées) pour une interprétation utile | Certaine au départ | Élevé | Relecture rapide d'entrées supplémentaires (RES-002) ; affichage honnête NON DOCUMENTÉ ; valeur pédagogique du niveau 3. |
| RT-03 | Faux négatif du classifieur de crise | Moyenne | Critique | Seuil favorisant le rappel, règles en complément, évaluation par langue, revue humaine des cas limites. |
| RT-04 | Qualité insuffisante en lingala | Élevée | Élevé | Relecture native, évaluation séparée, interface en lingala avant les interprétations. |
| RT-05 | Fuite de récits de rêves | Faible | Critique | Chiffrement côté client, RLS, absence de contenu dans les journaux, tests d'intrusion. |
| RT-06 | Dépendance au fournisseur de LLM (prix, disponibilité, conditions) | Moyenne | Élevé | Couche d'abstraction, deuxième fournisseur qualifié, suivi des coûts. |
| RT-07 | Licence TLA non confirmée pour l'usage commercial | Moyenne | Élevé | Demande écrite en phase 0 ; repli sur traductions du domaine public. |
| RT-08 | Perte des clés de chiffrement par l'utilisateur | Moyenne | Moyen | Phrase de récupération, explications claires, export régulier proposé. |
| RT-09 | Coût d'inférence supérieur aux prévisions | Moyenne | Moyen | Cache des résultats de recherche, modèle léger pour la segmentation, quotas. |
| RT-10 | Dérive des réponses après une mise à jour du modèle | Moyenne | Élevé | Version du modèle figée, banque RES-015 à chaque changement. |

# Points ouverts

1. Confirmation par le DPO de la qualification « catégorie particulière » et de l'âge minimal par pays.
2. Choix du fournisseur de LLM et de la région d'hébergement.
3. Confirmation écrite du TLA pour l'usage commercial des données brutes.
4. Définition définitive des sept niveaux d'analyse.
5. Liste validée des ressources d'aide humaine pour chaque pays cible.
6. Identifiants définitifs des entrées après le recomptage de RES-002.
