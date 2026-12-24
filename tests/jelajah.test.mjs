import assert from 'node:assert/strict';
import test from 'node:test';
import { kumpulkanRepo } from '../scripts/jelajah/cari.mjs';
import { GOLONGAN, golongkan, layak } from '../scripts/jelajah/golongan.mjs';
import { bacaKepala, kalimatUtuh, kumpulkanSkill, utuh } from '../scripts/jelajah/skill.mjs';
import { bacaTulisan, daftarBahan, kunciRepo, saring, susun } from '../scripts/jelajah/susun.mjs';

const buat = (id, bintang, ubah = {}) => ({ id, full_name: `o/r${id}`, description: 'A tool', stargazers_count: bintang, language: 'Go', license: { spdx_id: 'MIT' }, pushed_at: '2026-12-01T00:00:00Z', created_at: `${2010 + (id % 15)}-05-01`, topics: [], archived: false, private: false, ...ubah });

/** GitHub tiruan yang juga hanya memberi 1.000 hasil per pencarian. */
const pencari = (semua, ganggu = () => false) => async (_, jalur) => {
  if (ganggu()) return { status: 403, data: null };
  const u = new URL(`https://x${jalur}`), q = u.searchParams.get('q');
  const [, a, b] = q.match(/stars:(\d+)(?:\.\.(\d+))?/), t = q.match(/created:(\d+)-.*\.\.(\d+)-/);
  const cocok = semua.filter((r) => r.stargazers_count >= +a && r.stargazers_count <= +(b ?? a) && (!t || (+r.created_at.slice(0, 4) >= +t[1] && +r.created_at.slice(0, 4) <= +t[2])));
  const hal = +u.searchParams.get('page');
  return { status: 200, data: { total_count: cocok.length, incomplete_results: false, items: cocok.slice(0, 1000).slice((hal - 1) * 100, hal * 100) } };
};
const opsi = { tidur: async () => {}, catat: () => {} };

test('semua repo terambil walau tiap pencarian dibatasi 1.000', async () => {
  const semua = Array.from({ length: 9000 }, (_, i) => buat(i, i < 2500 ? 1000 : 1000 + ((i * 7919) % 400000)));
  assert.equal((await kumpulkanRepo({ gh: pencari(semua), ...opsi })).length, 9000);
});
test('gangguan sesaat diulang, bukan dilewati', async () => {
  let n = 0;
  const hasil = await kumpulkanRepo({ gh: pencari([buat(1, 1500), buat(2, 999)], () => (n += 1) % 3 === 1), ...opsi });
  assert.deepEqual(hasil.map((r) => r.id), [1]);
});
test('penggolongan masuk akal', () => {
  const id = (nama, deskripsi, topik = [], bahasa = 'Go') => GOLONGAN[golongkan({ nama, deskripsi, topik, bahasa })][0];
  assert.equal(id('a/skills', 'Agent skills for Claude'), 'skill');
  assert.equal(id('a/b', 'Lossless video cutter'), 'video');
  assert.equal(id('a/b', 'Fast SQL database'), 'data');
  assert.equal(id('a/b', '', ['android']), 'android');
  assert.equal(id('a/b', null), 'pemrograman');
  assert.equal(id('a/b', null, [], null), 'lainnya');
});
test('konten terlarang disaring, yang wajar tidak', () => {
  for (const t of ['nsfw detector porn', 'Windows and Office activation scripts', 'CS2 aimbot', 'discord token stealer', 'online casino']) assert.equal(layak(t), false, t);
  for (const t of ['Essex design system', 'security audit skill', 'cheatsheets for git', 'password manager', 'activate virtualenv', 'crack the coding interview']) assert.equal(layak(t), true, t);
});
test('kepala SKILL.md dibaca dalam berbagai bentuk', () => {
  assert.deepEqual(bacaKepala('---\nname: pdf\ndescription: >-\n  Baca\n  PDF.\n---\nisi'), { nama: 'pdf', deskripsi: 'Baca PDF.' });
  assert.equal(bacaKepala('---\nname: x\ndescription: Use when: a: b\n---\n').deskripsi, 'Use when: a: b');
  assert.equal(bacaKepala('---\ndescription: a <script>x</script> b\n---\n').deskripsi, 'a x b');
  assert.deepEqual(bacaKepala('tanpa kepala'), { nama: '', deskripsi: '' });
});
const mentah = {
  dibuat: '2026-12-23T00:00:00Z',
  repo: [['a/skills', 30000, 'Agent skills for Claude', [], null, 'MIT', '2026-12-01', false], ['b/potong', 1200, 'Video cutter', ['video'], 'Go', null, '2026-12-01', false], ['c/ada', 9000, 'Video app', [], 'Go', 'MIT', '2026-12-01', false], ['d/x', 5000, 'porn', [], null, null, '2026-12-01', false]],
  skill: [['a/skills', 30000, '2026-12-01', [['pdf', 'pdf', 'Read PDF']]], ['b/potong', 1200, '2026-12-01', [['pdf', 'x/pdf', 'Read PDF'], ['seo', 'seo', 'SEO audit']]], ['d/x', 5000, '2026-12-01', [['lain', 'l', 'Other']]]],
};
test('indeks disusun per kategori, tanpa repo pilihan, terlarang, dan skill salinan', () => {
  const bersih = saring(mentah, new Set(['c/ada']));
  const bahan = daftarBahan(bersih);
  assert.deepEqual(bahan.map((b) => [b[1], b[5]]), [['repo', 'Agent skills for Claude'], ['repo', 'Video cutter'], ['skill', 'Read PDF'], ['skill', 'SEO audit']]);
  const ditulis = { [kunciRepo('b/potong', 'Video cutter')]: ['Pemotong video.', 'Untuk memotong video.', ''], [bahan[2][0]]: ['', '', ''] };
  assert.deepEqual(daftarBahan(bersih, ditulis).map((b) => b[5]), ['Agent skills for Claude', 'SEO audit']);
  assert.notEqual(kunciRepo('b/potong', 'Video cutter'), kunciRepo('b/potong', 'Video cutter 2'));
  const { berkas, meta } = susun(bersih, ditulis);
  assert.equal(meta.disaring, 1);
  assert.deepEqual(meta.kategori.filter((k) => k.total).map((k) => [k.id, k.total, k.jumlah]), [['skill', 1, 0], ['video', 1, 1]]);
  const video = JSON.parse(berkas['repo-video.json'])[0];
  assert.deepEqual([...video.slice(0, 4), video[9]], ['b/potong', 1200, 'Pemotong video.', 'Video cutter', 'Untuk memotong video.']);
  const atas = JSON.parse(berkas['repo-atas.json'])[0];
  assert.deepEqual([atas[0], GOLONGAN[atas[11]][0]], ['a/skills', 'skill']);
  assert.equal(meta.bidang.reduce((n, b) => n + b.jumlah, 0), 2);
  assert.equal(meta.ditulis, 25);
});
test('kategori indeks sama dengan rak di situs', async () => {
  const { readFileSync } = await import('node:fs');
  const rak = JSON.parse(readFileSync(new URL('../data/kategori.json', import.meta.url), 'utf8')).map((k) => k.id);
  assert.deepEqual(GOLONGAN.map(([id]) => id).sort(), rak.sort());
});

test('deskripsi panjang tidak pernah dipotong di tengah kalimat', () => {
  const panjang = `Use when building tools, e.g. a CLI in Node.js v2.0 ${'and more '.repeat(40)}done. Second sentence.`;
  assert.equal(kalimatUtuh(panjang, 100), panjang.replace(' Second sentence.', ''));
  assert.equal(kalimatUtuh('Satu dua. Tiga empat! Lima enam? Tujuh.', 24), 'Satu dua. Tiga empat!');
  assert.equal(kalimatUtuh('第一句。第二句话很长很长。', 6), '第一句。');
  assert.equal(kalimatUtuh('Pendek', 100), 'Pendek');
  assert.ok(utuh('a\ud83c').isWellFormed());
  assert.equal(bacaKepala(`---\nname: x\ndescription: ${'kata '.repeat(100)}akhir.\n---\n`).deskripsi.endsWith('akhir.'), true);
});

test('bidang skill mengikuti namanya', async () => {
  const { BIDANG, bidangSkill } = await import('../scripts/jelajah/bidang.mjs');
  const bidang = (nama, deskripsi) => BIDANG[bidangSkill({ nama, deskripsi })][0];
  assert.equal(bidang('cpp-testing', 'Use only when writing C++ tests and documentation'), 'kode');
  assert.equal(bidang('nano-pdf', 'Edit PDFs with the nano-pdf CLI'), 'dokumen');
  assert.equal(bidang('article-writing', 'Write articles and code samples'), 'dokumen');
  assert.equal(bidang('helper', 'Create an invoice for a customer'), 'pemasaran');
});

test('tulisan tangan mengatur kategori dan menyembunyikan repo', () => {
  const tulisan = bacaTulisan({ 'B/Potong': { deskripsi: 'Pemotong.', kategori: 'desktop' }, 'a/skills': { sembunyi: true } });
  const { meta } = susun(saring(mentah, new Set(['c/ada']), tulisan), {}, tulisan);
  assert.deepEqual(meta.kategori.filter((k) => k.total).map((k) => k.id), ['desktop']);
});
test('isi data/tulisan.json sah', async () => {
  const { readFileSync } = await import('node:fs');
  const isi = JSON.parse(readFileSync(new URL('../data/tulisan.json', import.meta.url), 'utf8'));
  const id = new Set(GOLONGAN.map(([k]) => k));
  for (const [repo, t] of Object.entries(isi)) assert.ok(t.sembunyi || (t.deskripsi?.length <= 150 && (!t.kategori || id.has(t.kategori))), repo);
});

test('topik tambahan tidak memindahkan repo ke rak yang salah', () => {
  const id = (nama, deskripsi, topik) => GOLONGAN[golongkan({ nama, deskripsi, topik, bahasa: 'Go' })][0];
  assert.equal(id('nginx/nginx', 'The official NGINX Open Source repository.', ['content-cache', 'http', 'http2', 'http3', 'https', 'load-balancer', 'mail-proxy-server', 'reverse-proxy', 'security', 'tcp-proxy-server', 'web-server']), 'server');
  assert.equal(id('labstack/echo', 'High performance, minimalist Go web framework', ['echo', 'go', 'http2', 'https', 'letsencrypt']), 'web');
  assert.equal(id('contoh/alat', 'Small helper', ['a', 'b', 'c', 'd', 'security']), 'pemrograman');
  assert.equal(id('contoh/alat', 'Small helper', ['a', 'b', 'c', 'd', 'linux', 'macos']), 'pemrograman');
});
