/** Dijalankan sebelum halaman digambar, supaya tema, bahasa, dan layar pembuka tidak berkedip. */
(() => {
  const akar = document.documentElement;
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(`pustaka:${k}`)); } catch { return null; } };
  const gelap = matchMedia('(prefers-color-scheme: dark)');
  const pasang = () => {
    const tema = baca('tema') ?? (gelap.matches ? 'gelap' : 'terang');
    akar.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'gelap' ? '#081326' : '#F7F9FC');
  };
  pasang();
  gelap.addEventListener('change', pasang);
  addEventListener('storage', pasang);
  addEventListener('tema', pasang);
  try {
    if (!sessionStorage.getItem('pustaka:layar')) {
      sessionStorage.setItem('pustaka:layar', '1');
      akar.classList.add('ada-layar');
      setTimeout(() => akar.classList.remove('ada-layar'), 6500);
    }
  } catch { /* penyimpanan dimatikan: langsung ke isi */ }
  const diminta = new URLSearchParams(location.search).get('lang');
  if ((['id', 'en'].includes(diminta) ? diminta : baca('bahasa')) === 'en') {
    akar.lang = 'en';
    akar.classList.add('menunggu');
    setTimeout(() => akar.classList.remove('menunggu'), 2500);
  }
})();
