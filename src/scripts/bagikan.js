import { inggris, t } from './bahasa.js';

const tombol = document.getElementById('bagikan');
const panel = document.getElementById('panel-bagikan');
const { judul, url } = tombol.dataset;
const teks = inggris ? judul : tombol.dataset.teks;

tombol.addEventListener('click', async () => {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: judul, text: teks, url }); return; } catch (galat) { if (galat.name === 'AbortError') return; }
  }
  panel.showModal();
});
panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('[data-tutup]')) panel.close(); });
document.getElementById('salin').addEventListener('click', async (e) => {
  const label = e.currentTarget.querySelector('span');
  try { await navigator.clipboard.writeText(url); label.textContent = t('Link tersalin'); } catch { label.textContent = url; }
});
