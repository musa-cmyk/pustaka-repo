import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { bacaTulisan, daftarTeks, saring, susun } from './susun.mjs';

const bacaGz = (berkas) => JSON.parse(gunzipSync(readFileSync(berkas)));

/** Data dari format lama (jelajah/), dipakai sampai pengumpulan berikutnya membuat mentah.json.gz. */
function dariFormatLama(dir) {
  const baca = (nama) => JSON.parse(readFileSync(join(dir, nama), 'utf8'));
  const meta = baca('meta.json');
  const waktu = (b) => new Date(Date.UTC(2008, b, 15)).toISOString();
  const sumber = baca('sumber.json');
  const skill = sumber.map(([nama, bintang, b]) => [nama, bintang, waktu(b), []]);
  for (const p of meta.skill) for (const [nama, s, folder, deskripsi] of baca(p.berkas)) skill[s][3].push([nama, folder, deskripsi]);
  return {
    dibuat: meta.dibuat, skill,
    repo: meta.repo.flatMap((p) => baca(p.berkas)).map(([nama, bintang, d, , bhs, lis, b, arsip, topik]) => [nama, bintang, d, topik.split(' ').filter(Boolean), meta.bahasa[bhs] ?? null, meta.lisensi[lis] === 'Lainnya' ? 'Lisensi khusus' : meta.lisensi[lis] ?? null, waktu(b), Boolean(arsip)]),
  };
}

const sudahAda = new Set(readdirSync('data/repos').map((f) => JSON.parse(readFileSync(join('data/repos', f), 'utf8')).repo.toLowerCase()));
const tulisan = bacaTulisan(JSON.parse(readFileSync('data/tulisan.json', 'utf8')));
const bersih = saring(existsSync('mentah.json.gz') ? bacaGz('mentah.json.gz') : dariFormatLama('jelajah'), sudahAda, tulisan);
const simpanan = existsSync('terjemahan.json.gz') ? bacaGz('terjemahan.json.gz') : {};

if (process.argv[2] === 'siapkan') {
  writeFileSync('teks.json', JSON.stringify(daftarTeks(bersih)));
  writeFileSync('simpanan.json', JSON.stringify(simpanan));
} else {
  for (const f of existsSync('hasil') ? readdirSync('hasil') : []) Object.assign(simpanan, JSON.parse(readFileSync(join('hasil', f), 'utf8')));
  const terpakai = Object.fromEntries(daftarTeks(bersih).filter((t) => t in simpanan).map((t) => [t, simpanan[t]]));
  writeFileSync('terjemahan.json.gz', gzipSync(JSON.stringify(terpakai)));
  const { berkas, meta } = susun(bersih, terpakai, tulisan);
  mkdirSync('indeks', { recursive: true });
  for (const [nama, isi] of Object.entries(berkas)) writeFileSync(join('indeks', nama), isi);
  console.log(`Repo ${meta.kategori.reduce((n, k) => n + k.total, 0)}, skill ${meta.bidang.reduce((n, b) => n + b.jumlah, 0)}, disaring ${meta.disaring}, diterjemahkan ${meta.diterjemahkan}%`);
  console.log(meta.kategori.map((k) => `${k.id} ${k.total} (${Math.round(k.ukuran / 1024)} KB)`).join('\n'));
  console.log(meta.bidang.map((k) => `${k.id} ${k.jumlah} (${Math.round(k.ukuran / 1024)} KB)`).join('\n'));
}
