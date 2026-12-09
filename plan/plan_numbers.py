"""Every number in the Mitate canvas and business plan (mitate_plan.tex), recomputed with asserts.
Writes numbers.tex (LaTeX macros) for the document and checks the site quotes the same values.
Sourced counts come from the site's references (site/data.js); the rest are planning assumptions,
the defaults of the site's calculator (section 09). Run: python plan_numbers.py"""
from math import ceil
from pathlib import Path

HERE = Path(__file__).parent

# sourced
CLINICS = 105_207        # general clinics in Japan, 2024 (MHLW 2025, survey of medical institutions)
FOREIGN = 4_125_395      # foreign residents at the end of 2025 (Immigration Services Agency, 27 Mar 2026)
UBIE = 1_800             # institutions using Ubie's AI intake (product page, read 30 Nov 2026)
# planning assumptions
LISTEN, SECOND = 20_000, 40_000   # yen a month, the two tiers that need no approval
PRICE = 30_000           # average yen a month per clinic
SPEC_SHARE = 0.60        # clinics in our specialties: internal medicine, family medicine, paediatrics
TARGET_SHARE = 0.01      # clinics we aim to win
MARGIN = 0.75            # gross margin
CAC = 200_000            # cost to win one clinic, yen
TEAM_COST = 80_000_000   # team and overhead a year at scale, yen

spec, target = round(CLINICS * SPEC_SHARE), round(CLINICS * TARGET_SHARE)
year = PRICE * 12
tam, sam, som = CLINICS * year, spec * year, target * year
gp_clinic = year * MARGIN
payback = ceil(CAC / (PRICE * MARGIN))          # months, rounded up as on the site
breakeven = ceil(TEAM_COST / gp_clinic)          # clinics

assert spec == 63_124 and target == 1_052
assert round(tam / 1e9, 1) == 37.9 and round(sam / 1e9, 1) == 22.7 and round(som / 1e6) == 379
assert round(som * MARGIN / 1e6) == 284
assert gp_clinic == 270_000 and payback == 9
assert breakeven == 297 and round(100 * breakeven / CLINICS, 1) == 0.3
assert round(FOREIGN / 1e6, 1) == 4.1

# five-year projection for the business plan deck (Day 4): planning assumptions, replaced after the December tests
YEARS = [2027, 2028, 2029, 2030, 2031]
CLINICS_END = [3, 30, 150, 450, target]   # clinics at year end: the 2027 pilot (three clinics, free), then 1 % by 2031
TEAM_YEAR = [10, 30, 50, 70, 80]          # team and overhead, yen million a year; the last is TEAM_COST
assert TEAM_YEAR[-1] * 1e6 == TEAM_COST
rows, prev, cum = [], 0, 0.0
for y, end, team in zip(YEARS, CLINICS_END, TEAM_YEAR):
    paying = 0 if y == YEARS[0] else (prev + end) / 2        # average paying clinics in the year
    rev = paying * year / 1e6
    gp, acq = rev * MARGIN, (end - prev) * CAC / 1e6
    op = gp - team - acq
    cum += op
    rows.append(dict(year=y, clinics=end, rev=rev, gp=gp, team=team, acq=acq, op=op, cum=cum))
    prev = end
trough = -min(r["cum"] for r in rows)                        # cash needed before the first profitable year
first_profit = next(r["year"] for r in rows if r["op"] > 0)
stages = [("Grants", "2027", -rows[0]["op"]), ("Seed", "2028", -rows[1]["op"]), ("Series A", "2029 to 2030", -rows[2]["op"] - rows[3]["op"])]
stages = [(n, w, round(v, -1)) for n, w, v in stages]         # to the nearest ¥10 million
# the grants for the 2027 pilot: two calls a TUAT team can enter, read 9 Dec 2026 (NEDO NEP 2026 call page; GTIE GAP fund
# schedule for 2026 to 2028, gtie.jp news 44958). The 2027 dates assume each published cycle repeats; eligibility not yet checked.
GRANTS = [dict(name="NEDO NEP", course="開拓コース", m=3, call="Jan to Feb 2027", start="April 2027"),    # ¥250,000 a month, up to ¥3 million
          dict(name="GTIE GAP fund", course="entry course", m=5, call="early Mar 2027", start="July 2027")]  # up to ¥5 million; JST start in July
grant_found = sum(g["m"] for g in GRANTS)
assert grant_found == 8 and stages[0][2] - grant_found == 2       # the two calls cover ¥8 of the ¥10 million; ¥2 million not yet found
spend_team = sum(r["team"] for r in rows if r["op"] < 0)
spend_acq = sum(r["acq"] for r in rows if r["op"] < 0)
assert [round(r["rev"], 1) for r in rows] == [0.0, 5.9, 32.4, 108.0, 270.4]
assert [round(r["op"], 1) for r in rows] == [-10.6, -30.9, -49.7, -49.0, 2.4]
assert round(trough, 1) == 140.2 and first_profit == 2031
assert [s[2] for s in stages] == [10, 30, 100] and sum(s[2] for s in stages) == round(trough, -1) == 140
assert round(spend_team / (spend_team + spend_acq), 2) == 0.64

# the proof ladder for investors (business plan deck, slides 13 and 14): what each round must prove, by when, the bar it
# must clear and what we do if it does not. Money and clinic counts are the projection's; the bars reuse the plan's own
# assumptions (Listen price, average price, cost to win a clinic, break-even), so a passed gate turns an assumption into
# a measurement. The bars are ours, set before the tests.
assert [r["clinics"] for r in rows] == [3, 30, 150, 450, target] and TARGET_SHARE == 0.01
assert rows[2]["clinics"] < breakeven <= rows[3]["clinics"]        # running costs covered inside the Series A years
assert [s[1] for s in stages] == ["2027", "2028", "2029 to 2030"] and first_profit == 2031
gates = [
    dict(by="16 Dec 2026", money="No money", goal="Three tests: five doctors, five clinics, one adviser",
         prove="The next question changes a doctor's plan",
         bar="A plan changes in one of six cases, the planted error is caught, a clinic names who sells to it",
         pivot="Sell the intake and the note alone"),
    dict(by="Dec 2027", money=f"{stages[0][0]}, ¥{stages[0][2]:.0f} million", goal="Grants first; then Listen in three clinics, July to December, free",
         prove="Doctors use it in real visits", bar=f"Two of the three clinics agree to pay ¥{LISTEN:,} a month",
         pivot="Sell the language add-on to cities first"),
    dict(by="Dec 2028", money=f"{stages[1][0]}, ¥{stages[1][2]:.0f} million",
         goal="Thirty paying clinics; Second look in the pilot clinics; PMDA consulted",
         prove="Clinics pay, and we can win them", bar=f"¥{PRICE:,} a month on average; a clinic won for ¥{CAC:,} or less",
         pivot="Sell only through record vendors"),
    dict(by="Dec 2030", money=f"{stages[2][0]}, ¥{stages[2][2]:.0f} million",
         goal=f"{rows[3]['clinics']} clinics; the clinical study; application as device software",
         prove="It helps in real visits, and it scales",
         bar=f"Running costs covered from {breakeven} clinics; the study's endpoint agreed with PMDA",
         pivot="Stay a support tool, not a diagnosis"),
    dict(by=str(first_profit), money="No new money", goal=f"{target:,} clinics, one in a hundred",
         prove="The business stands on its own", bar="The first operating profit", pivot=""),
]

Y = r"\textyen"
M = {
    "Clinics": f"{CLINICS:,}", "SpecClinics": f"{spec:,}", "TargetClinics": f"{target:,}",
    "SpecShare": f"{SPEC_SHARE:.0%}".replace("%", r"\,\%"), "TargetShare": f"{TARGET_SHARE:.0%}".replace("%", r"\,\%"),
    "TAM": f"{Y}{tam / 1e9:.1f} billion", "SAM": f"{Y}{sam / 1e9:.1f} billion", "SOM": f"{Y}{som / 1e6:.0f} million",
    "GPtarget": f"{Y}{som * MARGIN / 1e6:.0f} million",
    "Price": f"{Y}{PRICE:,}", "Listen": f"{Y}{LISTEN:,}", "Second": f"{Y}{SECOND:,}",
    "Margin": f"{MARGIN:.0%}".replace("%", r"\,\%"), "CAC": f"{Y}{CAC:,}", "GPclinic": f"{Y}{gp_clinic:,.0f}",
    "Payback": f"{payback} months", "Breakeven": f"{breakeven}", "BreakevenShare": f"{100 * breakeven / CLINICS:.1f}\\,\\%",
    "TeamCost": f"{Y}{TEAM_COST / 1e6:.0f} million", "Foreign": f"{FOREIGN / 1e6:.1f} million", "Ubie": f"{UBIE:,}",
}
(HERE / "numbers.tex").write_text("% written by plan_numbers.py; do not edit\n" +
                                  "".join(f"\\newcommand{{\\{k}}}{{{v}}}\n" for k, v in M.items()), encoding="utf-8")

# the site quotes the same values in its quick view (section 12·b) and calculator
site = (HERE.parent / "site" / "index.html").read_text(encoding="utf-8")
for s in [f"{breakeven} clinics", f"¥{som / 1e6:.0f} million", f"{payback} months", f"¥{tam / 1e9:.1f} billion", f"{CLINICS:,}",
          f"raising ¥{stages[0][2]:.0f} million in grants", f"about ¥{round(trough, -1):.0f} million in three rounds", f"{target:,} in {YEARS[-1]}"]:
    assert s in site, f"site/index.html does not quote {s}"
print("numbers.tex written;", len(M), "values; site agrees")

# the same values for the business plan deck in the page (site/bizplan.js reads window.MITATE_PLAN)
import json
P = dict(clinics=CLINICS, foreign=FOREIGN, ubie=UBIE, listen=LISTEN, second=SECOND, price=PRICE, specShare=SPEC_SHARE,
         targetShare=TARGET_SHARE, margin=MARGIN, cac=CAC, teamCost=TEAM_COST, spec=spec, target=target, tam=tam, sam=sam,
         som=som, gpClinic=gp_clinic, payback=payback, breakeven=breakeven,
         rows=[{k: round(v, 1) if isinstance(v, float) else v for k, v in r.items()} for r in rows],
         trough=round(trough, -1), firstProfit=first_profit, stages=[dict(name=n, when=w, m=v) for n, w, v in stages],
         teamShare=round(spend_team / (spend_team + spend_acq), 2), gates=gates, grants=GRANTS, grantFound=grant_found)
(HERE.parent / "site" / "plannum.js").write_text(
    "/* written by plan/plan_numbers.py with asserts; do not edit. Planning assumptions except clinics, foreign, ubie. */\n"
    f"window.MITATE_PLAN = {json.dumps(P)};\n", encoding="utf-8")
print("site/plannum.js written: projection", [r["year"] for r in rows], "- need", round(trough, -1), "million yen")
