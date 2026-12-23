/** Klien GitHub kecil: tidak pernah melempar karena status HTTP, supaya pemanggil bisa membedakan "hilang" dari "gangguan". */
export function buatGitHub({ token, ambil = fetch }) {
  return async function minta(metode, jalur, isi) {
    try {
      const balasan = await ambil(`https://api.github.com${jalur}`, {
        method: metode,
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'pustaka-repo', 'X-GitHub-Api-Version': '2022-11-28', ...(token && { Authorization: `Bearer ${token}` }), ...(isi && { 'Content-Type': 'application/json' }) },
        body: isi ? JSON.stringify(isi) : undefined,
        signal: AbortSignal.timeout(20000),
      });
      const teks = await balasan.text();
      return { status: balasan.status, data: teks ? JSON.parse(teks) : null };
    } catch (galat) {
      return { status: 0, data: null, galat: String(galat) };
    }
  };
}

export const ringkasRepo = (r) => ({
  nama: r.full_name,
  url: r.html_url,
  bintang: r.stargazers_count,
  bahasa: r.language ?? null,
  lisensi: r.license ? (r.license.spdx_id === 'NOASSERTION' ? 'Lisensi khusus' : r.license.spdx_id) : null,
  topik: r.topics ?? [],
  arsip: Boolean(r.archived),
  diperbarui: r.pushed_at,
  asli: r.description ?? '',
});
