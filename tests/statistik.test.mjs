import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { hitungTren } from '../src/lib/tren.mjs';
import { daftarSkill } from '../scripts/lib/skill.mjs';
import { tanggalWib } from '../scripts/lib/waktu.mjs';
import { perbaruiStatistik } from '../scripts/statistik.mjs';
import { dirSementara, ghTiruan, repoContoh } from './bantu.mjs';

const entri = [{ slug: 'budi__alat', id: null, repo: 'Budi/Alat', judul: 'Alat' }];
const baca = (dir) => JSON.parse(readFileSync(join(dir, 'statistik.json')));
const jalan = (dir, balasan, hari = '2026-12-23') => { const g = ghTiruan({ '/repos/Budi/Alat': balasan, '/repositories/42': balasan }); return perbaruiStatistik({ gh: g.gh, dir, sekarang: new Date(`${hari}T01:00:00Z`), repoPusat: 'm/p' }).then((r) => ({ r, g })); };

test('bintang terisi dan ID disimpan', async () => {
  const dir = dirSementara(entri);
  await jalan(dir, { status: 200, data: repoContoh() });
  assert.equal(baca(dir).repo.budi__alat.bintang, 1234);
  assert.equal(JSON.parse(readFileSync(join(dir, 'repos/budi__alat.json'))).id, 42);
});
test('gangguan mempertahankan data lama', async () => {
  const lama = { diperiksa: '2026-12-22T00:00:00.000Z', repo: { budi__alat: { bintang: 9 } } };
  const dir = dirSementara(entri, lama);
  for (const status of [0, 403, 429, 500]) await jalan(dir, { status, data: null });
  assert.deepEqual(baca(dir), lama);
});
test('hilang tiga hari disembunyikan dan dilaporkan sekali', async () => {
  const dir = dirSementara(entri, { repo: { budi__alat: { bintang: 9 } } });
  await jalan(dir, { status: 404 }, '2026-12-20');
  await jalan(dir, { status: 404 }, '2026-12-20');
  await jalan(dir, { status: 404 }, '2026-12-21');
  assert.equal(baca(dir).repo.budi__alat.sembunyi, false);
  const { g } = await jalan(dir, { status: 404 }, '2026-12-22');
  assert.equal(baca(dir).repo.budi__alat.sembunyi, true);
  assert.equal(g.catatan.length, 1);
  assert.equal((await jalan(dir, { status: 404 }, '2026-12-23')).g.catatan.length, 0);
  await jalan(dir, { status: 200, data: repoContoh() }, '2026-12-24');
  assert.equal(baca(dir).repo.budi__alat.sembunyi, undefined);
});

test('riwayat dicatat sekali sehari, yang lama dibuang, dan gangguan tidak menghapusnya', async () => {
  const dir = dirSementara(entri);
  const riwayat = () => JSON.parse(readFileSync(join(dir, 'riwayat.json'))).budi__alat;
  await jalan(dir, { status: 200, data: repoContoh({ stargazers_count: 10 }) }, '2026-11-01');
  for (const n of [20, 21]) await jalan(dir, { status: 200, data: repoContoh({ stargazers_count: n }) }, '2026-12-22');
  await jalan(dir, { status: 503 }, '2026-12-23');
  assert.deepEqual(riwayat(), { '2026-12-22': 21 });
});
test('tren butuh minimal 7 hari dan memberi peluang pada repo kecil', () => {
  assert.equal(hitungTren(), null);
  assert.equal(hitungTren({ '2026-12-20': 1, '2026-12-23': 9 }), null);
  const kecil = hitungTren({ '2026-12-01': 100, '2026-12-23': 200 });
  const besar = hitungTren({ '2026-12-01': 100000, '2026-12-23': 101000 });
  assert.deepEqual([kecil.naik, kecil.rentang], [100, 22]);
  assert.ok(kecil.skor > besar.skor);
  assert.equal(hitungTren({ '2026-10-01': 1, '2026-12-01': 50, '2026-12-23': 60 }).naik, 10);
});
test('tanggal mengikuti WIB', () => assert.equal(tanggalWib(new Date('2026-12-22T18:25:00Z')), '2026-12-23'));
test('daftar skill membuang templat dan salinan', () => {
  assert.deepEqual(daftarSkill(['README.md', 'template/SKILL.md', 'skills/pdf/SKILL.md', 'plugins/x/skills/pdf/SKILL.md', 'skills/in-progress/a/SKILL.md', 'skills/docx/SKILL.md', 'skills/pdf/BUKANSKILL.md'], 'r'), [{ nama: 'docx', folder: 'skills/docx' }, { nama: 'pdf', folder: 'skills/pdf' }]);
  assert.deepEqual(daftarSkill(['SKILL.md'], 'humanizer'), [{ nama: 'humanizer', folder: '' }]);
});
test('daftar skill lama bertahan saat GitHub terganggu', async () => {
  const dir = dirSementara([{ ...entri[0], kategori: 'skill' }]);
  const baca2 = () => JSON.parse(readFileSync(join(dir, 'skill.json')));
  const data = repoContoh({ default_branch: 'main' });
  const pohon = { '/repos/Budi/Alat/git/trees/main?recursive=1': { status: 200, data: { truncated: false, tree: [{ path: 'skills/a/SKILL.md' }] } } };
  await perbaruiStatistik({ gh: ghTiruan({ '/repos/Budi/Alat': { status: 200, data }, ...pohon }).gh, dir });
  assert.deepEqual(baca2(), { budi__alat: [{ nama: 'a', folder: 'skills/a' }] });
  await perbaruiStatistik({ gh: ghTiruan({ '/repositories/42': { status: 200, data } }).gh, dir });
  assert.equal(baca2().budi__alat.length, 1);
});
