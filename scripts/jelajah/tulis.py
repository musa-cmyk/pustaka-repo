"""Menulis deskripsi dan fungsi tiap repo dengan model terbuka Gemma 4 di mesin robot sendiri, tanpa layanan luar atau key.

Pemakaian: tulis.py bahan.json hasil.json [bagian/jumlah] [menit]
bahan.json  [[kunci, jenis, nama, topik, bahasa kode, deskripsi asli], ...] urut dari yang paling banyak bintangnya
hasil.json  {kunci: [deskripsi, fungsi, deskripsi Inggris]}. Isi kosong berarti sudah dicoba, tetapi tidak lolos pemeriksaan
"""
import json, os, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

SERVER = os.environ.get("SERVER", "http://127.0.0.1:8080")
BERSAMAAN = int(os.environ.get("BERSAMAAN", "4"))
PETUNJUK = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "petunjuk.txt"), encoding="utf8").read()
"""Deskripsi sependek ini jarang menjelaskan isinya, jadi awal README ikut dibaca."""
PENDEK = 36
ASING = re.compile(r"[\u0400-\u04ff\u0590-\u06ff\u0900-\u097f\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]")
INDONESIA = re.compile(r"\b(yang|dan|untuk|di|dengan|dari|dalam|ke|pada|berisi|atau|adalah|secara|berbasis|oleh|sebagai|bisa|tanpa|agar|cara|buatan|versi|tentang)\b", re.I)
"""Singkatan dan nama yang wajar muncul walau tidak ada di teks asli."""
UMUM = set("""ai api apis app apps cli css gui html http https ide ios ipados iphone ipad javascript json linux llm llms macos markdown ml mysql nlp node.js nodejs npm nosql
ocr os pc pdf php postgresql python qr rest restful sdk seo sql ssh svg tcp typescript ui url usb ux vr ar vpn web windows xml yaml github git gpu cpu id 2d 3d rpc grpc tls ssl
dns iot ci cd oop orm mvc mvvm jvm dom ssr spa pwa saas devops rag mcp tts stt asr nas ram rom hp tv crud csv gif jpg png rss smtp ip lan wifi tui rnn cnn gan nft evm defi dsl
chatgpt openai webassembly wasm devtools repl aws k8s c++ c# .net objective-c rl cv llm-based vscode""".split())


def ambil(alamat, data=None, waktu=30):
    kepala = {"User-Agent": "pustaka-repo", **({"Content-Type": "application/json"} if data else {})}
    with urllib.request.urlopen(urllib.request.Request(alamat, data=data, headers=kepala), timeout=waktu) as r:
        return r.read(400000).decode("utf8", "ignore")


def readme(nama, batas):
    """Awal README, tanpa kode, gambar, dan lencana. Hanya dibaca sebagai bahan."""
    for berkas in ("README.md", "readme.md", "README.rst", "Readme.md", "README", "README_EN.md"):
        try:
            t = ambil(f"https://raw.githubusercontent.com/{nama}/HEAD/{berkas}")
        except Exception:
            continue
        t = re.sub(r"<!--.*?-->|```.*?```|!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])|<[^>]+>", " ", t, flags=re.S)
        t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
        t = re.sub(r"https?://\S+|[#*_`|>=~-]{2,}|\s+", " ", t).strip()
        if len(t) > 20:
            return t[:batas]
    return ""


def rapi(t):
    t = re.sub(r"[*`]+", "", t).replace(" \u2014 ", ", ").replace("\u2014", ", ").strip().strip('"').strip()
    for pola, ganti in ((r"^(Ini adalah|Ini merupakan|Repo(sitori|sitory)? ini (adalah|berisi|merupakan)) (?=\w)", ""), (r"\bAnda sendiri\b", "sendiri"), (r"\bAnda\b", "kamu"), (r"\b[Ss]umber terbuka\b", "open source"), (r"\balur kerja\b", "workflow"), (r"\bAlur kerja\b", "Workflow"), (r"\bkerangka kerja\b", "framework"), (r"\bpustaka (?=[A-Z])", "library "), (r"\b[Pp]embelajaran mesin\b", "machine learning"), (r"\bperangkat lunak\b", "software"), (r"\bPerangkat lunak\b", "Software"), (r"\b[Aa]gent? AI\b|\bAI-agent\b", "AI agent"), (r"\b[Dd]aftar periksa\b", "checklist"), (r"\bklien (?=[A-Zp])", "client "), (r"\bKlien\b", "Client"), (r"\b[Pp]embelajaran mendalam\b", "deep learning"), (r"\b[Mm]odel bahasa besar \(LLM\)", "LLM"),
                        (r"\b([Rr])epository\b", r"\1epo"), (r"\b([Rr])epositori\b", r"\1epo"), (r"\s+([,.;:!?])", r"\1"), (r"\s+", " ")):
        t = re.sub(pola, ganti, t)
    return t[:1].upper() + t[1:] if re.match(r"[a-z]+[ ,.]", t) else t


def nama_diri(t):
    """Nama produk, singkatan, dan angka. Yang tidak ada di bahan berarti karangan."""
    hasil = set()
    for k in re.findall(r"[A-Za-z0-9][\w.+#/-]*[\w+#]|\d", t):
        for b in re.split(r"[/-]", k):
            b = b.strip(".")
            if re.search(r"\d|[a-z][A-Z]", b) or re.fullmatch(r"[A-Z]{2,}s?", b):
                hasil.add(b.lower())
    return hasil


def lolos(bahan, d, f, e, skill, perlu_en):
    if not 12 <= len(d) <= 700 or d[-1] not in ".!?)" or ASING.search(d + f + e) or re.search(r"https?://|www\.|\.\.\.|\u2026", d + f):
        return "bentuk"
    if len(d) > 60 and not INDONESIA.search(d):
        return "bukan Indonesia"
    if not skill and not (re.match(r"Untuk \S", f) and 10 <= len(f) <= 220 and f[-1] == "."):
        return "fungsi"
    if perlu_en and not 10 <= len(e) <= 500:
        return "inggris"
    if re.search(r"(\b\w{3,}\b)(\W+\1\b){2,}", d, re.I):
        return "berulang"
    ada = re.sub(r"[^a-z0-9.+#]", "", bahan.lower())
    karangan = [k for k in nama_diri(d + " " + f) - UMUM if re.sub(r"[^a-z0-9.+#]", "", k) not in ada and re.sub(r"[^a-z0-9.+#]", "", k).rstrip("s") not in ada]
    return "karangan: " + ", ".join(karangan) if karangan else ""


def tanya(daftar, suhu):
    isi = "\n\n".join(f"#{i}\n{b}" for i, b in enumerate(daftar, 1))
    data = json.dumps({"messages": [{"role": "system", "content": PETUNJUK}, {"role": "user", "content": isi}], "temperature": suhu, "max_tokens": 200 * len(daftar) + 60,
                       "cache_prompt": True, "chat_template_kwargs": {"enable_thinking": False}}).encode()
    teks = json.loads(ambil(f"{SERVER}/v1/chat/completions", data, 1800))["choices"][0]["message"]["content"]
    hasil = {}
    for bagian in re.split(r"(?m)^\s*\**#", teks)[1:]:
        nomor = re.match(r"\d+", bagian)
        baris = dict(re.findall(r"(?m)^\W*([DFE])\W*?:\s*(.+)$", bagian))
        if nomor and "D" in baris:
            hasil[int(nomor[0]) - 1] = tuple(rapi(baris.get(k, "")) for k in "DFE")
    return hasil


def kerjakan(kelompok):
    """Beberapa repo per permintaan. Yang tidak lolos diulang sendiri-sendiri, sekali."""
    siap = []
    for kunci, jenis, nama, topik, bhs, asli in kelompok:
        skill = jenis == "skill"
        latin = len(re.findall(r"[A-Za-z]", asli)) >= 12 and len(ASING.findall(asli)) < 6
        r = "" if skill or (len(asli) >= PENDEK) else readme(nama, 500 if asli else 1300)
        b = f"{'Skill' if skill else 'Repo'}: {nama}"
        if not skill:
            b += f"\nBahasa kode: {bhs or '-'}\nTopik: {topik or '-'}"
        b += f"\nDeskripsi asli: {asli[:900] or '(kosong)'}" + (f"\nAwal README: {r}" if r else "") + ("" if latin else "\nTulis juga baris E.")
        siap.append((kunci, b, skill, not latin, bool(asli or r)))
    hasil, alasan = {}, []
    ulang = [i for i, s in enumerate(siap) if s[4]]
    for s in siap:
        hasil[s[0]] = ["", "", ""]
    for putaran in (0, 1):
        jawaban = {}
        try:
            if putaran == 0 and ulang:
                j = tanya([siap[i][1] for i in ulang], 0)
                jawaban = {i: j[n] for n, i in enumerate(ulang) if n in j}
            elif ulang:
                jawaban = {i: j[0] for i in ulang for j in [tanya([siap[i][1]], 0.4)] if 0 in j}
        except Exception as g:
            print("gagal", type(g).__name__, g, flush=True)
        sisa = []
        for i in ulang:
            kunci, b, skill, en, _ = siap[i]
            d, f, e = jawaban.get(i, ("", "", ""))
            sebab = lolos(b, d, f, e, skill, en)
            if sebab:
                sisa.append(i)
                alasan.append((putaran, sebab, b.split("\n")[0], d))
            else:
                hasil[kunci] = [d, "" if skill else f, e if en else ""]
        ulang = sisa
    return hasil, alasan


def main():
    bagian, jumlah = map(int, (sys.argv[3] if len(sys.argv) > 3 else "0/1").split("/"))
    batas = time.time() + 60 * float(sys.argv[4] if len(sys.argv) > 4 else 150)
    antrean = json.load(open(sys.argv[1], encoding="utf8"))[bagian::jumlah]
    kelompok, isi, berat = [], [], 0
    for x in antrean:
        b = 100 + len(x[5]) // 4 + (330 if x[1] != "skill" and len(x[5]) < PENDEK else 0)
        if isi and (berat + b > 1700 or len(isi) >= 10):
            kelompok.append(isi)
            isi, berat = [], 0
        isi.append(x)
        berat += b
    if isi:
        kelompok.append(isi)
    baru, semua_alasan, mulai = {}, [], time.time()
    with ThreadPoolExecutor(BERSAMAAN) as kerja:
        for n, h in enumerate(kerja.map(lambda k: kerjakan(k) if time.time() < batas else None, kelompok), 1):
            if h:
                baru.update(h[0])
                semua_alasan += h[1]
            if n % 25 == 0 and h:
                json.dump(baru, open(sys.argv[2], "w", encoding="utf8"), ensure_ascii=False)
                print(f"{len(baru)}/{len(antrean)}, {len(baru) / (time.time() - mulai) * 60:.1f} per menit", flush=True)
    json.dump(baru, open(sys.argv[2], "w", encoding="utf8"), ensure_ascii=False)
    kosong = sum(not v[0] for v in baru.values())
    print(f"Selesai {len(baru)} dari {len(antrean)}, tidak lolos {kosong}, {len(baru) / max(1, time.time() - mulai) * 60:.1f} per menit")
    for a in semua_alasan[:60]:
        print("  ", *a, sep=" | ")


if __name__ == "__main__":
    main()
