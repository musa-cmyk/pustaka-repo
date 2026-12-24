import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { bacaTulisan, daftarBahan, saring, susun } from './susun.mjs';

/** olah.mjs siapkan: menulis bahan.json untuk tulis.py. olah.mjs susun: menggabungkan hasilnya dan membuat indeks. */
const bacaGz = (berkas) => JSON.parse(gunzipSync(readFileSync(berkas)));
const SIMPANAN = 'tulisan-mesin.json.gz';
const sudahAda = new Set(readdirSync('data/repos').map((f) => JSON.parse(readFileSync(join('data/repos', f), 'utf8')).repo.toLowerCase()));
const tulisan = bacaTulisan(JSON.parse(readFileSync('data/tulisan.json', 'utf8')));
const bersih = saring(bacaGz('mentah.json.gz'), sudahAda, tulisan);
const simpanan = existsSync(SIMPANAN) ? bacaGz(SIMPANAN) : {};

if (process.argv[2] === 'siapkan') {
  const bahan = daftarBahan(bersih, simpanan);
  writeFileSync('bahan.json', JSON.stringify(bahan));
  console.log(`jumlah=${bahan.length}`);
} else {
  for (const f of existsSync('hasil') ? readdirSync('hasil') : []) Object.assign(simpanan, JSON.parse(readFileSync(join('hasil', f), 'utf8')));
  const semua = daftarBahan(bersih);
  const terpakai = Object.fromEntries(semua.filter(([k]) => simpanan[k]).map(([k]) => [k, simpanan[k]]));
  writeFileSync(SIMPANAN, gzipSync(JSON.stringify(terpakai)));
  const { berkas, meta } = susun(bersih, terpakai, tulisan);
  mkdirSync('indeks', { recursive: true });
  for (const [nama, isi] of Object.entries(berkas)) writeFileSync(join('indeks', nama), isi);
  const lolos = (jenis) => { const s = semua.filter((b) => b[1] === jenis); return `${s.filter(([k]) => terpakai[k]?.[0]).length}/${s.length}`; };
  console.error(`Repo ${meta.kategori.reduce((n, k) => n + k.total, 0)}, skill ${meta.bidang.reduce((n, b) => n + b.jumlah, 0)}, disaring ${meta.disaring}. Ditulis: repo ${lolos('repo')}, skill ${lolos('skill')}`);
  console.error([...meta.kategori.map((k) => `${k.id} ${k.total} (${Math.round(k.ukuran / 1024)} KB)`), ...meta.bidang.map((k) => `${k.id} ${k.jumlah} (${Math.round(k.ukuran / 1024)} KB)`)].join('\n'));
  console.log(`sisa=${semua.length - Object.keys(terpakai).length}`);
}
