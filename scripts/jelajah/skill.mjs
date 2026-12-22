import { execFile } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { parse } from 'yaml';
import { daftarSkill } from '../lib/skill.mjs';

const jalankan = promisify(execFile);
const LINGKUNGAN = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_LFS_SKIP_SMUDGE: '1', GIT_CONFIG_NOSYSTEM: '1' };
delete LINGKUNGAN.GITHUB_TOKEN;
const git = (arg, waktu = 90000) => jalankan('git', arg, { env: LINGKUNGAN, timeout: waktu, maxBuffer: 256 * 1024 * 1024 });

export const mungkinSkill = (r) => /skill|claude|codex|agentic|cursor|copilot|openclaw|opencode|gemini[- ]cli|\bagents?\b|\bmcp\b|prompt/i.test([r.full_name.replace(/[-_/]/g, ' '), r.description ?? '', (r.topics ?? []).join(' ')].join(' '));

export function bacaKepala(teks) {
  const kepala = teks.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (!kepala) return { nama: '', deskripsi: '' };
  let d;
  try { d = parse(kepala, { maxAliasCount: 0 }); } catch { d = { name: kepala.match(/^name:\s*(.+)$/m)?.[1], description: kepala.match(/^description:\s*(.+)$/m)?.[1] }; }
  const bersih = (v) => (typeof v === 'string' ? v : '').replace(/<[^>]*>/g, ' ').replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').trim();
  return { nama: bersih(d?.name).slice(0, 80), deskripsi: pendek(bersih(d?.description), 150) };
}
export const pendek = (teks, batas) => (teks.length > batas ? `${teks.slice(0, batas - 1).trimEnd()}…` : teks);

/** Hanya mengambil daftar berkas dan isi SKILL.md. Tidak ada kode repo yang dijalankan. */
async function bacaRepo(nama) {
  const dir = mkdtempSync(join(tmpdir(), 'skill-'));
  try {
    await git(['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', '--single-branch', `https://github.com/${nama}.git`, dir]);
    const { stdout } = await git(['-C', dir, 'ls-tree', '-r', '-z', '--name-only', 'HEAD']);
    const skill = daftarSkill(stdout.split('\0'), nama.split('/')[1], 5000);
    if (!skill.length) return [];
    await git(['-C', dir, '-c', 'core.hooksPath=/dev/null', '-c', 'core.symlinks=false', 'checkout', '-q', 'HEAD', '--', ':(glob)**/SKILL.md'], 240000);
    return skill.map((s) => {
      try {
        const berkas = join(dir, s.folder, 'SKILL.md');
        const info = lstatSync(berkas);
        if (!info.isFile() || info.size > 512000) return { ...s, deskripsi: '' };
        const k = bacaKepala(readFileSync(berkas, 'utf8'));
        return { nama: s.nama, folder: s.folder, deskripsi: k.deskripsi };
      } catch { return { ...s, deskripsi: '' }; }
    });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function kumpulkanSkill({ repo, bersamaan = 12, batasMenit = 90, baca = bacaRepo, catat = console.log }) {
  const antrean = repo.filter(mungkinSkill);
  const mulai = Date.now();
  const hasil = [];
  let gagal = 0, lewat = 0, i = 0;
  catat(`Memeriksa ${antrean.length} repo untuk mencari skill`);
  await Promise.all(Array.from({ length: bersamaan }, async () => {
    while (i < antrean.length) {
      const r = antrean[i]; i += 1;
      if (Date.now() - mulai > batasMenit * 60000) { lewat += 1; continue; }
      try {
        const skill = await baca(r.full_name);
        if (skill.length) hasil.push({ r, skill });
      } catch { gagal += 1; }
      if (i % 250 === 0) catat(`${i}/${antrean.length}, ${hasil.length} repo berisi skill`);
    }
  }));
  catat(`Repo berisi skill: ${hasil.length}, gagal dibaca: ${gagal}, terlewat karena waktu: ${lewat}`);
  return hasil.sort((a, b) => b.r.stargazers_count - a.r.stargazers_count);
}
