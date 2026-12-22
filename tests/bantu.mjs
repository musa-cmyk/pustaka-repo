import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function dirSementara(entri = [], statistik = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pustaka-'));
  mkdirSync(join(dir, 'repos'));
  mkdirSync(join(dir, 'panduan'));
  cpSync(new URL('../data/kategori.json', import.meta.url), join(dir, 'kategori.json'));
  writeFileSync(join(dir, 'statistik.json'), JSON.stringify(statistik));
  for (const { slug, ...isi } of entri) writeFileSync(join(dir, 'repos', `${slug}.json`), JSON.stringify(isi));
  return dir;
}

export const repoContoh = (ubah = {}) => ({ id: 42, name: 'Alat', full_name: 'Budi/Alat', html_url: 'https://github.com/Budi/Alat', description: 'A tool', stargazers_count: 1234, private: false, archived: false, license: { spdx_id: 'MIT' }, topics: ['video'], pushed_at: '2026-12-01T00:00:00Z', ...ubah });

export const isiForm = ({ link = 'https://github.com/Budi/Alat', kategori = 'Video', deskripsi = 'Alat video.', panduan = '_No response_', centang = 'x' } = {}) =>
  `### Link repo\n\n${link}\n\n### Kategori\n\n${kategori}\n\n### Deskripsi bahasa Indonesia\n\n${deskripsi}\n\n### Panduan\n\n${panduan}\n\n### Persetujuan\n\n- [${centang}] Saya setuju`;

/** GitHub tiruan: menyimpan komentar dan mencatat semua perubahan. */
export function ghTiruan(repo = {}) {
  const komentar = [];
  const catatan = [];
  const gh = async (metode, jalur, isi) => {
    if (metode !== 'GET') catatan.push({ metode, jalur, isi });
    if (metode === 'GET' && jalur.includes('/comments')) return { status: 200, data: komentar };
    if (metode === 'POST' && jalur.endsWith('/comments')) { komentar.push({ id: komentar.length + 1, user: { login: 'github-actions[bot]' }, body: isi.body }); return { status: 201, data: {} }; }
    if (metode === 'PATCH' && jalur.includes('/comments/')) { komentar.find((k) => k.id === Number(jalur.split('/').at(-1))).body = isi.body; return { status: 200, data: {} }; }
    if (metode === 'GET' && jalur.endsWith('/readme')) return { status: 200, data: { content: Buffer.from('# Alat').toString('base64') } };
    if (metode === 'GET') return repo[jalur] ?? { status: 404, data: null };
    return { status: metode === 'POST' ? 201 : 200, data: {} };
  };
  return { gh, komentar, catatan };
}
