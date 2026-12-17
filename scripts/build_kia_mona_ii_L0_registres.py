"""Classeur unique de suivi de l'étude Kia Mona II (registres du livrable L0, version 0.2)."""
import csv
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'docs' / 'Kia_Mona_II_L0_Registres_v0.2.xlsx'

GREEN = '007369'
NAVY = '14344B'
HEAD = Font(bold=True, color='FFFFFF', name='Calibri', size=10)
BODY = Font(name='Calibri', size=10)
FILL = PatternFill('solid', fgColor=NAVY)
ROW1 = PatternFill('solid', fgColor='E9F2F2')
ROW2 = PatternFill('solid', fgColor='F6F8FA')
TOTAL = PatternFill('solid', fgColor='D5E6E6')
THIN = Side(style='thin', color='FFFFFF')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='top')

wb = Workbook()
wb.remove(wb.active)
wb.properties.creator = 'VIPRO S.A'
wb.properties.title = 'Kia Mona II, registres de l’étude, version 0.2'


def sheet(name, headers, rows, widths, statuses=None, status_col=None, blank_rows=0):
    ws = wb.create_sheet(name)
    ws.append(headers)
    for r in rows:
        ws.append(list(r))
    for _ in range(blank_rows):
        ws.append([None] * len(headers))
    for c, w in enumerate(widths, start=1):
        ws.column_dimensions[ws.cell(1, c).column_letter].width = w
    for row in ws.iter_rows(min_row=1, max_row=ws.max_row, max_col=len(headers)):
        for cell in row:
            cell.border = BOX
            cell.alignment = WRAP
            cell.font = HEAD if cell.row == 1 else BODY
            if cell.row == 1:
                cell.fill = FILL
            elif cell.row <= len(rows) + 1:
                cell.fill = ROW1 if cell.row % 2 == 0 else ROW2
                if cell.column == 1:
                    cell.font = Font(name='Calibri', size=10, bold=True)
    ws.freeze_panes = 'A2'
    if statuses and status_col:
        dv = DataValidation(type='list', formula1='"' + ','.join(statuses) + '"', allow_blank=True)
        ws.add_data_validation(dv)
        dv.add(f'{status_col}2:{status_col}{max(ws.max_row, 2) + 50}')
    return ws


# Lisez-moi
ws = wb.create_sheet('Lisez-moi')
lines = [
    ('Kia Mona II, registres de l’étude de faisabilité', True),
    ('Version 0.2 du 17 décembre 2026, associée au livrable L0 (rapport de démarrage, version 0.2) et aux termes de référence V4.0.', False),
    ('Ce classeur est le registre unique de l’étude. Il remplace le classeur de la version 0.1 et le fichier registre_variables.csv du dossier de l’étude.', False),
    ('', False),
    ('Ordre d’utilisation', True),
    ('1. G0, Arbitrages et Données : à mettre à jour à chaque réunion, avec dates et preuves.', False),
    ('2. Planning : dates cibles fixées sur une mobilisation au 4 janvier 2027 ; renseigner les dates réelles.', False),
    ('3. Variables : provenance et niveau de fiabilité de chaque donnée (A, B ou C). Une case vide signifie une valeur inconnue.', False),
    ('4. Budget T1 : estimation des TdR (V3.0, reprise en V4.0) à remplacer par les devis ; la colonne de contrôle signale les devis manquants.', False),
    ('5. Sites, Visites, Observations, Journal des outils et Décisions : à tenir au fil de l’étude.', False),
    ('', False),
    ('Règles', True),
    ('Chaque ligne garde son identifiant jusqu’à sa clôture. Aucune donnée inventée : une mesure manquante reste vide et fait l’objet d’une réserve.', False),
    ('Les codes de sites KM-01 à KM-08 sont des emplacements de saisie, sans valeur géographique tant que le plan officiel n’est pas reçu.', False),
    ('Les données reçues des Parties ne sont saisies qu’après l’accord écrit prévu au jalon G0.', False),
]
for t, bold in lines:
    ws.append([t])
    ws.cell(ws.max_row, 1).font = Font(name='Calibri', size=13 if bold else 11, bold=bold, color=NAVY if bold else '1F2A30')
ws.column_dimensions['A'].width = 130

STAT = ['À faire', 'En cours', 'Fait', 'Bloqué', 'Sans objet']

sheet('G0', ['N°', 'Contrôle', 'Statut', 'Pièce', 'Responsable', 'Échéance', 'Visa'], [
    ('01', 'Directeur d’étude, points focaux et comités en place', 'À faire', '', 'Parties', 'S1'),
    ('02', 'Plan directeur géoréférencé et périmètre de recherche reçus', 'À faire', '', 'CSSPEVK', 'S2'),
    ('03', 'Décision d’implantation dans Kia Mona et variante de comparaison actées', 'À faire', '', 'Comité de Suivi', 'G0'),
    ('04', 'Visite de démarrage faite et autorisations de collecte obtenues', 'À faire', '', 'Directeur d’étude', 'S2'),
    ('05', 'Réponse de l’ACE reçue ; bureau agréé consulté', 'À faire', '', 'Référent environnement', 'S3'),
    ('06', 'Avocat mandaté ; dossier demandé au fournisseur de technologie', 'À faire', '', 'Directeur d’étude', 'S1'),
    ('07', 'Assurance, plans qualité et HSE visés', 'À faire', '', 'Directeur d’étude', 'S3'),
    ('08', 'Accord écrit des Parties sur les outils et les droits de diffusion', 'À faire', '', 'VIPRO S.A et Parties', 'G0'),
    ('09', 'Budget de T1 recalé sur devis ; laboratoire retenu', 'À faire', '', 'Comité d’investissement', 'S3'),
    ('10', 'Clarifications du protocole consignées avec responsables et dates', 'À faire', '', 'Parties', 'G0'),
], [6, 60, 12, 30, 22, 12, 20], STAT, 'C')

sheet('Arbitrages', ['Point', 'Instruction', 'Pilote', 'Statut', 'Décision et référence', 'Date'], [
    ('Payeur', 'Établir quelle personne publique peut signer et payer le PPA et le contrat de traitement, avec quelles ressources', 'Juriste', 'À faire'),
    ('Titre de production', 'Voie d’accès à la concession : appel d’offres ou entente directe après Conseil des ministres (ordonnance-loi n° 25/025)', 'Juriste', 'À faire'),
    ('Déchets', 'Fournisseur, payeur, garantie de tonnage, débiteur en cas de déficit ; rôle de la REGEDEK', 'Juriste', 'À faire'),
    ('Étude d’impact', 'Séquence de la procédure ; bureau agréé (décret n° 14/019, art. 21)', 'Référent environnement', 'À faire'),
    ('Implantation', 'Acter le choix de Kia Mona et la variante de comparaison', 'Comité de Suivi', 'À faire'),
    ('Volumes', 'Faire mesurer les flux ; les chiffres du protocole reposent sur des ratios différents', 'Statisticien', 'À faire'),
    ('Durées', 'Tester 25 ans depuis le bouclage et depuis la mise en service', 'Financier', 'À faire'),
    ('Réception', 'Harmoniser par écrit les articles 9.1 et 10', 'Parties', 'À faire'),
    ('Ingénierie', 'APS dans l’étude, APD en option après G4', 'Comité de Suivi', 'À faire'),
    ('Validité', 'Couvrir par écrit les 14 mois d’étude au-delà des 12 mois du protocole', 'Parties', 'À faire'),
    ('Accès des tiers', 'Droits de revue des experts, prêteurs, assureurs et de l’ACE', 'VIPRO S.A', 'À faire'),
    ('Renvois', 'Corriger les renvois des articles 2 et 5 sur l’original signé', 'Juriste', 'À faire'),
    ('Entité signataire', 'Confirmer l’entité VIPRO partie au protocole et au NCNDA', 'Juriste', 'À faire'),
], [18, 70, 20, 12, 40, 12], STAT, 'D')

sheet('Planning', ['Semaine', 'Début', 'Fin', 'Travail prévu', 'Preuve attendue', 'Date réelle', 'État'], [
    ('S0', '2026-12-17', '2026-12-31', 'Lettre au CSSPEVK (Comité de Suivi, points focaux) ; désignation du Directeur d’étude', 'Lettre envoyée', '', 'À faire'),
    ('S1', '2027-01-04', '2027-01-08', 'Lancement ; mandat de l’avocat ; dossier fournisseur ; lettres ACE et SNEL ; contacts REGEDEK et Banque mondiale ; demandes de données', 'Compte rendu ; courriers datés', '', 'À faire'),
    ('S2', '2027-01-11', '2027-01-15', 'Réception du périmètre ; consultation de bureaux agréés ; visite de démarrage', 'Fiche de visite', '', 'À faire'),
    ('S3', '2027-01-18', '2027-01-22', 'Devis, contrat de laboratoire et autorisations d’envoi, plans qualité et HSE, règles de diffusion', 'Dossier G0', '', 'À faire'),
    ('S4, G0', '2027-01-25', '2027-01-29', 'Examen de L0 et décision d’implantation', 'Procès-verbal', '', 'À faire'),
    ('S5 et S6', '2027-02-01', '2027-02-12', 'Entretiens, analyse du dossier fournisseur, présélection cartographique, protocole pilote', 'Protocole visé ; fiches de sites', '', 'À faire'),
    ('S7 et S8', '2027-02-15', '2027-02-26', 'Campagne pilote, prélèvements pour pouvoir calorifique', 'Données brutes ; chaîne de garde', '', 'À faire'),
    ('S9 et S10', '2027-03-01', '2027-03-12', 'Résultats de laboratoire, effectifs, scénarios, dépôt des TdR à l’ACE', 'Avis statistique ; accusé de dépôt', '', 'À faire'),
    ('S11', '2027-03-15', '2027-03-19', 'Revue croisée de L1 et L2, avis juridique', 'L1 et L2', '', 'À faire'),
    ('S12, G1', '2027-03-22', '2027-03-26', 'Décision de passage en T2', 'Décision', '', 'À faire'),
], [12, 12, 12, 70, 30, 12, 12], STAT, 'G')

sheet('Données', ['ID', 'Interlocuteur', 'Demande', 'Cible', 'Contrôle', 'Responsable', 'Date envoi', 'Réception', 'Droit et lien', 'État'], [
    ('D-01', 'CSSPEVK', 'Plan directeur géoréférencé, phasage, réserves foncières, études antérieures, arrêté n° 043/2026, textes d’attribution', 'S1', 'Version officielle, projection', 'Directeur d’étude'),
    ('D-02', 'Avocat congolais', 'Avis sur payeur, titre de production, contrat de traitement, REGEDEK', 'S1 ; avis S11', 'Avis signé', 'Directeur d’étude'),
    ('D-03', 'Fournisseur de technologie', 'Procédé complet, références, données d’exploitation sur 12 mois, garanties, états financiers', 'S1 ; réponse S5', 'Confirmation par exploitants', 'Ingénieur procédés'),
    ('D-04', 'ACE', 'Procédure, TdR, agrément des bureaux, consultations, délais et frais', 'S1', 'Réponse écrite datée', 'Référent environnement'),
    ('D-05', 'SNEL', 'Capacité disponible au poste 220 kV de Maluku, renforcements', 'S1 ; réponse S6', 'Avis du gestionnaire', 'Ingénieur réseau'),
    ('D-06', 'REGEDEK et Ville', 'Tonnages, circuits, dépôts, flotte, coûts, contrats', 'S1', 'Dates, tare, couverture', 'Expert déchets'),
    ('D-07', 'Banque mondiale (Kin la Belle)', 'Zones et calendrier de collecte, destination des déchets', 'S1', 'Compte rendu', 'Directeur d’étude'),
    ('D-08', 'Services fonciers', 'Titres, servitudes, litiges, arrêtés du 20 avril 2026', 'S2', 'Concordance spatiale', 'Juriste'),
    ('D-09', 'INS et commune', 'Population et ménages par zone', 'S5', 'Millésime', 'Statisticien'),
    ('D-10', 'Météorologie', 'Pluies, températures, crues', 'S5', 'Séries et lacunes', 'Expert SIG'),
    ('D-11', 'Prêteurs', 'Ratios, maturité technologique, exigences environnementales et sociales', 'S6', 'Source datée', 'Expert financement'),
], [7, 22, 55, 14, 24, 20, 12, 12, 20, 12], ['À demander', 'Envoyée', 'Reçue', 'Incomplète', 'Refusée'], 'J')

sheet('Risques', ['ID', 'Risque', 'Criticité', 'Réponse', 'Pilote', 'Échéance', 'État', 'Preuve'], [
    ('R-01', 'Payeur sans capacité juridique ou financière (X6)', 'Élevée', 'Avis juridique ; scénario sans recette garantie', 'Juriste', 'S11', 'Ouvert'),
    ('R-02', 'Technologie non éprouvée à l’échelle visée (X5)', 'Élevée', 'Dossier fournisseur ; variante de référence éprouvée', 'Ingénieur procédés', 'S5', 'Ouvert'),
    ('R-03', 'Pouvoir calorifique insuffisant (X2)', 'Élevée', 'Mesure dès le pilote sur le résidu après tri', 'Expert déchets', 'S10', 'Ouvert'),
    ('R-04', 'Périmètre officiel absent', 'Moyenne', 'Demande en S1 ; classement suspendu sans fichier opposable', 'SIG', 'S2', 'Ouvert'),
    ('R-05', 'Résultats de laboratoire tardifs', 'Moyenne', 'Contrat et autorisations en S3 ; report de G1 avant le 28 avril 2027', 'Statisticien', 'S3', 'Ouvert'),
    ('R-06', 'Concurrence ou dépendance vis-à-vis de Kin la Belle', 'Moyenne', 'Contact en S1 ; coordination des zones et des flux', 'Directeur d’étude', 'S1', 'Ouvert'),
    ('R-07', 'Coût du bureau agréé non budgété', 'Moyenne', 'Trois devis en S3 ; arbitrage du Comité d’investissement', 'Directeur d’étude', 'S3', 'Ouvert'),
    ('R-08', 'Accès aux références Biodrum refusé', 'Moyenne', 'Documenter les lacunes ; variante indépendante', 'Ingénieur procédés', 'S6', 'Ouvert'),
    ('R-09', 'Procédure ACE non clarifiée avant G0', 'Moyenne', 'Réserve inscrite à G0 ; relance écrite', 'Référent environnement', 'G0', 'Ouvert'),
    ('R-10', 'Dépassement budgétaire', 'Faible', 'Comparaison des offres ; arbitrage avant engagement', 'Directeur d’étude', 'Continu', 'Ouvert'),
], [7, 45, 11, 50, 20, 11, 10, 20], ['Ouvert', 'En traitement', 'Clos'], 'G')

sheet('Livrables', ['Code', 'Livrable', 'Échéance', 'Terrain', 'Validation', 'Responsable', 'Référence du visa'], [
    ('L0', 'Rapport de démarrage', 'G0 (S4)', 'Visite de démarrage', 'Comité d’investissement, Comité de Suivi'),
    ('L1', 'Préfaisabilité et diagnostic juridique', 'G1 (S12)', 'Entretiens, dépôt des TdR à l’ACE', 'Avocat congolais, Comité de Suivi'),
    ('L1-A', 'Liste élargie des sites potentiels', 'G1', 'Visite', 'Comité de Suivi'),
    ('L1-B', 'Revue documentaire de la technologie Biodrum', 'G1', 'Entretiens fournisseur', 'Comité de Suivi ; ingénieur indépendant à désigner'),
    ('L1-C', 'Seuils financiers des prêteurs', 'G1', 'Consultations', 'Comité de Suivi'),
    ('L1-D', 'TdR de l’EIES (réception sans valeur d’approbation par l’ACE)', 'G1', 'Dépôt à l’ACE', 'Comité de Suivi'),
    ('L2', 'Protocole et rapport de campagne pilote', 'G1 (S12)', 'Campagne pilote', 'Statisticien'),
    ('L3', 'Gisement et logistique', 'M5 et M8', 'Déterminant', 'Laboratoire, statisticien'),
    ('L4', 'Sélection du site', 'G2', 'Déterminant', 'Comité de Suivi, services fonciers'),
    ('L5', 'Vérification technologique', 'M8', 'Visites, essais', 'Ingénieur indépendant'),
    ('L6', 'APS et raccordement', 'M10', 'Relevés', 'Ingénieur indépendant, SNEL'),
    ('L7', 'Étude d’impact et PGES', 'Selon l’ACE', 'Déterminant', 'ACE, bureau agréé'),
    ('L8', 'Étude de marché actualisée', 'M9', 'Enquêtes', 'Triangulation'),
    ('L9', 'Modèle financier et audit', 'M11 et M13', 'Devis', 'Auditeur de modèle'),
    ('L10', 'Analyse économique', 'M10', 'Enquêtes ciblées', 'Économiste indépendant'),
    ('L11', 'Structuration BOT, PPA, WSA', 'M12', 'Consultations', 'Conseils des Parties'),
    ('L12', 'Note d’investissement et rapport final', 'G4', '-', 'Comité d’investissement, auditeur'),
], [8, 40, 14, 28, 36, 20, 20])

ws = sheet('Sites', ['Code', 'Zone de recherche', 'Polygone et projection', 'Surface ha', 'Droits', 'Inondabilité', 'Accès', 'Réseau', 'Usages sensibles', 'Source', 'Note 0 à 5', 'Décision motivée'],
           [(f'KM-0{i}', '', 'À identifier') for i in range(1, 9)], [9, 26, 22, 10, 16, 14, 14, 14, 18, 18, 10, 28])
ws.append([])
ws.append(['Zones de recherche proposées (sources ouvertes, sans coordonnées de sites)'])
ws.cell(ws.max_row, 1).font = Font(name='Calibri', bold=True, color=GREEN)
for z in [
    ('Z1', 'Abords du poste 220 kV de Maluku et de la zone économique spéciale, hors abords de l’aérodrome'),
    ('Z2', 'Route nationale 1 entre Kimpoko et Menkao, près de la ligne 220 kV vers Bandundu'),
    ('Z3', 'Route nationale 1 vers Dumi, le long de la même ligne (piquage à étudier avec la SNEL)'),
    ('Z4', 'Secteur de Kingakati cité par l’arrêté foncier, éloigné des lignes cartographiées'),
    ('Z5', 'Zone industrielle du plan du CSSPEVK, dès réception du plan'),
    ('V1', 'Variante de comparaison hors Kia Mona : site ou station de transfert proche de Mpasa'),
]:
    ws.append(list(z))

sheet('Visites', ['Date', 'Équipe', 'Autorisation', 'Itinéraire et GPS', 'Assurance', 'Secours et repli', 'Visa HSE', 'Constats', 'Photos autorisées', 'Suites'],
      [], [12, 20, 18, 26, 12, 18, 12, 40, 14, 26], blank_rows=10)

with open(ROOT / 'etudes' / 'kia-mona-ii' / 'registre_variables.csv', encoding='utf-8') as f:
    var_rows = [r for r in csv.reader(f, delimiter=';')]
sheet('Variables', [h.replace('_', ' ').capitalize() for h in var_rows[0]], var_rows[1:],
      [8, 50, 12, 12, 30, 12, 16, 40, 18, 26, 8, 18, 8])

sheet('Journal des outils', ['Date', 'Outil et version', 'Objet', 'Classe de données', 'Accord applicable', 'Demande', 'Résultat retenu', 'Vérification', 'Contrôleur'],
      [], [12, 20, 30, 16, 18, 36, 36, 24, 16], blank_rows=10)

sheet('Observations', ['ID', 'Document', 'Observation', 'Niveau', 'Réponse', 'Correction', 'Responsable', 'Échéance', 'Statut', 'Preuve'], [
    ('O-01', 'L0 v0.1', 'Motifs d’arrêt X2, X5, X6 non priorisés', 'Majeur', 'Accepté', 'Axe du plan et de L1', 'Directeur d’étude', '2026-12-17', 'Clos', 'L0 v0.2, sections 1 et 12'),
    ('O-02', 'L0 v0.1', 'Auteur de l’étude d’impact non arrêté', 'Majeur', 'Accepté', 'Bureau agréé exigé par le décret n° 14/019', 'Référent environnement', '2026-12-17', 'Clos', 'L0 v0.2, section 2'),
    ('O-03', 'L0 v0.1', 'Titre de production absent', 'Majeur', 'Accepté', 'Inscrit au diagnostic juridique', 'Juriste', '2026-12-17', 'Clos', 'L0 v0.2, section 4'),
    ('O-04', 'L0 v0.1', 'Implantation exclusive dans Kia Mona présentée comme hypothèse', 'Majeur', 'Accepté', 'Décision à acter et variante de comparaison', 'Comité de Suivi', 'G0', 'Ouvert', 'L0 v0.2, section 3'),
    ('O-05', 'L0 v0.1', 'Démarches à long délai trop tardives', 'Mineur', 'Accepté', 'Avancées en S1', 'Directeur d’étude', '2026-12-17', 'Clos', 'L0 v0.2, section 5'),
    ('O-06', 'L0 v0.1', 'Pilote sans priorité sur le pouvoir calorifique', 'Majeur', 'Accepté', 'Mesure sur le résidu après tri', 'Expert déchets', '2026-12-17', 'Clos', 'L0 v0.2, section 7'),
    ('O-07', 'L0 v0.1', 'Classeur vide et double registre', 'Mineur', 'Accepté', 'Classeur unique prérempli', 'Directeur d’étude', '2026-12-17', 'Clos', 'Présent classeur'),
    ('O-08', 'L0 v0.1', 'Référence à des TdR V4.0 non communiqués', 'Majeur', 'Accepté', 'V4.0 reçue le 17 décembre 2026 ; L0 aligné sur ses annexes L1-A à L1-D', 'Directeur d’étude', '2026-12-17', 'Clos', 'L0 v0.2, sections 00 et 08'),
], [7, 10, 45, 9, 10, 36, 20, 12, 9, 26], ['Ouvert', 'Clos'], 'I')

# Budget T1
T1 = [
    ('A1', 'Direction d’étude', 'Non', 24000),
    ('A2', 'Coordination de terrain, qualité et HSE', 'Non', 5280),
    ('A3', 'Intégration, rédaction et revue des livrables (travaux de bureau valorisés à 50 %)', 'Non', 14000),
    ('A4', 'Données, cartographie et data room (travaux de bureau valorisés à 50 %)', 'Non', 9000),
    ('B1', 'Expert déchets, plan d’échantillonnage', 'Non', 13500),
    ('B2', 'Analyse du gisement et de la collecte (travaux de bureau valorisés à 50 %)', 'Non', 11250),
    ('B3', 'Campagne pilote (équipes de terrain et analyses)', 'Oui', 15000),
    ('G1', 'Expert financement et juriste', 'Non', 27000),
    ('G3', 'Consultation des prêteurs (déplacements)', 'Non', 5000),
    ('H3', 'Statisticien et revues indépendantes', 'Oui', 9000),
    ('H4', 'Avis juridique d’un cabinet congolais', 'Oui', 20000),
    ('I1', 'Missions internationales', 'Non', 9600),
    ('I2', 'Véhicules et transport local', 'Oui', 14000),
    ('I3', 'Protections, santé au travail, assurances', 'Oui', 3600),
    ('I4', 'Hébergement sécurisé des données', 'Oui', 1200),
    ('PRV', 'Provision pour aléas (10 %)', 'Non', 18170),
    ('NEW-1', 'Bureau agréé pour l’étude d’impact (TdR et cadrage en T1)', 'Oui', None),
    ('NEW-2', 'Frais de l’ACE', 'Non', None),
    ('NEW-3', 'Expédition et autorisations pour les échantillons de laboratoire', 'Oui', None),
]
ws = sheet('Budget T1', ['Code', 'Poste', 'Sous-traitance', 'Estimation TdR V3.0 (EUR HT)', 'Devis 1', 'Devis 2', 'Devis 3', 'Montant retenu (EUR HT)', 'Contrôle devis', 'Motif et référence'],
           [], [8, 55, 13, 16, 11, 11, 11, 16, 18, 30])
for code, label, sub, est in T1:
    r = ws.max_row + 1
    ws.append([code, label, sub, est, None, None, None, est,
               f'=IF(H{r}="","À chiffrer",IF(C{r}="Non","Interne, sans devis",IF(AND(C{r}="Oui",H{r}>20000,COUNT(E{r}:G{r})<3),"Devis manquants",IF(AND(C{r}="Oui",COUNT(E{r}:G{r})=0),"Estimation à confirmer","Conforme"))))',
               'Estimation des TdR V3.0' if est is not None else 'Nouveau poste, à chiffrer sur devis'])
last = ws.max_row
ws.append([])
ws.append(['', 'Plafond voté de T1', '', 199600, '', '', '', 199600])
r_pl = ws.max_row
ws.append(['', 'Total retenu', '', f'=SUM(D2:D{last})', '', '', '', f'=SUM(H2:H{last})'])
r_tot = ws.max_row
ws.append(['', 'Marge sur le plafond', '', f'=D{r_pl}-D{r_tot}', '', '', '', f'=H{r_pl}-H{r_tot}'])
for row in ws.iter_rows(min_row=2, max_row=ws.max_row, max_col=10):
    for cell in row:
        cell.border = BOX
        cell.alignment = WRAP
        cell.font = Font(name='Calibri', size=10, bold=cell.column == 1)
        if cell.row <= last:
            cell.fill = ROW1 if cell.row % 2 == 0 else ROW2
        if cell.column in (4, 5, 6, 7, 8):
            cell.number_format = '# ##0'
for r in (r_pl, r_tot, r_tot + 1):
    for c in range(1, 11):
        ws.cell(r, c).fill = TOTAL
        ws.cell(r, c).font = Font(name='Calibri', size=10, bold=True)
dv = DataValidation(type='list', formula1='"Oui,Non"', allow_blank=True)
ws.add_data_validation(dv)
dv.add(f'C2:C{last + 20}')

sheet('Décisions', ['Date', 'Décision ou réserve', 'Source', 'Suite à donner'], [
    ('2026-10-28', 'Signature du protocole d’accord (M0)', 'Communiqué du CSSPEVK', 'Calendrier recalé'),
    ('2026-12-17', 'Tranche T1 votée ; travaux sur sources publiques lancés', 'Direction de VIPRO S.A', 'Note de travaux n° 1'),
    ('2026-12-17', 'Réserve X6 : aucun texte ne fait du CSSPEVK un acheteur d’électricité ni le titulaire du gisement', 'Note de travaux n° 1', 'Avis juridique prioritaire'),
    ('2026-12-17', 'Réserve X5 : Biodrum documenté comme simple prétraitement ; Biocrude sans chiffre d’affaires', 'Note de travaux n° 1', 'Dossier fournisseur ; variante éprouvée'),
    ('2026-12-17', 'Réserve X2 : aucun pouvoir calorifique mesuré à Kinshasa', 'Note de travaux n° 1', 'Mesure dès le pilote'),
    ('2026-12-17', 'Étude d’impact à confier à un bureau agréé', 'Décret n° 14/019, art. 21', 'Devis en S3'),
    ('2026-12-17', 'L0 version 0.2 et classeur unique établis', 'Directeur d’étude', 'Examen à G0'),
    ('2026-12-17', 'TdR V4.0 adoptés comme référence : annexes obligatoires L1-A à L1-D précisées', 'TdR V4.0', 'L0 et classeur alignés'),
], [12, 70, 30, 30])

order = ['Lisez-moi', 'G0', 'Arbitrages', 'Planning', 'Données', 'Risques', 'Livrables', 'Sites', 'Visites', 'Variables', 'Budget T1', 'Observations', 'Journal des outils', 'Décisions']
wb._sheets = [wb[n] for n in order]
for ws in wb.worksheets:
    ws.page_setup.orientation = 'landscape'
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.print_options.horizontalCentered = True
    ws.oddHeader.left.text = 'KIA MONA II  /  KINSHASA  •  RDC'
    ws.oddHeader.right.text = 'ÉTUDE DE FAISABILITÉ  /  L0'
    ws.oddFooter.left.text = 'CSSPEVK  /  VIPRO S.A.'
    ws.oddFooter.center.text = '&A'
    ws.oddFooter.right.text = 'Page &P / &N'
    if ws.max_row > 1:
        ws.print_title_rows = '1:1'
wb.save(OUT)
print('written', OUT)
