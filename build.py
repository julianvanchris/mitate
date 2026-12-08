"""Assemble the Mitate site into one self-contained page: CSS, scripts and pictures (data URIs) inlined.
Writes two files:
  Evan) 113026_Mitate_Site.html   the standalone page (open it in any browser; later served by Streamlit)
  dist/mitate_artifact.html        the same page without <html>/<head>/<body>, for the claude.ai artifact
Run: python build.py"""
import base64
import json
import re

import segno
from pathlib import Path

HERE = Path(__file__).parent
SITE = HERE / "site"
SCRIPTS = ["data.js", "art.js", "poc.js", "main.js", "demo.js", "lab.js", "deck.js", "plannum.js", "bizplan.js", "scroll.js"]
APP_URL = "https://mitate-clinic.streamlit.app"                   # the Streamlit Community Cloud address (set when the app is created)
RAW = "https://github.com/julianvanchris/mitate/raw/main/static/"     # the deck files, for pages outside Streamlit
STANDALONE = HERE / "Evan) 113026_Mitate_Site.html"
ARTIFACT = HERE / "dist" / "mitate_artifact.html"


def page() -> str:
    read = lambda p: p.read_text(encoding="utf-8")
    safe = lambda s: s.replace("</script", "<\\/script")
    html = read(SITE / "index.html")
    qr = segno.make(APP_URL, error="m").svg_inline(dark="#1F1D1A", light="#F7F5F0", border=0, omitsize=True)
    site = {"url": APP_URL, "raw": RAW, "qr": qr}
    for mark, block in (("<!--STYLE-->", f"<style>{read(SITE / 'style.css')}</style>"),
                        ("<!--DATA-->", f"<script>{safe('window.MITATE_SITE=' + json.dumps(site) + ';')}</script>"),
                        ("<!--SCRIPTS-->", "".join(f"<script>{safe(read(SITE / f))}</script>" for f in SCRIPTS))):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, block)
    for img in sorted((SITE / "img").glob("*.webp")):         # each picture once, as a data URI
        ref = f"img/{img.name}"
        n = html.count(ref)
        assert n >= 1, f"{ref} is not used"
        assert n == 1, f"{ref} appears {n} times: it would be inlined {n} times"
        html = html.replace(ref, "data:image/webp;base64," + base64.b64encode(img.read_bytes()).decode())
    assert "img/" not in re.sub(r"data:image/webp;base64,[A-Za-z0-9+/=]+", "", html).replace("<img", ""), "a picture path was left over"
    return html


def artifact(html: str) -> str:
    """The artifact host adds its own doctype, head and body: keep the title, the fonts, the style and the body."""
    head = re.search(r"<head>(.*?)</head>", html, re.S).group(1)
    body = re.search(r"<body>(.*)</body>", html, re.S).group(1)
    head = re.sub(r'<meta (charset|name="viewport")[^>]*>\s*', "", head)
    return head.strip() + "\n" + body.strip() + "\n"


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    html = page()
    STANDALONE.write_text(html, encoding="utf-8")
    ARTIFACT.parent.mkdir(exist_ok=True)
    ARTIFACT.write_text(artifact(html), encoding="utf-8")
    print(f"{STANDALONE.name}: {len(html.encode()) // 1024} KB · {ARTIFACT.relative_to(HERE)}: {ARTIFACT.stat().st_size // 1024} KB")
