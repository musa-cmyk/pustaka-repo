export const ratakan = (teks) => ` ${teks.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim()} `;

/** Kata pendek harus utuh atau di awal kata, supaya "ui" tidak cocok dengan "build". */
const pola = (k) => { if (k.endsWith('$')) return ` ${k.slice(0, -1)} `; const r = ratakan(k).trim(); return r.length <= 3 ? ` ${r} ` : r.length < 5 ? ` ${r}` : r; };

/** Bahan untuk programmer, bukan alat jadi yang tinggal dipakai. */
const BAHAN = / (react native|librar(y|ies)|pustaka|plugin|sdk|npm|components?|komponen|framework|kerangka|bindings?|wrapper|api|dataset|papers?|iccv|cvpr|awesome) /;

/**
 * Mengurutkan entri menurut kecocokan dengan kebutuhan. Yang memuat semua konsep didahulukan;
 * yang memuat sebagian ditampilkan hanya kalau yang lengkap terlalu sedikit.
 */
export function peringkat(entri, konsep, { awam = false } = {}) {
  const nama = konsep.map((k) => [...k.cari, ...k.padanan].map(pola));
  /** Kata Inggris dicocokkan dari awal kata ("prayer" bukan "sprayer"); kata Indonesia boleh berimbuhan. */
  const cari = konsep.map((k) => [...k.cari.map(pola), ...k.padanan.map((p) => { const r = pola(p); return r.startsWith(' ') ? r : ` ${r}`; })]);
  const jumlah = cari.map(() => 0);
  const calon = [];
  for (const r of entri) {
    let ada = 0;
    const kena = cari.map((daftar, i) => {
      const n = nama[i].some((k) => r.kunci.includes(k)) ? 2.2 : daftar.some((k) => r.arti.includes(k)) ? 1.4 : daftar.some((k) => r.cari.includes(k)) ? 0.8 : 0;
      if (n) { jumlah[i] += 1; ada += 1; }
      return n;
    });
    if (ada) calon.push({ r, kena });
  }
  const dikenal = jumlah.map((n) => n > 0);
  const bobot = jumlah.map((n) => (n ? Math.log(1 + entri.length / n) : 0));
  const wajib = konsep.map((k, i) => dikenal[i] && !k.pelengkap);
  if (!wajib.some(Boolean)) dikenal.forEach((d, i) => { wajib[i] = d; });
  const total = wajib.filter(Boolean).length;
  for (const c of calon) {
    c.ada = c.kena.filter((k, i) => k && wajib[i]).length;
    c.r.cocok = c.kena.reduce((n, k, i) => n + k * bobot[i], 0) + 0.7 * Math.log10(Math.max(1, c.r.bintang)) + (c.r.pilihan ? 2.5 : 0) - (awam && BAHAN.test(c.r.kunci + c.r.arti + c.r.cari) ? 2.5 : 0);
  }
  const penuh = calon.filter((c) => c.ada === total);
  const cukup = penuh.length >= 5 || total < 2;
  const langka = wajib.reduce((p, w, i) => (w && (p < 0 || jumlah[i] < jumlah[p]) ? i : p), -1);
  const dekat = cukup ? [] : calon.filter((c) => c.ada < total && c.kena[langka]);
  for (const c of penuh) c.r.cocok += 100;
  return { hasil: [...penuh, ...dekat].map((c) => c.r), penuh: penuh.length, asing: konsep.filter((_, i) => !dikenal[i]).map((k) => k.kata) };
}
