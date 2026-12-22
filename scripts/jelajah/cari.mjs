const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mengambil semua repo dalam rentang bintang. Rentang dibelah bila hasilnya lebih dari 1.000 (batas GitHub). */
export async function kumpulkanRepo({ gh, minimal = 1000, maksimal = 2000000, jarak = 2100, tidur = jeda, catat = console.log }) {
  const hasil = new Map();
  let permintaan = 0;
  async function halaman(q, hal) {
    for (let coba = 1; coba <= 8; coba += 1) {
      await tidur(jarak);
      permintaan += 1;
      const { status, data } = await gh('GET', `/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=100&page=${hal}`);
      if (status === 200 && (!data.incomplete_results || coba >= 4)) return data;
      await tidur(Math.min(60000, 5000 * 2 ** (coba - 1)));
    }
    throw new Error(`Pencarian gagal: ${q} halaman ${hal}`);
  }
  async function ambil(q, belah) {
    const awal = await halaman(q, 1);
    if (awal.total_count > 1000) {
      const bagian = belah();
      if (bagian) { for (const b of bagian) await b(); return; }
      catat(`Terpotong di 1.000 dari ${awal.total_count}: ${q}`);
    }
    const semua = [...awal.items];
    for (let hal = 2; hal <= Math.min(10, Math.ceil(awal.total_count / 100)); hal += 1) semua.push(...(await halaman(q, hal)).items);
    for (const r of semua) if (!r.private && r.stargazers_count >= minimal) hasil.set(r.id, r);
    catat(`${q}: ${semua.length}, total ${hasil.size}`);
  }
  const perTahun = (bintang, dari, sampai) => ambil(`stars:${bintang} created:${dari}-01-01..${sampai}-12-31`, () => {
    if (dari === sampai) return null;
    const tengah = Math.floor((dari + sampai) / 2);
    return [() => perTahun(bintang, dari, tengah), () => perTahun(bintang, tengah + 1, sampai)];
  });
  const rentang = (a, b) => ambil(`stars:${a}..${b}`, () => {
    if (a === b) return [() => perTahun(a, 2008, new Date().getFullYear())];
    const tengah = Math.floor(Math.sqrt(a * b));
    const batas = Math.min(Math.max(tengah, a), b - 1);
    return [() => rentang(batas + 1, b), () => rentang(a, batas)];
  });
  await rentang(minimal, maksimal);
  catat(`Selesai: ${hasil.size} repo, ${permintaan} permintaan`);
  return [...hasil.values()].sort((a, b) => b.stargazers_count - a.stargazers_count);
}
