import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buatGitHub } from '../lib/github.mjs';
import { kumpulkanRepo } from './cari.mjs';
import { kumpulkanSkill } from './skill.mjs';
import { susun } from './susun.mjs';

const tujuan = process.argv[2] ?? 'jelajah';
const repo = await kumpulkanRepo({ gh: buatGitHub({ token: process.env.GITHUB_TOKEN }) });
if (repo.length < 20000) throw new Error(`Hanya ${repo.length} repo terkumpul. Indeks lama dipertahankan.`);
const skill = await kumpulkanSkill({ repo });
const { berkas, meta } = susun({ repo, skill });
mkdirSync(tujuan, { recursive: true });
for (const [nama, isi] of Object.entries(berkas)) writeFileSync(join(tujuan, nama), isi);
console.log(JSON.stringify({ repo: meta.repo, skill: meta.skill, disaring: meta.disaring, bahasa: meta.bahasa.length }, null, 1));
