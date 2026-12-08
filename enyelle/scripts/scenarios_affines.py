"""Recalcul des scénarios d'Enyellé avec les hypothèses affinées (déc. 2026).
Méthode simplifiée sur bilan journalier, identique à la note initiale."""
CRF = 0.08*1.08**20/(1.08**20-1)   # 8 %, 20 ans
FX = 600                             # FCFA/USD (convention de la note)
Y_AN, Y_JUIL = 3.97*0.85, 3.39*0.85  # PVGIS-SARAH3 x 0.85 (batteries + réseau)

def scen(nom, menages, kwh_men, autres, anc=0.0, capex_reseau=900e3):
    d_comm = menages*kwh_men + autres            # demande communautaire kWh/j
    d = d_comm + anc                             # anc = charge d'ancrage diurne (CIB)
    pv = d/Y_JUIL                                # kWc, dimensionné sur juillet
    batt = d_comm*0.5/(0.8*0.92)                 # nuit : 50 % de la demande communautaire
    capex = (pv*1000 + batt*400 + 200*pv          # PV 1 $/Wc, BESS 400 $/kWh, onduleurs/EMS 200 $/kWc
             + capex_reseau + menages*200 + 200e3 + 250e3)
    capex *= 1.10                                # imprévus et logistique 10 %
    e = d*365
    opex = 0.03*capex + 0.0                      # O&M 3 %/an du CAPEX
    rempl = batt*400*0.6/10                      # remplacement batteries à 10 ans, annualisé grossièrement
    fuel = 50e3
    ann = capex*CRF + opex + rempl + fuel
    lcoe = ann/e
    lcoe_sub = (capex*0.5*CRF + opex + rempl + fuel)/e
    opex_only = (opex + rempl + fuel)/e
    print(f"{nom:<38} dem {d:7.0f} kWh/j | {e/1e6:5.2f} GWh/an | PV {pv/1000:4.2f} MWc | batt {batt/1000:4.2f} MWh | "
          f"CAPEX {capex/1e6:4.2f} M$ | LCOE {lcoe:4.2f} $/kWh ({lcoe*FX:4.0f} F) | "
          f"subv50 {lcoe_sub:4.2f} ({lcoe_sub*FX:3.0f} F) | coûts récurrents seuls {opex_only:4.2f} ({opex_only*FX:3.0f} F)")

H30 = 18050/4.1
print("Ménages 2030 :", round(H30))
scen("Note initiale (80 %, 1,2 kWh, 1000)",      0.80*H30, 1.2, 1000)
scen("Affiné an 1 (50 %, 0,35 kWh, 400)",        0.50*H30, 0.35, 400)
scen("Affiné central 2030 (70 %, 0,6, 700)",     0.70*H30, 0.6, 700)
scen("Affiné haut 2030 (80 %, 0,9, 1000)",       0.80*H30, 0.9, 1000)
scen("Central 2030 + ancrage CIB 2000 kWh/j",    0.70*H30, 0.6, 700, anc=2000)
scen("Central 2030 + ancrage CIB 5000 kWh/j",    0.70*H30, 0.6, 700, anc=5000)
