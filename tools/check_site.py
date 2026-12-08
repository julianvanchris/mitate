"""Static checks on the Mitate site sources. Run: python tools/check_site.py
- every cited key exists in REFS; lists references nobody cites
- every evidence key used by the cases exists
- the deck's text has no minus sign before a number and no "N/N" counts (pitch style)
- node --check on every script"""
import re
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).parent.parent / "site"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    data = (SITE / "data.js").read_text(encoding="utf-8")
    html = (SITE / "index.html").read_text(encoding="utf-8")
    deck = (SITE / "deck.js").read_text(encoding="utf-8")
    block = lambda name: data.split(f"const {name} = {{", 1)[1].split("\n  };", 1)[0]
    refs = set(re.findall(r"^    (\w+): \[\"", block("REFS"), re.M))
    ev = set(re.findall(r"^    (q_\w+): \[\"", block("EVIDENCE"), re.M))
    cited = set(re.findall(r'data-r="(\w+)"', html))
    cited |= set(re.findall(r'ref: "(\w+)"', data))
    cited |= {k for k in re.findall(r'\[\"(\w+)\", \"(?:cached|retrieved)\"', data)}
    for c in re.findall(r"cites: \[([^\]]*)\]", data):
        cited |= set(re.findall(r'"(\w+)"', c))
    missing = sorted(cited - refs)
    assert not missing, f"cited but not in REFS: {missing}"
    used_ev = set(re.findall(r'"(q_\w+)"', data)) - ev
    assert not used_ev, f"evidence keys without a passage: {sorted(used_ev)}"
    print(f"references: {len(refs)} defined, {len(cited)} cited; never cited: {sorted(refs - cited) or 'none'}")
    # pitch style on slide text: the template literals of SL.push
    plan = (SITE / "bizplan.js").read_text(encoding="utf-8")
    text = " ".join(re.findall(r"SL\.push\(\[(.*?)\]\);", deck, re.S) + re.findall(r"add\(\d+, \"s-\w+\", (.*?)\);\n", plan, re.S))
    text = re.sub(r"\$\{[^}]*\}", " ", re.sub(r"<[^>]+>", " ", text))
    assert not re.search(r"[−-]\s?\d", text), "minus sign before a number in the deck"
    assert not re.search(r"\b\d+\s?/\s?\d+\b", text), "N/N count in the deck"
    for js in sorted(SITE.glob("*.js")):
        r = subprocess.run(["node", "--check", str(js)], capture_output=True, text=True)
        assert r.returncode == 0, f"{js.name}: {r.stderr}"
    print("deck wording OK · scripts parse · all checks passed")


if __name__ == "__main__":
    main()
