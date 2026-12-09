"""The PowerPoint deck as PowerPoint lays it out, against the PDF. Run: python tools/check_layout.py [pitch|plan]
Opens static/<deck>.pptx in PowerPoint (tools/check_pptx.ps1: Morph, overflow, PNG per slide, every text line), then reports
per slide: text lines of different boxes that collide, text past the slide's edges or within 4 mm of the bottom, text on top
of a picture, and how far the PowerPoint render differs from the browser's render of the same slide in the same Office fonts
(written by export_deck.py; the PDF if it is missing): mean difference of a blurred grey image (0-255) and the worst 40 px
cell, flagged above LIMIT. Exit code 1 on any problem."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import fitz
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent.parent
OUT = {"pitch": "Mitate_Pitch", "plan": "Mitate_Business_Plan_Deck"}
W, H = 960, 540   # points
LIMIT = 24        # mean grey difference in a 40 px cell above which a slide is flagged (set on the 9 Dec 2026 decks)


def grey(img):
    return np.asarray(img.convert("L").resize((320, 180), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5)), dtype=float)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    which = sys.argv[1] if len(sys.argv) > 1 else "plan"
    deck = HERE / "static" / f"{OUT[which]}.pptx"
    out = Path(tempfile.mkdtemp(prefix="mitate_layout_"))
    r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(HERE / "tools" / "check_pptx.ps1"), str(deck), str(out)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    print(r.stdout.strip())
    assert r.returncode == 0, r.stderr
    dump = json.loads((out / "lines.json").read_text(encoding="utf-8-sig"))
    pdf = fitz.open(HERE / "static" / f"{OUT[which]}.pdf")
    global REF
    REF = Path(tempfile.gettempdir()) / f"mitate_ref_{which}"   # the browser's render in the Office fonts, written by export_deck.py
    print("reference:", "the browser in Office fonts" if (REF / "s01.png").exists() else "the PDF (site fonts)")
    problems = []
    for s in dump:
        lines, pics, flags = s["lines"] or [], s["pics"] or [], []
        if isinstance(lines, dict): lines = [lines]
        if isinstance(pics, dict): pics = [pics]
        for a in range(len(lines)):
            A = lines[a]
            if A["shape"] == "!!num":
                continue
            if A["x"] < 0 or A["x"] + A["w"] > W + 1 or A["y"] < 0:
                flags.append(f"off the slide: '{A['text'][:24]}'")
            if A["y"] + A["h"] > H - 11:
                flags.append(f"within 4 mm of the bottom: '{A['text'][:24]}'")
            for B in lines[a + 1:]:
                if B["shape"] in (A["shape"], "!!num"):
                    continue
                ox = min(A["x"] + A["w"], B["x"] + B["w"]) - max(A["x"], B["x"])
                # PowerPoint's line box includes the leading; compare the inner 70 %, where the letters are
                ink = lambda L: (L["y"] + 0.15 * L["h"], L["y"] + 0.85 * L["h"])
                (a0, a1), (b0, b1) = ink(A), ink(B)
                oy = min(a1, b1) - max(a0, b0)
                if ox > 1.5 and oy > 0.2 * min(a1 - a0, b1 - b0):
                    flags.append(f"collide: '{A['text'][:22]}' × '{B['text'][:22]}'")
            for p in pics:
                if p["w"] > 900 and p["h"] > 500:      # a full-slide background picture
                    continue
                ox = min(A["x"] + A["w"], p["x"] + p["w"]) - max(A["x"], p["x"])
                oy = min(A["y"] + A["h"], p["y"] + p["h"]) - max(A["y"], p["y"])
                if ox > 3 and oy > 0.5 * A["h"]:
                    flags.append(f"on picture '{p['name']}': '{A['text'][:22]}'")
        k = s["slide"] - 1
        office = REF / f"s{s['slide']:02d}.png"
        if office.exists():
            ref = Image.open(office).convert("RGB").resize((1280, 720), Image.LANCZOS)
        else:
            ref = Image.frombytes("RGB", (1280, 720), pdf[k].get_pixmap(matrix=fitz.Matrix(1280 / pdf[k].rect.width, 720 / pdf[k].rect.height)).samples)
        d = np.abs(grey(Image.open(out / f"s{s['slide']:02d}.png")) - grey(ref))
        cells = d.reshape(18, 10, 32, 10).mean(axis=(1, 3))          # 40 px cells: a misplaced line shows here
        cy, cx = np.unravel_index(cells.argmax(), cells.shape)
        worst = f"worst cell {cells.max():4.1f} at x {cx * 40}, y {cy * 40}"
        if cells.max() > LIMIT:
            flags.append(f"differs from the browser near x {cx * 40}, y {cy * 40}")
        print(f"{s['slide']:02d} lines {len(lines):3d}  differs {d.mean():4.1f}, {worst}  {'; '.join(flags[:6]) or 'ok'}{' ...' if len(flags) > 6 else ''}")
        problems += [f"slide {s['slide']}: {f}" for f in flags]
    print(f"\nPNGs and lines.json: {out}")
    print(f"PROBLEMS ({len(problems)})" if problems else "no collisions, nothing off the slide")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
