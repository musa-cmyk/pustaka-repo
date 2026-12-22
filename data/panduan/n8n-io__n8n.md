### Untuk apa

Menyusun alur kerja otomatis dan agen AI dengan menghubungkan kotak-kotak di kanvas. Ada lebih dari 1.500 integrasi siap pakai.

### Cocok untuk siapa

Orang yang ingin mengotomatiskan pekerjaan berulang. Memasang sendiri butuh pengetahuan dasar Docker. Lisensinya fair-code, jadi baca batasannya sebelum dipakai untuk usaha.

### Cara memasang

Pasang Docker, lalu jalankan:

```
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

Versi cloud juga tersedia.

### Cara memakai

Buka `http://localhost:5678`, lalu susun alur di kanvas. Contohnya ada di [kumpulan templat](https://n8n.io/workflows).
