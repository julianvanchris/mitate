"""Prepare the site's pictures from Kaitai Shinsho (1774) scans: public domain, via Wikimedia Commons.
Sources in tools/plates_src/ (Commons file names kept). Output: site/img/*.webp. Run: python tools/prep_images.py"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

HERE = Path(__file__).parent
SRC, OUT = HERE / "plates_src", HERE.parent / "site" / "img"
OUT.mkdir(parents=True, exist_ok=True)


def book_box(im, pad=14):
    """Bounding box of the open book: its pages are warm, the backdrop is cool."""
    a = np.asarray(im).astype(float)
    warm = a[:, :, 0] - a[:, :, 2]
    cols, rows = np.where(warm.mean(0) > 18)[0], np.where(warm.mean(1) > 18)[0]
    return cols.min() + pad, rows.min() + pad, cols.max() - pad, rows.max() - pad


def save(im, name, q):
    im.save(OUT / name, "WEBP", quality=q, method=6)
    print(f"{name:18s} {im.size} {(OUT / name).stat().st_size // 1024} KB")


# hero: the left page of the stomach-and-intestines spread (腸胃篇圖), in colour: its red notes are the translators'
spread = Image.open(SRC / "Chiikigakusaga_kaitaishinsho1-0028.jpg").convert("RGB")
x0, y0, x1, y1 = book_box(spread)
assert 900 < (x0 + x1) // 2 < 1100, "gutter estimate"
hero = spread.crop((x0 + 22, y0 - 6, 962, y1 + 2))
save(hero, "hero.webp", 84)

# dividers: whole spreads, grey; the page shows them as negatives (an X-ray look) under the mode numbers
for src, name in [("0024", "div_listen"), ("0032", "div_define"), ("0034", "div_ideate"), ("0033", "div_proto"),
                  ("0029", "div_test"), ("0007", "div_venture")]:
    im = Image.open(SRC / f"Chiikigakusaga_kaitaishinsho1-{src}.jpg").convert("RGB")
    im = ImageOps.autocontrast(ImageOps.grayscale(im.crop(book_box(im))), cutoff=1)
    im.thumbnail((1400, 1400))
    save(im, name + ".webp", 56)

# the book itself and the frontispiece's title cartouche (解體圖), for the prologue, in colour
book = Image.open(SRC / "Kaitai_shinsyo01_w800.jpg").convert("RGB")
save(book, "book.webp", 80)
front = Image.open(SRC / "KaitaiShinsho-Frontispiece_w800.jpg").convert("RGB")
w, h = front.size
save(front.crop((int(w * .32), int(h * .2), int(w * .68), int(h * .74))), "front.webp", 82)
