# Pustaka Repo

**Rak repo GitHub, dipilih dan dijelaskan dalam bahasa Indonesia.**

Buka: **https://musa-cmyk.github.io/pustaka-repo/**

Dibuat oleh **musa-cmyk · Ruang Digital** · [Dukung pengembangan](https://saweria.co/pixeldev) · Lisensi [GPL-3.0-or-later + NOTICE](#lisensi)

Pustaka ini hanya menyimpan link, deskripsi, dan panduan. Kode tetap berada di repo pemiliknya.

## Menambahkan repo

Buka [formulir Tambah repo](../../issues/new?template=1-tambah-repo.yml), tempel link, pilih kategori, lalu kirim. Link diperiksa otomatis dan tampil setelah disetujui pengelola.

## Untuk pengelola

### Menyiapkan pertama kali

1. **Settings → Pages → Source**: pilih **GitHub Actions**.
2. **Actions → Terbitkan situs → Run workflow**.
3. Opsional, untuk draf panduan AI: isi secret `GEMINI_API_KEY` di **Settings → Secrets and variables → Actions**. Model bisa diganti lewat variable `GEMINI_MODEL`.

### Menyetujui kiriman

Buka issue-nya, dari HP juga bisa, lalu balas dengan salah satu perintah ini. Label `setuju`, `tolak`, dan `buat-panduan` juga berfungsi. Hanya perintah dan label dari pemilik repo yang diproses.

| Balasan | Akibatnya |
|---|---|
| `/setuju` | Repo masuk pustaka dan situs diperbarui |
| `/setuju Deskripsi baru` | Sama, sekaligus mengganti deskripsinya |
| `/tolak` | Kiriman ditutup dengan balasan sopan |
| `/panduan` | AI menulis draf dari README sebagai komentar. Edit komentar itu bila perlu, lalu balas `/setuju` |

### Mengubah isi

| Yang diubah | Tempatnya |
|---|---|
| Judul, deskripsi, kategori repo | `data/repos/<pemilik>__<repo>.json` |
| Panduan | `data/panduan/<pemilik>__<repo>.md` |
| Penjelasan tiap skill | `data/keterangan-skill.json`. Daftar skill-nya sendiri (`data/skill.json`) diisi robot setiap hari dari semua repo berkategori Skill AI |
| Koleksi tematik | `data/koleksi.json`; `repo` berisi nama berkas di `data/repos/` tanpa `.json`, dan urutannya diikuti situs |
| Kategori | `data/kategori.json`, dan pilihan yang sama di `.github/ISSUE_TEMPLATE/1-tambah-repo.yml` |
| Pengumuman lonceng dan link donasi | `meta/info.json` |
| Nama, alamat, atribusi | `src/situs.mjs` |

Untuk menghapus repo, hapus berkas JSON dan panduannya.

Pengumuman butuh `id` unik (misalnya `2027-01-05-koleksi-baru`), `type` (`info`, `update`, atau `penting`), `title`, `body`, dan `date`; `url` dan `pinned` opsional. Tipe `penting` terbuka sekali secara otomatis.

### Pembaruan harian

Catatan bintang 35 hari terakhir disimpan di `data/riwayat.json`. Urutan **Sedang naik** muncul sendiri setelah catatannya mencapai 7 hari.

Bintang dan status repo diperiksa setiap hari sekitar pukul 03.17 WIB. Repo yang tidak ditemukan tiga hari berturut-turut disembunyikan dan dilaporkan lewat issue. Kalau repo ini lama tanpa aktivitas, GitHub dapat menonaktifkan jadwalnya. Aktifkan lagi di tab **Actions → Terbitkan situs → Enable workflow**.

## Menjalankan di komputer

```
npm install
npm run dev
npm test
```

Ikon aplikasi dibuat dari `src/components/Lambang.astro` dengan `npm run ikon`.

## Dukung Proyek Ini

Gratis, tanpa iklan, dan open source. Kalau terbantu, dukung lewat [Saweria](https://saweria.co/pixeldev).

## Lisensi

Kode: **GPL-3.0-or-later** ([LICENSE](LICENSE)) dengan ketentuan atribusi di [NOTICE](NOTICE). Deskripsi dan panduan: **CC BY-SA 4.0**.

| Komponen | Lisensi |
|---|---|
| Astro, marked, sanitize-html | MIT |
| satori (gambar pratinjau tautan) | MPL-2.0 |
| Lucide (ikon) | ISC |
| Red Hat Display, Red Hat Text | OFL-1.1 |
| Gemma 4 E4B (menulis deskripsi otomatis) | Apache-2.0 |
| llama.cpp (menjalankan Gemma) | MIT |
| sharp (ikon dan gambar pratinjau) | Apache-2.0 |

## Indeks otomatis

Selain repo pilihan di `data/repos/`, rak kategori dan halaman `/skill/` memuat semua repo publik berbintang 1.000 ke atas beserta skill (`SKILL.md`) di dalamnya.

1. **Kumpulkan repo dan skill** berjalan setiap Minggu dini hari, atau lewat tab Actions.
2. **Tulis deskripsi dan susun indeks** menulis deskripsi dan fungsi tiap repo dalam bahasa Indonesia dengan model terbuka Gemma 4 yang berjalan di mesin robot, tanpa key atau layanan luar. Istilah teknis dibiarkan dalam bahasa Inggris. Repo tanpa deskripsi dijelaskan dari README-nya. Hasil yang memuat nama atau angka karangan ditolak, dan teks aslinya yang ditampilkan. Tulisan lama dipakai ulang selama deskripsi aslinya tidak berubah.

Teks tidak pernah dipotong di tengah kalimat. Deskripsi skill yang sangat panjang diwakili kalimat-kalimat awalnya.

Hasilnya disimpan sebagai berkas rilis `data-jelajah`, bukan di dalam repo, supaya riwayat Git tetap kecil.

- Aturan kategori dan penyaringan konten: `scripts/jelajah/golongan.mjs`
- Judul, deskripsi, dan kategori yang ditulis tangan untuk repo otomatis: `data/tulisan.json`. Isi `"sembunyi": true` untuk menyembunyikan repo
- Bidang skill: `scripts/jelajah/bidang.mjs`
- Petunjuk gaya bahasa: `scripts/jelajah/petunjuk.txt`. Penulisan dan pemeriksaan mutunya: `scripts/jelajah/tulis.py`
- Pencarian dengan kalimat biasa: `src/scripts/sinonim.js` (kata dasar, ejaan sehari-hari, padanan Inggris) dan `src/scripts/peringkat.js` (urutan hasil)
