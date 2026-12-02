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
for s in [f"{breakeven} clinics", f"¥{som / 1e6:.0f} million", f"{payback} months", f"¥{tam / 1e9:.1f} billion", f"{CLINICS:,}"]:
    assert s in site, f"site/index.html does not quote {s}"
print("numbers.tex written;", len(M), "values; site agrees")
