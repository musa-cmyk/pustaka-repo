import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { perbaruiStatistik } from '../scripts/statistik.mjs';
import { dirSementara, ghTiruan, repoContoh } from './bantu.mjs';

const entri = [{ slug: 'budi__alat', id: null, repo: 'Budi/Alat', judul: 'Alat' }];
const baca = (dir) => JSON.parse(readFileSync(join(dir, 'statistik.json')));
const jalan = (dir, balasan, hari = '2026-12-23') => { const g = ghTiruan({ '/repos/Budi/Alat': balasan }); return perbaruiStatistik({ gh: g.gh, dir, sekarang: new Date(`${hari}T01:00:00Z`), repoPusat: 'm/p' }).then((r) => ({ r, g })); };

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
