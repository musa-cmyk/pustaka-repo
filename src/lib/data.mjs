import { join } from 'node:path';
import { hitungTren } from './tren.mjs';
import { bukaKatalog } from '../../scripts/lib/katalog.mjs';

const SETAHUN = 365 * 86400000;
const angka = new Intl.NumberFormat('id-ID');
const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
const katalog = bukaKatalog(join(process.cwd(), 'data'));
const statistik = katalog.statistik();
const riwayat = katalog.riwayat();
const skill = katalog.skill();
const keterangan = katalog.keteranganSkill();

export const formatAngka = (n) => (n == null ? '–' : angka.format(n));
export const formatTanggal = (t) => (t ? tanggal.format(new Date(t)) : 'Belum tercatat');
export const kategori = katalog.kategori();
export const diperiksa = statistik.diperiksa ?? null;

export function peringatan(r, sekarang = Date.now()) {
  const hasil = [];
  if (!r.diperbarui) return hasil;
  if (r.arsip) hasil.push({ ikon: 'archive', teks: 'Diarsipkan', arti: 'Pemiliknya sudah berhenti mengembangkan repo ini.' });
  else if (sekarang - Date.parse(r.diperbarui) > SETAHUN) hasil.push({ ikon: 'clock-alert', teks: 'Lama tidak diperbarui', arti: 'Tidak ada perubahan selama lebih dari 12 bulan.' });
  if (!r.lisensi) hasil.push({ ikon: 'triangle-alert', teks: 'Lisensi tidak terdeteksi', arti: 'GitHub tidak menemukan berkas lisensinya. Periksa README sebelum memakai ulang kodenya.' });
  return hasil;
}

/** Fungsi repo pilihan sudah ditulis di panduannya: kalimat pertama di bawah "Untuk apa". */
export const fungsiPanduan = (p) => p?.match(/^#+ Untuk apa\s+(.+)$/m)?.[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0] ?? '';

export const daftar = katalog.entri()
  .map((e) => ({ ...e, ...statistik.repo?.[e.slug] }))
  .filter((e) => !e.sembunyi)
  .map((e) => ({ ...e, url: `https://github.com/${e.repo}`, kat: kategori.find((k) => k.id === e.kategori) ?? kategori.at(-1), panduan: katalog.panduan(e.slug), peringatan: peringatan(e), tren: hitungTren(riwayat[e.slug]), skill: (skill[e.slug] ?? []).map((s) => ({ ...s, arti: keterangan[e.slug]?.[s.nama] ?? '', url: `https://github.com/${e.repo}${s.folder ? `/tree/HEAD/${s.folder.split('/').map(encodeURIComponent).join('/')}` : ''}` })) }))
  .map((e) => ({ ...e, fungsi: fungsiPanduan(e.panduan) }))
  .sort((a, b) => (b.bintang ?? -1) - (a.bintang ?? -1) || a.judul.localeCompare(b.judul, 'id'));

export const adaTren = daftar.some((r) => r.tren?.naik > 0);

/** Repo yang disembunyikan atau dihapus dilewati, dan koleksi kosong tidak ditampilkan. */
export const koleksi = katalog.koleksi()
  .map((k) => ({ ...k, isi: k.isi.map((i) => ({ ...i, r: daftar.find((r) => r.slug === i.repo) })).filter((i) => i.r) }))
  .filter((k) => k.isi.length);

export const repoSkill = daftar.filter((r) => r.skill.length);
export const jumlahSkill = repoSkill.reduce((n, r) => n + r.skill.length, 0);
