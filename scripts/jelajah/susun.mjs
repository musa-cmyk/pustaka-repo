import { GOLONGAN, golongkan, layak } from './golongan.mjs';
import { pendek } from './skill.mjs';

const TINGKAT_REPO = [20000, 10000, 5000, 2500, 1500, 1000];
const TINGKAT_SKILL = [20000, 5000, 1000];
const kamus = () => { const isi = []; const peta = new Map(); return { isi, nomor(v) { if (!v) return -1; if (!peta.has(v)) { peta.set(v, isi.length); isi.push(v); } return peta.get(v); } }; };
const bulan = (t) => { const d = new Date(t); return (d.getUTCFullYear() - 2008) * 12 + d.getUTCMonth(); };
const rapi = (t) => pendek(String(t ?? '').replace(/:[a-z0-9_+-]+:/g, '').replace(/\s+/g, ' ').trim(), 140);
const bagi = (baris, tingkat, bintang) => tingkat.map((min, i) => ({ min, baris: baris.filter((b) => bintang(b) >= min && (i === 0 || bintang(b) < tingkat[i - 1])) }));

/** Menyusun indeks ringkas yang dipecah menurut bintang supaya HP cukup mengunduh yang dibutuhkan. */
export function susun({ repo, skill, dibuat = new Date() }) {
  const bahasa = kamus(), lisensi = kamus();
  const bersih = repo.filter((r) => layak(r.full_name, r.description ?? '', (r.topics ?? []).join(' ')));
  const baris = bersih.map((r) => [
    r.full_name, r.stargazers_count, rapi(r.description), golongkan({ nama: r.full_name, deskripsi: r.description, topik: r.topics, bahasa: r.language }),
    bahasa.nomor(r.language), lisensi.nomor(r.license && (r.license.spdx_id === 'NOASSERTION' ? 'Lainnya' : r.license.spdx_id)), bulan(r.pushed_at), r.archived ? 1 : 0, (r.topics ?? []).slice(0, 4).join(' '),
  ]);
  const boleh = new Set(bersih.map((r) => r.id));
  const sumber = [], barisSkill = [], sudah = new Set();
  for (const { r, skill: daftar } of skill) {
    if (!boleh.has(r.id)) continue;
    const nomor = sumber.length;
    let ada = 0;
    for (const s of daftar) {
      const kunci = `${s.nama}|${s.deskripsi}`.toLowerCase();
      if (sudah.has(kunci) || !layak(s.nama, s.deskripsi)) continue;
      sudah.add(kunci); ada += 1;
      barisSkill.push([s.nama, nomor, s.folder, s.deskripsi, bidangSkill(s)]);
    }
    if (ada) sumber.push([r.full_name, r.stargazers_count, bulan(r.pushed_at)]);
  }
  const berkas = {};
  const pecah = (awalan, bagian) => bagian.map(({ min, baris: b }, i) => { const isi = JSON.stringify(b); berkas[`${awalan}-${i}.json`] = isi; return { min, berkas: `${awalan}-${i}.json`, jumlah: b.length, ukuran: Buffer.byteLength(isi) }; });
  const meta = {
    dibuat: dibuat.toISOString(), minimal: 1000, disaring: repo.length - bersih.length,
    golongan: GOLONGAN.map(([id, nama]) => [id, nama]), bidang: BIDANG.map(([id, nama]) => [id, nama]), bahasa: bahasa.isi, lisensi: lisensi.isi,
    repo: pecah('repo', bagi(baris, TINGKAT_REPO, (b) => b[1])), skill: pecah('skill', bagi(barisSkill, TINGKAT_SKILL, (b) => sumber[b[1]][1])),
  };
  berkas['sumber.json'] = JSON.stringify(sumber);
  berkas['meta.json'] = JSON.stringify(meta);
  return { berkas, meta };
}

const BIDANG = [
  ['dokumen', 'Dokumen & Tulisan', /\bpdf\b|docx|word doc|pptx|slides?|presentation|spreadsheet|xlsx|excel|writing|copywrit|proofread|blog|article|essay|translat|resume|document(s|ation)?\b/],
  ['desain', 'Desain & Media', /design|\bui\b|\bux\b|image|video|audio|music|animation|figma|canvas|logo|brand|css|tailwind|remotion|podcast|3d\b/],
  ['pemasaran', 'Pemasaran & Bisnis', /market|\bseo\b|sales|\bads?\b|campaign|social media|email|customer|pricing|invoice|financ|account|legal|contract|recruit|\bhr\b|product manag|startup|crm/],
  ['riset', 'Riset & Belajar', /research|paper|academic|citation|literature|science|scientific|biolog|chemi|teach|learn|tutor|education|statistic|math|physics|medical|clinical/],
  ['data', 'Data & AI', /\bdata\b|\bsql\b|database|postgres|analytics|machine learning|model train|fine-?tun|\brag\b|embedding|\bllm|huggingface|dashboard|prompt/],
  ['keamanan', 'Keamanan', /security|vulnerab|pentest|exploit|threat|audit.*(security|smart contract)|owasp|auth\b|cve|forensic|compliance/],
  ['server', 'Server & Otomasi', /deploy|docker|kubernetes|\baws\b|azure|gcp|cloud|terraform|ci\/cd|devops|monitor|automat|workflow|browser|scrap|webhook|slack|notion|\bapi\b integration/],
  ['kode', 'Pemrograman', /(?:)/],
];
export function bidangSkill({ nama, deskripsi }) {
  const teks = `${nama.replace(/[-_]/g, ' ')} ${deskripsi}`.toLowerCase();
  return BIDANG.findIndex(([, , pola]) => pola.test(teks));
}
