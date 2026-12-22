const LEWATI = /(^|\/)(template|templates|in-progress|legacy|deprecated|archive|archived|examples?|tests?|fixtures|node_modules)(\/|$)/i;

/** Mengambil nama skill dari daftar berkas repo. Salinan di folder lain dihitung sekali. */
export function daftarSkill(berkas, namaRepo, batas = 400) {
  const hasil = new Map();
  const jalur = berkas.filter((b) => /(^|\/)SKILL\.md$/.test(b)).sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
  for (const b of jalur) {
    const folder = b.split('/').slice(0, -1).join('/');
    if (LEWATI.test(folder)) continue;
    const nama = folder.split('/').at(-1) || namaRepo;
    if (!hasil.has(nama)) hasil.set(nama, folder);
  }
  return [...hasil].map(([nama, folder]) => ({ nama, folder })).sort((a, b) => a.nama.localeCompare(b.nama)).slice(0, batas);
}
