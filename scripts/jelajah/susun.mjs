import { BIDANG, bidangSkill } from './bidang.mjs';
import { GOLONGAN, golongkan, layak } from './golongan.mjs';
import { utuh } from './skill.mjs';

const ATAS_REPO = 10000;
const ATAS_SKILL = 300;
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

/** Semua deskripsi yang perlu diterjemahkan, urut dari repo berbintang terbanyak. */
export const daftarTeks = (bersih) => [...new Set([...bersih.repo.map((r) => r[2]), ...bersih.skill.flatMap((s) => s[3].map((x) => x[2]))].filter(Boolean))];

/** Menyusun indeks per kategori supaya HP cukup mengunduh rak yang dibuka. */
export function susun(bersih, terjemahan = {}, tulisan = new Map()) {
  const bahasa = kamus(), lisensi = kamus(), berkas = {};
  const simpan = (nama, isi) => { const teks = JSON.stringify(isi); berkas[nama] = teks; return { berkas: nama, jumlah: isi.length, ukuran: Buffer.byteLength(teks) }; };
  const arti = (t) => terjemahan[t] || '';
  const rak = GOLONGAN.map(() => []), atas = [];
  for (const [nama, bintang, deskripsi, topik, bhs, lis, pushed, arsip] of bersih.repo) {
    const pilihan = GOLONGAN.findIndex(([id]) => id === tulisan.get(nama.toLowerCase())?.kategori);
    const g = pilihan >= 0 ? pilihan : golongkan({ nama, deskripsi, topik, bahasa: bhs });
    const baris = [nama, bintang, arti(deskripsi), deskripsi, bahasa.nomor(bhs), lisensi.nomor(lis), bulan(pushed), arsip ? 1 : 0, topik.slice(0, 4).join(' ')];
    if (bintang >= ATAS_REPO) atas.push([...baris, g]); else rak[g].push(baris);
  }
  const bagian = BIDANG.map(() => []), atasSkill = [], sumber = [];
  for (const [nama, bintang, pushed, daftar] of bersih.skill) {
    sumber.push([nama, bintang, bulan(pushed)]);
    for (const [s, folder, deskripsi] of daftar) {
      const b = bidangSkill({ nama: s, deskripsi });
      const baris = [s, sumber.length - 1, folder, arti(deskripsi), deskripsi];
      if (bagian[b].length < ATAS_SKILL) atasSkill.push([...baris, b]);
      bagian[b].push(baris);
    }
  }
  const hitungAtas = (g) => atas.filter((r) => r[9] === g).length;
  const semuaTeks = daftarTeks(bersih);
  const meta = {
    dibuat: bersih.dibuat, disaring: bersih.disaring, batasAtas: ATAS_REPO, bahasa: bahasa.isi, lisensi: lisensi.isi,
    diterjemahkan: semuaTeks.length ? Math.round((100 * semuaTeks.filter((t) => terjemahan[t]).length) / semuaTeks.length) : 0,
    kategori: GOLONGAN.map(([id], g) => { const b = simpan(`repo-${id}.json`, rak[g]); return { id, total: b.jumlah + hitungAtas(g), ...b }; }),
    atas: simpan('repo-atas.json', atas),
    bidang: BIDANG.map(([id, nama, ikon], b) => ({ id, nama, ikon, ...simpan(`skill-${id}.json`, bagian[b]) })),
    atasSkill: simpan('skill-atas.json', atasSkill), sumber: simpan('skill-sumber.json', sumber),
  };
  berkas['meta.json'] = JSON.stringify(meta);
  return { berkas, meta };
}
