# Consigne : relecture critique des planches BD du tome IV (« Dieux guérisseurs et Maîtres des venins »)

Les planches sont des images PNG dans /tmp/claude-0/s/605939224466/scratchpad/kdp/src/ (fichiers P01.png … P42.png, S2.png = page d'ouverture de la séquence 2, couverture.png). Elles ont été produites par un générateur d'images à partir de la bible de scénario /tmp/claude-0/s/605939224466/scratchpad/scen2/scenario_v15.md (sections « ## Planche N. … » ; la séquence 2 commence par « # Séquence 2. Reconnaître le serpent »). Le générateur a introduit des fautes. Ta mission : les relever TOUTES sur les pages qui te sont confiées, pour qu'on les corrige par retouche du texte.

Ouvre chaque image avec l'outil Read (regarde-la en entier, puis relis attentivement chaque bulle, cartouche, encadré, note, titre, en-tête, folio). Compare avec la planche correspondante de la bible.

Relève :
1. Fautes de français, lettres parasites, mots tronqués ou déformés, doublons (« àà »), mots collés, caractères étranges.
2. Tirets cadratins « — » ou demi-cadratins « – » (interdits par la charte) : propose une ponctuation de remplacement.
3. Erreurs de fond : citation ou référence (§, source, auteur) différente de la bible ; information contredisant la bible ou une autre planche (couleur du serpent, nombre de marques, divinité, durée) ; anachronisme dans la bouche des personnages antiques (« papyrus de Brooklyn », « paragraphe 23 ») ; indice de certitude (✓ ~ ?) contraire à la bible ; marque de travail laissée (« [nom … à fixer] ») ; renvois « Planche 3 » dans un encadré qui veulent dire « Case 3 ».
4. Erreurs d'image (ce qu'on ne peut pas corriger par du texte) : à signaler seulement, en une phrase.
Ignore le numéro de folio en bas à droite (il sera refait) et l'en-tête « Séquence 2. Reconnaître de serpent » (déjà connu : « de » → « le »).

Sortie : écris le fichier TSV demandé (tabulations ; pas de « | » ; pas de retour à la ligne dans un champ ; n'utilise toi-même aucun tiret cadratin ni demi-cadratin), en-tête puis une ligne par erreur, colonnes :
1. `page` (ex. P12) ; 2. `zone` (ex. « case 4, cartouche PAPYRUS », « encadré, Questions », « notes, puce 2 », « titre de planche », « intention ») ; 3. `texte_imprime` : la portion fautive recopiée EXACTEMENT comme imprimée, avec assez de mots autour pour être unique sur la page (5 à 12 mots ; mêmes majuscules, mêmes guillemets) ; 4. `correction` : le texte de remplacement de cette même portion, de longueur voisine (une retouche doit tenir dans la même place ; si la bonne correction est beaucoup plus longue, raccourcis la formulation) ; 5. `type` (typo, tiret, fond, anachronisme, marque, renvoi, image) ; 6. `justification` (référence bible ou raison, courte).
Pour le type « image », mets « (image) » en colonne 3 et la recommandation en colonne 4.

Sois exhaustif mais n'invente pas d'erreur : en cas de doute sur une lecture, regarde de plus près. Vérifie le fichier par script (6 champs par ligne, ni « | » ni « — » ni « – » sauf dans la colonne 3 si le texte imprimé en contient). Réponds en deux phrases : nombre d'erreurs par type et les plus graves.
