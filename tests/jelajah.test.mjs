import assert from 'node:assert/strict';
import test from 'node:test';
import { kumpulkanRepo } from '../scripts/jelajah/cari.mjs';
import { GOLONGAN, golongkan, layak } from '../scripts/jelajah/golongan.mjs';
import { bacaKepala, kumpulkanSkill } from '../scripts/jelajah/skill.mjs';
import { susun } from '../scripts/jelajah/susun.mjs';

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
test('indeks dipecah per tingkat dan skill salinan dihitung sekali', async () => {
  const repo = [buat(1, 30000, { full_name: 'a/skills' }), buat(2, 1200, { full_name: 'b/skills' }), buat(3, 6000), buat(4, 9000, { description: 'porn' })];
  const skill = await kumpulkanSkill({ repo, catat: () => {}, baca: async (n) => (n === 'a/skills' ? [{ nama: 'pdf', folder: 'pdf', deskripsi: 'Read PDF' }] : [{ nama: 'pdf', folder: 'x/pdf', deskripsi: 'Read PDF' }, { nama: 'seo', folder: 'seo', deskripsi: 'SEO audit' }]) });
  const { berkas, meta } = susun({ repo, skill });
  assert.deepEqual(meta.repo.map((p) => p.jumlah), [1, 0, 1, 0, 0, 1]);
  assert.deepEqual(meta.skill.map((p) => p.jumlah), [1, 0, 1]);
  assert.equal(meta.disaring, 1);
  assert.equal(JSON.parse(berkas['sumber.json']).length, 2);
});
test('kata Indonesia dicari bersama padanannya', async () => {
  const { uraikan } = await import('../src/scripts/sinonim.js');
  assert.deepEqual(uraikan('Potong  video'), [['potong', 'cut', 'trim', 'crop'], ['video']]);
});
