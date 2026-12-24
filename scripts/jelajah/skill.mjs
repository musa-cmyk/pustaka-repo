import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { parse } from 'yaml';
import { daftarSkill } from '../lib/skill.mjs';

const jalankan = promisify(execFile);
const LINGKUNGAN = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_LFS_SKIP_SMUDGE: '1', GIT_CONFIG_NOSYSTEM: '1' };
delete LINGKUNGAN.GITHUB_TOKEN;
const git = (arg, waktu = 90000) => jalankan('git', arg, { env: LINGKUNGAN, timeout: waktu, maxBuffer: 256 * 1024 * 1024 });

/** Mengunduh semua isi berkas dalam satu permintaan. Tanpa ini git mengambilnya satu per satu. */
const unduhSekaligus = (dir, oid) => new Promise((selesai, gagal) => {
  const p = spawn('git', ['-C', dir, '-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '-q', '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no', '--filter=blob:none', '--stdin'], { env: LINGKUNGAN, stdio: ['pipe', 'ignore', 'ignore'], timeout: 180000 });
  p.on('error', gagal);
  p.stdin.on('error', () => {});
  p.on('close', (kode) => (kode === 0 ? selesai() : gagal(new Error(`git fetch ${kode}`))));
  p.stdin.end(`${oid.join('\n')}\n`);
});

export const mungkinSkill = (r) => /skill|claude|codex|agentic|cursor|copilot|openclaw|opencode|gemini[- ]cli|\bagents?\b|\bmcp\b|prompt/i.test([r.full_name.replace(/[-_/]/g, ' '), r.description ?? '', (r.topics ?? []).join(' ')].join(' '));

export function bacaKepala(teks) {
  const kepala = teks.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (!kepala) return { nama: '', deskripsi: '' };
  let d;
  try { d = parse(kepala, { maxAliasCount: 0 }); } catch { d = { name: kepala.match(/^name:\s*(.+)$/m)?.[1], description: kepala.match(/^description:\s*(.+)$/m)?.[1] }; }
  const bersih = (v) => (typeof v === 'string' ? v : '').replace(/<[^>]*>/g, ' ').replace(/^["']|["']$/g, '').replace(/\s+/g, ' ').trim();
  return { nama: bersih(d?.name).slice(0, 80), deskripsi: utuh(bersih(d?.description)) };
}
/** Membuang potongan emoji yang terbelah saat teks dipendekkan. */
export const utuh = (teks) => teks.replace(/\p{Cs}/gu, '');

const SINGKATAN = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|cf|ca|approx|incl|no|mr|dr|st)\.$/i;
/** Kalimat-kalimat awal sampai sekitar batas. Kalimat tidak pernah dipotong di tengah, jadi kalimat pertama selalu utuh. */
export function kalimatUtuh(teks, batas) {
  if (teks.length <= batas) return teks;
  const kalimat = [''];
  for (const b of teks.split(/(?<=[.!?]["')]?)\s+|(?<=[。！？])\s*/)) {
    const akhir = kalimat.at(-1);
    if (akhir && (!/[.!?。！？]["')]?$/.test(akhir) || SINGKATAN.test(akhir) || /^[a-z]/.test(b))) kalimat[kalimat.length - 1] = `${akhir} ${b}`;
    else if (akhir) kalimat.push(b);
    else kalimat[0] = b;
  }
  let hasil = kalimat[0];
  for (const k of kalimat.slice(1)) { if (hasil.length + k.length + 1 > batas) break; hasil += ` ${k}`; }
  return hasil;
}

/** Hanya mengambil daftar berkas dan isi SKILL.md. Tidak ada kode repo yang dijalankan. */
async function bacaRepo(nama) {
  const dir = mkdtempSync(join(tmpdir(), 'skill-'));
  try {
    await git(['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', '--single-branch', `https://github.com/${nama}.git`, dir]);
    const { stdout } = await git(['-C', dir, 'ls-tree', '-r', '-z', 'HEAD']);
    const isi = new Map(stdout.split('\0').filter(Boolean).map((b) => { const [info, jalur] = b.split('\t'); return [jalur, info.split(' ')]; }));
    const skill = daftarSkill([...isi.keys()], nama.split('/')[1], 5000);
    if (!skill.length) return [];
    const biasa = skill.map((x) => ({ ...x, oid: isi.get(x.folder ? `${x.folder}/SKILL.md` : 'SKILL.md') })).map((x) => ({ ...x, oid: x.oid?.[0].startsWith('100') ? x.oid[2] : null }));
    const teks = new Map();
    try {
      const oid = [...new Set(biasa.map((x) => x.oid).filter(Boolean))];
      await unduhSekaligus(dir, oid);
      for (const o of oid) teks.set(o, (await git(['-C', dir, 'cat-file', 'blob', o], 20000)).stdout.slice(0, 20000));
    } catch { /* deskripsi dikosongkan, nama skill tetap dipakai */ }
    return biasa.map(({ oid, ...x }) => ({ ...x, deskripsi: bacaKepala(teks.get(oid) ?? '').deskripsi }));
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
