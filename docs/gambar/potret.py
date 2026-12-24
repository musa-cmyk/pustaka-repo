#!/usr/bin/env python3
"""Memotret Pustaka Repo untuk README. Pemakaian: python3 docs/gambar/potret.py <folder-hasil>
Yang dijalankan adalah kode aplikasi yang sebenarnya, di salinan sementara, dengan data contoh dari contoh.json.
Karena itu tidak ada akun atau proyek milik orang lain di dalam gambar. Angka jumlah repo dan skill diambil dari indeks terbaru."""
import functools, http.server, io, json, os, pathlib, shutil, subprocess, sys, tarfile, tempfile, threading, urllib.request
from playwright.sync_api import sync_playwright

sini = pathlib.Path(__file__).resolve().parent
akar = sini.parents[1]
hasil = pathlib.Path(sys.argv[1]).resolve()
hasil.mkdir(parents=True, exist_ok=True)
C = json.loads((sini / "contoh.json").read_text(encoding="utf8"))
kerja = pathlib.Path(tempfile.mkdtemp(prefix="potret-"))
dasar = "/pustaka-repo/"


def tulis(p, isi):
    p = kerja / p
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(isi if isinstance(isi, str) else json.dumps(isi, ensure_ascii=False), encoding="utf8")


def siapkan():
    for n in ("src", "public", "scripts", "data", "meta"):
        shutil.copytree(akar / n, kerja / n, ignore=shutil.ignore_patterns("indeks", "repos", "panduan", "__pycache__"))
    for n in ("package.json", "astro.config.mjs"):
        shutil.copy(akar / n, kerja / n)
    os.symlink(akar / "node_modules", kerja / "node_modules")
    pemilik, repo = C["pemilik"], {}
    for nama, judul, rak, bintang, bahasa, deskripsi, fungsi in C["pilihan"]:
        slug = f"{pemilik}__{nama}"
        tulis(f"data/repos/{slug}.json", {"id": bintang, "repo": f"{pemilik}/{nama}", "judul": judul, "deskripsi": deskripsi, "kategori": rak, "ditambahkan": "2026-12-24", "pengirim": "musa-cmyk"})
        tulis(f"data/panduan/{slug}.md", C["panduan"].replace("{fungsi}", fungsi))
        repo[slug] = {"nama": f"{pemilik}/{nama}", "bintang": bintang, "bahasa": bahasa, "lisensi": "MIT", "topik": [], "arsip": False, "diperbarui": "2026-12-20T00:00:00Z", "asli": deskripsi}
    tulis("data/statistik.json", {"diperiksa": "2026-12-24T00:00:00Z", "repo": repo})
    tulis("data/koleksi.json", [{"id": i, "judul": j, "ikon": k, "deskripsi": d, "isi": [{"repo": f"{pemilik}__{n}", "alasan": d} for n in isi]} for i, j, k, d, isi in C["koleksi"]])
    for n in ("riwayat", "skill", "keterangan-skill", "tulisan"):
        tulis(f"data/{n}.json", {})
    with urllib.request.urlopen("https://github.com/musa-cmyk/pustaka-repo/releases/download/data-jelajah/indeks.tar.gz", timeout=300) as r:
        meta = json.loads(tarfile.open(fileobj=io.BytesIO(r.read())).extractfile("indeks/meta.json").read())
    asli_pilihan = [json.loads(f.read_text(encoding="utf8"))["kategori"] for f in (akar / "data/repos").glob("*.json")]
    bahasa = sorted({r[3] for r in C["otomatis"]})
    meta.update(bahasa=bahasa, lisensi=["MIT"], disusun="contoh", sumber={"berkas": "skill-sumber.json", "jumlah": 0, "ukuran": 2}, atasSkill={"berkas": "skill-atas.json", "jumlah": 0, "ukuran": 2}, atas={"berkas": "repo-atas.json", "jumlah": 0, "ukuran": 2})
    for k in meta["kategori"]:
        baris = [[f"{pemilik}/{n}", b, d, asli, bahasa.index(bhs), 0, 227, 0, "", f, ""] for n, rak, b, bhs, asli, d, f in C["otomatis"] if rak == k["id"]]
        k["jumlah"] = len(baris)
        k["total"] += asli_pilihan.count(k["id"]) - sum(x[2] == k["id"] for x in C["pilihan"])  # jumlah di rak sama dengan situs
        tulis(f"public/indeks/{k['berkas']}", baris)
    for n in ("repo-atas", "skill-atas", "skill-sumber"):
        tulis(f"public/indeks/{n}.json", [])
    tulis("public/indeks/meta.json", meta)


siapkan()
subprocess.run(["npx", "astro", "build"], cwd=kerja, check=True, stdout=subprocess.DEVNULL)
os.makedirs(kerja / "www")
shutil.move(kerja / "dist", kerja / "www/pustaka-repo")


class Diam(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Diam, directory=str(kerja / "www")))
threading.Thread(target=server.serve_forever, daemon=True).start()
alamat = f"http://127.0.0.1:{server.server_port}{dasar}"

with sync_playwright() as p:
    b = p.chromium.launch()

    def buka(lebar, tinggi, skala, gelap=False):
        c = b.new_context(viewport={"width": lebar, "height": tinggi}, device_scale_factor=skala, color_scheme="dark" if gelap else "light", locale="id-ID", service_workers="block")
        g = c.new_page()
        g.add_init_script("sessionStorage.setItem('pustaka:layar', '1')")
        g.goto(alamat, wait_until="networkidle")
        g.locator("#lonceng").click()  # pengumuman ditandai sudah dibaca
        g.keyboard.press("Escape")
        return g

    def ke(g, jalur):
        g.goto(alamat + jalur, wait_until="networkidle")
        g.wait_for_timeout(500)

    def potret(g, nama):
        g.wait_for_timeout(400)
        g.screenshot(path=hasil / f"{nama}.png")
        print("potret", nama, flush=True)

    def gulir(g, penanda, jarak=16):
        g.evaluate("([p, j]) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, p ? document.querySelector(p).getBoundingClientRect().top + scrollY - j : 0); }", [penanda, jarak])

    g = buka(390, 780, 2)
    g.locator(".cari input").fill("alat potong video")
    g.wait_for_timeout(600)
    g.mouse.move(5, 700)
    gulir(g, None)
    potret(g, "hp-cari")
    ke(g, "?kategori=video&q=alat+potong+video")
    gulir(g, ".kepala-daftar")
    potret(g, "hp-hasil")
    ke(g, f"repo/{C['pemilik']}__potong-video/")
    gulir(g, ".kembali", 28)
    potret(g, "hp-panduan")
    gulir(g, None)
    g.locator("#bagikan").click()
    potret(g, "hp-bagikan")
    g = buka(1280, 1010, 1.5)
    ke(g, "")
    potret(g, "laptop-terang")
    g = buka(1280, 1010, 1.5, True)
    ke(g, "?kategori=ai")
    gulir(g, ".kepala-daftar", 28)
    potret(g, "laptop-gelap")
    b.close()
shutil.rmtree(kerja)
