import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { buatGitHub } from '../lib/github.mjs';
import { kumpulkanRepo } from './cari.mjs';
import { kumpulkanSkill, utuh } from './skill.mjs';

/** Mengumpulkan data mentah. Penyaringan, penulisan, dan penyusunan dikerjakan olah.mjs dan tulis.py. */
const rapi = (t) => utuh(String(t ?? '').replace(/:[a-z0-9_+-]+:/g, '').replace(/\s+/g, ' ').trim());
const repo = await kumpulkanRepo({ gh: buatGitHub({ token: process.env.GITHUB_TOKEN }) });
if (repo.length < 20000) throw new Error(`Hanya ${repo.length} repo terkumpul. Data lama dipertahankan.`);
const skill = await kumpulkanSkill({ repo });
const mentah = {
  dibuat: new Date().toISOString(),
  repo: repo.map((r) => [r.full_name, r.stargazers_count, rapi(r.description), r.topics ?? [], r.language, r.license && (r.license.spdx_id === 'NOASSERTION' ? 'Lisensi khusus' : r.license.spdx_id), r.pushed_at, r.archived]),
  skill: skill.map(({ r, skill: d }) => [r.full_name, r.stargazers_count, r.pushed_at, d.map((s) => [s.nama, s.folder, s.deskripsi])]),
};
writeFileSync('mentah.json.gz', gzipSync(JSON.stringify(mentah)));
console.log(`${mentah.repo.length} repo, ${mentah.skill.reduce((n, s) => n + s[3].length, 0)} skill`);
