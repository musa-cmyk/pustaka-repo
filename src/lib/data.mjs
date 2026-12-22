import { join } from 'node:path';
import { bukaKatalog } from '../../scripts/lib/katalog.mjs';

const SETAHUN = 365 * 86400000;
const angka = new Intl.NumberFormat('id-ID');
const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });
const katalog = bukaKatalog(join(process.cwd(), 'data'));
const statistik = katalog.statistik();

export const formatAngka = (n) => (n == null ? '–' : angka.format(n));
export const formatTanggal = (t) => (t ? tanggal.format(new Date(t)) : 'Belum tercatat');
export const kategori = katalog.kategori();
export const diperiksa = statistik.diperiksa ?? null;

export function peringatan(r, sekarang = Date.now()) {
  const hasil = [];
  if (!r.diperbarui) return hasil;
  if (r.arsip) hasil.push({ ikon: 'archive', teks: 'Diarsipkan', arti: 'Pemiliknya sudah berhenti mengembangkan repo ini.' });
  else if (sekarang - Date.parse(r.diperbarui) > SETAHUN) hasil.push({ ikon: 'clock-alert', teks: 'Lama tidak diperbarui', arti: 'Tidak ada perubahan selama lebih dari 12 bulan.' });
  if (!r.lisensi) hasil.push({ ikon: 'triangle-alert', teks: 'Tanpa lisensi', arti: 'Izin memakai ulang kodenya tidak dinyatakan.' });
  return hasil;
}

export const daftar = katalog.entri()
  .map((e) => ({ ...e, ...statistik.repo?.[e.slug] }))
  .filter((e) => !e.sembunyi)
  .map((e) => ({ ...e, url: `https://github.com/${e.repo}`, kat: kategori.find((k) => k.id === e.kategori) ?? kategori.at(-1), panduan: katalog.panduan(e.slug), peringatan: peringatan(e) }))
  .sort((a, b) => (b.bintang ?? -1) - (a.bintang ?? -1) || a.judul.localeCompare(b.judul, 'id'));
