# Volet V3. Cartographie préliminaire du site de l'unité de valorisation des déchets (Maluku)

Version de travail établie le 17 décembre 2026 sur sources ouvertes uniquement. Aucune visite de terrain, aucune donnée de la SNEL ni du CSSPEVK n'a encore été obtenue directement.

## Localisation et périmètre de Kinshasa Kia Mona (ce qui est public)

Toutes les sources consultées situent le projet dans la commune de Maluku, à l'est de Kinshasa, « au pied des plateaux de Batéké ». Le lancement présidentiel du 22 décembre 2025 a eu lieu à la cité de Menkao (ACP). AllAfrica place le site « au-delà de 60 km » du centre-ville.

La superficie varie selon les sources, sans qu'aucune ne les réconcilie :
- 43 300 ha (430 km²) sur le site du CSSPEVK, avec la répartition suivante : 19 511 ha d'aménagement urbain, 9 200 ha de zones industrielles, 8 660 ha de zone agricole, 3 000 ha de ceinture verte, 1 000 ha de base logistique et 1 852 ha de marina. Ce même site cite aussi une « superficie disponible » de 7 948 km², qui correspond à la surface de toute la commune de Maluku ;
- « plus de 43 000 ha » déclarés d'utilité publique par un arrêté du ministère des Affaires foncières du 20 avril 2026. Selon Mediacongo (14 mai 2026), l'arrêté vise des villages des groupements de Nguma et de Kingakati, sans les nommer ni en donner le numéro ;
- 48 600 ha selon une communication de septembre 2024 (actualite.cd) ;
- une première phase industrielle sino-congolaise de 7 500 ha (75 km²). La dépêche ACP écrit « 700 500 hectares », ce qui est manifestement une erreur de transcription.

**Constat principal :** aucune carte, aucune coordonnée et aucune description des limites du périmètre n'est publiée. Le site du CSSPEVK ne montre ni carte ni article sur le protocole VIPRO ; seuls deux titres de vidéos (4 et 13 novembre 2026) l'évoquent. La présélection devra donc s'appuyer sur le plan de masse officiel, à demander au CSSPEVK au titre de l'arrêté du 20 avril 2026. Tant qu'on ne l'a pas, les sites candidats ne peuvent être positionnés que par rapport à des repères publics : Menkao, Kingakati, RN1, poste de Maluku.

## Réseau électrique, routes, eau et contraintes (constats, chacun avec sa source)

**Électricité.** Le bulletin SNEL relayé par l'ACP (semaine du 20 au 26 octobre 2025) mentionne :
- un poste haute tension à Maluku, équipé de deux transformateurs 220/30/6,6 kV de 75 MVA chacun ;
- la remise en service des lignes Kimwenza-Maluku et Kimbanseke-Maluku ;
- un câble 30 kV reliant ce poste à la sous-station État1.

Le gestionnaire du réseau est la SNEL. En avril 2025, un vol de câble moyenne tension à Maluku a privé de courant le quartier Mangengenge (bulletin SNEL, ACP). Ce fait signale un risque de vandalisme.

**Routes.** La RN1 traverse la commune d'ouest en est, selon OpenStreetMap ; sa destination finale n'a pas été vérifiée dans une source officielle. La Banque africaine de développement a financé la reconstruction du tronçon N'sele-Lufimi. En septembre 2026, des travaux étaient encore en cours sur la RN1 à N'Djili (AllAfrica).

**Zone économique.** La ZES pilote de Maluku a été créée par décret en 2012. Sa superficie est donnée à 880 ou 885 ha selon les dépêches ACP, dont 244 ha en première phase. Une première usine de carreaux y a été inaugurée en 2023. Aucune source ne décrit un port public à Maluku ; OpenStreetMap n'y signale qu'un « Port de bois ».

**Déchets.** Le centre d'enfouissement technique de Mpasa se trouve dans la commune de N'sele, quartier Mubanse. Il a été construit en 2010 avec des fonds européens, et un mémoire de 2019 lui attribue 130 ha. La ville l'a récupéré en décembre 2024. Il est en partie envahi par des constructions (ACP, 2024 ; Foxtime).

La production de déchets de Kinshasa est estimée entre 12 000 t/j (Banque mondiale, mai 2026) et 30 000 t/j (actualite.cd, décembre 2024). ONU-Habitat estime le taux de collecte à 25 %.

**Aires protégées.** Bombo-Lumene existe sous deux statuts :
- un domaine de chasse créé en 1968, de 250 734 ha selon le WWF ;
- une réserve créée en 1976, de 107 252 ha.

L'ensemble se situe sur le plateau des Batéké, à 650 à 700 m d'altitude (BirdLife, WWF, travaux universitaires). La superficie officielle reste à confirmer auprès de l'ICCN.

**Érosion et inondation.** Les études de l'Université de Liège et d'autres travaux attribuent l'essentiel des ravines kinoises à l'urbanisation et aux routes, sur des versants sableux. Aucune étude spécifique à Maluku n'a été trouvée. Les berges du fleuve Congo et du Pool Malebo, ainsi que les vallées de la N'sele, de la Lufimi et de la Bombo, restent à traiter comme zones potentiellement inondables jusqu'à preuve du contraire.

## Résultats de l'extraction OpenStreetMap (tableaux chiffrés, fichiers produits)

L'extraction date du 17 décembre 2026, entre 11 h 12 et 11 h 18 UTC (horodatage de la base). L'emprise va de 5,05° S à 3,90° S et de 15,30° E à 16,55° E. Elle a été élargie après qu'on a constaté que la limite OSM de Maluku s'étend de 5,03° S à 3,93° S et de 15,51° E à 16,53° E.

Le polygone OSM de Maluku mesure environ 8 644 km², contre 7 949 km² dans les sources publiées. Cet écart montre que les limites OSM sont approximatives. Les données OSM sont contributives, sans doute incomplètes en zone rurale, et non validées par la SNEL ni par l'administration. Le premier serveur interrogé a coupé la connexion ; l'extraction a été faite sur un miroir public de la même base.

**Postes électriques (18 objets dans l'emprise)**

| Nom (OSM) | Tension | Position approx. (lat, lon) | Commune |
|---|---|---|---|
| Poste 220kV de Maluku | 220 kV | -4,0916 ; 15,5330 | Maluku |
| Poste 220kV de Kimbanseke | 220 kV | -4,4528 ; 15,4173 | hors Maluku |
| Poste 220kV de Kimwenza | 220 kV | -4,4680 ; 15,3394 | hors Maluku |
| Poste 220kV de Liminga | 220 kV | -4,3636 ; 15,3549 | hors Maluku |
| Poste 220kV de Funa | 220 kV | -4,3327 ; 15,3245 | hors Maluku |

Les autres objets sont des cabines de distribution sans tension renseignée, ou des postes hors de la RDC. Le poste de Maluku est le seul poste de transport cartographié dans la commune.

**Lignes (longueurs géodésiques, en km)**

| Ligne (nom OSM) | Tension | Dans l'emprise | Dans Maluku |
|---|---|---|---|
| 220kV Maluku - Bandundu (SNEL) | 220 kV | 133,2 | 98,4 |
| 220kV Kimwenza - Maluku (SNEL) | 220 kV | 68,8 | 21,3 |
| Autres lignes 220 kV (vers Inga, Liminga, Lingwala, Kwilu, Kimbanseke, sans nom) | 220 kV | 69,9 | 0,0 |
| HVDC Inga - Kolwezi | 500 kV continu | 290,8 | 147,6 |
| Lignes 30 kV sans nom | 30 kV | 17,7 | 12,8 |
| Lignes sans tension renseignée | ? | 46,9 | 27,0 |

Aucune ligne nommée Kimbanseke-Maluku n'apparaît dans OSM, alors que la SNEL en mentionne une. La liaison à courant continu Inga-Kolwezi ne permet pas de raccordement sans station de conversion. Elle constitue une servitude, pas un point d'injection.

**Production.** Dans l'emprise, 106 panneaux ou groupes solaires sont cartographiés, tous en ville et aucun dans Maluku. On compte aussi 13 groupes de biogaz « redigesco » ou « redigestor » et une éolienne isolée. Aucune centrale n'est cartographiée dans Maluku.

**Routes principales (km)**

| Catégorie OSM | Référence dans Maluku | Revêtement | Dans l'emprise | Dans Maluku |
|---|---|---|---|---|
| trunk | RN1 | asphalte | 311,8 | 108,3 |
| primary | RN17 | terre | 115,0 | 46,6 |
| secondary | RN43 | asphalte | 71,3 | 21,2 |

**Aires protégées OSM (surfaces calculées sur la géométrie OSM)**

| Nom | Surface totale | Dans Maluku |
|---|---|---|
| Domaine de Bombo-Lumene | 167 875 ha | 167 875 ha |
| Réserve de Bombo-Lumene | 97 079 ha | 85 751 ha |
| Parc de la Vallée de la N'sele (privé) | 10 247 ha | 10 241 ha |
| Réserve forestière de Mai-Mpili | 147 279 ha | 0 ha |

Ces surfaces OSM diffèrent des chiffres du WWF. La base mondiale des aires protégées fera foi.

**Eau et autres repères.** Dans Maluku, OSM compte 909 km de rivières et 254 km de ruisseaux, dont la N'sele, la Lufimi, la Bombo, la Lumene, la Mai-Ndombe et la Mbali. On y trouve aussi la ZES de Maluku (-4,092 ; 15,529), contiguë au poste 220 kV, et un aérodrome sans nom (-4,071 ; 15,543) à environ 2,6 km du poste. Aucune décharge n'est cartographiée : le CET de Mpasa est absent d'OSM.

**Distances routières.** Elles sont calculées par un moteur de routage libre sur le graphe OSM, avec des temps à vide qui sous-estiment fortement les temps réels à Kinshasa.

| Origine | Maluku (localité) | Poste 220 kV Maluku | Menkao | Kingakati | Dumi |
|---|---|---|---|---|---|
| Gombe | 77 km | 71 km | 69 km | 90 km | 123 km |
| Limete | 67 km | 62 km | 59 km | 80 km | 114 km |
| Masina | 61 km | 55 km | 52 km | 74 km | 107 km |
| Kimbanseke | 62 km | 56 km | 54 km | 75 km | 108 km |
| N'djili | 62 km | 57 km | 54 km | 76 km | 109 km |
| Mpasa I (près du CET) | 50 km | 44 km | 42 km | 63 km | 96 km |

**Fichiers produits** dans `/tmp/claude-0/s/913790163422/scratchpad/sources/gis/` :
- une couche GeoJSON par thème (`power_lines`, `power_substations`, `power_plants`, `roads_main`, `waterways`, `water_areas`, `protected_areas`, `landfill_industrial`, `admin_boundaries`, `ports_aero`, `places`), avec les réponses brutes en `.raw.json` ;
- `osm_summary.txt` (résumé chiffré) et `osrm_table.json` (distances routières) ;
- `_extraction_meta*.json` (dates et statuts des requêtes) ;
- `carte_maluku_osm.png` (carte avec légende et mention « © contributeurs OpenStreetMap, ODbL »).

## Premiers critères d'exclusion et pistes pour la présélection des sites

**Exclusions proposées, à valider avec le CSSPEVK et la SNEL :**
1. Les aires protégées de Bombo-Lumene, du parc de la vallée de la N'sele et de Mai-Mpili, plus une zone tampon d'au moins 1 km. Réunies, ces aires couvrent 263 867 ha, soit environ 30 % du polygone OSM de Maluku, surtout au sud.
2. Les lits majeurs et berges du fleuve Congo et du Pool Malebo, ainsi que les fonds de vallée, jusqu'à une cartographie des crues.
3. Les versants à forte pente et les rebords du plateau exposés au ravinement, avec un seuil de pente à fixer sur le MNT.
4. Les couloirs des lignes 220 kV et de la liaison continue à 500 kV, selon les servitudes SNEL.
5. Les abords de l'aérodrome de Maluku : risque de péril animalier lié aux déchets et hauteur de cheminée.
6. Les zones résidentielles du plan de masse, avec une distance minimale aux habitations à définir.
7. Les terrains déjà affectés : ZES, cité industrielle, marina.

**Pistes de zones de recherche, sans coordonnées de sites à ce stade :**
- un pôle « ZES / poste de Maluku », à moins de 5 km du seul poste 220 kV de la commune, en vérifiant la marge disponible sur les 2 × 75 MVA ;
- le corridor de la RN1 entre Kimpoko et Menkao, où la RN1 et la ligne Maluku-Bandundu se rapprochent ;
- le corridor de la RN1 vers Dumi, le long de la même ligne. Il faudrait y créer un piquage ou un nouveau poste, ce qui suppose une étude SNEL ;
- le secteur de Kingakati, cité dans l'arrêté, mais distant de toute ligne cartographiée ;
- les terrains de la zone industrielle de 9 200 ha du plan CSSPEVK, dès que le plan sera disponible.

L'analyse multicritère pondérera ensuite la distance de transport depuis les communes productrices, la distance au poste, l'accès par route asphaltée, la topographie et l'éloignement des habitations. Elle devra retenir au moins huit sites.

## Jeux de données ouverts à utiliser ensuite

| Thème | Jeu de données | Accès |
|---|---|---|
| Relief | Copernicus DEM GLO-30 | https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM et https://registry.opendata.aws/copernicus-dem/ |
| Relief (secours) | SRTM GL1 v003 | https://lpdaac.usgs.gov/products/srtmgl1v003/ (accès non vérifié dans cette session) |
| Occupation du sol | ESA WorldCover 10 m | https://esa-worldcover.org/en |
| Eaux de surface | JRC Global Surface Water | https://global-surface-water.appspot.com/ |
| Inondation | JRC, cartes mondiales d'aléa inondation | https://data.jrc.ec.europa.eu/collection/id-0054 |
| Inondations observées | Global Flood Database | https://global-flood-database.cloudtostreet.ai/ |
| Aires protégées | WDPA / Protected Planet (RDC) | https://www.protectedplanet.net/country/COD |
| Population | WorldPop | https://www.worldpop.org/ |
| Bâti et population | GHSL | https://human-settlement.emergency.copernicus.eu/ |
| Limites administratives | COD-AB, HDX | https://data.humdata.org/dataset/cod-ab-cod |
| Couvert forestier | Global Forest Watch | https://www.globalforestwatch.org/ |
| Données OSM complètes | Extrait Geofabrik RDC | https://download.geofabrik.de/africa/congo-democratic-republic.html (accès non vérifié dans cette session) |

## Sources (liste des URL consultées)

- https://csspevk.cd/
- https://acp.cd/nation/le-president-tshisekedi-lance-la-construction-dune-ville-moderne-dans-lest-de-kinshasa/
- https://fr.allafrica.com/stories/202512230453.html
- https://www.mediacongo.net/article-actualite-163655_kinshasa_l_etat_recupere_plus_de_43_000_hectares_a_maluku_kingakati_desormais_dans_le_nouveau_plan_urbain.html
- https://actualite.cd/2024/09/23/extension-de-la-ville-de-kinshasa-daniel-bumba-visite-le-site-choisi-pour-lexecution-des
- https://acp.cd/business/snel-hebdo-la-semaine-du-20-au-26-octobre-2025/
- https://acp.cd/economie/demarrage-des-travaux-de-la-zone-economique-speciale-de-maluku/
- https://acp.cd/nation/zone-economique-speciale-de-maluku-une-premiere-usine-de-production-synonyme-dindependance-economique/
- https://fr.allafrica.com/stories/202511050364.html
- https://fr.allafrica.com/stories/201905290849.html
- https://fr.allafrica.com/stories/202609040547.html
- https://www.wwf.de/fileadmin/fm-wwf/Publikationen-PDF/Afrika/WWF-Parap-Poster-French.pdf
- https://datazone.birdlife.org/site/factsheet/bombo-lumene-game-reserve-iba-congo-the-democratic-republic-of-the
- https://orbi.uliege.be/handle/2268/115485
- https://acp.cd/economie/affaires-foncieres-un-centre-denfouissement-de-mpasa-envahi-par-les-constructions-anarchiques/
- https://foxtime.cd/evacuation-des-dechets-a-kinshasa-le-centre-denfouissement-technique-de-mpasa-officiellement-restitue-a-la-ville
- https://www.memoireonline.com/10/13/7577/m_La-gestion-des-decharges--Kinshasa-et-l-amenagement-durable-de-l-espace-urbain46.html
- https://www.worldbank.org/en/news/feature/2026/05/07/kinshasa-urban-transformation-and-jobs-program-democratic-republic-of-congo-drc-interview-with-hyunji-lee
- https://actualite.cd/2024/12/09/kinshasa-30-000-tonnes-de-dechets-produits-par-jour-un-cout-quotidien-de-900-000-dollars
- https://unhabitat.org/sites/default/files/2022/07/kinshasa_fr.pdf
- https://en.wikipedia.org/wiki/Maluku,_Kinshasa
- https://maps.mail.ru/osm/tools/overpass/api/interpreter (miroir Overpass ; overpass-api.de a coupé la connexion)
- https://router.project-osrm.org/ (distances routières sur graphe OSM)
