import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buatSlug } from './tautan.mjs';

const bacaJson = (berkas) => JSON.parse(readFileSync(berkas, 'utf8'));
const tulisJson = (berkas, isi) => writeFileSync(berkas, `${JSON.stringify(isi, null, 2)}\n`);

export function bukaKatalog(dir) {
  const dirRepo = join(dir, 'repos');
  const dirPanduan = join(dir, 'panduan');
  const berkasStatistik = join(dir, 'statistik.json');
  const berkasPanduan = (slug) => join(dirPanduan, `${slug}.md`);
  return {
    kategori: () => bacaJson(join(dir, 'kategori.json')),
    entri: () => readdirSync(dirRepo).filter((f) => f.endsWith('.json')).sort().map((f) => ({ slug: f.slice(0, -5), ...bacaJson(join(dirRepo, f)) })),
    statistik: () => (existsSync(berkasStatistik) ? bacaJson(berkasStatistik) : {}),
    koleksi: () => (existsSync(join(dir, 'koleksi.json')) ? bacaJson(join(dir, 'koleksi.json')) : []),
    skill: () => (existsSync(join(dir, 'skill.json')) ? bacaJson(join(dir, 'skill.json')) : {}),
    keteranganSkill: () => (existsSync(join(dir, 'keterangan-skill.json')) ? bacaJson(join(dir, 'keterangan-skill.json')) : {}),
    simpanSkill: (isi) => writeFileSync(join(dir, 'skill.json'), `{\n${Object.entries(isi).map(([slug, d]) => `${JSON.stringify(slug)}: [\n${d.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]`).join(',\n')}\n}\n`),
    riwayat: () => (existsSync(join(dir, 'riwayat.json')) ? bacaJson(join(dir, 'riwayat.json')) : {}),
    /** Satu baris per repo supaya perubahan hariannya kecil. */
    simpanRiwayat: (isi) => writeFileSync(join(dir, 'riwayat.json'), `{\n${Object.entries(isi).map(([slug, catatan]) => `${JSON.stringify(slug)}: ${JSON.stringify(catatan)}`).join(',\n')}\n}\n`),
    panduan: (slug) => (existsSync(berkasPanduan(slug)) ? readFileSync(berkasPanduan(slug), 'utf8') : ''),
    simpanStatistik: (isi) => tulisJson(berkasStatistik, isi),
    simpanEntri({ slug, ...isi }) { tulisJson(join(dirRepo, `${slug}.json`), isi); },
    simpanPanduan(slug, isi) {
      mkdirSync(dirPanduan, { recursive: true });
      writeFileSync(berkasPanduan(slug), `${isi.trim()}\n`);
    },
    /** Ganda bila ID sama (repo berganti nama) atau namanya sama. */
    cariGanda({ id, full_name }) {
      const slug = buatSlug(full_name);
      return this.entri().find((e) => (id != null && e.id === id) || e.slug === slug) ?? null;
    },
  };
}
