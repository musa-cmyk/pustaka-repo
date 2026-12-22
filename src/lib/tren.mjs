const HARI = 86400000;
export const MINIMAL_HARI = 7;

/** Kenaikan bintang dari catatan tertua dalam 30 hari. null bila datanya belum cukup. */
export function hitungTren(catatan = {}) {
  const hari = Object.keys(catatan).sort();
  if (hari.length < 2) return null;
  const akhir = hari.at(-1);
  const awal = hari.find((h) => (Date.parse(akhir) - Date.parse(h)) / HARI <= 30);
  const rentang = Math.round((Date.parse(akhir) - Date.parse(awal)) / HARI);
  if (rentang < MINIMAL_HARI) return null;
  const naik = catatan[akhir] - catatan[awal];
  return { naik, rentang, skor: naik / Math.max(catatan[awal], 100) };
}
