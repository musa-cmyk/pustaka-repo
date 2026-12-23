export const inggris = document.documentElement.lang === 'en';
export const lokal = inggris ? 'en-US' : 'id-ID';
const kamus = inggris ? (await import('./kamus-en.js')).default : {};
const BULAN = { Januari: 'January', Februari: 'February', Maret: 'March', April: 'April', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', September: 'September', Oktober: 'October', November: 'November', Desember: 'December' };
const berpola = Object.entries(kamus).filter(([k]) => k.includes('{}') && k !== '{}')
  .map(([k, v]) => [new RegExp(`^${k.split('{}').map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)')}$`), v])
  .sort((a, b) => b[0].source.length - a[0].source.length);
const isi = (pola, nilai) => { let i = 0; return pola.replace(/\{\}/g, () => nilai[i++]); };

/** Teks tampilan dalam bahasa pilihan: t('Buka {} di GitHub', nama). */
export const t = (teks, ...nilai) => isi(kamus[teks] ?? teks, nilai);

/** Menerjemahkan teks yang sudah jadi, termasuk angka, tanggal, dan isian di dalamnya. null bila tidak dikenal. */
function alihkan(teks) {
  if (kamus[teks]) return kamus[teks];
  if (/^\d{1,3}(\.\d{3})+$/.test(teks)) return teks.replaceAll('.', ',');
  const tanggal = teks.match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/);
  if (tanggal && BULAN[tanggal[2]]) return `${BULAN[tanggal[2]]} ${tanggal[1]}, ${tanggal[3]}`;
  for (const [pola, hasil] of berpola) {
    const cocok = teks.match(pola);
    if (cocok) return isi(hasil, cocok.slice(1).map((n) => alihkan(n) ?? n));
  }
  return null;
}

function terjemahkan(akar) {
  for (const e of akar.querySelectorAll('[data-en]')) e.textContent = e.dataset.en;
  for (const e of akar.querySelectorAll('[data-hanya]')) e.hidden = e.dataset.hanya !== 'en';
  const jalan = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT, (n) => (n.parentElement?.closest('script, style, .panduan, [data-en], [data-hanya="id"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
  while (jalan.nextNode()) {
    const n = jalan.currentNode, inti = n.data.replace(/\s+/g, ' ').trim();
    const hasil = inti && alihkan(inti);
    if (hasil) n.data = `${/^\s/.test(n.data) || /^\./.test(inti) && !/^\./.test(hasil) ? ' ' : ''}${hasil}${/\s$/.test(n.data) ? ' ' : ''}`;
  }
  for (const nama of ['placeholder', 'aria-label', 'title', 'alt', 'data-contoh']) for (const e of akar.querySelectorAll(`[${nama}]`)) {
    const hasil = alihkan(e.getAttribute(nama));
    if (hasil) e.setAttribute(nama, hasil);
  }
  for (const w of akar.querySelectorAll('template')) terjemahkan(w.content);
}
if (inggris) {
  terjemahkan(document.body);
  document.title = alihkan(document.title) ?? document.title;
}
document.documentElement.classList.remove('menunggu');
