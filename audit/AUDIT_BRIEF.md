# BRIEF D'AUDIT DES CITATIONS · Bible V2.0 « BANA ! Les Deux Serpents de l'Éternité »

Tu es AUDITEUR, pas rédacteur. Ta tâche : vérifier, contre les sources, chaque affirmation sourcée d'une tranche de la bible V2.0, et produire un RAPPORT. Tu NE modifies PAS le texte de la bible.

## Ce qu'il faut auditer
Dans ton fichier de tranche, relève TOUTES les affirmations qui renvoient à une source : codes [T] (traductions), [H] (hypothèses attribuées à un chercheur), [D] et [E] accompagnés d'une référence, citations entre guillemets attribuées à un auteur, translittérations, numéros de page, numéros de planche ou de figure de publications, numéros d'objet (Carter, Caire, CG), dates précises, noms de chercheurs avec leur position. Les dialogues de fiction [F] sans contenu factuel ne s'auditent pas.

## Sources de contrôle (toutes locales, lis-les avec grep et sed)
- /tmp/claude-0/s/576456570884/scratchpad/d/darnell.md : Darnell 2004 (OBO 198), OCR lisible jusqu'à la p. 81 environ. Les numéros de page apparaissent dans le texte OCR : repère-les autour du passage.
- /tmp/claude-0/s/576456570884/scratchpad/nb/nb.txt : Darnell & Manassa Darnell 2018, The Ancient Egyptian Netherworld Books (WAW 39), texte intégral ; chapitre 7 « Books of the Solar-Osirian Unity », p. 523 à 553 ; PDF : /tmp/claude-0/s/576456570884/scratchpad/nb/nb.pdf (pdftotext -f N -l N -layout pour une page précise ; décalage page PDF / page imprimée à déterminer toi-même).
- /tmp/claude-0/s/576456570884/scratchpad/dl/morsi.txt : thèse de Morsi (Liverpool, 2019).
- /tmp/claude-0/s/576456570884/scratchpad/d/shetayt.md : Zago 2021, « Once Again on Shetayt ».
- /tmp/claude-0/s/576456570884/scratchpad/dl/carter/ et /tmp/claude-0/s/576456570884/scratchpad/dl/web/ : textes de Carter et pages web déjà téléchargés par l'équipe (liste le contenu).
- Pour une source web citée (Griffith Institute, eScholarship, ORAEC, ARCE, Wikipédia, etc.), tu peux rouvrir la page avec WebFetch ou WebSearch (charge-les avec ToolSearch « select:WebSearch,WebFetch »). N'utilise pas les outils Firecrawl.

## Verdicts (un seul par affirmation)
- CONFORME : la source dit bien cela à l'endroit indiqué (page juste ou à ±1 page).
- PAGE FAUSSE : le contenu est juste mais la page ou la référence est erronée (donne la bonne).
- INEXACTE : la source dit autre chose, ou la traduction / translittération déforme le texte, ou une hypothèse est attribuée au mauvais chercheur, ou une hypothèse est présentée comme un fait.
- SURINTERPRÉTATION : la source est réelle mais la bible en tire plus qu'elle ne dit.
- INTROUVABLE : tu as cherché sérieusement dans la source indiquée et l'affirmation n'y est pas.
- NON VÉRIFIABLE ICI : la source citée n'est pas disponible localement ni en ligne (ex. Darnell 2004 au-delà de la p. 81, Piankoff & Rambova 1955, Quack 2005, Hornung 1983).
Ne donne jamais CONFORME par défaut. Si tu n'as pas trouvé le passage, ce n'est pas conforme.

## Format du rapport (Markdown, en français, sans tirets cadratins ni demi-cadratins)
1. En tête : `## Audit : <tranche> (planches a à b)` puis un bilan chiffré (nombre d'affirmations auditées par verdict).
2. Section « Problèmes à corriger » : un tableau `| Pl. | Affirmation (extrait court) | Source citée | Verdict | Ce que dit réellement la source (citation courte, avec page) | Correction proposée |`, pour TOUT ce qui n'est pas CONFORME ni NON VÉRIFIABLE ICI. Classe du plus grave au moins grave.
3. Section « Non vérifiable ici » : liste compacte (planche, affirmation, source manquante).
4. Section « Conformes » : liste compacte (planche, affirmation, source, page vérifiée).
5. Section « Incohérences internes repérées » : contradictions dans ta tranche (même nom translittéré de deux façons, numérotation de scènes 2004 / 2018 mélangée, etc.). Note : la numérotation 2018 diffère de 2004 : face 1, scènes 3 et 4 inversées ; face 2, scène 2018 n° 9+k = scène 2004 n° k.

Sois exhaustif et précis. Écris le rapport dans le fichier indiqué par ta mission. Ta réponse finale : bilan chiffré et les 5 problèmes les plus graves (≤ 200 mots).
