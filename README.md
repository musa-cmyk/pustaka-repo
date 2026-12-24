<p align="center"><a href="https://musa-cmyk.github.io/pustaka-repo/"><img src="docs/gambar/banner.webp" width="100%" alt="Pustaka Repo di laptop dan HP: ceritakan kebutuhanmu, temukan repo GitHub yang tepat"></a></p>

<p align="center">
  <a href="https://musa-cmyk.github.io/pustaka-repo/"><img src="docs/gambar/tombol-buka.webp" height="62" alt="Buka aplikasi"></a>
  &nbsp;
  <a href="https://github.com/musa-cmyk/pustaka-repo/issues/new?template=1-tambah-repo.yml"><img src="docs/gambar/tombol-tambah.webp" height="62" alt="Tambah repo"></a>
</p>

# Pustaka Repo

Rak berisi lebih dari 67.000 repo GitHub dengan penjelasan berbahasa Indonesia. Tulis kebutuhanmu dengan kalimat biasa, lalu Pustaka Repo mencarikan alat yang cocok. Yang disimpan hanya link, deskripsi, dan panduannya; kode tetap berada di repo pemiliknya.

Dibuat oleh **musa-cmyk · Ruang Digital** · [Dukung pengembangan](https://saweria.co/pixeldev) · [Lisensi GPL-3.0-or-later + NOTICE](#lisensi)

## Cara pakai

<table align="center">
<tr>
<td width="50%" align="center" valign="top"><b>1. Tulis kebutuhanmu</b><br>Pakai kalimat sehari-hari, tidak perlu istilah teknis.<br><br><img src="docs/gambar/hp-1-cari.webp" width="240" alt="Kotak pencarian berisi kalimat: alat potong video"></td>
<td width="50%" align="center" valign="top"><b>2. Pilih yang cocok</b><br>Tiap repo dijelaskan deskripsi dan fungsinya.<br><br><img src="docs/gambar/hp-2-hasil.webp" width="240" alt="Daftar repo yang cocok, lengkap dengan deskripsi dan fungsinya"></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><b>3. Baca panduannya</b><br>Repo pilihan punya panduan lengkap.<br><br><img src="docs/gambar/hp-3-panduan.webp" width="240" alt="Halaman repo dengan panduan: untuk apa, cocok untuk siapa, dan cara mulai"></td>
<td width="50%" align="center" valign="top"><b>4. Simpan atau bagikan</b><br>Favorit tersimpan di perangkatmu.<br><br><img src="docs/gambar/hp-4-bagikan.webp" width="240" alt="Pilihan bagikan lewat WhatsApp atau salin link"></td>
</tr>
</table>

## Tampilan di laptop

| Tema terang | Tema gelap |
|:---:|:---:|
| <img src="docs/gambar/laptop-terang.webp" alt="Beranda Pustaka Repo di laptop, tema terang, dengan rak kategori"> | <img src="docs/gambar/laptop-gelap.webp" alt="Daftar repo kategori AI di laptop, tema gelap"> |

<sub>Layar diambil dari aplikasinya langsung. Repo di dalam gambar adalah data contoh buatan sendiri.</sub>

## Fitur

| | Keterangan |
|---|---|
| Pencarian | Memahami kalimat biasa dalam bahasa Indonesia dan Inggris |
| Isi | Repo publik berbintang 1.000 ke atas, dalam 16 kategori |
| Penjelasan | Deskripsi dan fungsi tiap repo; istilah teknis tetap dalam bahasa Inggris |
| Panduan | Lebih dari 180 repo pilihan dilengkapi cara mulai |
| Skill AI | Daftar skill untuk Claude dan asisten AI lain, dalam 8 bidang |
| Filter | Bintang, bahasa kode, lisensi, dan waktu pembaruan |
| Koleksi | Repo yang dikelompokkan menurut kebutuhan, misalnya alat untuk guru |
| Favorit dan bagikan | Ada, tanpa akun |
| Bahasa dan tema | Indonesia dan Inggris, terang dan gelap |
| Akun, iklan, pelacakan | Tidak ada |

Sebagian besar penjelasan ditulis AI dari teks aslinya, jadi bisa kurang tepat. Tercantum di sini juga bukan jaminan keamanan: periksa sumbernya sebelum memasang apa pun.

## Memasang di HP atau laptop

Pustaka Repo langsung jalan di browser. Supaya muncul sebagai aplikasi:

1. Buka **[musa-cmyk.github.io/pustaka-repo](https://musa-cmyk.github.io/pustaka-repo/)**.
2. Di Android atau laptop, pilih menu pasang di browser. Di iPhone, buka dengan Safari, tekan **Bagikan**, lalu **Tambah ke Layar Utama**.

## Menambahkan repo

Buka [formulir Tambah repo](https://github.com/musa-cmyk/pustaka-repo/issues/new?template=1-tambah-repo.yml), tempel link, pilih kategori, lalu kirim. Perlu akun GitHub. Link diperiksa otomatis dan tampil setelah disetujui pengelola.

## Dukung Proyek Ini

Gratis, tanpa iklan, dan open source. Kalau terbantu, dukung lewat **[Saweria](https://saweria.co/pixeldev)**. Tidak ada fitur yang dikunci.

## Lisensi

Kode: **GPL-3.0-or-later** ([LICENSE](LICENSE)) dengan ketentuan atribusi pasal 7(b) di [NOTICE](NOTICE). Deskripsi dan panduan: **CC BY-SA 4.0**. Pustaka Repo bukan produk resmi GitHub.

<details>
<summary><b>Komponen pihak ketiga</b></summary>

| Komponen | Lisensi |
|---|---|
| Astro, marked, sanitize-html | MIT |
| satori (gambar pratinjau tautan) | MPL-2.0 |
| Lucide (ikon) | ISC |
| Red Hat Display, Red Hat Text | OFL-1.1 |
| Gemma 4 E4B (menulis deskripsi otomatis) | Apache-2.0 |
| llama.cpp (menjalankan Gemma) | MIT |
| sharp (ikon dan gambar pratinjau) | Apache-2.0 |

</details>

## Untuk pengelola dan pengembang

<details>
<summary><b>Mengelola pustaka: menyetujui kiriman, mengubah isi, pembaruan harian</b></summary>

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

</details>

<details>
<summary><b>Indeks otomatis: cara repo dikumpulkan dan dijelaskan</b></summary>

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

</details>

<details>
<summary><b>Menjalankan di komputer</b></summary>

```
npm install
npm run dev
npm test
```

Ikon aplikasi dibuat dari `src/components/Lambang.astro` dengan `npm run ikon`.

</details>

<details>
<summary><b>Memperbarui gambar di README</b></summary>

Lakukan setiap kali tampilan aplikasi berubah, supaya gambar di README selalu sama dengan aplikasinya.

```
python3 docs/gambar/potret.py /tmp/potret
python3 docs/gambar/susun.py /tmp/potret
```

`potret.py` menjalankan aplikasi yang sebenarnya dengan data contoh dari `docs/gambar/contoh.json`, lalu memotretnya. `susun.py` merangkai banner, bingkai, dan tombol. Perlu Python dengan `playwright` dan `pillow`. Bisa juga lewat tab Actions, alur **Potret layar untuk README**, lalu unduh hasilnya. Mengubah `README.md` atau isi `docs/` tidak menerbitkan ulang situs.

</details>
