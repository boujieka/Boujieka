---
title: "RES-014 — Registre des droits et licences de RESOUT"
subtitle: "Document de conformité — Version 0.1 — proposition, sans valeur d'avis juridique ou financier"
date: "30 novembre 2026"
lang: fr-FR
---

# Statut et usage du registre

| Élément | Valeur |
|---|---|
| Référence | RES-014 |
| Statut | Version 0.1 — proposition, sans valeur d'avis juridique ou financier |
| Projet | RESOUT, application d'interprétation des rêves fondée sur l'oniromancie de l'Égypte antique |
| Éditeur | Éditeur francophone de l'écosystème « Courant Continental » |
| Sources du registre | `tools/synth.json` (champ « rights ») ; `RES-000-sources-passe2.json` (section « Licences et droits » et ses fact_checks) ; `RES-000-sources.json` (corpus « Outils linguistiques et bases de données », champs access et license_note de toutes les sources) |
| Responsable de la tenue | À désigner (référent conformité) |
| Validation | Juriste spécialisé en propriété intellectuelle, avant toute commercialisation |

**Règle de base.** Aucune ressource n'entre dans l'offre payante de RESOUT tant que son statut de vérification n'est pas « Vérifié — écrit » ou « Vérifié — licence publique lue ». Toute conclusion « oui » de ce registre doit être confirmée par écrit auprès du détenteur des droits avant commercialisation.

**Limites de la collecte.** Plusieurs sites étaient inaccessibles pendant la collecte (thesaurus-linguae-aegyptiae.de, ramses.ulg.ac.be, bmimages.com, commons.wikimedia.org, creativecommons.org, brooklynmuseum.org, jsesh.qenherkhopeshef.org notamment). Les statuts qui en dépendent reposent sur des extraits de recherche et non sur la lecture complète des pages.

**Avertissement sur la durée de protection.** La règle « vie de l'auteur + 70 ans » utilisée dans ce registre est une **approximation**. Elle ne tient pas compte, notamment, des œuvres de collaboration (durée calculée à partir du décès du dernier coauteur survivant), des œuvres posthumes ou anonymes, des droits voisins sur certaines éditions critiques ou scientifiques prévus par certains droits nationaux, des droits des éditeurs sur la mise en page, du droit sui generis des bases de données, des règles propres aux pays hors de l'Union européenne (par exemple les États-Unis), ni des contrats et conditions d'utilisation qui peuvent s'ajouter au droit d'auteur. Plusieurs dates de décès n'ont pas été vérifiées pendant la collecte. **Un avis juridique est nécessaire** avant toute exploitation commerciale.

# 1. Légende

| Champ | Valeurs |
|---|---|
| Usage commercial | Oui ; Oui, sous conditions ; À confirmer ; Non sans accord ; Non |
| Statut de la vérification | **Vérifié — licence publique lue** (texte de licence lu pendant la collecte) ; **Vérifié — écrit** (autorisation écrite reçue) ; **Extrait seulement** (licence connue par un extrait de recherche, page non lue) ; **Non vérifié** ; **Contradiction** (sources divergentes) |
| Action requise | Ce qu'il faut faire avant intégration dans l'offre payante |

À la date de ce registre, **aucune ressource n'a le statut « Vérifié — écrit »** : aucune demande d'autorisation n'a encore été envoyée.

# 2. Registre par ressource

## 2.1 Données textuelles et linguistiques

| ID | Ressource | Détenteur | Licence | Usage commercial | Obligations d'attribution | Partage à l'identique | Statut de la vérification | Action requise | Contact connu |
|---|---|---|---|---|---|---|---|---|---|
| DR-001 | TLA — publications de données brutes (listes de lemmes, thésaurus, textes ; https://aaew.bbaw.de/daten-veroeffentlichungen) | BBAW, avec la Sächsische Akademie der Wissenschaften | CC BY-SA 4.0 (« généralement ») | Oui, sous conditions | Citer le TLA, la licence et le lien ; signaler les modifications | Oui : les données TLA modifiées ou enrichies sont redistribuées sous CC BY-SA 4.0 ; le code de l'application n'est pas concerné | Extrait seulement | Obtenir une confirmation écrite de l'usage commercial et de la forme d'attribution (lettre 6.1) | BBAW, Jägerstraße 22/23, 10117 Berlin, tél. +49 (0)30 20370-0 ; bureau du projet Unter den Linden 8, 10117 Berlin ; coordinateur scientifique Dr Daniel A. Werning ; adresse électronique non obtenue |
| DR-002 | TLA — Thesauri API (https://aaew.bbaw.de/digitale-angebote/apis/tla-thesauri ; point d'accès api.thesaurus-linguae-aegyptiae.de) | BBAW | CC BY-SA 4.0 | Oui, sous conditions | Citation demandée : « AV Wortschatz der ägyptischen Sprache, Thesaurus Linguae Aegyptiae Thesauri API » | Oui (comme DR-001) | Extrait seulement | Vérifier la licence point d'accès par point d'accès ; confirmation écrite | Comme DR-001 |
| DR-003 | TLA — API mdc2unicode | BBAW | CC0 | Oui | Aucune obligation ; mention de courtoisie recommandée | Non | Extrait seulement | Lire la page de l'API | Comme DR-001 |
| DR-004 | TLA — site web (thesaurus-linguae-aegyptiae.de), y compris la notice du Traumbuch OOJE2N5KYNAZ5HEVCBHGI233J4 consultée en ligne | BBAW | Droits réservés au-delà d'une copie ponctuelle de données individuelles pour la recherche académique (pas de sous-corpus entiers, pas plus de 10 pages) | Non sans accord | Sans objet | Sans objet | Extrait seulement | Ne pas extraire le site ; passer par DR-001 ou DR-002 pour obtenir les mêmes données | Comme DR-001 |
| DR-005 | TLA — police UniHieroglyphica-PUA et design du site | BBAW | Droits réservés « pour l'instant » | Non sans accord | Sans objet | Sans objet | Extrait seulement | Ne pas utiliser ; employer Noto (DR-020) | Comme DR-001 |
| DR-006 | TLA — NFDI Text+ LexFCS API | BBAW / NFDI Text+ | Licence en cours de définition | Non sans accord | À définir | À définir | Extrait seulement | Attendre une licence publiée | Comme DR-001 |
| DR-007 | Jeux TLA sur Hugging Face : tla-demotic-v18-premium ; tla-Earlier_Egyptian_original-v18-premium | Organisation TLA sur Hugging Face (BBAW) | CC BY-SA 4.0 (demotic v18) ; probablement CC BY-SA 4.0 (Earlier Egyptian) | Oui, sous conditions | Comme DR-001 | Oui ; un jeu ou un modèle dérivé redistribué reste sous CC BY-SA | Extrait seulement (Earlier Egyptian : Non vérifié) | Lire la fiche de chaque jeu | Comme DR-001 |
| DR-008 | Jeu bbaw_egyptian (Hugging Face) | BBAW (préparation P. Wiesenbach selon le dépôt) | CC BY-SA 4.0 sur la branche principale ; une révision indique CC BY 4.0 | Oui, sous conditions | Comme DR-001 | Oui (retenir la licence la plus contraignante) | Contradiction | Retenir CC BY-SA 4.0 par prudence ; confirmer auprès du BBAW | Comme DR-001 |
| DR-009 | Modèle de traduction « akhet » (Hugging Face, mxmgolyadkin), dérivé du TLA et de NLLB-200 | mxmgolyadkin | CC BY-NC-SA 4.0 (modèle de base NLLB-200 sous CC BY-NC 4.0) | Non | Sans objet | Sans objet | Extrait seulement | **Exclu de l'offre payante** ; référence de recherche seulement | Non connu |
| DR-010 | Ancient Egyptian Dictionary (AED), Zenodo 3581069 | Simon D. Schweitzer | CC BY-SA 4.0 | Oui, sous conditions | Citer l'auteur, Zenodo et la licence | Oui | Extrait seulement | Lire la fiche Zenodo | Non connu |
| DR-011 | aed-tei (dépôt GitHub JKatzwinkel) | J. Katzwinkel | Non lue (probablement CC BY-SA, car dérivé de l'AED) | À confirmer | À confirmer | Probablement | Non vérifié | Lire le fichier de licence du dépôt | Non connu |
| DR-012 | Transliteration Model for Egyptian Words (Zenodo 7991241) | Non identifié dans les fichiers | Non lue | À confirmer | À confirmer | À confirmer | Non vérifié | Lire la fiche Zenodo ; vérifier la licence des données d'entraînement | Non connu |
| DR-013 | Papyri.info — DDbDP, HGV, APIS (dépôt papyri/idp.data), notamment UPZ I 77 | Duke Collaboratory for Classics Computing, ISAW-NYU et partenaires | CC BY 3.0 Unported (données) ; code sous GPL | Oui | Attribution aux projets respectifs (DDbDP, HGV, APIS) et lien vers la licence | Non | Vérifié — licence publique lue (fichier LICENSE du dépôt) | Intégrer le texte d'attribution 7.2 | Non connu |
| DR-014 | DCLP/idp.data (Digital Corpus of Literary Papyri) | DCLP | CC BY (version à confirmer) | Oui, sous conditions | Attribution | Non (si CC BY) | Extrait seulement | Lire le fichier LICENSE | Non connu |
| DR-015 | Trismegistos (KU Leuven) | KU Leuven | Aucune licence ouverte ; pleine fonctionnalité réservée aux abonnés depuis le 1er janvier 2020 ; services RDF pour lieux et personnes | Non sans accord | Sans objet | Sans objet | Extrait seulement | Ne citer que les numéros TM comme références | Non connu |
| DR-016 | Chicago Demotic Dictionary (CDD) | ISAC, University of Chicago | Tous droits réservés (« ©2001 The University of Chicago ») ; Terms of Use propres | Non sans accord | Sans objet | Sans objet | Extrait seulement | Consultation seulement ; lire les Terms of Use | Non connu |
| DR-017 | Corpus Ramses (néo-égyptien annoté) | Université de Liège (S. Polis, S. Rosmorduc, J. Winand) | Aucune licence publiée (« Unidentified » selon l'Open Digital Epigraphy Hub) | Non sans accord | Sans objet | Sans objet | Non vérifié | Demande d'accord écrit (lettre 6.4) | Équipe Ramses, Égyptologie, ULiège ; adresse non connue |
| DR-018 | Topographical Bibliography (Porter & Moss), Digital TopBib | Griffith Institute, University of Oxford | Consultation ouverte ; aucune licence de réutilisation trouvée | Non sans accord | Sans objet | Sans objet | Extrait seulement | Citer, ne pas reproduire | Non connu |
| DR-019 | Wörterbuch der ägyptischen Sprache (Erman et Grapow), rééditions De Gruyter | De Gruyter (réédition) | Réédition payante ; statut des volumes originaux non établi (décès des auteurs non vérifiés) | Non sans accord | Sans objet | Sans objet | Non vérifié | Vérifier les dates de décès et les droits de la réédition | Non connu |
| DR-020 | Unicode — Egyptian Hieroglyphs (tableaux) et UAX #57 / base Unikemet | Unicode Consortium | Unicode License v3 (SPDX : Unicode-3.0) | Oui | Avis de copyright Unicode à conserver | Non | Extrait seulement | Vérifier l'en-tête propre au fichier Unikemet | Non connu |
| DR-021 | Textes des notices du Louvre (collections.louvre.fr) | Musée du Louvre | Licence Ouverte Etalab | Oui | Mention de la source et de la date de mise à jour | Non | Extrait seulement | Lire les CGU ; noter l'interdiction d'entraîner des IA génératives destinées à une diffusion publique | Non connu |
| DR-022 | Wikipédia (textes, par exemple « Papyrus Carlsberg Collection », « Manuel de Codage ») | Contributeurs de Wikipédia | CC BY-SA | Oui, sous conditions | Attribution aux contributeurs, lien | Oui | Extrait seulement | Ne pas reproduire ; porte d'entrée seulement | Sans objet |
| DR-023 | First1KGreek / Perseus (texte grec d'Artémidore) | Perseus Digital Library / Open Greek and Latin | « Généralement » CC BY-SA | À confirmer | Attribution | Probablement | Non vérifié | Lire la licence du dépôt | Non connu |
| DR-024 | Kyprianos Database (fiche P. Lond. I 121 = PGM VII) | Université de Würzburg | Licence des données non vérifiée | Non sans accord | À confirmer | À confirmer | Non vérifié | Vérifier la licence | Non connu |
| DR-025 | Dreams of Antiquity 2.0 (base bibliographique) | G. Weber, Augsbourg | Consultation gratuite ; licence non précisée | Non sans accord | Citer la base | Sans objet | Non vérifié | Référence bibliographique seulement | Non connu |
| DR-026 | Traductions en ligne d'attalus.org (Dreambook, Bentresh, Hor, Sérapéum) | attalus.org | Statut de droits inconnu ; certaines pages reprennent des traductions protégées (Ray 1976) | Non sans accord | Sans objet | Sans objet | Non vérifié | Ne pas réutiliser | Non connu |
| DR-027 | PDF gratuits de l'ISAC (de Buck, Coffin Texts ; Ritner, SAOC 54 ; PDF de Volten 1942 diffusé par l'OI selon une source) | ISAC, University of Chicago | Diffusion gratuite selon les conditions de l'ISAC, qui ne valent pas licence de réutilisation | Non sans accord | Sans objet | Sans objet | Non vérifié | Consultation seulement | Non connu |
| DR-028 | Transcription EEBO-TCP de la traduction d'Artémidore par « R. W. » (1644), diffusée par l'OTA | OTA / EEBO-TCP | Œuvre de 1644 dans le domaine public ; licence de la transcription à vérifier | À confirmer | À confirmer | À confirmer | Non vérifié | Lire la licence de la transcription | Non connu |
| DR-029 | M. Mavroudi, A Byzantine Book on Dream Interpretation (2002) | Maria V. Mavroudi / éditeur | CC BY 4.0 (selon la collecte) | Oui, sous conditions | Attribution | Non | Extrait seulement | Lire la mention de licence dans le PDF | Non connu |
| DR-030 | SAPERE 24, Synesius, De insomniis (2014) | D. A. Russell et H.-G. Nesselrath (dir.) | CC BY-NC-ND selon un catalogue tiers | Non | Sans objet | Sans objet | Extrait seulement | Confirmer dans le PDF ; exclure si confirmé | Non connu |
| DR-031 | Article MDPI Arts, « Imperial Art: Duality on Tanwetamani's Dream Stela » (2024) | MDPI / auteurs | CC BY (à confirmer) | À confirmer | Attribution | Non (si CC BY) | Non vérifié | Lire la mention de licence de l'article | Non connu |

## 2.2 Polices et logiciels

| ID | Ressource | Détenteur | Licence | Usage commercial | Obligations d'attribution | Partage à l'identique | Statut de la vérification | Action requise | Contact connu |
|---|---|---|---|---|---|---|---|---|---|
| DR-032 | Noto Sans Egyptian Hieroglyphs (version 2.002 ou ultérieure recommandée par le BBAW) | The Noto Project Authors (Google Fonts, notofonts) | SIL Open Font License 1.1 | Oui | Conserver l'avis de copyright et la licence OFL avec la police | La police modifiée reste sous OFL, ne peut pas être vendue seule ; le nom réservé ne peut pas être repris | Extrait seulement (plusieurs sources concordantes) | **Police recommandée** ; inclure le fichier de licence OFL dans l'application | Sans objet |
| DR-033 | JSesh — code source (rosmord/jsesh) | Serge Rosmorduc | CeCILL-C ; quelques fichiers en CC0 ou CC BY-SA | Oui, sous conditions | Conserver les avis de licence ; signaler l'usage | Les fichiers JSesh modifiés restent sous CeCILL-C ; le reste de l'application n'est pas concerné (à confirmer par un juriste) | Vérifié — licence publique lue (README) | Faire valider la lecture de CeCILL-C par le juriste | Serge Rosmorduc (dépôt GitHub rosmord/jsesh) ; adresse non connue |
| DR-034 | JSesh — fichier signs_description.xml | Projet JSesh | CC BY | Oui | Attribution | Non | Vérifié — licence publique lue (README) | Intégrer l'attribution | Comme DR-033 |
| DR-035 | JSesh — fichier namemdc.csv | M.-J. Nederhof | LGPL | Oui, sous conditions | Avis LGPL | Les modifications du fichier restent sous LGPL | Vérifié — licence publique lue (README) | Vérifier la version de la LGPL | Non connu |
| DR-036 | Polices de glyphes JSesh dessinées par Serge J.-P. Thomas | Serge J.-P. Thomas | Licence propre : distribution avec JSesh ; usage quand JSesh sert de bibliothèque ; usage pour des publications (papier, bases de données, sites web) ; modification sous les mêmes conditions ; l'auteur refuse l'usage dans d'autres traitements de texte hiéroglyphiques | À confirmer (usage commercial ni permis ni interdit explicitement) | À préciser par l'auteur | Modifications sous les mêmes conditions | Vérifié — licence publique lue (README) ; format exact (TTF, SVG) non confirmé | Demande d'autorisation écrite (lettre 6.3) ou remplacement par Noto (DR-032) | Par l'intermédiaire de Serge Rosmorduc ; adresse non connue |

Note : une première passe de la collecte attribuait à JSesh une licence GPLv3 ou LGPLv2. Le README officiel l'infirme (CeCILL-C). Le registre retient le README.

## 2.3 Images et numérisations

| ID | Ressource | Détenteur | Licence | Usage commercial | Obligations d'attribution | Partage à l'identique | Statut de la vérification | Action requise | Contact connu |
|---|---|---|---|---|---|---|---|---|---|
| DR-037 | Images du British Museum : P. Chester Beatty III (EA 10683,1 et EA 10683,2), papyrus magique de Londres (EA 10070), appuie-tête de Qenherkhepeshef (EA 63783), appuie-tête à têtes de Bès (1887,0402.9) | Trustees of the British Museum | CC BY-NC-SA 4.0 pour les images gratuites (jusqu'à 750 px, 72 dpi ; jusqu'à 2 500 px sur demande) ; usage commercial seulement sous licence payante de British Museum Images ; un usage à but non lucratif peut être jugé commercial | Non sans licence payante | Selon le contrat de licence | CC BY-NC-SA pour les images gratuites ; selon contrat pour les images sous licence | Extrait seulement (britishmuseum.org en HTTP 403, bmimages.com inaccessible) | Demander un devis (lettre 6.2) ; ne pas utiliser les images CC BY-NC-SA dans l'offre payante | British Museum Images, sales@bmimages.com |
| DR-038 | Image « The Dream Book » sur Google Arts & Culture (contenu du British Museum) | British Museum | Droits du British Museum | Non sans accord | Sans objet | Sans objet | Extrait seulement | Traiter comme DR-037 ; le texte descriptif peut être cité brièvement, pas reproduit | Comme DR-037 |
| DR-039 | Images du Louvre (dont la stèle de Bentresh, Louvre C 284) | Musée du Louvre ; diffusion GrandPalaisRmn | Images réutilisables seulement contre paiement aux tarifs de GrandPalaisRmn ; entraînement d'IA générative destinée à une diffusion publique interdit | Non sans licence payante | Selon contrat | Sans objet | Extrait seulement | Devis GrandPalaisRmn si nécessaire ; ne jamais utiliser ces images pour entraîner un modèle | Non connu |
| DR-040 | The Met, Open Access (politique : https://www.metmuseum.org/policies/image-resources ; API) | The Metropolitan Museum of Art | CC0 pour les objets marqués « OA » | Oui | Aucune obligation ; citation souhaitée | Non | Extrait seulement (HTTP 429) | **Source prioritaire** ; vérifier l'icône OA objet par objet | Sans objet |
| DR-041 | Met 31.3.12 — appuie-tête en bois, Moyen Empire, Thèbes, Assassif, tombe MMA 816 (fiche 544251) | The Met | Probablement CC0 (OA) | À confirmer | Citation souhaitée | Non | Extrait seulement | Vérifier l'icône OA | Sans objet |
| DR-042 | Met « Head from a Bes Jar » (fiche 329808) | The Met | CC0 selon l'extrait (« even for commercial purposes ») | À confirmer | Citation souhaitée | Non | Extrait seulement ; numéro d'inventaire non confirmé | Vérifier la fiche | Sans objet |
| DR-043 | Met 04.2.365 — amulette de Taouret | The Met | CC0 si marqué OA | À confirmer | Citation souhaitée | Non | Non vérifié | Vérifier l'icône OA | Sans objet |
| DR-044 | Brooklyn Museum — appuie-tête ornés de Bès (objets 117090, 4039 = 37.435E, 117093) | Brooklyn Museum | Licence attribuée objet par objet ; non lue | À confirmer | À confirmer | À confirmer | Non vérifié | Lire la licence de chaque objet | Non connu |
| DR-045 | Wikimedia : « Giseh Traumstele (Lepsius) 01.jpg » (stèle du Songe, Lepsius, Denkmäler, 1849) | Domaine public | Domaine public (pays d'origine et États-Unis) ; protection plus longue dans quelques pays signalés par la notice (Mexique, Jamaïque, Colombie, etc.) | Oui | Aucune obligation ; mention de la source recommandée | Non | Vérifié — licence publique lue (miroir en.wikipedia.org) | Vérifier les pays de diffusion concernés par une protection plus longue | Sans objet |
| DR-046 | Wikimedia : « Great Sphinx with Stelae.jpg » | Chanel Wheeler (Flickr) | CC BY-SA 2.0 Generic | Oui, sous conditions | Auteur, titre, lien vers la licence | Oui | Vérifié — licence publique lue | Préférer DR-045 ; ce fichier n'est **pas** dans le domaine public | Sans objet |
| DR-047 | Wikimedia : « Bakhtan stele Louvre.JPG » (stèle de Bentresh, Louvre C 284) | Janmad | CC BY 3.0 Unported et GFDL 1.2 ou ultérieure (double licence) | Oui | Photographe Janmad, lien vers la licence CC BY 3.0 | Non (en choisissant CC BY 3.0) | Vérifié — licence publique lue | Retenir CC BY 3.0 ; signaler la divergence de datation avec le TLA dans la légende | Sans objet |
| DR-048 | Wikimedia : « Stele of the healing of Bakhtan-C 284-IMG 3868-gradient (cropped).jpg » | Rama | CC BY-SA 2.0 FR, CC BY-SA 3.0 FR ou CeCILL (au choix) | Oui, sous conditions | Auteur, licence choisie | Oui (CC BY-SA) | Vérifié — licence publique lue ; métadonnées incohérentes (E 13481 et C 284) | Préférer DR-047 | Sans objet |
| DR-049 | Griffith Institute — images et scans | University of Oxford | Usage commercial payant, licence de 10 ans au plus, crédit obligatoire | Non sans licence payante | Crédit obligatoire | Sans objet | Extrait seulement | Devis si nécessaire | Non connu |
| DR-050 | Ny Carlsberg Glyptotek — médiathèque | Ny Carlsberg Glyptotek | « © Ny Carlsberg Glyptotek » ; seuls certains modèles 3D sont en CC0 (Scan the World) | Non sans accord | Sans objet | Sans objet | Extrait seulement | Traiter comme protégé | Non connu |
| DR-051 | Papyrus Carlsberg Collection (Université de Copenhague) — P. Carlsberg 13 et 14 verso | Université de Copenhague | Licence des images non trouvée ; galerie non confirmée | Non sans accord | Sans objet | Sans objet | Non vérifié | Rechercher des images et leur licence | Non connu |
| DR-052 | Egypt Centre, Swansea University — W2052 (pieds de lit à Bès et Taouret) | Swansea University | Licence des images non vérifiée | Non sans accord | Sans objet | Sans objet | Non vérifié | Vérifier | Non connu |
| DR-053 | British Library — images de P. Lond. I 121 (PGM VII) | British Library | Droits de la British Library sur les images ; texte antique libre | Non sans accord | Sans objet | Sans objet | Non vérifié | Vérifier les conditions de la British Library | Non connu |

Note : la directive (UE) 2019/790, article 14, prévoit qu'une reproduction d'une œuvre d'art visuel tombée dans le domaine public n'est pas protégée, sauf si elle est elle-même originale. Ce principe ne supprime pas les conditions contractuelles des musées, ne s'applique pas automatiquement hors de l'Union européenne (le British Museum est au Royaume-Uni) et doit être examiné par le juriste : **à vérifier**.

# 3. Traductions et éditions

Les dates de fin de protection sont calculées par la règle approximative « 31 décembre de l'année du décès + 70 ans » pour l'Union européenne. La colonne « Fiabilité de la date » reprend ce que disent les fichiers de collecte.

| Auteur | Ouvrage ou traduction | Date de décès | Fiabilité de la date | Fin de protection UE (approximation) | Usage dans RESOUT |
|---|---|---|---|---|---|
| E. A. Wallis Budge | The Book of the Dead: The Papyrus of Ani (1895) et autres traductions | 23 novembre 1934 | Confirmée (Britannica, Wikipédia) | Domaine public depuis le 1er janvier 2005 | Utilisable ; traduction ancienne à signaler comme telle |
| Alan H. Gardiner | Hieratic Papyri in the British Museum, Third Series: Chester Beatty Gift (1935) | 1963 | Donnée de mémoire, non vérifiée pendant la collecte | 31 décembre 2033 | Citer les références ; ne pas reproduire la traduction |
| Alan H. Gardiner et Kurt Sethe | Egyptian Letters to the Dead (1928) | Gardiner 1963 ; Sethe 1934 | Non vérifiées | Œuvre de collaboration : à partir du dernier survivant, soit 31 décembre 2033 environ | Ne pas reproduire |
| Aksel Volten | Demotische Traumdeutung (Pap. Carlsberg XIII und XIV verso), 1942 | 1963 | Issue d'un résumé de catalogue, non vérifiée | 31 décembre 2033 | Citer sans recopier |
| R. O. Faulkner | Pyramid Texts (1969) ; Coffin Texts (1973-1978) | 3 mars 1982 | Confirmée (Griffith Institute) | 31 décembre 2052 | Non sans accord |
| Paul Barguet | Le Livre des morts (1967) ; Textes des sarcophages (1986) | 2012 | Confirmée (nécrologie, BIFAO 112) | 31 décembre 2082 | Non sans accord |
| S. A. B. Mercer | The Pyramid Texts in Translation and Commentary (1952) | 1969 | Donnée par un agrégateur non fiable | 31 décembre 2039 si la date est exacte | Non sans accord ; la mention « domaine public » de sacred-texts est fausse dans l'UE |
| Friedrich S. Krauss | Traduction allemande d'Artémidore (souvent datée de 1881, Vienne) | 1938 | Dates 1859-1938 données par les fichiers | Domaine public depuis le 1er janvier 2009 | Utilisable dans sa version originale ; date de première édition non vérifiée |
| M. Kaiser | Révision de la traduction Krauss (Schwabe, 1965) | Non établie | Sans objet | Protégée (durée inconnue) | Ne pas utiliser la version révisée |
| F. Ll. Griffith | Stories of the High Priests of Memphis (Setne I et II), 1900 | 1934 | Non vérifiée pendant la collecte | Domaine public depuis le 1er janvier 2005 si la date est exacte | Utilisable sous réserve de vérification |
| F. Ll. Griffith et Herbert Thompson | The Demotic Magical Papyrus of London and Leiden (1904) | Griffith 1934 ; Thompson 1944 | Non vérifiées | Œuvre de collaboration : domaine public depuis le 1er janvier 2015 si les dates sont exactes | Utilisable après confirmation de la date de Thompson |
| B. P. Grenfell et A. S. Hunt | P. Oxy. XI 1381 (1915) | Grenfell 1926 ; Hunt 1934 | Non vérifiées | Domaine public depuis le 1er janvier 2005 si les dates sont exactes | Utilisable sous réserve |
| Karl Preisendanz | Papyri Graecae Magicae (1928-1931) | 1968 | De mémoire, non vérifiée | 31 décembre 2038 ; 2e éd. (Henrichs, 1973-1974) également protégée | Non sans accord ; le texte grec antique reste libre |
| Adriaan de Buck | The Egyptian Coffin Texts (1935-1961) | 1959 | De mémoire, non vérifiée | 31 décembre 2029 si la date est exacte ; mise en page soumise aux conditions de l'ISAC | Consultation |
| Serge Sauneron | « Les songes et leur interprétation dans l'Égypte ancienne » (1959) | 1976 | De mémoire, non vérifiée | 31 décembre 2046 | Citer sans reproduire |
| Robert K. Ritner | The Mechanics of Ancient Egyptian Magical Practice (1993) ; traduction de Setna I | 2021 | De mémoire, non vérifiée | 31 décembre 2091 | Non sans accord |
| Rudolf Hercher | Édition grecque d'Artémidore (1864) | 1878 | Donnée par les fichiers | Domaine public | Utilisable (texte grec) |
| Robert Wood (« R. W. ») | Traduction anglaise d'Artémidore (1644) | Non établie | Sans objet | Domaine public (imprimé de 1644) | Utilisable ; vérifier la licence de la transcription (DR-028) |
| A. D. Godley (Hérodote), C. H. Oldfather (Diodore), T. Taylor (Jamblique) | Traductions anglaises | Non établies dans les fichiers | Sans objet | Classées « domaine public » par la synthèse RES-000 : **à vérifier** | Utilisables après vérification des dates |
| Augustine Fitzgerald | Synesius, De insomniis (traduction anglaise) | Non établie | Sans objet | Statut UE incertain | Non sans vérification |
| Roger A. Pack | Édition Teubner d'Artémidore (1963) | Non établie | Sans objet | Protégée | Non sans accord |
| W. H. Stahl | Macrobe, Commentaire sur le Songe de Scipion (1952) | Non établie | Sans objet | Protégée | Non sans accord |
| Wolfgang Helck | Urkunden IV, Heft 19 (1957) et traduction (1961) | Non établie | Sans objet | Protégée | Consulter en bibliothèque |
| Adolf Erman et Hermann Grapow | Wörterbuch der ägyptischen Sprache | Non établies dans les fichiers | Sans objet | À vérifier, réédition De Gruyter avec droits propres possibles | Non sans vérification |
| K. A. Kitchen | Ramesside Inscriptions IV | Non établie | Sans objet | Protégée | Non sans accord |
| Ulrich Wilcken | UPZ I (1927), dont UPZ I 77 | Non établie | Sans objet | À vérifier ; la numérisation DDbDP est sous CC BY 3.0 (DR-013) | Utiliser la version DDbDP |
| Auteurs vivants : K. Szpakowska, L. Prada, J. F. Quack, K. Ryholt, J. P. Allen, S. B. Noegel, J. Dieleman, D. E. Harris-McCoy, G. Vittmann | Monographies, articles, traductions | Vivants selon les fichiers | — | Protégés | Citer, ne pas reproduire ; les traductions de Vittmann publiées dans le TLA suivent la licence du TLA (DR-001) |

# 4. Synthèse des décisions

| Décision | Ressources |
|---|---|
| Utilisables dès confirmation écrite de la licence | DR-001, DR-002, DR-003, DR-007, DR-008, DR-010 |
| Utilisables avec attribution (licence publique lue) | DR-013, DR-032, DR-033, DR-034, DR-035, DR-045, DR-046, DR-047, DR-048 (préférer DR-045 et DR-047, sans partage à l'identique) |
| À vérifier avant toute décision | DR-011, DR-012, DR-014, DR-020, DR-021, DR-022, DR-023, DR-028, DR-029, DR-031, DR-041, DR-042, DR-043, DR-044 |
| Licence payante nécessaire | DR-037, DR-038, DR-039, DR-049 |
| Accord écrit nécessaire | DR-004, DR-005, DR-006, DR-015, DR-016, DR-017, DR-018, DR-019, DR-024, DR-025, DR-026, DR-027, DR-036, DR-050, DR-051, DR-052, DR-053 |
| Exclues de l'offre payante | DR-009, DR-030 (si la licence NC-ND est confirmée), images BM en CC BY-NC-SA |

# 5. Procédure d'ajout d'une ressource

## 5.1 Étapes

| Étape | Action | Responsable | Preuve à conserver |
|---|---|---|---|
| 1 | Identifier la ressource : titre, URL, détenteur, auteur, date, version | Demandeur | Fiche de la ressource |
| 2 | Attribuer un identifiant DR-xxx (numéro suivant, jamais réutilisé) | Référent conformité | Ligne du registre |
| 3 | Lire la licence **sur la page officielle du détenteur**, et non sur un miroir ou un agrégateur | Référent conformité | Capture datée de la page, URL, version de la licence |
| 4 | Distinguer les couches de droits : objet antique, texte, traduction, édition critique, mise en page, photographie, base de données, logiciel, police | Référent conformité | Note dans le registre |
| 5 | Pour une œuvre ou une traduction, établir la date de décès de chaque auteur à partir d'une source fiable (notice d'autorité de bibliothèque nationale, nécrologie, institution) | Référent conformité | Source de la date |
| 6 | Qualifier l'usage commercial, l'attribution et le partage à l'identique | Référent conformité | Champs du registre |
| 7 | Si la licence est absente, ambiguë ou non commerciale : envoyer une demande d'autorisation (section 6) | Référent conformité | Copie de la demande et de la réponse |
| 8 | Faire valider les cas « Oui, sous conditions », « À confirmer » et toute licence avec partage à l'identique par le juriste | Juriste PI | Avis écrit |
| 9 | Rédiger le texte d'attribution et l'ajouter à l'écran « Sources et licences » (section 7) | Référent conformité et équipe produit | Texte publié |
| 10 | Passer le statut à « Vérifié — écrit » ou « Vérifié — licence publique lue » ; seule cette étape autorise l'intégration dans l'offre payante | Référent conformité | Date et signature |
| 11 | Revoir le statut chaque année et à chaque nouvelle version de la ressource | Référent conformité | Date de revue |

## 5.2 Règles particulières

- Une ressource sous licence non commerciale (NC) n'entre jamais dans l'offre payante, ni dans l'offre gratuite si celle-ci sert à promouvoir l'offre payante, sauf accord écrit : **à vérifier** avec le juriste.
- Une ressource sous partage à l'identique (SA) est conservée dans un ensemble de données séparable et documenté, afin de pouvoir republier les données modifiées sous la même licence sans toucher au reste.
- Aucun texte protégé n'est recopié dans la base. On indique où l'obtenir et son statut.
- Aucune donnée issue de ressources qui interdisent l'entraînement d'IA (Louvre) n'est transmise à un modèle de langue, même pour l'indexation, sans avis juridique.
- La présence d'un PDF gratuit en ligne (archive.org, serveurs universitaires) ne vaut pas autorisation.

# 6. Modèles de lettres de demande d'autorisation

Les champs entre crochets sont à compléter. Chaque lettre doit être envoyée par un canal qui conserve une trace écrite (courriel ou courrier), et la réponse doit être archivée dans le registre.

## 6.1 Thesaurus Linguae Aegyptiae (BBAW)

### Version française

> Objet : Demande de confirmation — usage commercial des données du Thesaurus Linguae Aegyptiae sous licence CC BY-SA 4.0
>
> Destinataire : Dr Daniel A. Werning, coordinateur scientifique, Thesaurus Linguae Aegyptiae, Berlin-Brandenburgische Akademie der Wissenschaften, Jägerstraße 22/23, 10117 Berlin
>
> Monsieur,
>
> [Nom de l'éditeur], éditeur francophone de l'écosystème Courant Continental, prépare RESOUT, une application éducative consacrée à l'oniromancie de l'Égypte antique, disponible en français, en anglais et en lingala. L'application comprendra une offre gratuite et des abonnements payants, ainsi que des licences pour les musées et les universités.
>
> Nous souhaitons utiliser les données suivantes du TLA : [liste précise : publications de données brutes (version), Thesauri API, jeux Hugging Face (nom et version), notice du Traumbuch du pChester Beatty III, OOJE2N5KYNAZ5HEVCBHGI233J4].
>
> Nous comprenons que ces publications de données sont diffusées sous licence CC BY-SA 4.0, qui autorise l'usage commercial, et que le site web lui-même ne permet pas l'extraction en masse. Nous n'utiliserons que les publications de données et l'API. Nous vous serions reconnaissants de bien vouloir nous confirmer par écrit :
>
> 1. que l'usage de ces données dans une application commerciale est conforme à vos conditions ;
> 2. la forme d'attribution que vous souhaitez voir affichée ;
> 3. la manière dont vous souhaitez recevoir, le cas échéant, les données modifiées ou enrichies que nous republierons sous CC BY-SA 4.0 ;
> 4. si une autre condition s'applique (par exemple une mention de la BBAW et de la Sächsische Akademie der Wissenschaften).
>
> Nous serions également heureux de vous présenter le projet et d'échanger sur une éventuelle collaboration scientifique.
>
> Veuillez agréer, Monsieur, l'expression de nos salutations distinguées.
>
> [Nom, fonction, coordonnées]

### English version

> Subject: Request for confirmation — commercial use of Thesaurus Linguae Aegyptiae data under CC BY-SA 4.0
>
> To: Dr Daniel A. Werning, Scientific Coordinator, Thesaurus Linguae Aegyptiae, Berlin-Brandenburgische Akademie der Wissenschaften, Jägerstraße 22/23, 10117 Berlin, Germany
>
> Dear Dr Werning,
>
> [Publisher name], a French-language publisher within the Courant Continental group, is developing RESOUT, an educational application on ancient Egyptian dream interpretation, available in French, English and Lingala. The application will include a free tier, paid subscriptions, and licences for museums and universities.
>
> We would like to use the following TLA data: [precise list: raw data publications (version), Thesauri API, Hugging Face datasets (name and version), the Traumbuch record of pChester Beatty III, OOJE2N5KYNAZ5HEVCBHGI233J4].
>
> We understand that these data publications are released under CC BY-SA 4.0, which permits commercial use, and that the website itself may not be harvested at scale. We will only use the data publications and the API. We would be grateful if you could confirm in writing:
>
> 1. that the use of these data in a commercial application is consistent with your terms;
> 2. the attribution wording you would like us to display;
> 3. how you would like to receive any modified or enriched data that we will republish under CC BY-SA 4.0;
> 4. whether any further condition applies (for example, credit to the BBAW and to the Sächsische Akademie der Wissenschaften).
>
> We would also be pleased to present the project to you and to discuss possible scholarly collaboration.
>
> Yours sincerely,
>
> [Name, position, contact details]

## 6.2 British Museum Images

### Version française

> Objet : Demande de devis — licence commerciale d'images (P. Chester Beatty III, EA 10683, et objets apparentés)
>
> Destinataire : British Museum Images, sales@bmimages.com
>
> Madame, Monsieur,
>
> [Nom de l'éditeur] prépare RESOUT, une application éducative payante consacrée à l'oniromancie de l'Égypte antique. Nous souhaitons obtenir une licence commerciale pour les images suivantes :
>
> - P. Chester Beatty III, EA 10683,1 et EA 10683,2 ;
> - [autres objets : EA 10070, EA 63783, 1887,0402.9, selon le besoin].
>
> Usage envisagé :
>
> - support : application mobile (iOS, Android) et site web, ainsi que [supports promotionnels, le cas échéant] ;
> - territoire : [monde entier ou liste de pays] ;
> - langues : français, anglais, lingala ;
> - durée : [durée souhaitée] ;
> - résolution et nombre d'images : [à préciser] ;
> - modèle économique : offre gratuite, abonnements payants, licences institutionnelles.
>
> Nous vous remercions de nous indiquer vos conditions, vos tarifs, la mention de crédit exigée et les éventuelles restrictions (recadrage, zoom, superposition de texte ou de translittération, usage dans des supports promotionnels).
>
> Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.
>
> [Nom, fonction, coordonnées]

### English version

> Subject: Quotation request — commercial image licence (P. Chester Beatty III, EA 10683, and related objects)
>
> To: British Museum Images, sales@bmimages.com
>
> Dear Sir or Madam,
>
> [Publisher name] is developing RESOUT, a paid educational application on ancient Egyptian dream interpretation. We would like to obtain a commercial licence for the following images:
>
> - P. Chester Beatty III, EA 10683,1 and EA 10683,2;
> - [other objects: EA 10070, EA 63783, 1887,0402.9, as needed].
>
> Intended use:
>
> - media: mobile application (iOS, Android) and website, plus [promotional material, if any];
> - territory: [worldwide or list of countries];
> - languages: French, English, Lingala;
> - term: [requested term];
> - resolution and number of images: [to be specified];
> - business model: free tier, paid subscriptions, institutional licences.
>
> Please let us know your terms, fees, the required credit line and any restrictions (cropping, zooming, overlaying text or transliteration, use in promotional material).
>
> Yours faithfully,
>
> [Name, position, contact details]

## 6.3 Polices JSesh (Serge J.-P. Thomas)

### Version française

> Objet : Demande d'autorisation — usage des glyphes JSesh dessinés par M. Serge J.-P. Thomas dans une application commerciale
>
> Destinataires : M. Serge J.-P. Thomas, par l'intermédiaire de M. Serge Rosmorduc (projet JSesh)
>
> Monsieur,
>
> [Nom de l'éditeur] prépare RESOUT, une application éducative consacrée à l'oniromancie de l'Égypte antique. Nous avons lu les conditions d'utilisation de vos polices indiquées dans le README du dépôt rosmord/jsesh. Nous comprenons qu'elles peuvent être utilisées pour des publications, y compris des bases de données et des sites web, et que vous ne souhaitez pas qu'elles servent dans d'autres traitements de texte hiéroglyphiques.
>
> RESOUT n'est pas un traitement de texte hiéroglyphique : l'application affichera des mots et des signes isolés pour illustrer les entrées du livre des rêves. Elle comprendra des abonnements payants.
>
> Nous souhaiterions savoir :
>
> 1. si vous autorisez l'affichage de vos glyphes dans cette application commerciale ;
> 2. sous quel format (police TTF, fichiers SVG) et selon quelles conditions ;
> 3. quelle mention de crédit vous souhaitez.
>
> Si vous préférez que nous n'utilisions pas vos glyphes, nous emploierons la police Noto Sans Egyptian Hieroglyphs.
>
> Veuillez agréer, Monsieur, l'expression de nos salutations distinguées.
>
> [Nom, fonction, coordonnées]

### English version

> Subject: Permission request — use of the JSesh glyphs designed by Mr Serge J.-P. Thomas in a commercial application
>
> To: Mr Serge J.-P. Thomas, via Mr Serge Rosmorduc (JSesh project)
>
> Dear Mr Thomas,
>
> [Publisher name] is developing RESOUT, an educational application on ancient Egyptian dream interpretation. We have read the terms of use of your fonts set out in the README of the rosmord/jsesh repository. We understand that they may be used for publications, including databases and websites, and that you do not wish them to be used in other hieroglyphic word processors.
>
> RESOUT is not a hieroglyphic word processor: it will display isolated words and signs to illustrate entries of the dream book. It will include paid subscriptions.
>
> We would like to know:
>
> 1. whether you allow your glyphs to be displayed in this commercial application;
> 2. in which format (TTF font, SVG files) and under which conditions;
> 3. which credit line you would like.
>
> Should you prefer that we do not use your glyphs, we will use the Noto Sans Egyptian Hieroglyphs font.
>
> Yours sincerely,
>
> [Name, position, contact details]

## 6.4 Université de Liège — corpus Ramses

### Version française

> Objet : Demande d'autorisation — usage du corpus Ramses dans une application éducative
>
> Destinataires : Équipe Ramses, Égyptologie, Université de Liège (à l'attention de MM. Stéphane Polis, Serge Rosmorduc et Jean Winand)
>
> Messieurs,
>
> [Nom de l'éditeur] prépare RESOUT, une application éducative consacrée à l'oniromancie de l'Égypte antique, disponible en français, en anglais et en lingala, avec une offre gratuite et des abonnements payants.
>
> Nous n'avons pas trouvé de licence publiée pour le corpus Ramses. Nous souhaiterions savoir s'il serait possible, et à quelles conditions, d'utiliser [préciser : annotations, textes, sous-corpus, nombre d'occurrences] pour [préciser l'usage : recherche lexicale, affichage d'exemples, vérification interne].
>
> Nous sommes prêts à respecter toute condition d'attribution et à étudier une convention de partenariat, y compris une collaboration scientifique ou pédagogique.
>
> Veuillez agréer, Messieurs, l'expression de nos salutations distinguées.
>
> [Nom, fonction, coordonnées]

### English version

> Subject: Permission request — use of the Ramses corpus in an educational application
>
> To: Ramses team, Egyptology, University of Liège (attention: Prof. Stéphane Polis, Dr Serge Rosmorduc, Prof. Jean Winand)
>
> Dear colleagues,
>
> [Publisher name] is developing RESOUT, an educational application on ancient Egyptian dream interpretation, available in French, English and Lingala, with a free tier and paid subscriptions.
>
> We could not find a published licence for the Ramses corpus. We would like to know whether, and under which conditions, we could use [specify: annotations, texts, sub-corpora, number of occurrences] for [specify the use: lexical search, display of examples, internal checking].
>
> We are ready to comply with any attribution requirement and to consider a partnership agreement, including scholarly or educational collaboration.
>
> Yours sincerely,
>
> [Name, position, contact details]

Note : les titres et prénoms des destinataires des lettres 6.4 ont été déduits des noms cités dans les fichiers (S. Polis, S. Rosmorduc, J. Winand). Ils doivent être vérifiés avant envoi.

# 7. Textes d'attribution à afficher dans l'application

Ces textes sont proposés pour un écran « Sources et licences » accessible depuis chaque interprétation et depuis les réglages. Les formes définitives dépendent des réponses aux demandes de la section 6. Les liens vers les licences doivent être cliquables.

## 7.1 Écran général

> RESOUT s'appuie sur des sources publiées par des institutions de recherche et des musées. Chaque contenu indique sa source et son statut (ATTESTÉ, HYPOTHÈSE, PARALLÈLE, TRADITION ORALE). Les données reprises sous licence libre restent soumises à leur licence d'origine, rappelée ci-dessous.

## 7.2 Textes par ressource

| ID | Texte d'attribution proposé (français) | Texte d'attribution proposé (anglais) |
|---|---|---|
| DR-001, DR-002, DR-007 | Données : Thesaurus Linguae Aegyptiae, Berlin-Brandenburgische Akademie der Wissenschaften et Sächsische Akademie der Wissenschaften zu Leipzig, [jeu de données, version]. Licence CC BY-SA 4.0 (lien). Données adaptées par RESOUT : [nature des modifications]. Les données adaptées sont disponibles sous la même licence à [adresse]. | Data: Thesaurus Linguae Aegyptiae, Berlin-Brandenburg Academy of Sciences and Humanities and Saxon Academy of Sciences in Leipzig, [dataset, version]. Licence CC BY-SA 4.0 (link). Data adapted by RESOUT: [nature of changes]. Adapted data are available under the same licence at [address]. |
| DR-002 (forme demandée par l'API) | AV Wortschatz der ägyptischen Sprache, Thesaurus Linguae Aegyptiae Thesauri API, CC BY-SA 4.0 (lien). | AV Wortschatz der ägyptischen Sprache, Thesaurus Linguae Aegyptiae Thesauri API, CC BY-SA 4.0 (link). |
| DR-003 | Conversion Unicode : API mdc2unicode du TLA (BBAW), données CC0. | Unicode conversion: TLA mdc2unicode API (BBAW), CC0 data. |
| DR-010 | Lexique : Simon D. Schweitzer, Ancient Egyptian Dictionary (AED), Zenodo 3581069, CC BY-SA 4.0 (lien). | Lexicon: Simon D. Schweitzer, Ancient Egyptian Dictionary (AED), Zenodo 3581069, CC BY-SA 4.0 (link). |
| DR-013 | Textes papyrologiques : Duke Databank of Documentary Papyri (DDbDP), Heidelberger Gesamtverzeichnis (HGV) et APIS, via Papyri.info, licence CC BY 3.0 (lien). | Papyrological texts: Duke Databank of Documentary Papyri (DDbDP), Heidelberger Gesamtverzeichnis (HGV) and APIS, via Papyri.info, licence CC BY 3.0 (link). |
| DR-020 | Données de caractères : © Unicode, Inc., Unicode License v3 (lien). | Character data: © Unicode, Inc., Unicode License v3 (link). |
| DR-021 | Texte de notice : musée du Louvre, collections.louvre.fr, Licence Ouverte Etalab, consulté le [date]. | Catalogue text: Musée du Louvre, collections.louvre.fr, Etalab Open Licence, accessed [date]. |
| DR-032 | Police Noto Sans Egyptian Hieroglyphs, © The Noto Project Authors, SIL Open Font License 1.1 (texte complet de la licence dans l'application). | Noto Sans Egyptian Hieroglyphs font, © The Noto Project Authors, SIL Open Font License 1.1 (full licence text included in the app). |
| DR-033 à DR-035 | Composants JSesh, © Serge Rosmorduc et contributeurs, licence CeCILL-C ; signs_description.xml sous CC BY ; namemdc.csv, © M.-J. Nederhof, LGPL. Le code source des fichiers JSesh modifiés est disponible à [adresse]. | JSesh components, © Serge Rosmorduc and contributors, CeCILL-C licence; signs_description.xml under CC BY; namemdc.csv, © M.-J. Nederhof, LGPL. Source code of modified JSesh files is available at [address]. |
| DR-036 (si autorisé) | Glyphes hiéroglyphiques : © Serge J.-P. Thomas, utilisés avec son autorisation [mention exacte demandée par l'auteur]. | Hieroglyphic glyphs: © Serge J.-P. Thomas, used with permission [exact credit requested by the author]. |
| DR-037 (si licence obtenue) | © The Trustees of the British Museum. [Numéro d'objet]. Image utilisée sous licence de British Museum Images. [Mention exacte fixée par le contrat.] | © The Trustees of the British Museum. [Object number]. Image used under licence from British Museum Images. [Exact credit set by the contract.] |
| DR-040 à DR-043 | The Metropolitan Museum of Art, [titre de l'objet], [numéro d'inventaire]. Image Open Access, domaine public (CC0). | The Metropolitan Museum of Art, [object title], [accession number]. Open Access image, public domain (CC0). |
| DR-045 | Stèle du Songe de Thoutmosis IV, d'après C. R. Lepsius, Denkmäler aus Aegypten und Aethiopien, 1849. Domaine public. Fichier Wikimedia Commons « Giseh Traumstele (Lepsius) 01.jpg ». | Dream Stela of Thutmose IV, after C. R. Lepsius, Denkmäler aus Aegypten und Aethiopien, 1849. Public domain. Wikimedia Commons file "Giseh Traumstele (Lepsius) 01.jpg". |
| DR-046 (si utilisé) | Photo : Chanel Wheeler, « Great Sphinx with Stelae », CC BY-SA 2.0 (lien), via Wikimedia Commons. | Photo: Chanel Wheeler, "Great Sphinx with Stelae", CC BY-SA 2.0 (link), via Wikimedia Commons. |
| DR-047 | Stèle de Bentresh, musée du Louvre (C 284). Photo : Janmad, CC BY 3.0 (lien), via Wikimedia Commons. La datation de la stèle est discutée. | Bentresh Stela, Musée du Louvre (C 284). Photo: Janmad, CC BY 3.0 (link), via Wikimedia Commons. The dating of the stela is debated. |
| Traductions anciennes (Budge, Krauss, Griffith) | Traduction de [auteur] ([année]), domaine public. Cette traduction ancienne ne reflète pas l'état actuel de la recherche. | Translation by [author] ([year]), public domain. This early translation does not reflect current scholarship. |

## 7.3 Mention sur les références protégées

> Certaines informations s'appuient sur des publications protégées par le droit d'auteur (notamment A. H. Gardiner, Hieratic Papyri in the British Museum, Third Series, 1935 ; A. Volten, Demotische Traumdeutung, 1942 ; K. Szpakowska, Behind Closed Eyes, 2003). Ces ouvrages sont cités comme références ; leur texte n'est pas reproduit.

# 8. Journal des révisions

| Version | Date | Auteur | Modification |
|---|---|---|---|
| 0.1 | 30 novembre 2026 | À compléter | Création du registre à partir de RES-000 (passes 1 et 2) et de la synthèse des droits |

*Version 0.1 — proposition, sans valeur d'avis juridique ou financier. La règle « vie de l'auteur + 70 ans » est une approximation : un avis juridique est nécessaire.*
