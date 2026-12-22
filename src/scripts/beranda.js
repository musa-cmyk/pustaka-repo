import { daftarFavorit } from './simpanan.js';

const $ = (id) => document.getElementById(id);
const baris = [...$('daftar').children];
const buku = [...document.querySelectorAll('.buku')];
const alamat = new URLSearchParams(location.search);
const keadaan = { kategori: alamat.get('kategori') ?? '', urut: alamat.get('urut') ?? 'populer', q: alamat.get('q') ?? '' };
if (!buku.some((b) => b.dataset.kategori === keadaan.kategori)) keadaan.kategori = '';
if (![...$('urut').options].some((o) => o.value === keadaan.urut)) keadaan.urut = 'populer';
const judul = (a, b) => a.dataset.judul.localeCompare(b.dataset.judul, 'id');
const PER_HALAMAN = 30;
let batas = PER_HALAMAN;
const urutan = {
  populer: (a, b) => b.dataset.bintang - a.dataset.bintang || judul(a, b),
  naik: (a, b) => b.dataset.naik - a.dataset.naik || judul(a, b),
  baru: (a, b) => b.dataset.baru.localeCompare(a.dataset.baru) || judul(a, b),
  segar: (a, b) => b.dataset.segar.localeCompare(a.dataset.segar) || judul(a, b),
};

const saringan = [...document.querySelectorAll('[data-saring]')];
for (const s of saringan) { const v = alamat.get(s.dataset.saring); if (v && [...s.options].some((o) => o.value === v)) s.value = v; }
if (saringan.some((s) => s.value)) $('panel-saring').open = true;
const lolos = {
  min: (b, v) => Number(b.dataset.bintang) >= Number(v),
  bahasa: (b, v) => b.dataset.bahasa === v,
  lisensi: (b, v) => (v === 'ada' ? Boolean(b.dataset.lisensi) : b.dataset.lisensi === v),
  umur: (b, v) => Date.now() - Date.parse(b.dataset.segar) <= Number(v) * 86400000,
};

function tampilkan() {
  const aktif = saringan.filter((s) => s.value);
  const kata = keadaan.q.toLowerCase().split(/\s+/).filter(Boolean);
  const favorit = daftarFavorit();
  const cocok = (b) => (keadaan.kategori === 'favorit' ? favorit.includes(b.dataset.slug) : !keadaan.kategori || b.dataset.kategori === keadaan.kategori);
  const jumlahFavorit = baris.filter((b) => favorit.includes(b.dataset.slug)).length;
  let nomor = 0;
  baris.sort(urutan[keadaan.urut]);
  for (const b of baris) {
    b.hidden = !(cocok(b) && aktif.every((s) => lolos[s.dataset.saring](b, s.value)) && kata.every((k) => b.dataset.cari.includes(k)));
    if (b.hidden) continue;
    b.querySelector('.nomor').textContent = nomor += 1;
    b.hidden = nomor > batas;
  }
  $('daftar').append(...baris);
  $('lebih').hidden = nomor <= batas;
  $('lebih').querySelector('span').textContent = `Tampilkan ${Math.min(PER_HALAMAN, nomor - batas)} lagi dari ${nomor - batas}`;
  for (const b of buku) b.setAttribute('aria-pressed', String(b.dataset.kategori === keadaan.kategori));
  const nama = buku.find((b) => b.dataset.kategori === keadaan.kategori).querySelector('span').textContent;
  $('judul-daftar').textContent = `${keadaan.kategori ? nama : 'Semua repo'}${kata.length || aktif.length ? `, ${nomor} hasil` : ''}`;
  document.querySelector('.tema').hidden = Boolean(keadaan.kategori || kata.length || aktif.length);
  const tanpaFavorit = keadaan.kategori === 'favorit' && !jumlahFavorit;
  $('jumlah-favorit').textContent = jumlahFavorit;
  $('kosong').hidden = nomor > 0 || tanpaFavorit;
  $('kosong-favorit').hidden = !tanpaFavorit;
  const q = new URLSearchParams();
  if (keadaan.kategori) q.set('kategori', keadaan.kategori);
  if (keadaan.urut !== 'populer') q.set('urut', keadaan.urut);
  if (keadaan.q.trim()) q.set('q', keadaan.q.trim());
  for (const s of aktif) q.set(s.dataset.saring, s.value);
  $('jumlah-saring').textContent = aktif.length || '';
  $('bersihkan').hidden = !aktif.length;
  $('ajak-jelajah').href = `${$('ajak-jelajah').pathname}${keadaan.q.trim() ? `?q=${encodeURIComponent(keadaan.q.trim())}&min=1000` : ''}`;
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
}
const ulang = () => { batas = PER_HALAMAN; tampilkan(); };
$('cari').value = keadaan.q;
$('urut').value = keadaan.urut;
$('cari').addEventListener('input', (e) => { keadaan.q = e.target.value; ulang(); });
$('form-cari').addEventListener('submit', (e) => { e.preventDefault(); $('cari').blur(); });
$('urut').addEventListener('change', (e) => { keadaan.urut = e.target.value; ulang(); });
for (const b of buku) b.addEventListener('click', () => { keadaan.kategori = b.dataset.kategori; ulang(); });
$('lebih').addEventListener('click', () => {
  const pertama = batas;
  batas += PER_HALAMAN;
  tampilkan();
  [...$('daftar').children].filter((b) => !b.hidden)[pertama]?.querySelector('h3 a').focus({ preventScroll: true });
});
for (const s of saringan) s.addEventListener('change', ulang);
$('bersihkan').addEventListener('click', () => { for (const s of saringan) s.value = ''; ulang(); });
document.addEventListener('favorit', tampilkan);
tampilkan();
