#!/usr/bin/env python3
"""Analyse solar resource data for Enyelle (2.8075N, 18.01167E).
Usage: python3 -I solar_analysis.py /home/user/Boujieka/enyelle/data/solar
Reads NASA POWER / PVGIS / Global Solar Atlas raw downloads, writes summary CSV/JSON
into <datadir>/results/ and prints a text report.
"""
import sys, os, json, calendar
import pandas as pd
import numpy as np

D = sys.argv[1]
OUT = os.path.join(D, "results"); os.makedirs(OUT, exist_ok=True)
LOAD = 5226.0          # kWh/day to serve
ETA = 0.75             # overall efficiency of the note
BATNET = 0.85          # battery + network factor applied to PVGIS yield
MON = [calendar.month_abbr[i] for i in range(1, 13)]
res = {}

def read_power(path):
    lines = open(path).read().splitlines()
    i = lines.index("-END HEADER-")
    from io import StringIO
    df = pd.read_csv(StringIO("\n".join(lines[i + 1:])))
    return df.replace(-999, np.nan).replace(-999.0, np.nan)

# ---------------- NASA POWER daily ----------------
d = read_power(os.path.join(D, "nasa/daily_2001_2024.csv"))
d["date"] = pd.to_datetime(dict(year=d.YEAR, month=d.MO, day=d.DY))
g = d.set_index("date")["ALLSKY_SFC_SW_DWN"]
print("NASA daily missing:", int(g.isna().sum()), "of", len(g))
g = g.dropna()
mean = g.mean()
res["nasa_daily_mean"] = mean
nasa_month = g.groupby(g.index.month).mean()
annual = g.groupby(g.index.year).mean()
res["nasa_annual_min"] = (int(annual.idxmin()), annual.min())
res["nasa_annual_max"] = (int(annual.idxmax()), annual.max())
res["nasa_annual_std"] = annual.std()
# worst individual months (year-month)
ym = g.groupby([g.index.year, g.index.month]).mean()
res["nasa_worst_yearmonth"] = [(f"{y}-{m:02d}", round(v, 2)) for (y, m), v in ym.nsmallest(5).items()]
res["pct_days_lt3"] = (g < 3).mean() * 100
res["pct_days_lt2"] = (g < 2).mean() * 100
res["nasa_p10_day"] = g.quantile(0.10)

def runs(mask):
    """lengths of consecutive True runs"""
    out, n = [], 0
    for v in mask:
        if v: n += 1
        else:
            if n: out.append(n)
            n = 0
    if n: out.append(n)
    return out

nyears = g.index.year.nunique()
lowstats = {}
for frac in (0.5, 0.6):
    thr = frac * mean
    m = (g < thr)
    r = runs(m.values)
    # per-year counts (runs attributed to the year they start)
    per_year = {}
    n = 0; start = None
    for dt, v in m.items():
        if v:
            if n == 0: start = dt
            n += 1
        else:
            if n: per_year.setdefault(start.year, []).append(n)
            n = 0
    if n: per_year.setdefault(start.year, []).append(n)
    ge2 = [sum(1 for x in per_year.get(y, []) if x >= 2) for y in sorted(set(g.index.year))]
    ge3 = [sum(1 for x in per_year.get(y, []) if x >= 3) for y in sorted(set(g.index.year))]
    # longest run with dates
    best, n, s = (0, None), 0, None
    for dt, v in m.items():
        if v:
            if n == 0: s = dt
            n += 1
            if n > best[0]: best = (n, s)
        else: n = 0
    lowstats[f"{int(frac*100)}%"] = dict(
        threshold=round(thr, 2), days_pct=round(m.mean() * 100, 2),
        days_per_year=round(m.sum() / nyears, 1),
        longest_run=best[0], longest_run_start=str(best[1].date()) if best[1] else None,
        runs_ge2_per_year=round(np.mean(ge2), 2), runs_ge2_max_year=max(ge2),
        runs_ge3_per_year=round(np.mean(ge3), 2), runs_ge3_max_year=max(ge3),
        runs_total=len(r))
res["low_runs"] = lowstats
# worst rolling 3/5/7-day mean (energy deficit for storage)
for w in (3, 5, 7):
    rr = g.rolling(w).mean()
    res[f"nasa_min_{w}day_mean"] = (str(rr.idxmin().date()), round(rr.min(), 2))

# ---------------- NASA POWER hourly ----------------
hs = []
for y in range(2015, 2025):
    h = read_power(os.path.join(D, f"nasa/hourly_{y}.csv"))
    hs.append(h)
h = pd.concat(hs)
h["ts"] = pd.to_datetime(dict(year=h.YEAR, month=h.MO, day=h.DY, hour=h.HR), utc=True)
h = h.set_index("ts")
print("NASA hourly missing GHI:", int(h.ALLSKY_SFC_SW_DWN.isna().sum()), "of", len(h))
# convert to local time (WAT = UTC+1) for daily sums
hl = h.tz_convert("Africa/Brazzaville")
hd = hl["ALLSKY_SFC_SW_DWN"].resample("D").sum(min_count=20) / 1000.0
hd = hd[(hd.index.year >= 2015) & (hd.index.year <= 2024)].dropna()
res["nasa_hourly_mean"] = hd.mean()
nasa_h_month = hd.groupby(hd.index.month).mean()
cs = hl["CLRSKY_SFC_SW_DWN"].resample("D").sum(min_count=20) / 1000.0
res["nasa_hourly_clearsky_mean"] = cs.mean()
res["nasa_hourly_T2M_mean"] = h.T2M.mean()
res["nasa_hourly_WS10M_mean"] = h.WS10M.mean()
res["nasa_hourly_peak_Wm2"] = h.ALLSKY_SFC_SW_DWN.max()
res["nasa_hourly_annual"] = {int(k): round(v, 3) for k, v in hd.groupby(hd.index.year).mean().items()}
# daily 2015-2024 from daily product for consistency check
g15 = g[(g.index.year >= 2015)]
res["nasa_daily_2015_2024_mean"] = g15.mean()

# ---------------- NASA climatology ----------------
c = json.load(open(os.path.join(D, "nasa/clim.json")))["properties"]["parameter"]
clim = pd.Series([c["ALLSKY_SFC_SW_DWN"][m.upper()] for m in MON], index=range(1, 13))
res["nasa_clim_ann"] = c["ALLSKY_SFC_SW_DWN"]["ANN"]
res["nasa_clim_clrsky_ann"] = c["CLRSKY_SFC_SW_DWN"]["ANN"]

# ---------------- PVGIS MRcalc ----------------
def mr(path):
    j = json.load(open(path))
    df = pd.DataFrame(j["outputs"]["monthly"])
    df["nd"] = [calendar.monthrange(y, m)[1] for y, m in zip(df.year, df.month)]
    df["Hh_d"] = df["H(h)_m"] / df["nd"]
    monthly = df.groupby("month")["Hh_d"].mean()
    yr = df.groupby("year").apply(lambda x: x["H(h)_m"].sum() / x["nd"].sum())
    meta = j["inputs"]["meteo_data"]
    return monthly, yr, (meta["year_min"], meta["year_max"]), df

mrs = {}
for name, f in [("SARAH3", "pvgis/mr_PVGIS-SARAH3.json"), ("ERA5", "pvgis/mr_PVGIS-ERA5.json"),
                ("SARAH2", "pvgis/v52_mr_SARAH2.json")]:
    mm, yr, per, df = mr(os.path.join(D, f))
    mrs[name] = mm
    res[f"pvgis_{name}_ghi_mean"] = (df["H(h)_m"].sum() / df["nd"].sum())
    res[f"pvgis_{name}_period"] = per
    res[f"pvgis_{name}_annual_min"] = (int(yr.idxmin()), yr.min())
    res[f"pvgis_{name}_annual_max"] = (int(yr.idxmax()), yr.max())

# ---------------- PVGIS PVcalc ----------------
pv = {}
for name, f in [("SARAH3", "pvgis/pv_PVGIS-SARAH3.json"), ("ERA5", "pvgis/pv_PVGIS-ERA5.json"),
                ("SARAH2", "pvgis/v52_pv_SARAH2.json")]:
    j = json.load(open(os.path.join(D, f)))
    t = j["outputs"]["totals"]["fixed"]
    ms = j["inputs"]["mounting_system"]["fixed"]
    pv[name] = pd.Series({m["month"]: m["E_d"] for m in j["outputs"]["monthly"]["fixed"]})
    res[f"pvcalc_{name}"] = dict(E_y=t["E_y"], E_d=t["E_d"], SD_y=t["SD_y"], l_total=t["l_total"],
                                 l_tg=t["l_tg"], Hi_d=t["H(i)_d"], slope=ms["slope"]["value"],
                                 azimuth=ms["azimuth"]["value"], worst_month=int(pv[name].idxmin()),
                                 worst_Ed=pv[name].min())

# ---------------- PVGIS seriescalc (hourly 2005-2023, SARAH3 and ERA5) ----------------
for name in ("SARAH3", "ERA5"):
    j = json.load(open(os.path.join(D, f"pvgis/series_PVGIS-{name}_2005_2023.json")))
    s = pd.DataFrame(j["outputs"]["hourly"])
    s["ts"] = pd.to_datetime(s.time, format="%Y%m%d:%H%M", utc=True)
    s = s.set_index("ts").tz_convert("Africa/Brazzaville")
    e = s["P"].resample("D").sum() / 1000.0  # kWh/kWp/day
    e = e[(e.index.year >= 2005) & (e.index.year <= 2023)]
    ey = e.groupby(e.index.year).sum()
    res[f"series_{name}"] = dict(
        mean_kWh_kWp_day=e.mean(), annual_min=(int(ey.idxmin()), ey.min()),
        annual_max=(int(ey.idxmax()), ey.max()),
        worst_yearmonth=[(f"{y}-{m:02d}", round(v, 2)) for (y, m), v in
                         e.groupby([e.index.year, e.index.month]).mean().nsmallest(3).items()],
        p10_day=e.quantile(0.1), pct_days_lt_half=(e < 0.5 * e.mean()).mean() * 100,
        min7=round(e.rolling(7).mean().min(), 2), min3=round(e.rolling(3).mean().min(), 2),
        y2023=ey.get(2023))
    if name == "SARAH3":
        ser_month = e.groupby(e.index.month).mean()
j = json.load(open(os.path.join(D, "pvgis/series_PVGIS-SARAH3_2023.json")))
s = pd.DataFrame(j["outputs"]["hourly"])
res["series_SARAH3_2023_kWh_kWp"] = s["P"].sum() / 1000.0

# ---------------- PVGIS TMY ----------------
j = json.load(open(os.path.join(D, "pvgis/tmy_SARAH3.json")))
t = pd.DataFrame(j["outputs"]["tmy_hourly"])
res["tmy_ghi_kwh_m2_day"] = t["G(h)"].sum() / 1000.0 / 365
res["tmy_months"] = j["outputs"]["months_selected"]

# ---------------- Global Solar Atlas ----------------
gj = json.load(open(os.path.join(D, "gsa/lta.json")))
ga = gj["annual"]["data"]; gm = gj["monthly"]["data"]
nd = [calendar.monthrange(2023, m)[1] for m in range(1, 13)]
gsa_ghi_m = pd.Series([v / n for v, n in zip(gm["GHI"], nd)], index=range(1, 13))
gsa_pv_m = pd.Series([v / n for v, n in zip(gm["PVOUT_csi"], nd)], index=range(1, 13))
res["gsa"] = dict(GHI_y=ga["GHI"], GHI_d=ga["GHI"] / 365, PVOUT_y=ga["PVOUT_csi"], PVOUT_d=ga["PVOUT_csi"] / 365,
                  OPTA=ga["OPTA"], DIF_frac=ga["DIF"] / ga["GHI"], worst_month=int(gsa_pv_m.idxmin()),
                  worst_PVOUT_d=gsa_pv_m.min())

# ---------------- Monthly table ----------------
tab = pd.DataFrame({
    "NASA_daily_2001_24": nasa_month, "NASA_hourly_2015_24": nasa_h_month, "NASA_clim": clim,
    "PVGIS_SARAH3_GHI": mrs["SARAH3"], "PVGIS_ERA5_GHI": mrs["ERA5"], "PVGIS_SARAH2_GHI": mrs["SARAH2"],
    "GSA_GHI": gsa_ghi_m,
    "PVGIS_SARAH3_Ed": pv["SARAH3"], "PVGIS_ERA5_Ed": pv["ERA5"], "SARAH3_series_Ed": ser_month,
    "GSA_PVOUT_d": gsa_pv_m})
tab.index = MON
tab.loc["Year"] = [res["nasa_daily_mean"], res["nasa_hourly_mean"], res["nasa_clim_ann"],
                   res["pvgis_SARAH3_ghi_mean"], res["pvgis_ERA5_ghi_mean"], res["pvgis_SARAH2_ghi_mean"],
                   res["gsa"]["GHI_d"], res["pvcalc_SARAH3"]["E_d"], res["pvcalc_ERA5"]["E_d"],
                   res["series_SARAH3"]["mean_kWh_kWp_day"], res["gsa"]["PVOUT_d"]]
tab = tab.round(2)
tab.to_csv(os.path.join(OUT, "monthly_table.csv"))
print(tab.to_string())

# ---------------- Sizing ----------------
siz = []
def add(label, spec_d):
    siz.append(dict(case=label, kWh_kWp_day_delivered=round(spec_d, 3), kWp=round(LOAD / spec_d)))
ghi_cases = {"Note GHI 4.5": 4.5, "NASA mean": res["nasa_daily_mean"], "NASA worst month": nasa_month.min(),
             "PVGIS-SARAH3 GHI mean": res["pvgis_SARAH3_ghi_mean"], "PVGIS-SARAH3 GHI worst month": mrs["SARAH3"].min(),
             "GSA GHI mean": res["gsa"]["GHI_d"], "GSA GHI worst month": gsa_ghi_m.min()}
for k, v in ghi_cases.items(): add(f"GHI x 0.75 | {k} ({v:.2f})", v * ETA)
for k, v in {"PVGIS-SARAH3 annual": res["pvcalc_SARAH3"]["E_d"], "PVGIS-SARAH3 worst month": pv["SARAH3"].min(),
             "PVGIS-ERA5 annual": res["pvcalc_ERA5"]["E_d"], "PVGIS-ERA5 worst month": pv["ERA5"].min(),
             "GSA PVOUT annual": res["gsa"]["PVOUT_d"], "GSA PVOUT worst month": gsa_pv_m.min()}.items():
    add(f"Yield x 0.85 | {k} ({v:.2f})", v * BATNET)
add("Note 3.2", 3.2); add("Note 3.6", 3.6)
sz = pd.DataFrame(siz); sz.to_csv(os.path.join(OUT, "sizing.csv"), index=False)
print(sz.to_string())

json.dump(res, open(os.path.join(OUT, "summary.json"), "w"), indent=1, default=lambda o: float(o) if hasattr(o, "__float__") else str(o))
for k, v in res.items(): print(k, ":", v)
