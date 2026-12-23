"""Menerjemahkan deskripsi ke bahasa Indonesia di mesin robot sendiri, tanpa layanan luar.

Pemakaian: terjemah.py teks.json simpanan.json hasil.json [bagian/jumlah] [menit]
teks.json     daftar teks asli
simpanan.json {teks asli: terjemahan} dari pengumpulan sebelumnya; hanya yang kosong dicoba lagi
hasil.json    terjemahan baru. Nilai kosong berarti tidak lolos pemeriksaan mutu
"""
import json, os, re, subprocess, sys, time

MODEL = {"en": "Helsinki-NLP/opus-mt-en-id", "zh": "Helsinki-NLP/opus-mt-zh-en"}
VERSI = {"Helsinki-NLP/opus-mt-en-id": "6e4c52d61a6b16fe3509b0267cbfec65011b860b"}
CJK = re.compile(r"[\u4e00-\u9fff]")
LAIN = re.compile(r"[\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff\u0e00-\u0e7f\u0900-\u097f]")


def bahasa(teks):
    if LAIN.search(teks):
        return None
    if CJK.search(teks):
        return "zh"
    return "en" if re.search(r"[A-Za-z]{2}", teks) else None


def siapkan(nama, tujuan):
    """Mengunduh model dan menyimpan ulang bobot berformat lama supaya bisa dikonversi."""
    import torch
    from huggingface_hub import snapshot_download
    snapshot_download(nama, revision=VERSI.get(nama), local_dir=tujuan, allow_patterns=["*.json", "*.spm", "pytorch_model.bin"])
    bobot = torch.load(f"{tujuan}/pytorch_model.bin", map_location="cpu", weights_only=True)
    torch.save({k: v.clone() for k, v in bobot.items()}, f"{tujuan}/pytorch_model.bin")
    return tujuan


class Penerjemah:
    def __init__(self, kode):
        import ctranslate2
        from transformers import AutoTokenizer
        nama = MODEL[kode]
        dir_model = f"model-{kode}"
        if not os.path.exists(f"{dir_model}/model.bin"):
            asal = siapkan(nama, f"asal-{kode}")
            subprocess.run(["ct2-transformers-converter", "--model", asal, "--output_dir", dir_model, "--quantization", "int8", "--force"], check=True)
            os.remove(f"{asal}/pytorch_model.bin")
        self.tok = AutoTokenizer.from_pretrained(f"asal-{kode}")
        self.model = ctranslate2.Translator(dir_model, device="cpu", inter_threads=1, intra_threads=os.cpu_count())

    def __call__(self, daftar, teliti=False):
        potong = [self.tok.convert_ids_to_tokens(self.tok.encode(t, truncation=True, max_length=200)) for t in daftar]
        hasil = self.model.translate_batch(potong, beam_size=6 if teliti else 2, max_batch_size=4096, batch_type="tokens", max_decoding_length=220, repetition_penalty=1 if teliti else 1.1, no_repeat_ngram_size=0 if teliti else 4)
        return [self.tok.decode(self.tok.convert_tokens_to_ids(h.hypotheses[0]), skip_special_tokens=True).strip() for h in hasil]


NAMA = set("""airflow android angular ansible apache arduino aws azure bash blender bootstrap chatgpt chrome chromium claude codex copilot
cookbook css cursor discord django docker electron emacs express excel facebook figma firebase firefox flask flutter gatsby gemini git github gitlab go godot
golang google gradle grafana graphql hadoop html http huggingface instagram ios java javascript jenkins jetpack jquery json jupyter kafka kotlin
kubernetes langchain laravel latex linux llama lua macos markdown matlab maven mongodb mysql neovim nestjs netflix next.js nginx node node.js notion
numpy nuxt nvidia obsidian openai opencv oracle pandas php playwright postgres postgresql powerpoint powershell prisma prometheus pytest python
pytorch qt rails raspberry react redis redux ruby rust safari scala scrapy selenium shopify slack spark spotify spring sqlite stripe supabase svelte
swift swiftui symfony tailwind telegram tensorflow terraform tiktok typescript ubuntu unity unreal vercel vim vite vue webpack wechat whatsapp windows
word wordpress xcode yaml youtube zsh""".split())
GANTI = [(r"\b[Kk]eterampilan\b", "skill"), (r"\bpengkodean\b", "coding"), (r"\b[Kk]ertas (riset|penelitian|akademik|ilmiah)\b", r"makalah \1"), (r"\bIOS\b", "iOS"),
         (r"\b[Pp]embelajaran [Mm]esin\b", "machine learning"), (r"\b[Ss]umber[- ]terbuka\b", "open source"), (r"\bkerangka kerja\b", "framework"), (r"\bAnda\b", "kamu"), (r"\b[Pp]erpustakaan\b", "pustaka"), (r"\bdestop\b", "desktop"), (r"\bpull permintaan\b", "pull request"), (r"\balur ?kerja\b", "alur kerja"), (r"\s+([,.;:!?)])", r"\1"), (r"\(\s+", "(")]


def penting(teks):
    """Kata yang harus tetap ada: nama produk, singkatan, dan kata berangka."""
    hasil = set()
    for k in re.findall(r"[A-Za-z][A-Za-z0-9.+#]*[A-Za-z0-9+#]|\d[\d.]+", teks):
        k = k.strip(".")
        if k.lower() in NAMA or re.search(r"[a-z][A-Z]|[A-Za-z]\d|\d", k) or re.fullmatch(r"[A-Z]{2,6}s?", k):
            hasil.add(k.lower().rstrip("s"))
    return hasil


def rapikan(hasil):
    hasil = hasil.replace("\u25aa", "-").replace("\u2047", "").strip()
    for pola, baru in GANTI:
        hasil = re.sub(pola, baru, hasil)
    return hasil[:1].upper() + hasil[1:] if hasil[:1].islower() and not re.match(r"[a-z]+[A-Z0-9.]", hasil) else hasil


def mutu(asal, hasil):
    """Terjemahan yang kehilangan nama, terpotong, atau berulang tidak dipakai."""
    if not hasil or not 0.55 * len(asal) <= len(hasil) <= 2.2 * len(asal) + 30:
        return False
    if re.search(r"(\b\w+\b)(\W+\1\b){2,}", hasil, re.I):
        return False
    kecil = hasil.lower()
    wajib = penting(asal)
    if sum(k not in kecil for k in wajib) > (0 if len(wajib) < 4 else 1):
        return False
    kata = lambda t: re.findall(r"[a-z]{3,}", t.lower())
    sama = set(kata(asal)) - {w for k in wajib for w in kata(k)}
    return not sama or len(sama & set(kata(hasil))) / len(sama) < 0.6


def nama_utuh(asal, hasil):
    """Nama produk di teks Mandarin harus selamat melewati dua kali terjemahan."""
    return not CJK.search(asal) or all(k in hasil.lower() for k in penting(asal))


def main():
    berkas_teks, berkas_simpanan, berkas_hasil = sys.argv[1:4]
    bagian, jumlah = map(int, (sys.argv[4] if len(sys.argv) > 4 else "0/1").split("/"))
    batas = time.time() + 60 * float(sys.argv[5] if len(sys.argv) > 5 else 120)
    simpanan = json.load(open(berkas_simpanan, encoding="utf8")) if os.path.exists(berkas_simpanan) else {}
    antrean = {"en": [], "zh": []}
    for t in json.load(open(berkas_teks, encoding="utf8")):
        if bahasa(t) and not (simpanan.get(t) and nama_utuh(t, simpanan[t])):
            antrean[bahasa(t)].append(t)
    antrean = {k: v[bagian::jumlah] for k, v in antrean.items()}
    print({k: len(v) for k, v in antrean.items()}, "sudah ada", len(simpanan), flush=True)
    baru = {}
    if any(antrean.values()):
        en = Penerjemah("en")
        zh = Penerjemah("zh") if antrean["zh"] else None
        mulai = time.time()
        for kode in ("en", "zh"):
            for i in range(0, len(antrean[kode]), 1000):
                if time.time() > batas:
                    print("Waktu habis, sisanya dilanjutkan pada pengumpulan berikutnya", flush=True)
                    break
                asal = antrean[kode][i:i + 1000]
                potong = [re.sub(r"\s*\S*\u2026$", "", t) or t for t in asal]
                sumber = potong if kode == "en" else zh(potong)
                sisa = list(zip(asal, sumber))
                for teliti in (False, True):
                    ditolak = []
                    for (a, p), h in zip(sisa, en([p for _, p in sisa], teliti) if sisa else []):
                        h = rapikan(h)
                        lolos = mutu(p, h) and nama_utuh(a, h)
                        baru[a] = (h.rstrip(" ,.;:-") + "\u2026" if a.endswith("\u2026") else h) if lolos else ""
                        if not lolos:
                            ditolak.append((a, p))
                    sisa = ditolak
            print(kode, len(antrean[kode]), f"{len(baru) / (time.time() - mulai):.0f} teks/detik", flush=True)
    print("dipakai", sum(bool(v) for v in baru.values()), "dari", len(baru))
    json.dump(baru, open(berkas_hasil, "w", encoding="utf8"))


if __name__ == "__main__":
    main()
