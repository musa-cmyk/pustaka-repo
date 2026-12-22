/** Penyimpanan di perangkat pengunjung. Aman bila browser mematikannya. */
export const simpanan = {
  baca(kunci, bawaan) { try { return JSON.parse(localStorage.getItem(`pustaka:${kunci}`)) ?? bawaan; } catch { return bawaan; } },
  tulis(kunci, nilai) { try { localStorage.setItem(`pustaka:${kunci}`, JSON.stringify(nilai)); } catch { /* penyimpanan dimatikan */ } },
};

export const daftarFavorit = () => { const f = simpanan.baca('favorit', []); return Array.isArray(f) ? f : []; };
export function ubahFavorit(slug) {
  const f = daftarFavorit();
  simpanan.tulis('favorit', f.includes(slug) ? f.filter((s) => s !== slug) : [...f, slug]);
}
export function tandaiFavorit() {
  const f = daftarFavorit();
  for (const t of document.querySelectorAll('[data-favorit]')) {
    const ada = f.includes(t.dataset.favorit);
    t.setAttribute('aria-pressed', String(ada));
    const teks = t.querySelector('span');
    if (teks) teks.textContent = ada ? 'Tersimpan' : 'Simpan';
    else t.title = ada ? 'Hapus dari favorit' : 'Simpan ke favorit';
  }
}
