#!/usr/bin/env python3
"""Merangkai gambar README dari hasil potret.py. Pemakaian: python3 docs/gambar/susun.py <folder-hasil-potret>"""
import io, pathlib, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright

sini = pathlib.Path(__file__).resolve().parent
akar, masuk = sini.parents[1], pathlib.Path(sys.argv[1]).resolve()
modul = akar / "node_modules"
lucide = lambda n: re.search(r"<svg[^>]*>(.*)</svg>", (modul / f"lucide-static/icons/{n}.svg").read_text(), re.S)[1]
isi = (sini / "susun.html").read_text(encoding="utf8")
for a, b in (("IN/", masuk.as_uri() + "/"), ("HURUF/", (modul / "@fontsource-variable").as_uri() + "/"), ("IKON", (akar / "public/ikon/ikon.svg").as_uri()), ("LUCIDE_BUKA", lucide("external-link")), ("LUCIDE_TAMBAH", lucide("plus"))):
    isi = isi.replace(a, b)
halaman = masuk / "_susun.html"
halaman.write_text(isi, encoding="utf8")
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={"width": 1700, "height": 1000})
    g.goto(halaman.as_uri())
    g.evaluate("document.fonts.ready")
    g.wait_for_timeout(500)
    for n in re.findall(r'id="([\w-]+)"', isi):
        tujuan = sini / f"{n}.webp"
        Image.open(io.BytesIO(g.locator(f"#{n}").screenshot(omit_background=True))).save(tujuan, quality=88, method=6)
        kb = tujuan.stat().st_size // 1024
        print(f"{n}.webp {kb} KB")
        assert kb < 200, f"{n} melebihi 200 KB"
    b.close()
halaman.unlink()
