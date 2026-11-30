"""Check every journal reference in site/data.js against Crossref: the DOI resolves and the title matches.
Run: python tools/check_refs.py   (needs the internet; prints one line per DOI and fails on a mismatch)"""
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

DATA = Path(__file__).parent.parent / "site" / "data.js"
UA = {"User-Agent": "mitate-site/1.0 (reference check)"}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    refs = re.findall(r'(\w+): \["[^"]*", "([^"]*)", "[^"]*"\]', DATA.read_text(encoding="utf-8"))
    bad = 0
    for key, full in refs:
        m = re.search(r"doi:(10\.\S+)$", full)
        if not m:
            continue
        doi = m.group(1)
        msg = json.load(urllib.request.urlopen(urllib.request.Request("https://api.crossref.org/works/" + urllib.parse.quote(doi), headers=UA), timeout=60))["message"]
        title = norm(msg.get("title", [""])[0])
        ours = norm(full.split(").", 1)[1].split(".")[0]) if ")." in full else ""
        ok = ours[:40] in title or title[:40] in ours
        bad += not ok
        print(("OK  " if ok else "BAD ") + f"{key:16s} {doi}  {msg.get('title', [''])[0][:70]}")
    assert bad == 0, f"{bad} reference(s) do not match Crossref"


if __name__ == "__main__":
    main()
