import { createHash } from 'node:crypto';
import { BIDANG, bidangSkill } from './bidang.mjs';
import { GOLONGAN, golongkan, layak } from './golongan.mjs';
import { kalimatUtuh, utuh } from './skill.mjs';

const ATAS_REPO = 10000;
const ATAS_SKILL = 300;
/** Skill sering berdeskripsi sangat panjang. Di daftar cukup kalimat-kalimat awalnya, selalu utuh. */
const PANJANG_SKILL = 260;
const kamus = () => { const isi = []; const peta = new Map(); return { isi, nomor(v) { if (!v) return -1; if (!peta.has(v)) { peta.set(v, isi.length); isi.push(v); } return peta.get(v); } }; };
const bulan = (t) => { const d = new Date(t); return (d.getUTCFullYear() - 2008) * 12 + d.getUTCMonth(); };

/** data/tulisan.json: judul, deskripsi, dan kategori yang ditulis tangan untuk repo otomatis. */
export const bacaTulisan = (isi) => new Map(Object.entries(isi).map(([k, v]) => [k.toLowerCase(), v]));

/** Membuang repo terlarang, yang sudah ada di pustaka utama, dan skill salinan. */
export function saring(mentah, sudahAda = new Set(), tulisan = new Map()) {
  const lolos = mentah.repo.map((r) => r.with(2, utuh(r[2]))).filter(([nama, , deskripsi, topik]) => !tulisan.get(nama.toLowerCase())?.sembunyi && layak(nama, deskripsi, topik.join(' ')));
  const boleh = new Set(lolos.map((r) => r[0]));
  const sudah = new Set();
  const skill = mentah.skill.filter(([nama]) => boleh.has(nama)).map(([nama, bintang, pushed, daftar]) => [nama, bintang, pushed, daftar.map((x) => x.with(2, utuh(x[2]))).filter(([s, , d]) => {
    const kunci = `${s}|${d}`.toLowerCase();
    if (sudah.has(kunci) || !layak(s, d)) return false;
    sudah.add(kunci);
    return true;
  })]).filter((s) => s[3].length);
  return { dibuat: mentah.dibuat, disaring: mentah.repo.length - lolos.length, repo: lolos.filter((r) => !sudahAda.has(r[0].toLowerCase())), skill };
}

/** Kunci berubah bila deskripsi aslinya berubah, sehingga tulisan lama tidak dipakai untuk isi baru. */
const sidik = (...isi) => createHash('sha1').update(isi.join('\n')).digest('hex').slice(0, 14);
export const kunciRepo = (nama, asli) => `r${sidik(nama.toLowerCase(), asli)}`;
export const kunciSkill = (nama, asli) => `s${sidik(nama, asli)}`;

/** Bahan untuk tulis.py: semua repo, lalu skill yang tampil lebih dulu di tiap bidang. Skill lainnya tampil dengan teks asli. Yang sudah ditulis dilewati. */
export function daftarBahan(bersih, sudah = {}) {
  const bahan = new Map();
  for (const [nama, , asli, topik, bhs] of bersih.repo) bahan.set(kunciRepo(nama, asli), ['repo', nama, topik.slice(0, 8).join(', '), bhs ?? '', asli]);
  const isi = BIDANG.map(() => 0);
  for (const [, , , daftar] of bersih.skill) for (const [nama, , asli] of daftar) {
    const b = bidangSkill({ nama, deskripsi: asli });
    if ((isi[b] += 1) <= ATAS_SKILL && asli) bahan.set(kunciSkill(nama, asli), ['skill', nama, '', '', asli]);
  }
  return [...bahan].filter(([k]) => !sudah[k]).map(([k, isi]) => [k, ...isi]);
}

const besar = (ganti) => (k) => (/^[A-Z]/.test(k) ? ganti[0].toUpperCase() + ganti.slice(1) : ganti);
/** Istilah yang lebih dikenal dalam bahasa Inggris. Kadang masih lolos terjemahannya dari tulis.py. */
export const istilah = (t) => t
  .replace(/titik akhir \((endpoints?)\)/gi, '$1')
  .replace(/\btitik akhir\b/gi, besar('endpoint'))
  .replace(/\bkerangka kerja\b/gi, besar('framework'))
  .replace(/(?<!\b(?:daftar|kajian|tinjauan|studi) )\bpustaka\b/gi, besar('library'))
  .replace(/\bsumber terbuka\b/gi, 'open source')
  .replace(/\bagen (AI\w*)\b/g, '$1 agent');

/** Menyusun indeks per kategori supaya HP cukup mengunduh rak yang dibuka. */
export function susun(bersih, ditulis = {}, tulisan = new Map()) {
  const bahasa = kamus(), lisensi = kamus(), berkas = {};
  const simpan = (nama, isi) => { const teks = JSON.stringify(isi); berkas[nama] = teks; return { berkas: nama, jumlah: isi.length, ukuran: Buffer.byteLength(teks) }; };
  const kosong = ['', '', ''];
  const rak = GOLONGAN.map(() => []), atas = [];
  for (const [nama, bintang, deskripsi, topik, bhs, lis, pushed, arsip] of bersih.repo) {
    const pilihan = GOLONGAN.findIndex(([id]) => id === tulisan.get(nama.toLowerCase())?.kategori);
    const g = pilihan >= 0 ? pilihan : golongkan({ nama, deskripsi, topik, bahasa: bhs });
    const [d, f, inggris] = ditulis[kunciRepo(nama, deskripsi)] ?? kosong, arti = istilah(d), fungsi = istilah(f);
    const baris = [nama, bintang, arti, deskripsi, bahasa.nomor(bhs), lisensi.nomor(lis), bulan(pushed), arsip ? 1 : 0, topik.slice(0, 4).join(' '), fungsi, inggris];
    if (bintang >= ATAS_REPO) atas.push([...baris, g]); else rak[g].push(baris);
  }
  const bagian = BIDANG.map(() => []), atasSkill = [], sumber = [];
  for (const [nama, bintang, pushed, daftar] of bersih.skill) {
    sumber.push([nama, bintang, bulan(pushed)]);
    for (const [s, folder, deskripsi] of daftar) {
      const b = bidangSkill({ nama: s, deskripsi });
      const [d, , inggris] = ditulis[kunciSkill(s, deskripsi)] ?? kosong, arti = istilah(d);
      const baris = [s, sumber.length - 1, folder, arti, kalimatUtuh(deskripsi, PANJANG_SKILL), inggris];
      if (bagian[b].length < ATAS_SKILL) atasSkill.push([...baris, b]);
      bagian[b].push(baris);
    }
  }
  const hitungAtas = (g) => atas.filter((r) => r[11] === g).length;
  const semua = daftarBahan(bersih);
  const meta = {
    dibuat: bersih.dibuat, disusun: new Date().toISOString(), disaring: bersih.disaring, batasAtas: ATAS_REPO, bahasa: bahasa.isi, lisensi: lisensi.isi,
    ditulis: semua.length ? Math.floor((100 * semua.filter(([k]) => ditulis[k]?.[0]).length) / semua.length) : 0,
    kategori: GOLONGAN.map(([id], g) => { const b = simpan(`repo-${id}.json`, rak[g]); return { id, total: b.jumlah + hitungAtas(g), ...b }; }),
    atas: simpan('repo-atas.json', atas),
    bidang: BIDANG.map(([id, nama, ikon], b) => ({ id, nama, ikon, ...simpan(`skill-${id}.json`, bagian[b]) })),
    atasSkill: simpan('skill-atas.json', atasSkill), sumber: simpan('skill-sumber.json', sumber),
  };
  berkas['meta.json'] = JSON.stringify(meta);
  return { berkas, meta };
}
