import { t } from './bahasa.js';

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
  for (const tombol of document.querySelectorAll('[data-favorit]')) {
    const ada = f.includes(tombol.dataset.favorit);
    tombol.setAttribute('aria-pressed', String(ada));
    const teks = tombol.querySelector('span');
    if (teks) teks.textContent = t(ada ? 'Tersimpan' : 'Simpan');
    else tombol.title = t(ada ? 'Hapus dari favorit' : 'Simpan ke favorit');
  }
}
