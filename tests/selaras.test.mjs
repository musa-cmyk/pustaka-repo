import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { bukaKatalog } from '../scripts/lib/katalog.mjs';
import { bacaTautan } from '../scripts/lib/tautan.mjs';

const k = bukaKatalog(new URL('../data', import.meta.url).pathname);
test('pilihan formulir sama dengan kategori situs', () => {
  const pilihan = readFileSync(new URL('../.github/ISSUE_TEMPLATE/1-tambah-repo.yml', import.meta.url), 'utf8').match(/options: \[(.+)\]/)[1].split(', ');
  assert.deepEqual(pilihan, k.kategori().map((x) => x.nama));
});
test('setiap entri lengkap', () => {
  const id = new Set(k.kategori().map((x) => x.id));
  for (const e of k.entri()) assert.ok(bacaTautan(`https://github.com/${e.repo}`) && e.judul && e.deskripsi && id.has(e.kategori) && e.pengirim, e.slug);
});
test('isi koleksi menunjuk repo yang ada', () => {
  const slug = new Set(k.entri().map((e) => e.slug));
  for (const t of k.koleksi()) for (const i of t.isi) assert.ok(slug.has(i.repo) && i.alasan, `${t.id}: ${i.repo}`);
});
