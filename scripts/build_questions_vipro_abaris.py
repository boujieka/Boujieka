"""Questionnaire client : questions à soumettre à VIPRO S.A, au gabarit Abaris.

Le document reprend le gabarit du rapport de démarrage L0 V1.1 aux couleurs
d'Abaris Advisors (styles, en-tête, logo, tableaux) et remplace son contenu.

Usage : python3 scripts/build_questions_vipro_abaris.py <gabarit.docx> <sortie.docx>
"""
import copy
import sys

import docx
from docx.oxml.ns import qn

TPL, OUT = sys.argv[1], sys.argv[2]
d = docx.Document(TPL)
body = d.element.body

# Prototypes pris dans le gabarit avant de vider le corps
P_META = copy.deepcopy(d.tables[0]._tbl)     # 2 colonnes
P_GRID = copy.deepcopy(d.tables[1]._tbl)     # 4 colonnes
P_CALL = copy.deepcopy(d.tables[3]._tbl)     # encadré d'une cellule
sect = body[-1] if body[-1].tag == qn('w:sectPr') else None
for el in list(body):
    if el is not sect:
        body.remove(el)


def para(text, style='Normal', bold_lead=None):
    p = d.add_paragraph(style=style)
    if bold_lead:
        r = p.add_run(bold_lead)
        r.bold = True
    if text:
        p.add_run(text)
    return p


def _set_cell(tc, text, bold=None):
    ps = tc.findall(qn('w:p'))
    p = ps[0]
    for extra in ps[1:]:
        tc.remove(extra)
    runs = p.findall(qn('w:r'))
    rpr = copy.deepcopy(runs[0].find(qn('w:rPr'))) if runs and runs[0].find(qn('w:rPr')) is not None else None
    for r in runs:
        p.remove(r)
    for h in p.findall(qn('w:hyperlink')):
        p.remove(h)
    r = p.makeelement(qn('w:r'), {})
    if rpr is not None:
        r.append(rpr)
    if bold is not None:
        rp = r.find(qn('w:rPr'))
        if rp is None:
            rp = r.makeelement(qn('w:rPr'), {})
            r.insert(0, rp)
        for b in rp.findall(qn('w:b')) + rp.findall(qn('w:bCs')):
            rp.remove(b)
        if bold:
            rp.insert(0, rp.makeelement(qn('w:b'), {}))
    t = r.makeelement(qn('w:t'), {qn('xml:space'): 'preserve'})
    t.text = text
    r.append(t)
    p.append(r)


def table(proto, header, rows, widths=None, bold_first=True):
    tbl = copy.deepcopy(proto)
    trs = tbl.findall(qn('w:tr'))
    head, model = trs[0], trs[1]
    for tr in trs[1:]:
        tbl.remove(tr)
    if header is not None:
        for tc, txt in zip(head.findall(qn('w:tc')), header):
            _set_cell(tc, txt)
    else:
        tbl.remove(head)
    for row in rows:
        tr = copy.deepcopy(model)
        for j, (tc, txt) in enumerate(zip(tr.findall(qn('w:tc')), row)):
            _set_cell(tc, txt, bold=(j == 0) if bold_first else False)
        tbl.append(tr)
    if widths:
        grid = tbl.find(qn('w:tblGrid'))
        for gc, w in zip(grid.findall(qn('w:gridCol')), widths):
            gc.set(qn('w:w'), str(w))
        for tr in tbl.findall(qn('w:tr')):
            for tc, w in zip(tr.findall(qn('w:tc')), widths):
                tcw = tc.find(qn('w:tcPr')).find(qn('w:tcW'))
                if tcw is not None:
                    tcw.set(qn('w:w'), str(w))
                    tcw.set(qn('w:type'), 'dxa')
    body.insert(len(body) - (1 if sect is not None else 0), tbl)


def callout(text):
    d.add_paragraph()
    tbl = copy.deepcopy(P_CALL)
    _set_cell(tbl.find(qn('w:tr')).find(qn('w:tc')), text)
    body.insert(len(body) - (1 if sect is not None else 0), tbl)


def page_break():
    p = d.add_paragraph()
    p.add_run().add_break(docx.enum.text.WD_BREAK.PAGE)


W4 = [3500, 2700, 1900, 1538]   # Question | Pourquoi | Pièce attendue | Échéance
HDR = ['Question', 'Pourquoi nous la posons', 'Pièce attendue', 'Échéance']

# ------------------------------------------------------------------ page 1
para('00  /  QUESTIONS AU CLIENT  •  AVANT LE JALON G0', 'Subtitle')
para('Questions à VIPRO S.A', 'Title')
para('Informations, documents et décisions attendus du client pour conduire l’étude de faisabilité', 'Subtitle')
para('Grand Projet Kinshasa Kia Mona, commune de Maluku')
para('Ville de Kinshasa  •  République démocratique du Congo')
table(P_META, ['Document', 'Référence'], [
    ['Objet', 'Questions à soumettre à VIPRO S.A, client de l’étude de faisabilité Kia Mona II'],
    ['Émetteur', 'Abaris Advisors, équipe de l’étude'],
    ['Destinataire', 'VIPRO S.A, direction du projet Kia Mona II'],
    ['Version', 'Projet du 20 décembre 2026  •  À relire au sein de l’équipe avant envoi'],
    ['Base', 'TdR V4.2 du 20 décembre 2026  •  Rapport de démarrage L0 V1.1 et registres  •  L1 v0.2, L2 v0.2 et point d’étape de la tranche T1'],
    ['Diffusion', 'VIPRO S.A et équipe Abaris. Ne pas transmettre au CSSPEVK en l’état : plusieurs questions portent sur sa capacité de paiement.'],
])
para('Pourquoi ce questionnaire', 'Heading 2')
para('Les premiers travaux reposent sur des sources publiques et sur des hypothèses de test. Une partie des réponses ne peut venir que de VIPRO S.A : ses engagements avec le CSSPEVK et avec le fournisseur de technologie, ses attentes sur l’étude, ses moyens de financement. Sans elles, le jalon G0 de la semaine du 25 janvier 2027 ne pourra pas être tenu et les hypothèses du L1 resteront au niveau C.')
para('Les Parties ont confirmé que le CSSPEVK sera l’acheteur unique de l’énergie et la contrepartie du PPA. La question centrale change donc. Il ne s’agit plus de savoir qui achètera l’électricité, mais si le CSSPEVK peut juridiquement l’acheter pendant 25 ans, et avec quelles ressources et quelles garanties il la paiera.')
para('Mode de réponse', 'Heading 2')
para('Chaque question porte un numéro. Une réponse écrite courte suffit, avec la pièce demandée quand elle existe. « Nous ne savons pas » est une réponse utile : elle sera inscrite au registre des données et traitée comme une hypothèse à vérifier. Les échéances renvoient au plan de travail du L0 : S1 correspond à la semaine du 4 au 8 janvier 2027, G0 à celle du 25 au 29 janvier.')
page_break()

# ------------------------------------------------------------------ 01
para('01  /  PRIORITÉS', 'Subtitle')
para('Dix questions à régler en premier', 'Heading 1')
para('Ces dix réponses conditionnent le départ des demandes de données en S1 et la tenue du jalon G0. Le détail de chaque question figure dans les sections suivantes.')
table(P_GRID, ['N°', 'Question', 'Bloque', 'Échéance'], [
    ['M4', 'Qui sera Directeur d’étude, et qui sont les points focaux de VIPRO S.A ?', 'Toutes les demandes de données', 'S1'],
    ['P1', 'Sous quelle forme écrite la désignation du CSSPEVK comme acheteur unique a-t-elle été actée ?', 'Diagnostic juridique, PPA', 'S1'],
    ['P2', 'Quel texte autorise le CSSPEVK à acheter de l’électricité pendant 25 ans ?', 'Critère X6, bancabilité', 'S1'],
    ['P5', 'Quelles garanties de paiement le CSSPEVK peut-il apporter ou obtenir ?', 'Critères X6 et B5', 'S3'],
    ['D1', 'Qui collecte et livre les déchets, et à la charge de qui ?', 'Coût par tonne, VAN', 'S1'],
    ['D2', 'Qui paie la redevance de traitement, et à quel niveau ?', 'Recettes du projet', 'S2'],
    ['S1', 'Le plan géoréférencé de Kia Mona et une parcelle proposée sont-ils disponibles ?', 'Choix du site, pilote', 'S1'],
    ['T1', 'Quels engagements lient VIPRO S.A au fournisseur de technologie ?', 'Comparaison des procédés', 'S1'],
    ['F7', 'VIPRO S.A approuve-t-elle le budget de la campagne pilote et des trois coûts nouveaux ?', 'Commande du laboratoire', 'S3'],
    ['R4', 'VIPRO S.A peut-elle obtenir les accès écrits dans les sept communes du pilote ?', 'Campagne de février', 'S3'],
], widths=[900, 4900, 2600, 1238])
callout('Lecture. Quatre de ces dix questions portent sur le CSSPEVK. Elles appellent des pièces que VIPRO S.A est la mieux placée pour obtenir, puisqu’elle est partie au protocole d’accord.')
page_break()

# ------------------------------------------------------------------ 02
para('02  /  MISSION ET GOUVERNANCE', 'Subtitle')
para('Qui décide, qui signe, qui reçoit', 'Heading 1')
table(P_GRID, HDR, [
    ['M1  Quelle société VIPRO est partie au protocole d’accord et à l’accord de confidentialité, et qui a pouvoir de signer pour elle ?', 'L’avocat doit vérifier la partie engagée ; les prêteurs le demanderont', 'Statuts, extrait RCCM, pouvoirs', 'S1'],
    ['M2  Le contrat de mission entre VIPRO S.A et Abaris Advisors est-il signé ? Quels en sont le périmètre, les tranches et les conditions de paiement ?', 'Fixe ce que l’équipe peut engager, sous-traitances comprises', 'Contrat ou lettre de mission', 'S1'],
    ['M3  Le vote de la tranche T1 (199 600 € HT) a-t-il fait l’objet d’un procès-verbal ?', 'Le L0 V1.1 demande de le joindre au dossier G0', 'Procès-verbal du Comité d’investissement', 'S1'],
    ['M4  Qui sera Directeur d’étude, et qui sont les points focaux de VIPRO S.A pour le juridique, la technique et le financement ?', 'Aucune demande de données ne part sans responsable désigné', 'Lettres de désignation', 'S1'],
    ['M5  Quand le Comité de Suivi CSSPEVK-VIPRO S.A sera-t-il installé, et avec quels membres ?', 'Il valide G0, arbitre entre les Parties et réceptionne les livrables', 'Composition, date de la première séance', 'S2'],
    ['M6  Qui, chez VIPRO S.A, vise les livrables ? Le délai de 30 jours pour les observations et les étapes d’escalade de 8 puis 15 jours conviennent-ils ?', 'Conditionne les dates de G0 et de G1', 'Confirmation écrite', 'S2'],
    ['M7  La mobilisation au 4 janvier 2027 est-elle confirmée ? Le mois 1 de l’étude correspond-il au mois M2 du protocole ?', 'Les TdR le notent « à confirmer » ; la date limite de G1 en dépend', 'Confirmation écrite', 'S1'],
    ['M8  Quelles règles VIPRO S.A fixe-t-elle pour l’hébergement, le partage et le traitement numérique des documents de l’étude, en particulier des données du CSSPEVK ?', 'Les articles 12 et 16 du protocole et l’accord de confidentialité demandent l’accord écrit des Parties', 'Accord écrit sur les outils et la diffusion', 'G0'],
    ['M9  Quels documents peuvent être remis au CSSPEVK, et lesquels restent internes à VIPRO S.A ?', 'Certaines analyses portent sur la solvabilité de l’acheteur', 'Règle de diffusion par livrable', 'S2'],
    ['M10  Les livrables doivent-ils porter la seule marque Abaris Advisors, ou aussi celles de VIPRO S.A et du CSSPEVK ? Faut-il une version anglaise pour les prêteurs ?', 'Format et coût de production des livrables', 'Consigne écrite', 'S2'],
], widths=W4, bold_first=False)
page_break()

# ------------------------------------------------------------------ 03
para('03  /  ACHETEUR DE L’ÉNERGIE', 'Subtitle')
para('Le CSSPEVK peut-il acheter et payer pendant 25 ans ?', 'Heading 1')
para('La désignation du CSSPEVK règle la question de l’identité de l’acheteur. Elle ouvre trois vérifications que les prêteurs feront de toute façon : son droit d’acheter, l’usage de l’énergie achetée, et la sécurité de ses paiements.')
table(P_GRID, HDR, [
    ['P1  Sous quelle forme la désignation du CSSPEVK comme acheteur unique et contrepartie du PPA a-t-elle été actée : avenant au protocole, lettre, procès-verbal ?', 'Une confirmation orale ne suffit ni à l’avocat ni aux prêteurs', 'Acte signé', 'S1  •  Bloquant'],
    ['P2  Quel est le statut juridique du CSSPEVK (texte de création, tutelle, personnalité morale, autonomie financière), et quel texte l’autorise à acheter de l’électricité pendant 25 ans ?', 'Le droit de l’électricité réserve la vente à certaines catégories d’acheteurs, dont les distributeurs et les grands comptes', 'Décret de création, statuts, délégations', 'S1  •  Bloquant'],
    ['P3  Que fera le CSSPEVK de l’électricité achetée : alimentation de la ville nouvelle, revente à des usagers, injection sur le réseau de la SNEL ? Qui la distribuera, et sous quelle licence ?', 'Si Kia Mona n’est pas encore peuplée à la mise en service, l’énergie doit trouver un autre débouché (critère X4)', 'Schéma de commercialisation, calendrier de peuplement', 'S2  •  Bloquant'],
    ['P4  Avec quelles ressources le CSSPEVK paiera-t-il l’énergie : dotation de l’État, recettes foncières, revente de l’électricité ? Existe-t-il un budget ou des comptes publiés ?', 'Base de l’analyse de solvabilité (critères X6 et B5)', 'Budget, comptes des trois derniers exercices s’ils existent', 'S2  •  Bloquant'],
    ['P5  Quelles garanties le CSSPEVK peut-il apporter ou obtenir : garantie de l’État, engagement du ministère des Finances, compte séquestre, lettre de crédit, garantie d’un bailleur, assurance du risque politique ? Des démarches sont-elles engagées ?', 'Principale préoccupation des prêteurs ; la loi n° 18/016 impose la programmation budgétaire de tout engagement public', 'Correspondances, projets d’actes', 'S3  •  Bloquant'],
    ['P6  Le PPA serait-il libellé et payé en euros, comme le prévoit l’article 4 du protocole ? Le CSSPEVK dispose-t-il de recettes en devises ?', 'Un acheteur payé en francs congolais et engagé en euros porte un risque de change', 'Position des Parties', 'S3'],
    ['P7  Un niveau de tarif ou une formule de prix a-t-il déjà été discuté avec le CSSPEVK ? Une autorité doit-elle l’approuver ?', 'Le L1 teste 109 €/MWh ; l’équilibre demande environ 132 €/MWh, toutes choses égales par ailleurs', 'Notes de réunion, projet de term sheet', 'S3'],
    ['P8  Les Parties acceptent-elles les clauses que demanderont les prêteurs : paiement de l’énergie disponible mais non évacuée, indemnités de résiliation, cession des droits aux prêteurs ?', 'Conditionne la bancabilité du PPA', 'Position de principe', 'G1'],
    ['P9  Le CSSPEVK a-t-il d’autres engagements de long terme (contrats, emprunts, garanties) qui pèseraient sur sa capacité de paiement ?', 'Mesure ce qui passe avant le paiement de l’énergie', 'Liste des engagements connus', 'G1'],
], widths=W4, bold_first=False)
page_break()

# ------------------------------------------------------------------ 04
para('04  /  DÉCHETS', 'Subtitle')
para('Qui livre les déchets, et qui paie leur traitement', 'Heading 1')
table(P_GRID, HDR, [
    ['D1  Comment VIPRO S.A lit-elle l’article 8 du protocole, qui lui confie l’approvisionnement en déchets ? Compte-t-elle collecter elle-même, sous-traiter, ou recevoir des déchets livrés par la Ville ou la REGEDEK ?', 'Une collecte à la charge du projet de 10 €/t retire environ 50 M€ de VAN au scénario de 16 MW', 'Note de position', 'S1  •  Bloquant'],
    ['D2  Qui paiera la redevance de traitement (CSSPEVK, Ville de Kinshasa, REGEDEK), à quel niveau et sur quelle base légale ?', 'Le L1 teste 13,6 €/t ; l’équilibre demande environ 18,5 €/t', 'Projet de contrat de traitement, échanges écrits', 'S2  •  Bloquant'],
    ['D3  Un engagement de tonnage minimal, avec paiement en cas de déficit, est-il envisageable ? Qui le prendrait ?', 'Les prêteurs exigeront un gisement garanti (critère X2)', 'Position des Parties', 'G1'],
    ['D4  VIPRO S.A dispose-t-elle de données sur les tonnages, les circuits, la flotte ou les coûts de collecte à Kinshasa, ou de contacts à la REGEDEK et à la Ville ?', 'Accélère le plan de données et la préparation du pilote', 'Données, contacts, lettres d’introduction', 'S1'],
    ['D5  Comment le projet s’articule-t-il avec le programme Kin la Belle de la Banque mondiale ? Des tonnages y sont-ils déjà engagés ?', 'Évite de compter deux fois le même gisement', 'Échanges avec la Banque mondiale', 'S2'],
    ['D6  Où iront les refus de tri et les cendres, environ 290 000 t par an à 16 MW ? Un site d’enfouissement autorisé est-il prévu, et par qui ?', 'Plus de la moitié des tonnes reçues reste à éliminer', 'Exutoire identifié', 'G1'],
    ['D7  VIPRO S.A souhaite-t-elle vendre une partie des matières triées (recyclables, compost) ? A-t-elle des acheteurs ?', 'À 50 €/t de matières vendues, la VAN gagne environ 13 M€', 'Lettres d’intérêt', 'G1'],
], widths=W4, bold_first=False)

# ------------------------------------------------------------------ 05
para('05  /  SITE', 'Subtitle')
para('Où construire, et à quel titre', 'Heading 1')
table(P_GRID, HDR, [
    ['S1  Le CSSPEVK a-t-il remis à VIPRO S.A le plan directeur géoréférencé de Kia Mona et une parcelle proposée pour l’usine ?', 'Sans périmètre officiel, ni notation des sites ni accès au terrain', 'Plan, polygone numérique', 'S1  •  Bloquant'],
    ['S2  Sous quel régime la parcelle serait-elle mise à disposition (concession, bail, apport), à quel coût, et qui libère les occupants éventuels ?', 'Un foncier non sécurisé est un motif d’arrêt (critère X1)', 'Projet d’acte foncier', 'S3'],
    ['S3  L’implantation dans Kia Mona est-elle impérative, ou une station de transfert vers Mpasa peut-elle être retenue si elle réduit le coût ?', 'Le transport pèse environ 11 €/t reçue au cas de base', 'Position de VIPRO S.A et du CSSPEVK', 'G0'],
    ['S4  VIPRO S.A a-t-elle déjà repéré ou visité des emprises ?', 'Oriente la présélection de huit emprises', 'Notes de visite, coordonnées', 'S2'],
], widths=W4, bold_first=False)
page_break()

# ------------------------------------------------------------------ 06
para('06  /  TECHNOLOGIE', 'Subtitle')
para('Ce que le fournisseur doit démontrer', 'Heading 1')
table(P_GRID, HDR, [
    ['T1  Quels engagements lient VIPRO S.A à Biocrude Technologies, à Masias Recycling ou à Vyncke : protocole, lettre d’intention, exclusivité, licence ?', 'Détermine la liberté de comparer d’autres procédés', 'Contrats et lettres signés', 'S1  •  Bloquant'],
    ['T2  Le fournisseur peut-il transmettre ses références en exploitation, des données mesurées sur plusieurs mois et une proposition de garanties pour la chaîne complète, des déchets à l’électricité livrée ?', 'Aucune référence publique de 16 MW sur ordures ménagères n’a été trouvée (critère X5)', 'Dossier technique, rapports d’essai, projet de garanties', 'S5'],
    ['T3  Qui assurera la conversion en électricité (chaudière, turbine), et qui portera seul la responsabilité de la performance ?', 'Le Biodrum documenté prépare le combustible mais ne produit pas d’électricité', 'Schéma contractuel envisagé', 'S5'],
    ['T4  Comment VIPRO S.A apprécie-t-elle la situation de Biocrude Technologies, qui ne déclare pas de chiffre d’affaires d’exploitation ?', 'Un fournisseur fragile ne peut pas garantir 25 ans de performance', 'Informations disponibles', 'S3'],
    ['T5  VIPRO S.A accepte-t-elle que l’étude compare une technologie éprouvée, et le scénario sans production d’électricité, si le Biodrum ne satisfait pas les critères des prêteurs ?', 'Les TdR prévoient cette comparaison ; mieux vaut l’acter dès G0', 'Accord écrit', 'G0'],
    ['T6  Les 16 MW sont-ils un engagement du protocole ou un objectif ? La puissance peut-elle être ajustée au gisement ?', 'Aux prix testés, la VAN reste négative de 16 à 48 MW', 'Position de VIPRO S.A', 'G0'],
], widths=W4, bold_first=False)

# ------------------------------------------------------------------ 07
para('07  /  FINANCEMENT', 'Subtitle')
para('Les moyens du projet et ceux de l’étude', 'Heading 1')
table(P_GRID, HDR, [
    ['F1  Quelle part de fonds propres VIPRO S.A et ses actionnaires peuvent-ils apporter ? Quels états financiers peuvent être communiqués ?', 'Les prêteurs examinent la solidité des promoteurs', 'États financiers, structure du capital', 'S6'],
    ['F2  Quels prêteurs ou bailleurs ont déjà été approchés, et quelles exigences ont-ils exprimées ?', 'L’annexe L1-C doit s’appuyer sur au moins deux courriers de prêteurs', 'Correspondances', 'S6'],
    ['F3  Quel rendement minimal VIPRO S.A attend-elle de ses fonds propres ? Le taux de 10 % réel retenu dans le L1 lui convient-il ?', 'Fixe le seuil de décision des scénarios', 'Position de VIPRO S.A', 'G0'],
    ['F4  Une demande d’agrément au Code des investissements ou d’avantages fiscaux et douaniers a-t-elle été déposée ?', 'Les impôts ne sont pas encore modélisés', 'Dossier déposé, le cas échéant', 'G1'],
    ['F5  VIPRO S.A envisage-t-elle de vendre des crédits carbone ?', 'Recette non modélisée à ce stade', 'Position de VIPRO S.A', 'G1'],
    ['F6  Quel budget VIPRO S.A prévoit-elle pour les tranches suivantes, et selon quel processus de décision ?', 'Le passage en T2 se décide à G1', 'Calendrier budgétaire', 'G1'],
    ['F7  VIPRO S.A approuve-t-elle le forfait de 15 000 € de la campagne pilote (poste B3) et l’imputation des trois coûts nouveaux : bureau agréé pour l’étude d’impact, frais de l’ACE, expédition des échantillons ?', 'Sans accord, le laboratoire ne peut pas être commandé en S3', 'Accord écrit', 'S3'],
], widths=W4, bold_first=False)
page_break()

# ------------------------------------------------------------------ 08
para('08  /  RÉSEAU, ENVIRONNEMENT, TERRAIN', 'Subtitle')
para('Les autorisations à obtenir', 'Heading 1')
table(P_GRID, HDR, [
    ['R1  VIPRO S.A ou le CSSPEVK ont-ils déjà saisi la SNEL au sujet du raccordement au poste 220 kV de Maluku ? Qui construirait et paierait la ligne ?', 'Débouché et raccordement (critère X4)', 'Correspondances', 'S1'],
    ['R2  Des contacts ont-ils été pris avec l’ACE ou avec des bureaux d’études agréés ?', 'Le décret n° 14/019 impose un bureau agréé ; son devis remplace le montant provisoire F2 au G0', 'Contacts, offres reçues', 'S3'],
    ['R3  Quelles normes environnementales et sociales VIPRO S.A veut-elle viser : nationales seules, ou aussi celles des bailleurs ?', 'Change le contenu et le coût de l’étude d’impact', 'Position de VIPRO S.A', 'G0'],
    ['R4  VIPRO S.A peut-elle obtenir les autorisations écrites d’accès dans les sept communes du pilote (Maluku, Masina, Kimbanseke, N’djili, Limete, Gombe, Mont-Ngafula) et fournir des lettres d’introduction ?', 'Sans ces accès, pas de campagne pilote en février', 'Autorisations, lettres d’introduction', 'S3'],
    ['R5  Qui assure l’équipe sur le terrain, et quelles consignes de sécurité VIPRO S.A applique-t-elle à Kinshasa ?', 'Condition du visa du pilote', 'Attestation d’assurance, plan de sécurité', 'S5'],
], widths=W4, bold_first=False)

# ------------------------------------------------------------------ 09
para('09  /  ATTENTES', 'Subtitle')
para('Ce que VIPRO S.A attend de l’étude', 'Heading 1')
table(P_GRID, HDR, [
    ['L1  Quelle décision VIPRO S.A veut-elle pouvoir prendre à la fin de la tranche T1 : poursuivre, réorienter ou arrêter ? Quels résultats la feraient renoncer ?', 'Cadre les conclusions du L1', 'Critères de décision de VIPRO S.A', 'G0'],
    ['L2  Qui lira les livrables : Comité d’investissement, CSSPEVK, prêteurs, autorités ?', 'Niveau de détail et règles de diffusion', 'Liste des destinataires', 'S2'],
    ['L3  VIPRO S.A détient-elle des études, présentations, données ou correspondances sur Kia Mona II qui n’ont pas encore été partagées ?', 'Évite de refaire un travail existant', 'Documents', 'S1'],
    ['L4  Des contraintes de calendrier extérieures s’appliquent-elles : annonce publique, échéance institutionnelle, rendez-vous avec des bailleurs ?', 'Peut changer l’ordre des travaux', 'Dates connues', 'S1'],
], widths=W4, bold_first=False)
para('Suite proposée', 'Heading 2')
para('Après relecture au sein de l’équipe, transmettre le questionnaire à VIPRO S.A avant la fin de l’année, puis tenir une réunion de travail en S1 pour parcourir les dix questions prioritaires. Chaque réponse sera reportée dans le classeur du L0, feuille Données, avec sa source et sa date. Les questions restées sans réponse à G0 seront présentées au Comité de Suivi avec leur effet sur le calendrier.')

d.save(OUT)
print('écrit', OUT)
