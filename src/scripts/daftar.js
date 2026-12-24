import { inggris, lokal as wilayah, t } from './bahasa.js';
import { judulRepo, rapikanNama } from './judul.js';
import { peringkat, ratakan } from './peringkat.js';
import { daftarFavorit, simpanan, tandaiFavorit } from './simpanan.js';
import { pahami } from './sinonim.js';

const $ = (id) => document.getElementById(id);
const { dasar } = document.body.dataset;
const skill = $('penjelajah').dataset.jenis === 'skill';
const satuan = skill ? 'skill' : 'repo';
const lokal = JSON.parse($('data-lokal').textContent);
const angka = new Intl.NumberFormat(wilayah);
const PER_HALAMAN = 30;
const OTOMATIS = 9 * 1048576;
const kini = new Date();
const bulanIni = (kini.getFullYear() - 2008) * 12 + kini.getMonth();
const rak = [...document.querySelectorAll('.buku')];
const namaRak = Object.fromEntries(rak.map((b) => [b.dataset.kategori, b.querySelector('span').textContent]));
const saringan = [...document.querySelectorAll('[data-saring]')];
const alamat = new URLSearchParams(location.search);
const pilihan = new Map((lokal.repo ?? []).map((r) => [r.alamat.toLowerCase(), r]));
let meta, sumber = [], batas = PER_HALAMAN, hasil = [], giliran = 0, cocokPenuh = 0, tunda, memuat = false;
let semua = [...pilihan.values()].map((r) => lengkapi({ ...r, ...(inggris && r.en ? { deskripsi: r.en, lain: r.deskripsi } : {}), ...(inggris ? { fungsi: '' } : {}), pilihan: true }));
const termuat = new Set();
const keadaan = { rak: alamat.get('kategori') ?? '', q: alamat.get('q') ?? '' };
if (!(keadaan.rak in namaRak)) keadaan.rak = '';

function lengkapi(r) {
  r.kunci = ratakan(`${r.judul} ${r.nama ?? r.alamat.split('/')[1]}`);
  r.arti = ratakan(`${r.deskripsi} ${r.fungsi ?? ''}`);
  r.cari = ratakan(`${r.asli ?? ''} ${r.lain ?? ''} ${r.topik ?? ''} ${r.alamat} ${namaRak[r.rak] ?? ''}`);
  return r;
}
/** Judul tulisan tangan yang berupa nama asli ("LosslessCut") juga dipakai di tampilan Inggris. */
const samaNama = (judul, alamat) => { const n = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''); return !/ (untuk|dari|dan|di|cara|versi) /i.test(judul) && n(judul).startsWith(n(alamat.split('/')[1])); };
const tanpaDeskripsi = (topik) => (topik ? t('Topik: {}.', topik.replaceAll(' ', ', ')) : t('Pemiliknya belum menulis deskripsi.'));
const olahRepo = (id) => ([a, bintang, arti, asli, bhs, lis, bulan, arsip, topik, fungsi, en, g]) => {
  if (pilihan.has(a.toLowerCase())) return null;
  const [tulisan, judul] = lokal.tulisan[a.toLowerCase()] ?? [];
  return lengkapi({
    alamat: a, slug: a.toLowerCase().replace('/', '__'), judul: judul && (!inggris || samaNama(judul, a)) ? judul : judulRepo(a, inggris ? 'by' : 'dari'), bintang, deskripsi: (inggris ? en || asli : tulisan || arti || asli) || tanpaDeskripsi(topik), fungsi: inggris ? '' : fungsi, lain: inggris ? `${tulisan || arti} ${fungsi}` : '', asli, otomatis: !tulisan && Boolean(arti), rak: id ?? meta.kategori[g].id,
    bahasa: meta.bahasa[bhs] ?? '', lisensi: meta.lisensi[lis] ?? '', bulan, arsip, topik, url: `https://github.com/${a}`,
  });
};
const olahSkill = (id) => ([nama, s, folder, arti, asli, en, b]) => {
  const [a, bintang, bulan] = sumber[s];
  const tulisan = lokal.arti[a.toLowerCase()]?.[nama];
  return lengkapi({
    alamat: a, nama, judul: rapikanNama(nama), bintang, deskripsi: (inggris ? en || asli : tulisan || arti || asli) || t('Pembuatnya belum menulis deskripsi.'), lain: inggris ? tulisan || arti : '', asli, otomatis: !tulisan && Boolean(arti), rak: id ?? meta.bidang[b].id,
    bahasa: '', lisensi: '', bulan, url: `https://github.com/${a}${folder ? `/tree/HEAD/${folder.split('/').map(encodeURIComponent).join('/')}` : ''}`,
  });
};

async function ambil(nama) {
  const balasan = await fetch(`${dasar}indeks/${nama}?v=${encodeURIComponent(meta?.versi ?? kini.toISOString().slice(0, 13))}`);
  if (!balasan.ok) throw new Error(String(balasan.status));
  return balasan.json();
}
const bagianAtas = () => (skill ? meta.atasSkill : meta.atas);
const daftarRak = () => (skill ? meta.bidang : meta.kategori);
const lingkup = () => daftarRak().filter((k) => (!keadaan.rak || k.id === keadaan.rak) && k.jumlah && !termuat.has(k.berkas));

async function muatBerkas(b) {
  if (termuat.has(b.berkas)) return;
  const isi = await ambil(b.berkas);
  if (termuat.has(b.berkas)) return;
  termuat.add(b.berkas);
  if (skill && b.id) semua = semua.filter((r) => r.rak !== b.id);
  /** Simpanan luring bisa masih berisi indeks lama yang belum punya kolom fungsi dan teks Inggris. */
  if (!meta.disusun) for (const r of isi) r.splice(skill ? 5 : 9, 0, ...(skill ? [''] : ['', '']));
  const baru = isi.map((skill ? olahSkill : olahRepo)(b.id)).filter(Boolean);
  semua = semua.concat(skill && !b.id ? baru.filter((r) => !termuat.has(`skill-${r.rak}.json`)) : baru);
}
/** Rak yang dibuka dimuat otomatis, kecuali yang besar. "Semua" dimulai dari yang berbintang terbanyak. */
async function muat(lengkap = false) {
  if (!meta || keadaan.rak === 'favorit') { if (meta) memuat = false; tampilkan(); return; }
  const nomor = giliran += 1;
  memuat = true;
  tampilkan(true);
  try {
    await muatBerkas(bagianAtas());
    if (keadaan.rak || lengkap) for (const k of lingkup()) {
      if (nomor !== giliran) return;
      if (lengkap || k.ukuran < OTOMATIS) await muatBerkas(k);
      if (lengkap) tampilkan(true);
    }
  } finally { if (nomor === giliran) memuat = false; }
  if (nomor === giliran) tampilkan(true);
}

const lolos = {
  min: (r, v) => r.bintang >= Number(v), bahasa: (r, v) => r.bahasa === v, lisensi: (r, v) => (v === 'ada' ? Boolean(r.lisensi) : r.lisensi === v),
  umur: (r, v) => bulanIni - r.bulan <= Number(v), sumber: (r, v) => r.alamat.toLowerCase().includes(v.trim().toLowerCase()), panduan: (r) => r.pilihan, aktif: (r) => !r.arsip,
};
const nilai = (s) => (s.type === 'checkbox' ? (s.checked ? '1' : '') : s.value.trim());

function tampilkan(tetap = false) {
  if (!tetap) batas = PER_HALAMAN;
  const { konsep, kalimat } = pahami(keadaan.q), aktif = saringan.filter(nilai);
  const favorit = daftarFavorit();
  let asal = semua;
  if (keadaan.rak === 'favorit') {
    const tersimpan = simpanan.baca('favorit-data', {});
    const ada = new Map(semua.map((r) => [r.slug, r]));
    asal = favorit.map((f) => ada.get(f) ?? (tersimpan[f] && lengkapi({ ...tersimpan[f] }))).filter(Boolean);
  } else if (keadaan.rak) asal = semua.filter((r) => r.rak === keadaan.rak);
  hasil = asal.filter((r) => aktif.every((s) => lolos[s.dataset.saring](r, nilai(s))));
  const temuan = konsep.length ? peringkat(hasil, konsep, { awam: kalimat }) : null;
  if (temuan) hasil = temuan.hasil;
  cocokPenuh = temuan?.penuh ?? 0;
  const bintang = (a, b) => b.bintang - a.bintang || a.judul.localeCompare(b.judul, 'id');
  hasil.sort({
    populer: temuan ? (a, b) => b.cocok - a.cocok || bintang(a, b) : bintang, bintang, naik: (a, b) => (b.skor ?? -9) - (a.skor ?? -9) || bintang(a, b),
    segar: (a, b) => b.bulan - a.bulan || bintang(a, b), baru: (a, b) => (b.baru ?? '').localeCompare(a.baru ?? '') || bintang(a, b), nama: (a, b) => a.judul.localeCompare(b.judul, 'id'),
  }[$('urut').value]);
  gambar(false, konsep.length || aktif.length);
  jelaskan(konsep, temuan);
  catatAlamat(aktif);
}

/** Memberi tahu apa yang ditangkap dari kalimat pengunjung, supaya mudah diperbaiki kalau meleset. */
function jelaskan(konsep, temuan) {
  const ada = keadaan.q.trim() !== '';
  $('contoh-cari').hidden = ada;
  $('paham').hidden = !ada;
  $('urut').options[0].textContent = temuan ? t('Paling cocok') : t('Terpopuler');
  if (!ada) return;
  const asing = temuan?.asing ?? [];
  const kata = konsep.map((k) => k.kata).filter((k) => !asing.includes(k));
  const teks = [kata.length ? t('Dicari: {}.', kata.join(', ')) : t('Tuliskan kegunaannya, misalnya "mengubah foto jadi PDF".')];
  if (asing.length && !memuat) teks.push(t('Belum ada yang memuat kata: {}.', asing.join(', ')));
  if (temuan && !temuan.penuh && hasil.length) teks.push(t('Tidak ada yang persis, jadi ini yang paling mendekati.'));
  $('paham').querySelector('span').textContent = teks.join(' ');
  $('silang').hidden = !kata.length;
  $('silang').textContent = skill ? t('Cari juga di daftar aplikasi') : t('Cari juga di daftar skill AI');
  $('silang').href = `${dasar}${skill ? '' : 'skill/'}?q=${encodeURIComponent(keadaan.q.trim())}`;
}

/** Rak yang paling banyak cocok dimuat dulu. Rak lain menyusul hanya kalau hasilnya masih kurang dari lima. */
async function dalami() {
  if (!meta || keadaan.rak || !pahami(keadaan.q).konsep.length) return;
  const nilaiRak = {};
  hasil.slice(0, 40).forEach((r, i) => { nilaiRak[r.rak] = (nilaiRak[r.rak] ?? 0) + 1 / (i + 4); });
  const nomor = giliran += 1;
  const tuju = lingkup().filter((k) => k.ukuran < OTOMATIS).sort((a, b) => (nilaiRak[b.id] ?? 0) - (nilaiRak[a.id] ?? 0));
  if (!tuju.length) return;
  memuat = true;
  tampilkan(true);
  try {
    for (let i = 0; i < tuju.length && nomor === giliran && (i < 2 || (cocokPenuh < 5 && !navigator.connection?.saveData)); i += 2) {
      await Promise.all(tuju.slice(i, i + 2).map(muatBerkas));
      tampilkan(true);
    }
  } finally { if (nomor === giliran) { memuat = false; tampilkan(true); } }
}
function kirim() {
  clearTimeout(tunda);
  keadaan.q = $('cari').value;
  const { skill: mintaSkill } = pahami(keadaan.q);
  if (mintaSkill && !skill) { location.href = `${dasar}skill/?q=${encodeURIComponent(keadaan.q.trim())}`; return; }
  $('cari').blur();
  tampilkan();
  $('judul-daftar').scrollIntoView({ block: 'start' });
  dalami().catch(gagal);
}

function baris(r, i) {
  const b = $('contoh-baris').content.firstElementChild.cloneNode(true);
  const isi = (n) => b.querySelector(`[data-isi="${n}"]`);
  isi('nomor').textContent = i + 1;
  const judul = isi('judul');
  judul.textContent = r.judul;
  if (r.pilihan) { judul.href = `${dasar}repo/${r.slug}/`; judul.dataset.bukaRepo = ''; } else { judul.href = r.url; judul.setAttribute('aria-haspopup', 'dialog'); judul.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); rincian(r); }); }
  isi('alamat').textContent = r.alamat;
  isi('deskripsi').textContent = r.deskripsi;
  if (r.fungsi) isi('fungsi').querySelector('span').textContent = r.fungsi; else isi('fungsi').remove();
  isi('rak').querySelector('use').setAttribute('href', `#rak-${r.rak}`);
  isi('rak').querySelector('span').textContent = namaRak[r.rak] ?? '';
  const tanda = (n, ada, teks) => { if (!ada) isi(n).remove(); else if (teks) isi(n).querySelector('span').textContent = teks; };
  tanda('panduan', r.pilihan);
  tanda('bahasa', r.bahasa, r.bahasa);
  tanda('naik', r.naik > 0, t('+{} dalam {} hari', angka.format(r.naik), r.rentang));
  tanda('awas', r.arsip || bulanIni - r.bulan > 12, r.arsip ? t('Diarsipkan') : t('Lama tidak diperbarui'));
  isi('bintang').textContent = r.bintang < 0 ? '–' : angka.format(r.bintang);
  const simpan = isi('simpan');
  if (skill) simpan.remove(); else { simpan.dataset.favorit = r.slug; simpan.setAttribute('aria-label', t('Simpan {} ke favorit', r.judul)); }
  isi('github').href = r.url;
  isi('github').setAttribute('aria-label', t('Buka {} di GitHub', r.judul));
  return b;
}
function gambar(tambah, disaring) {
  const mulai = tambah ? $('daftar').children.length : 0;
  const isi = hasil.slice(mulai, batas).map((r, i) => baris(r, mulai + i));
  if (tambah) $('daftar').append(...isi); else $('daftar').replaceChildren(...isi);
  if (!skill) tandaiFavorit();
  for (const b of rak) b.setAttribute('aria-pressed', String(b.dataset.kategori === keadaan.rak));
  if (tambah) return isi[0];
  $('judul-daftar').textContent = keadaan.rak ? namaRak[keadaan.rak] : t(`Semua ${satuan}`);
  const favorit = keadaan.rak === 'favorit';
  const sisa = meta && !favorit ? lingkup() : [];
  const jumlahSisa = sisa.reduce((n, k) => n + k.jumlah - (skill && !termuat.has(`skill-${k.id}.json`) ? Math.min(300, k.jumlah) : 0), 0);
  $('status').textContent = memuat && !hasil.length ? t('Memuat...') : t(memuat ? '{}, masih memuat...' : jumlahSisa > 0 ? '{} dari yang sudah dimuat' : '{}', t(`{} ${satuan}${disaring ? ' cocok' : ''}`, angka.format(hasil.length)));
  $('muat-semua').hidden = memuat || jumlahSisa <= 0;
  if (jumlahSisa > 0) $('muat-semua').querySelector('span').textContent = t(`${disaring ? 'Cari juga di' : 'Muat'} {} ${satuan} lainnya (unduh ±{} MB)`, angka.format(jumlahSisa), Math.max(1, Math.round(sisa.reduce((n, k) => n + k.ukuran, 0) * 0.42 / 1048576)));
  $('lebih').hidden = hasil.length <= batas;
  perbaruiLebih();
  $('kosong').hidden = hasil.length > 0 || memuat || favorit;
  if ($('kosong-favorit')) { $('kosong-favorit').hidden = !favorit || hasil.length > 0; $('jumlah-favorit').textContent = daftarFavorit().length; }
  const tema = document.querySelector('.tema');
  if (tema) tema.hidden = Boolean(keadaan.rak || disaring);
  return isi[0];
}
function perbaruiLebih() {
  $('lebih').hidden = hasil.length <= batas;
  $('lebih').querySelector('span').textContent = t('Tampilkan {} lagi dari {}', Math.min(PER_HALAMAN, Math.max(0, hasil.length - batas)), angka.format(Math.max(0, hasil.length - batas)));
}
function catatAlamat(aktif) {
  const q = new URLSearchParams();
  if (keadaan.rak) q.set('kategori', keadaan.rak);
  if (keadaan.q.trim()) q.set('q', keadaan.q.trim());
  if ($('urut').value !== 'populer') q.set('urut', $('urut').value);
  for (const s of aktif) q.set(s.dataset.saring, nilai(s));
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  $('jumlah-saring').textContent = aktif.length || '';
  $('bersihkan').hidden = !aktif.length;
}

function rincian(r) {
  const d = $('rincian');
  const isi = (n) => d.querySelector(`[data-rinci="${n}"]`);
  isi('judul').textContent = r.judul;
  isi('alamat').textContent = r.nama ? `${r.nama} · ${r.alamat}` : r.alamat;
  isi('deskripsi').textContent = r.deskripsi;
  isi('kotak-fungsi').hidden = !r.fungsi;
  isi('fungsi').textContent = r.fungsi ?? '';
  isi('asal').hidden = inggris || !r.asli || r.asli === r.deskripsi;
  isi('asli').textContent = r.asli ?? '';
  isi('cap').textContent = r.otomatis ? t('Ditulis otomatis oleh AI dari teks aslinya, jadi bisa kurang tepat. Teks aslinya:') : t('Teks asli:');
  isi('belum').hidden = inggris || !r.asli || r.asli !== r.deskripsi;
  isi('bintang').textContent = angka.format(r.bintang);
  isi('rak').textContent = namaRak[r.rak];
  const usia = bulanIni - r.bulan;
  isi('usia').textContent = t(r.arsip ? 'Diarsipkan. {}' : '{}', usia <= 0 ? t('Bulan ini') : usia < 12 ? t('{} bulan lalu', usia) : t('{} tahun lalu', Math.floor(usia / 12)));
  for (const n of ['bahasa', 'lisensi']) { if (isi(n)) { isi(n).textContent = (r[n] && t(r[n])) || (n === 'lisensi' ? t('Tidak terdeteksi') : ''); isi(n).closest('div').hidden = n === 'bahasa' && !r[n]; } }
  isi('github').href = r.url;
  isi('readme').href = r.nama ? `https://github.com/${r.alamat}` : `${r.url}#readme`;
  const simpan = isi('simpan');
  if (simpan) { simpan.dataset.favorit = r.slug; tandaiFavorit(); }
  d.showModal();
}
$('rincian').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('[data-tutup]')) $('rincian').close(); });

function isiPilihan() {
  for (const [nama, daftar] of [['bahasa', meta.bahasa], ['lisensi', meta.lisensi]]) {
    const s = document.querySelector(`[data-saring="${nama}"]`);
    if (!s) continue;
    const ada = new Set([...s.options].map((o) => o.value));
    s.append(...daftar.filter((d) => !ada.has(d)).sort((a, b) => a.localeCompare(b)).map((d) => new Option(d)));
    if (alamat.get(nama) && [...s.options].some((o) => o.value === alamat.get(nama))) s.value = alamat.get(nama);
  }
}
function isiJumlah() {
  const pilihanPer = (id) => [...pilihan.values()].filter((r) => r.rak === id).length;
  let total = 0;
  for (const k of daftarRak()) {
    const n = (k.total ?? k.jumlah) + (skill ? 0 : pilihanPer(k.id));
    total += n;
    const b = rak.find((x) => x.dataset.kategori === k.id);
    if (b) b.querySelector('small').textContent = angka.format(n);
  }
  rak.find((b) => b.dataset.kategori === '').querySelector('small').textContent = angka.format(total);
  $('total').textContent = angka.format(total);
}

for (const s of saringan) {
  const v = alamat.get(s.dataset.saring);
  if (v) { if (s.type === 'checkbox') s.checked = true; else if (s.tagName === 'INPUT' || [...s.options].some((o) => o.value === v)) s.value = v; }
  s.addEventListener(s.type === 'text' ? 'input' : 'change', () => tampilkan());
}
if (saringan.some(nilai)) $('panel-saring').open = true;
if ([...$('urut').options].some((o) => o.value === alamat.get('urut'))) $('urut').value = alamat.get('urut');
$('cari').value = keadaan.q;
$('cari').addEventListener('input', (e) => { clearTimeout(tunda); tunda = setTimeout(() => { keadaan.q = e.target.value; tampilkan(); }, 160); });
$('form-cari').addEventListener('submit', (e) => { e.preventDefault(); kirim(); });
for (const b of document.querySelectorAll('[data-contoh]')) b.addEventListener('click', () => { $('cari').value = b.dataset.contoh; kirim(); });
$('urut').addEventListener('change', () => tampilkan());
for (const b of rak) b.addEventListener('click', () => { keadaan.rak = b.dataset.kategori; batas = PER_HALAMAN; muat(); });
$('lebih').addEventListener('click', () => { batas += PER_HALAMAN; const pertama = gambar(true); perbaruiLebih(); pertama?.querySelector('a').focus({ preventScroll: true }); });
$('muat-semua').addEventListener('click', () => muat(true).catch(gagal));
$('bersihkan').addEventListener('click', () => { for (const s of saringan) { if (s.type === 'checkbox') s.checked = false; else s.value = ''; } tampilkan(); });
document.addEventListener('favorit', () => {
  const lama = simpanan.baca('favorit-data', {}), ada = new Map(semua.map((r) => [r.slug, r]));
  simpanan.tulis('favorit-data', Object.fromEntries(daftarFavorit().map((f) => { const r = ada.get(f); if (!r) return [f, lama[f]]; const { kunci, arti, cari, cocok, ...inti } = r; return [f, inti]; }).filter(([, r]) => r)));
  $('jumlah-favorit') && ($('jumlah-favorit').textContent = daftarFavorit().length);
  if (keadaan.rak === 'favorit') tampilkan(true);
});
/** Memberi tahu layar pembuka bahwa daftar sudah bisa dilihat. */
function tandaiSiap() { document.documentElement.dataset.siap = '1'; dispatchEvent(new Event('siap')); }
function gagal() { memuat = false; tampilkan(true); $('status').textContent = t('Sebagian daftar belum bisa dimuat. Periksa internetmu, lalu muat ulang.'); }

memuat = true;
tampilkan();
(async () => {
  try { meta = await ambil('meta.json'); } catch { memuat = false; tampilkan(true); if (skill) $('status').textContent = t('Daftar sedang disiapkan. Coba lagi nanti.'); return; }
  meta.versi = meta.disusun ?? meta.dibuat;
  if (skill) sumber = await ambil(meta.sumber.berkas);
  isiJumlah();
  isiPilihan();
  await muat();
  tandaiSiap();
  await dalami();
})().catch(gagal).finally(tandaiSiap);
