import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { bacaPerintah, tangani } from '../scripts/kiriman.mjs';
import { bacaFormulir } from '../scripts/lib/formulir.mjs';
import { pisahkanDraf } from '../scripts/lib/gemini.mjs';
import { dirSementara, ghTiruan, isiForm, repoContoh } from './bantu.mjs';

const kejadian = (action, body, lain = {}) => ({ action, issue: { number: 7, body, state: 'open', user: { login: 'siti' }, labels: [], ...lain.issue }, repository: { full_name: 'musa/pustaka', owner: { login: 'musa' } }, sender: { login: lain.oleh ?? 'musa' }, label: lain.label && { name: lain.label } });
const ada = (ubah) => ghTiruan({ '/repos/Budi/Alat': { status: 200, data: repoContoh(ubah) } });
const kirim = (g, dir, body = isiForm(), lain) => tangani({ kejadian: kejadian('opened', body, lain), gh: g.gh, dir });
const label = (g, dir, nama, body = isiForm(), opsi = {}, oleh) => tangani({ kejadian: kejadian('labeled', body, { label: nama, oleh }), gh: g.gh, dir, hariIni: '2026-12-23', ...opsi });

test('formulir: judul di dalam panduan tidak memotong isi', () => {
  const f = bacaFormulir(isiForm({ panduan: '### Cara pasang\nlangkah\n\n### Kategori\npalsu' }).replace(/\n/g, '\r\n'));
  assert.equal(f.kategori, 'Video');
  assert.equal(f.panduan, '### Cara pasang\nlangkah\n\n### Kategori\npalsu');
  assert.equal(f.setuju, true);
  assert.equal(bacaFormulir('issue biasa'), null);
});
test('kiriman benar mendapat pratinjau, lalu terbit setelah disetujui', async () => {
  const g = ada(), dir = dirSementara();
  assert.equal((await kirim(g, dir)).aksi, 'pratinjau');
  assert.match(g.komentar[0].body, /1\.234/);
  assert.deepEqual(await label(g, dir, 'setuju'), { aksi: 'terbit', slug: 'budi__alat' });
  const e = JSON.parse(readFileSync(join(dir, 'repos/budi__alat.json')));
  assert.deepEqual(e, { id: 42, repo: 'Budi/Alat', judul: 'Alat', deskripsi: 'Alat video.', kategori: 'video', ditambahkan: '2026-12-23', pengirim: 'siti' });
});
test('link salah, repo hilang, dan tanpa centang ditutup dengan alasan', async () => {
  for (const [body, pola] of [[isiForm({ link: 'https://contoh.id' }), /bukan link repo/], [isiForm({ link: 'github.com/a/b' }), /tidak ditemukan/], [isiForm({ centang: ' ' }), /persetujuan/]]) {
    const g = ada();
    assert.equal((await kirim(g, dirSementara(), body)).aksi, 'ditolak-otomatis');
    assert.match(g.komentar[0].body, pola);
    assert.ok(g.catatan.some((c) => c.isi?.state === 'closed'));
  }
});
test('repo privat ditolak', async () => assert.equal((await kirim(ada({ private: true }), dirSementara())).aksi, 'ditolak-otomatis'));
test('repo yang sudah berganti nama tetap dianggap ganda', async () => {
  const dir = dirSementara([{ slug: 'lama__nama', id: 42, repo: 'lama/nama', judul: 'Nama Lama' }]);
  assert.match((await kirim(ada(), dir)).alasan, /sudah ada/);
});
test('gangguan GitHub tidak menutup kiriman', async () => {
  const g = ghTiruan({ '/repos/Budi/Alat': { status: 503, data: null } });
  assert.equal((await kirim(g, dirSementara())).aksi, 'gangguan');
  assert.ok(!g.catatan.some((c) => c.isi?.state === 'closed'));
});
test('kiriman yang diperbaiki dibuka lagi', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir, isiForm({ link: 'x' }));
  await tangani({ kejadian: kejadian('edited', isiForm(), { issue: { state: 'closed' } }), gh: g.gh, dir });
  assert.ok(g.catatan.some((c) => c.isi?.state === 'open'));
  assert.equal(g.komentar.length, 1);
});
test('label dari selain pemilik diabaikan', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  assert.equal((await label(g, dir, 'setuju', isiForm(), {}, 'orang-lain')).aksi, 'abaikan');
  assert.ok(!existsSync(join(dir, 'repos/budi__alat.json')));
});
test('isi yang diubah setelah pratinjau tidak ikut terbit', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  assert.equal((await label(g, dir, 'setuju', isiForm({ deskripsi: 'Diganti diam-diam' }))).aksi, 'tertahan');
});
test('draf AI hanya terbit setelah disetujui, termasuk suntingan pemilik', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  const buatDraf = async () => ({ deskripsi: 'Versi AI', panduan: '### Untuk apa\nIsi AI' });
  await label(g, dir, 'buat-panduan', isiForm(), { kunciGemini: 'k', buatDraf });
  assert.ok(!existsSync(join(dir, 'panduan/budi__alat.md')));
  g.komentar[1].body = g.komentar[1].body.replace('Isi AI', 'Isi suntingan');
  await label(g, dir, 'setuju');
  assert.equal(readFileSync(join(dir, 'panduan/budi__alat.md'), 'utf8'), '### Untuk apa\nIsi suntingan\n');
  assert.equal(JSON.parse(readFileSync(join(dir, 'repos/budi__alat.json'))).deskripsi, 'Versi AI');
});
test('tanpa key Gemini ada penjelasan, bukan kegagalan', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  await label(g, dir, 'buat-panduan');
  assert.match(g.komentar[1].body, /belum diisi/);
});
test('mention di kiriman dinetralkan', async () => {
  const g = ada();
  await kirim(g, dirSementara(), isiForm({ deskripsi: 'halo @seseorang <b>' }));
  assert.ok(!g.komentar[0].body.includes('@seseorang'));
  assert.ok(!g.komentar[0].body.includes('<b>'));
});
test('draf tanpa baris deskripsi tetap terbaca', () => assert.deepEqual(pisahkanDraf('### Untuk apa\nx'), { deskripsi: '', panduan: '### Untuk apa\nx' }));

const balas = (g, dir, isi, oleh = 'musa') => tangani({ kejadian: { ...kejadian('created', isiForm(), { oleh }), comment: { id: 99, body: isi } }, gh: g.gh, dir, hariIni: '2026-12-23' });
test('perintah komentar terbaca', () => {
  assert.deepEqual(bacaPerintah('/setuju'), { nama: 'setuju', teks: '' });
  assert.deepEqual(bacaPerintah(' /Setuju Buat diagram. \r\nbaris lain'), { nama: 'setuju', teks: 'Buat diagram.' });
  assert.equal(bacaPerintah('/panduan').nama, 'buat-panduan');
  for (const t of ['/setujui', 'setuju', 'kalau /setuju', '/', '']) assert.equal(bacaPerintah(t), null, t);
});
test('/setuju menerbitkan dan bisa mengganti deskripsi', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  assert.equal((await balas(g, dir, '/setuju Buat diagram di laptop.')).aksi, 'terbit');
  assert.equal(JSON.parse(readFileSync(join(dir, 'repos/budi__alat.json'))).deskripsi, 'Buat diagram di laptop.');
  assert.ok(!g.catatan.some((c) => c.metode === 'DELETE'));
});
test('perintah dari orang lain dan obrolan biasa diabaikan', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  assert.equal((await balas(g, dir, '/setuju', 'siti')).aksi, 'abaikan');
  assert.equal((await balas(g, dir, 'terima kasih')).aksi, 'abaikan');
  assert.ok(!existsSync(join(dir, 'repos/budi__alat.json')));
});
test('/tolak menutup kiriman', async () => {
  const g = ada(), dir = dirSementara();
  await kirim(g, dir);
  assert.equal((await balas(g, dir, '/tolak')).aksi, 'tolak');
  assert.ok(g.catatan.some((c) => c.isi?.state === 'closed'));
});
