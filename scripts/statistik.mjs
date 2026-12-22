import { fileURLToPath } from 'node:url';
import { buatGitHub, ringkasRepo } from './lib/github.mjs';
import { bukaKatalog } from './lib/katalog.mjs';
import { daftarSkill } from './lib/skill.mjs';
import { tanggalWib } from './lib/waktu.mjs';

const HARI = 86400000;

/** Hanya 404/451 yang dihitung hilang. Gangguan lain mempertahankan data lama. */
export async function perbaruiStatistik({ gh, dir, sekarang = new Date(), repoPusat }) {
  const katalog = bukaKatalog(dir);
  const lama = katalog.statistik();
  const hariIni = tanggalWib(sekarang);
  const batas = tanggalWib(new Date(sekarang.getTime() - 35 * HARI));
  const riwayatLama = katalog.riwayat();
  const riwayat = {};
  const skillLama = katalog.skill();
  const skill = {};
  const repo = {};
  const ringkasan = { berhasil: 0, hilang: 0, gangguan: 0 };
  for (const entri of katalog.entri()) {
    const sebelumnya = lama.repo?.[entri.slug];
    const catatan = Object.fromEntries(Object.entries(riwayatLama[entri.slug] ?? {}).filter(([h]) => h >= batas));
    const { status, data } = await gh('GET', entri.id ? `/repositories/${entri.id}` : `/repos/${entri.repo}`);
    if (status === 200 && !data.private) {
      repo[entri.slug] = ringkasRepo(data);
      catatan[hariIni] = data.stargazers_count;
      if (entri.kategori === 'skill') {
        const pohon = await gh('GET', `/repos/${data.full_name}/git/trees/${encodeURIComponent(data.default_branch)}?recursive=1`);
        if (pohon.status === 200 && !pohon.data.truncated) skill[entri.slug] = daftarSkill(pohon.data.tree.map((t) => t.path), data.name);
      }
      ringkasan.berhasil += 1;
      if (entri.id !== data.id || entri.repo !== data.full_name) katalog.simpanEntri({ ...entri, id: data.id, repo: data.full_name });
    } else if (status === 404 || status === 451 || status === 200) {
      const hilangSejak = sebelumnya?.hilangSejak ?? hariIni;
      const sembunyi = (Date.parse(hariIni) - Date.parse(hilangSejak)) / HARI >= 2;
      let dilaporkan = sebelumnya?.dilaporkan ?? false;
      if (sembunyi && !dilaporkan && repoPusat) {
        const lapor = await gh('POST', `/repos/${repoPusat}/issues`, { title: `Repo tidak ditemukan: ${entri.repo}`, body: `**${entri.repo}** tidak ditemukan sejak ${hilangSejak}, jadi disembunyikan dari situs. Repo akan tampil lagi otomatis kalau kembali tersedia.\n\nUntuk menghapusnya selamanya, hapus \`data/repos/${entri.slug}.json\`.` });
        dilaporkan = lapor.status === 201;
      }
      repo[entri.slug] = { ...sebelumnya, hilangSejak, sembunyi, dilaporkan };
      ringkasan.hilang += 1;
    } else {
      if (sebelumnya) repo[entri.slug] = sebelumnya;
      ringkasan.gangguan += 1;
    }
    if (entri.kategori === 'skill' && !skill[entri.slug] && skillLama[entri.slug]) skill[entri.slug] = skillLama[entri.slug];
    if (Object.keys(catatan).length) riwayat[entri.slug] = catatan;
  }
  katalog.simpanRiwayat(riwayat);
  katalog.simpanSkill(skill);
  katalog.simpanStatistik({ diperiksa: ringkasan.berhasil ? sekarang.toISOString() : lama.diperiksa ?? null, repo });
  return ringkasan;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const gh = buatGitHub({ token: process.env.GITHUB_TOKEN });
  console.log(await perbaruiStatistik({ gh, dir: fileURLToPath(new URL('../data', import.meta.url)), repoPusat: process.env.GITHUB_REPOSITORY }));
}
