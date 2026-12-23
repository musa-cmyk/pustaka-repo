/** Layar pembuka: buku tersusun di rak, lalu lambangnya terbang ke pojok atas. Sekali tiap kunjungan. */
const akar = document.documentElement;
const layar = document.getElementById('layar');
const MINIMAL = 2150, MAKSIMAL = 4500;
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const jeda = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function buka() {
  if (!akar.classList.contains('ada-layar')) return;
  const siap = document.getElementById('penjelajah') && !akar.dataset.siap ? new Promise((r) => { addEventListener('siap', r, { once: true }); }) : null;
  const dilewati = new Promise((r) => { layar.addEventListener('pointerdown', r, { once: true }); addEventListener('keydown', r, { once: true }); });
  await Promise.race([Promise.all([jeda(tenang ? 500 : MINIMAL), siap]), jeda(MAKSIMAL), dilewati]);
  const lambang = layar.querySelector('svg'), tujuan = document.querySelector('.merek svg').getBoundingClientRect(), asal = lambang.getBoundingClientRect();
  layar.classList.add('selesai');
  if (!tenang && tujuan.bottom > 0) {
    lambang.animate([{ transform: 'none' }, { transform: `translate(${tujuan.x - asal.x}px, ${tujuan.y - asal.y}px) scale(${tujuan.width / asal.width})` }], { duration: 620, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
    await jeda(620);
  } else await jeda(250);
  akar.classList.remove('ada-layar');
  layar.remove();
}
/** Selesai saat halaman sudah terlihat. */
export const layarSelesai = buka().catch(() => akar.classList.remove('ada-layar'));
