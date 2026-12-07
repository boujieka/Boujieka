# BANA, Les Lettres aux Ancêtres : casting des voix professionnelles (proposition V0.1)

Écoutez `BANA_Casting_Voix_Apercus.mp3`, qui enchaîne les 12 extraits dans l'ordre ci-dessous
(1,2 s de silence entre chaque). Ce sont les échantillons publics fournis par chaque voix de la
bibliothèque vocale accessible via Runway (catalogue ElevenLabs). Ils ne lisent pas encore notre texte.
La langue des extraits n'a pas été vérifiée une à une : certains peuvent être en anglais.

| Rôle | Option A | Option B | Pourquoi |
|---|---|---|---|
| Narrateur (cartouches, légendes) | Bass, chaude et grave, « storytelling » (wQjKP9DkO6pDLKdaqFn6) | Tony, léger accent africain, ton d'animateur (M4ZqLOXSFqxSkn9RDxFO) | Voix d'accroche : capter dès les 3 premières secondes |
| Amani, 16 ans, narratrice | Morgane, douce et très expressive (ZYOBieLaunTiQrTrvNQq) | Aquilas, jeune voix africaine (cYITNPiqwVi5OklXGv3H) ; sa fiche se dit « unnatural, unclear », à écouter avant de choisir | Porte l'émotion de l'album |
| Néo, 19 ans | Ali Alioum, jeune, énergique, accent africain (0A3E10Jixa9t7sGTSjr7) | Amadou, net et urbain (8R6pzcy1HIr4WcoApmzw) | Méthodique mais vivant |
| Dr Mariam, égyptologue | Fatou, chaleureuse, accent africain (Vza9yt3uSx3RXnRx6YfI) | Anna, voix de livre audio (PSVUmed8NvS8aUA3d5oO) | Explique sans confisquer |
| Tante Naya, dépositaire | Grandma Clo, aînée, tendre (EMuO6fFLrXKOryHzij6K) | Valy, comédienne de théâtre (JgQlYGzpXIS8wtMbmdFv) | Gravité, transmission |
| Lecteur des citations et sources | Frederic Nyobe, autoritaire et clair (kAaAVwPabSvpW2dL3FGu) | Bakumba, grave, accent sénégalais (cEjGxRhK5rId1bacJPJr) | Distinguer la voix des documents |

Point d'attention : la bible situe la famille à Bangangté (Cameroun). Aucune voix de la bibliothèque
n'est étiquetée « camerounaise » : les accents africains proposés sont décrits comme sénégalais,
ivoiriens, togolais ou « ouest-africains ». Pour l'authenticité, des comédiens camerounais restent
la meilleure option.

## Coût estimé (tarifs affichés par Runway le 7 décembre 2026)
- Texte à dire : environ 19 000 caractères pour les 7 épisodes rendus, environ 26 400 pour l'album complet.
- Modèle `eleven_v4` : 5 crédits pour 1 000 caractères, arrondi au supérieur avec un minimum de 1 crédit
  par appel. Avec environ 700 répliques générées une par une, il faut compter de 700 à 800 crédits,
  à cause du minimum par appel. En groupant les répliques par case (dialogue), on descend à environ 150 à 300 crédits.
- Le plus petit pack de recharge Runway est de 1 000 crédits pour 10 USD. Votre compte en a 0 aujourd'hui.

## Ce qui est déjà prêt
`bd/video/motion/render.py` gère deux moteurs (`TTS_ENGINE=piper` ou `chatterbox`). Une fois les crédits
disponibles, il reste à ajouter le moteur « voix pro » et à relancer le rendu des épisodes.
