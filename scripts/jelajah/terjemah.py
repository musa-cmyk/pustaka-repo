"""Menerjemahkan deskripsi ke bahasa Indonesia di mesin robot sendiri, tanpa layanan luar.

Pemakaian: terjemah.py teks.json simpanan.json [menit]
teks.json     daftar teks, urut dari yang paling penting
simpanan.json {teks asli: terjemahan}; yang sudah ada tidak dikerjakan lagi
"""
import json, os, re, subprocess, sys, time

import ctranslate2
from transformers import AutoTokenizer

MODEL = {"en": "Helsinki-NLP/opus-mt-en-id", "zh": "Helsinki-NLP/opus-mt-zh-en"}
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
    snapshot_download(nama, local_dir=tujuan, allow_patterns=["*.json", "*.spm", "pytorch_model.bin"])
    bobot = torch.load(f"{tujuan}/pytorch_model.bin", map_location="cpu", weights_only=True)
    torch.save({k: v.clone() for k, v in bobot.items()}, f"{tujuan}/pytorch_model.bin")
    return tujuan


class Penerjemah:
    def __init__(self, kode):
        nama = MODEL[kode]
        dir_model = f"model-{kode}"
        if not os.path.exists(f"{dir_model}/model.bin"):
            asal = siapkan(nama, f"asal-{kode}")
            subprocess.run(["ct2-transformers-converter", "--model", asal, "--output_dir", dir_model, "--quantization", "int8", "--force"], check=True)
        self.tok = AutoTokenizer.from_pretrained(nama)
        self.model = ctranslate2.Translator(dir_model, device="cpu", inter_threads=1, intra_threads=os.cpu_count())

    def __call__(self, daftar):
        potong = [self.tok.convert_ids_to_tokens(self.tok.encode(t, truncation=True, max_length=200)) for t in daftar]
        hasil = self.model.translate_batch(potong, beam_size=2, max_batch_size=4096, batch_type="tokens", max_decoding_length=220, repetition_penalty=1.1, no_repeat_ngram_size=4)
        return [self.tok.decode(self.tok.convert_tokens_to_ids(h.hypotheses[0]), skip_special_tokens=True).strip() for h in hasil]


def wajar(asal, hasil):
    return bool(hasil) and len(hasil) < 3 * len(asal) + 40 and not re.search(r"(\b\w+\b)(\W+\1\b){3,}", hasil)


def main():
    berkas_teks, berkas_simpanan = sys.argv[1:3]
    batas = time.time() + 60 * float(sys.argv[3] if len(sys.argv) > 3 else 120)
    teks = json.load(open(berkas_teks, encoding="utf8"))
    simpanan = json.load(open(berkas_simpanan, encoding="utf8")) if os.path.exists(berkas_simpanan) else {}
    simpanan = {t: simpanan[t] for t in teks if t in simpanan}
    antrean = {"en": [], "zh": []}
    for t in dict.fromkeys(teks):
        if t not in simpanan and bahasa(t):
            antrean[bahasa(t)].append(t)
    print({k: len(v) for k, v in antrean.items()}, "sudah ada", len(simpanan), flush=True)
    en = Penerjemah("en")
    zh = Penerjemah("zh") if antrean["zh"] else None
    mulai, n = time.time(), 0
    for kode in ("en", "zh"):
        for i in range(0, len(antrean[kode]), 2000):
            if time.time() > batas:
                print("Waktu habis, sisanya dilanjutkan minggu depan", flush=True)
                break
            asal = antrean[kode][i:i + 2000]
            hasil = en(asal if kode == "en" else zh(asal))
            simpanan.update({a: h for a, h in zip(asal, hasil) if wajar(a, h)})
            n += len(asal)
            print(kode, i + len(asal), f"{n / (time.time() - mulai):.0f} teks/detik", flush=True)
    json.dump(simpanan, open(berkas_simpanan, "w", encoding="utf8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
