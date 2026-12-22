const $ = (id) => document.getElementById(id);
const baris = [...$('daftar').children];
const buku = [...document.querySelectorAll('.buku')];
const alamat = new URLSearchParams(location.search);
const keadaan = { kategori: alamat.get('kategori') ?? '', urut: alamat.get('urut') ?? 'populer', q: alamat.get('q') ?? '' };
if (!buku.some((b) => b.dataset.kategori === keadaan.kategori)) keadaan.kategori = '';
if (![...$('urut').options].some((o) => o.value === keadaan.urut)) keadaan.urut = 'populer';
const judul = (a, b) => a.dataset.judul.localeCompare(b.dataset.judul, 'id');
const urutan = {
  populer: (a, b) => b.dataset.bintang - a.dataset.bintang || judul(a, b),
  baru: (a, b) => b.dataset.baru.localeCompare(a.dataset.baru) || judul(a, b),
  segar: (a, b) => b.dataset.segar.localeCompare(a.dataset.segar) || judul(a, b),
};

function tampilkan() {
  const kata = keadaan.q.toLowerCase().split(/\s+/).filter(Boolean);
  let nomor = 0;
  baris.sort(urutan[keadaan.urut]);
  for (const b of baris) {
    b.hidden = !((!keadaan.kategori || b.dataset.kategori === keadaan.kategori) && kata.every((k) => b.dataset.cari.includes(k)));
    if (!b.hidden) b.querySelector('.nomor').textContent = nomor += 1;
  }
  $('daftar').append(...baris);
  for (const b of buku) b.setAttribute('aria-pressed', String(b.dataset.kategori === keadaan.kategori));
  const nama = buku.find((b) => b.dataset.kategori === keadaan.kategori).querySelector('span').textContent;
  $('judul-daftar').textContent = `${keadaan.kategori ? nama : 'Semua repo'}${kata.length ? `, ${nomor} hasil` : ''}`;
  $('kosong').hidden = nomor > 0;
  const q = new URLSearchParams();
  if (keadaan.kategori) q.set('kategori', keadaan.kategori);
  if (keadaan.urut !== 'populer') q.set('urut', keadaan.urut);
  if (keadaan.q.trim()) q.set('q', keadaan.q.trim());
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
}
$('cari').value = keadaan.q;
$('urut').value = keadaan.urut;
$('cari').addEventListener('input', (e) => { keadaan.q = e.target.value; tampilkan(); });
$('form-cari').addEventListener('submit', (e) => { e.preventDefault(); $('cari').blur(); });
$('urut').addEventListener('change', (e) => { keadaan.urut = e.target.value; tampilkan(); });
for (const b of buku) b.addEventListener('click', () => { keadaan.kategori = b.dataset.kategori; tampilkan(); });
tampilkan();
