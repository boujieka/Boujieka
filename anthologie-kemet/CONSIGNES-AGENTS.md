# Consignes communes aux agents de lecture des sources

Projet : anthologie documentaire des prières, hymnes et noms divins de l'Égypte antique
(« Les Voix des Dieux »). Exigence absolue : exactitude. Rédaction en français.

## Règles
1. Lire réellement chaque source en ligne (pages de musées, UCL Digital Egypt, Attalus,
   Museo Egizio TPOP, Thesaurus Linguae Aegyptiae, Met, British Museum, Louvre, Harvard CSWR,
   SAE Leipzig, articles en libre accès). Utiliser WebFetch, ou les outils Firecrawl
   (mcp__Firecrawl__firecrawl_search, mcp__Firecrawl__firecrawl_scrape) si WebFetch échoue.
2. Ne jamais inventer : ni référence, ni numéro d'inventaire, ni date, ni citation, ni URL.
   Tout ce qui n'a pas été lu sur une page consultée est marqué **NON VÉRIFIÉ**.
3. Droits d'auteur : les textes antiques sont libres, mais les traductions modernes ne le sont
   pas forcément. Ne recopiez pas de traductions modernes au-delà de courtes citations
   (une à quatre lignes, entre guillemets, avec la source). Les translittérations peuvent être
   reprises par courts passages. Proposez ensuite VOTRE propre traduction française, indiquée
   « Traduction de travail (à valider par un égyptologue) ».
4. Pour chaque source, signaler toute contradiction avec les deux notes de recherche
   antérieures (résumées ci-dessous) ou entre sources en ligne.
5. Écrire le résultat dans le fichier indiqué dans votre mission (Write), en Markdown,
   une fiche par source, puis un court bilan final.
6. Ne pas faire de git commit. Ne rien écrire hors de votre fichier.

## Modèle de fiche (une par source)

```
### [CODE] Titre de la source
- Support / numéro d'inventaire :
- Conservation :
- Datation (manuscrit / composition) :
- Provenance :
- Écriture / langue :
- Divinités concernées :
- Type : hymne | prière personnelle | liturgie de temple | texte funéraire | formule magico-médicale | divination | autre
- Fonction / contexte d'usage :
- Contenu (résumé fidèle) :
- Passages clés : translittération (si disponible) + courte citation de la traduction publiée
  (avec source) + traduction de travail en français
- Thème du nom (rn) : présent / absent, en quoi
- Statut : ATTESTÉ | RECONSTITUÉ | INCERTAIN
- Droits : statut de la traduction consultée (ex. « Copyright UCL, all rights reserved »)
- URL réellement consultées :
- Points NON VÉRIFIÉS :
- Corrections par rapport aux notes antérieures :
```

## Affirmations des notes antérieures à contrôler (extraits)
- Turin Cat. 1993, rt 2.11–5.5, XXe dyn. (déjà vérifié) ; Chester Beatty XI.
- Papyrus de Nu BM EA 10477, Livre des morts ch. 156 (déjà vérifié via UCL).
- Papyrus de Hepres « UC 71000 » ch. 112 et 151 (NON VÉRIFIÉ, incohérent).
- Louvre E 5353 (formules impliquant Anubis), Turin Cat. 2117 (glorification d'Osiris),
  hymnes de Khonsou-Thot « à Philae » (NON VÉRIFIÉS).
- Berlin 3008 daté « IIe s. av. J.-C. » (Attalus) vs « ptolémaïque » (Getty).
- Cleveland CMA 1914.723 (ou 14.723), décret de Khonsou ; Bohleke, JEA 83 (1997) 155–167.
- Leiden I 350 : hymne 300 (Amon/Râ/Ptah) ; chapitre 200 (nom d'Amon mortel à prononcer ?).
- Papyrus de Londres-Leyde col. III l. 4 ; « verso XVIII ».
- PGM XIII = P. Leiden I/J 395 ; nom « égyptien » Aldabaeim (grec) vs Aldamaeim.
