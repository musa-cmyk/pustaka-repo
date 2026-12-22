import { uraikan } from './sinonim.js';

const $ = (id) => document.getElementById(id);
const { dasar } = document.body.dataset;
const lokal = JSON.parse($('data-lokal').textContent);
const angka = new Intl.NumberFormat('id-ID');
const PER_HALAMAN = 40;
const PILIHAN = ['min', 'gol', 'bhs', 'lis', 'baru', 'urut', 'bid', 'sumber'];
const alamat = new URLSearchParams(location.search);
const kini = new Date();
const bulanIni = (kini.getFullYear() - 2008) * 12 + kini.getMonth();
let jenis = alamat.get('jenis') === 'skill' ? 'skill' : 'repo';
let meta, sumber = [], batas = PER_HALAMAN, hasil = [], giliran = 0, tunda;
const data = { repo: [], skill: [] };
const termuat = { repo: 0, skill: 0 };

const ambil = async (nama) => {
  const balasan = await fetch(`${dasar}jelajah/${nama}?v=${encodeURIComponent(meta?.dibuat ?? kini.toISOString().slice(0, 13))}`);
  if (!balasan.ok) throw new Error(String(balasan.status));
  return balasan.json();
};
const olahRepo = ([nama, bintang, deskripsi, gol, bhs, lis, bulan, arsip, topik]) => ({ nama, bintang, deskripsi, gol, bhs, lis, bulan, arsip, kunci: nama.toLowerCase(), cari: `${nama} ${deskripsi} ${topik}`.toLowerCase(), slug: lokal.repo[nama.toLowerCase()] });
const olahSkill = ([nama, s, folder, deskripsi, bid]) => {
  const [repo, bintang, bulan] = sumber[s];
  const arti = lokal.arti[repo.toLowerCase()]?.[nama] ?? '';
  return { nama, repo, bintang, bulan, folder, deskripsi: arti || deskripsi, bid, kunci: nama.toLowerCase(), cari: `${nama} ${nama.replace(/[-_]/g, ' ')} ${deskripsi} ${arti} ${repo}`.toLowerCase(), slug: lokal.repo[repo.toLowerCase()] };
};
const pilihan = (id, isi) => $(id).append(...isi.map(([nilai, teks]) => new Option(teks, nilai)));

/** Mengunduh bagian indeks secukupnya menurut bintang minimal yang dipilih. */
async function muat() {
  const nomor = giliran += 1;
  const minimal = Number($('min').value);
  const bagian = meta[jenis];
  while (termuat[jenis] < bagian.length && (termuat[jenis] === 0 || bagian[termuat[jenis] - 1].min > minimal)) {
    const p = bagian[termuat[jenis]];
    $('status').textContent = `Memuat repo berbintang ${angka.format(p.min)}+ ...`;
    const isi = await ambil(p.berkas);
    if (nomor !== giliran) return;
    if (bagian[termuat[jenis]] !== p) continue;
    termuat[jenis] += 1;
    for (const b of isi) data[jenis].push(jenis === 'repo' ? olahRepo(b) : olahSkill(b));
  }
  saring();
}

function saring() {
  const kata = uraikan($('q').value);
  const minimal = Number($('min').value), gol = $('gol').value, bhs = $('bhs').value, lis = $('lis').value, baru = $('baru').value, bid = $('bid').value;
  const asal = $('sumber').value.trim().toLowerCase();
  const panduan = $('panduan').checked, arsip = $('arsip').checked;
  hasil = data[jenis].filter((r) => r.bintang >= minimal && (!panduan || r.slug) && (!baru || bulanIni - r.bulan <= Number(baru))
    && (jenis === 'repo' ? (!gol || r.gol === Number(gol)) && (!bhs || r.bhs === Number(bhs)) && (!lis || (lis === 'ada' ? r.lis >= 0 : r.lis === Number(lis))) && (arsip || !r.arsip) : (!bid || r.bid === Number(bid)) && (!asal || r.repo.toLowerCase().includes(asal)))
    && kata.every((k) => k.some((x) => r.cari.includes(x))));
  const nilai = (r) => kata.reduce((n, k) => n + (k.some((x) => r.kunci.includes(x)) ? 1 : 0), 0);
  const urut = $('urut').value;
  if (urut === 'sesuai' && kata.length) { for (const r of hasil) r.nilai = nilai(r); hasil.sort((a, b) => b.nilai - a.nilai || b.bintang - a.bintang); }
  else if (urut === 'segar') hasil.sort((a, b) => b.bulan - a.bulan || b.bintang - a.bintang);
  else if (urut === 'nama') hasil.sort((a, b) => a.kunci.localeCompare(b.kunci));
  else hasil.sort((a, b) => b.bintang - a.bintang);
  batas = PER_HALAMAN;
  gambar();
  catatAlamat();
}

function baris(r) {
  const b = $('contoh-baris').content.firstElementChild.cloneNode(true);
  const isi = (nama) => b.querySelector(`[data-isi="${nama}"]`);
  const tautan = isi('nama');
  tautan.textContent = r.nama;
  const jalur = (r.repo ?? r.nama).split('/').map(encodeURIComponent).join('/');
  tautan.href = `https://github.com/${jalur}${r.folder ? `/tree/HEAD/${r.folder.split('/').map(encodeURIComponent).join('/')}` : ''}`;
  isi('deskripsi').textContent = r.deskripsi || 'Tanpa deskripsi.';
  isi('bintang').textContent = angka.format(r.bintang);
  isi('golongan').textContent = jenis === 'repo' ? meta.golongan[r.gol][1] : meta.bidang[r.bid][1];
  const sisi = (nama, teks) => { const e = isi(nama); if (teks) e.querySelector('span').textContent = teks; else e.remove(); };
  sisi('kode', jenis === 'repo' ? meta.bahasa[r.bhs] : r.repo);
  sisi('lisensi', jenis === 'repo' ? meta.lisensi[r.lis] : '');
  const usia = bulanIni - r.bulan;
  sisi('usia', r.arsip ? 'Diarsipkan' : usia > 12 ? 'Lama tidak diperbarui' : '');
  if (r.slug) isi('panduan').href = `${dasar}repo/${r.slug}/`; else isi('panduan').closest('li').remove();
  return b;
}
function gambar(tambah = false) {
  const mulai = tambah ? $('hasil').children.length : 0;
  const isi = hasil.slice(mulai, batas).map(baris);
  if (tambah) $('hasil').append(...isi); else $('hasil').replaceChildren(...isi);
  const bagian = meta[jenis], minimal = Number($('min').value);
  $('status').textContent = `${angka.format(hasil.length)} ${jenis} ditemukan, berbintang ${angka.format(minimal)}+.`;
  $('lebih').hidden = hasil.length <= batas;
  $('lebih').querySelector('span').textContent = `Tampilkan ${angka.format(Math.min(PER_HALAMAN, hasil.length - batas))} lagi`;
  const sisa = Math.round(bagian.slice(termuat[jenis]).reduce((n, p) => n + p.ukuran, 0) * 0.42 / 1048576);
  const terendah = Math.min(...bagian.map((p) => p.min));
  $('perluas').hidden = minimal <= terendah;
  $('perluas').querySelector('span').textContent = `Cari di semua ${angka.format(bagian.reduce((n, p) => n + p.jumlah, 0))} ${jenis}${sisa ? ` (unduh ±${sisa} MB)` : ''}`;
  $('kosong').hidden = hasil.length > 0;
  return isi[0];
}
function catatAlamat() {
  const q = new URLSearchParams();
  if (jenis === 'skill') q.set('jenis', 'skill');
  if ($('q').value.trim()) q.set('q', $('q').value.trim());
  for (const p of PILIHAN) if ($(p).value !== $(p).dataset.bawaan && !$(p).closest('[hidden]')) q.set(p, $(p).value);
  if ($('panduan').checked) q.set('panduan', '1');
  if ($('arsip').checked) q.set('arsip', '1');
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  const aktif = [...q.keys()].filter((k) => !['jenis', 'q', 'urut'].includes(k)).length;
  $('jumlah-saring').textContent = aktif || '';
  $('bersihkan').hidden = !aktif;
}
function pasangJenis() {
  for (const t of document.querySelectorAll('[data-jenis]')) t.setAttribute('aria-pressed', String(t.dataset.jenis === jenis));
  for (const e of document.querySelectorAll('[data-untuk]')) e.hidden = e.dataset.untuk !== jenis;
}
const gagal = () => { $('status').textContent = 'Indeks belum bisa dimuat. Periksa internetmu, lalu muat ulang halaman ini.'; };
const jalan = () => muat().catch(gagal);

async function mulai() {
  try { meta = await ambil('meta.json'); } catch { $('status').textContent = 'Indeks sedang disiapkan. Coba lagi nanti.'; $('panel-saring').hidden = true; return; }
  sumber = await ambil('sumber.json');
  const jumlah = (j) => meta[j].reduce((n, p) => n + p.jumlah, 0);
  $('total').textContent = `${angka.format(jumlah('repo'))} repo dan ${angka.format(jumlah('skill'))} skill`;
  $('dibuat').textContent = new Date(meta.dibuat).toLocaleDateString('id-ID', { dateStyle: 'long' });
  pilihan('gol', meta.golongan.map(([, n], i) => [i, n]));
  pilihan('bid', meta.bidang.map(([, n], i) => [i, n]));
  pilihan('bhs', meta.bahasa.map((n, i) => [i, n]).sort((a, b) => a[1].localeCompare(b[1])));
  pilihan('lis', meta.lisensi.map((n, i) => [i, n]).sort((a, b) => a[1].localeCompare(b[1])));
  for (const p of PILIHAN) { $(p).dataset.bawaan = $(p).value; const v = alamat.get(p); if (v != null && ($(p).tagName === 'INPUT' || [...$(p).options].some((o) => o.value === v))) $(p).value = v; }
  $('q').value = alamat.get('q') ?? '';
  $('panduan').checked = alamat.has('panduan');
  $('arsip').checked = alamat.has('arsip');
  if (PILIHAN.some((p) => p !== 'urut' && alamat.has(p))) $('panel-saring').open = true;
  pasangJenis();
  for (const p of PILIHAN) $(p).addEventListener($(p).tagName === 'INPUT' ? 'input' : 'change', p === 'min' ? jalan : saring);
  for (const p of ['panduan', 'arsip']) $(p).addEventListener('change', saring);
  $('q').addEventListener('input', () => { clearTimeout(tunda); tunda = setTimeout(saring, 180); });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); $('q').blur(); saring(); });
  for (const t of document.querySelectorAll('[data-jenis]')) t.addEventListener('click', () => { jenis = t.dataset.jenis; pasangJenis(); $('hasil').replaceChildren(); jalan(); });
  $('lebih').addEventListener('click', () => { batas += PER_HALAMAN; gambar(true)?.querySelector('a').focus({ preventScroll: true }); });
  $('perluas').addEventListener('click', () => { $('min').value = '1000'; jalan(); });
  $('bersihkan').addEventListener('click', () => { for (const p of PILIHAN) if (p !== 'urut') $(p).value = $(p).dataset.bawaan; $('panduan').checked = false; $('arsip').checked = false; jalan(); });
  jalan();
}
mulai().catch(gagal);
