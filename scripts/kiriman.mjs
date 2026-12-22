import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bacaFormulir, rapikanDeskripsi, sidikJari } from './lib/formulir.mjs';
import { buatDrafPanduan, pisahkanDraf } from './lib/gemini.mjs';
import { buatGitHub } from './lib/github.mjs';
import { bukaKatalog } from './lib/katalog.mjs';
import { bacaTautan, buatSlug } from './lib/tautan.mjs';
import { tanggalWib } from './lib/waktu.mjs';

const ROBOT = 'github-actions[bot]';
const TANDA_PRATINJAU = '<!-- pustaka:pratinjau';
const TANDA_DRAF = '<!-- pustaka:draf -->';
const LABEL = { setuju: ['0E8A16', 'Terbitkan repo ini ke pustaka'], tolak: ['B60205', 'Tolak kiriman ini'], 'buat-panduan': ['1D76DB', 'Minta AI menulis draf panduan dari README'] };

/** Teks kiriman ditampilkan tanpa memicu mention, gambar, atau HTML. */
const aman = (teks) => String(teks).replace(/@/g, '@\u200b').replace(/</g, '&lt;').replace(/!\[/g, '!\\[');
/** "/setuju Deskripsi baru" menjadi { nama, teks }. Hanya baris pertama yang dibaca. */
export function bacaPerintah(isi) {
  const cocok = String(isi ?? '').trim().match(/^\/(setuju|tolak|panduan|buat-panduan)(?:[ \t]+(.*))?(?:\r?\n|$)/i);
  if (!cocok) return null;
  const nama = cocok[1].toLowerCase();
  return { nama: nama === 'panduan' ? 'buat-panduan' : nama, teks: cocok[2]?.trim() ?? '' };
}
const kutip = (teks) => aman(teks).split('\n').map((b) => `> ${b}`).join('\n');

export async function tangani({ kejadian, gh, dir, kunciGemini, modelGemini, buatDraf = buatDrafPanduan, hariIni = tanggalWib() }) {
  const { action, issue, repository, sender, label, comment } = kejadian;
  const form = bacaFormulir(issue?.body);
  if (!form || issue.pull_request) return { aksi: 'abaikan' };
  const pusat = `/repos/${repository.full_name}`;
  const katalog = bukaKatalog(dir);
  const komentar = (isi) => gh('POST', `${pusat}/issues/${issue.number}/comments`, { body: isi });
  const ubahIssue = (isi) => gh('PATCH', `${pusat}/issues/${issue.number}`, isi);
  const lepasLabel = () => label && gh('DELETE', `${pusat}/issues/${issue.number}/labels/${encodeURIComponent(label.name)}`);
  const komentarRobot = async (tanda) => {
    const semua = [];
    for (let hal = 1; hal <= 10; hal += 1) {
      const { data } = await gh('GET', `${pusat}/issues/${issue.number}/comments?per_page=100&page=${hal}`);
      semua.push(...(data ?? []));
      if ((data?.length ?? 0) < 100) break;
    }
    return semua.filter((k) => k.user?.login === ROBOT && k.body.startsWith(tanda)).at(-1);
  };
  const tulisPratinjau = async (isi) => {
    const lama = await komentarRobot(TANDA_PRATINJAU);
    return lama ? gh('PATCH', `${pusat}/issues/comments/${lama.id}`, { body: isi }) : komentar(isi);
  };

  /** Memeriksa kiriman. { galat } bila ditolak, { gangguan } bila GitHub tidak bisa dihubungi. */
  const periksa = async () => {
    if (!form.setuju) return { galat: 'Kotak persetujuan belum dicentang.' };
    const tautan = bacaTautan(form.link);
    if (!tautan) return { galat: 'Link-nya bukan link repo GitHub. Contoh yang benar: `https://github.com/pemilik/nama-repo`.' };
    const kategori = katalog.kategori().find((k) => k.nama === form.kategori);
    if (!kategori) return { galat: 'Kategorinya tidak dikenali.' };
    const { status, data } = await gh('GET', `/repos/${tautan.owner}/${tautan.repo}`);
    if (status === 404 || status === 451 || (status === 200 && data.private)) return { galat: 'Repo tidak ditemukan atau tidak publik.' };
    if (status !== 200) return { gangguan: true };
    const ganda = katalog.cariGanda(data);
    if (ganda) return { galat: `Repo ini sudah ada di pustaka sebagai **${aman(ganda.judul)}**. Kalau ada yang perlu diperbaiki, pakai formulir laporan.` };
    return { repo: data, kategori };
  };

  if (action === 'opened' || action === 'edited') {
    const namaLabel = (issue.labels ?? []).map((l) => l.name);
    if (action === 'edited' && (namaLabel.includes('tolak') || (issue.state === 'closed' && namaLabel.includes('setuju')))) return { aksi: 'abaikan' };
    for (const [nama, [color, description]] of Object.entries(LABEL)) await gh('POST', `${pusat}/labels`, { name: nama, color, description });
    const hasil = await periksa();
    const kepala = `${TANDA_PRATINJAU} ${hasil.repo ? sidikJari(issue.body) : 'belum'} -->`;
    if (hasil.gangguan) {
      await tulisPratinjau(`${kepala}\nGitHub sedang tidak bisa dihubungi, jadi link belum bisa diperiksa. Edit dan simpan ulang kiriman ini beberapa menit lagi.`);
      return { aksi: 'gangguan' };
    }
    if (hasil.galat) {
      await tulisPratinjau(`${kepala}\nTerima kasih sudah mengirim. Kiriman ini belum bisa diterima:\n\n**${hasil.galat}**\n\nEdit isi kiriman ini kalau ingin memperbaikinya. Kiriman akan diperiksa ulang dan dibuka lagi otomatis.`);
      if (issue.state !== 'closed') await ubahIssue({ state: 'closed', state_reason: 'not_planned' });
      return { aksi: 'ditolak-otomatis', alasan: hasil.galat };
    }
    const { repo, kategori } = hasil;
    await tulisPratinjau([
      kepala, 'Terima kasih! Link sudah diperiksa dan menunggu persetujuan pengelola.', '',
      '| | |', '|---|---|',
      `| Repo | [${repo.full_name}](${repo.html_url}) |`,
      `| Kategori | ${kategori.nama} |`,
      `| Bintang | ${repo.stargazers_count.toLocaleString('id-ID')} |`,
      `| Lisensi | ${repo.license?.spdx_id ?? 'Tidak terdeteksi'} |`,
      `| Diarsipkan | ${repo.archived ? 'Ya' : 'Tidak'} |`, '',
      form.deskripsi ? `**Deskripsi kiriman**\n\n${kutip(form.deskripsi)}` : `**Deskripsi** belum diisi. Kalau disetujui sekarang, yang dipakai deskripsi asli:\n\n${kutip(repo.description ?? 'Belum ada deskripsi.')}`,
      '', form.panduan ? '**Panduan** disertakan pengirim.' : '**Panduan** belum ada.', '',
      'Untuk pengelola: balas dengan `/setuju`, `/tolak`, atau `/panduan`. Untuk mengganti deskripsi, tulis di belakangnya: `/setuju Deskripsi baru`.',
    ].join('\n'));
    if (issue.state === 'closed') await ubahIssue({ state: 'open' });
    return { aksi: 'pratinjau' };
  }

  const perintah = action === 'created' && comment ? bacaPerintah(comment.body) : action === 'labeled' && Object.hasOwn(LABEL, label?.name ?? '') ? { nama: label.name, teks: '' } : null;
  if (!perintah) return { aksi: 'abaikan' };
  if (sender?.login !== repository.owner.login) return { aksi: 'abaikan', alasan: 'bukan pemilik' };

  if (comment) await gh('POST', `${pusat}/issues/comments/${comment.id}/reactions`, { content: 'eyes' });

  if (perintah.nama === 'tolak') {
    await komentar('Terima kasih sudah mengirim. Untuk saat ini repo ini belum dimasukkan ke pustaka.');
    await ubahIssue({ state: 'closed', state_reason: 'not_planned' });
    return { aksi: 'tolak' };
  }

  const pratinjau = await komentarRobot(TANDA_PRATINJAU);
  if (!pratinjau?.body.startsWith(`${TANDA_PRATINJAU} ${sidikJari(issue.body)} -->`)) {
    await komentar('Isi kiriman berubah sejak pratinjau terakhir, atau belum lolos pemeriksaan. Baca lagi pratinjaunya, lalu ulangi perintahnya.');
    await lepasLabel();
    return { aksi: 'tertahan' };
  }
  const hasil = await periksa();
  if (!hasil.repo) {
    await komentar(hasil.gangguan ? 'GitHub sedang tidak bisa dihubungi. Ulangi perintahnya beberapa menit lagi.' : `Belum bisa diproses: ${hasil.galat}`);
    await lepasLabel();
    return { aksi: 'tertahan' };
  }
  const { repo, kategori } = hasil;

  if (perintah.nama === 'buat-panduan') {
    let pesan;
    try {
      if (!kunciGemini) throw new Error('secret `GEMINI_API_KEY` belum diisi');
      const readme = await gh('GET', `/repos/${repo.full_name}/readme`);
      if (readme.status !== 200) throw new Error('README tidak ditemukan');
      const draf = await buatDraf({ kunci: kunciGemini, model: modelGemini || undefined, nama: repo.full_name, readme: Buffer.from(readme.data.content, 'base64').toString('utf8') });
      pesan = `${TANDA_DRAF}\nDeskripsi: ${rapikanDeskripsi(draf.deskripsi || form.deskripsi || repo.description)}\n\n${draf.panduan}\n\n<!-- pustaka:akhir -->\n---\nDraf AI dari README. Periksa dan edit komentar ini bila perlu, lalu balas dengan \`/setuju\`.`;
    } catch (galat) {
      pesan = `Draf panduan belum bisa dibuat: ${galat.message}.`;
    }
    await komentar(pesan);
    await lepasLabel();
    return { aksi: 'draf' };
  }

  const komentarDraf = await komentarRobot(TANDA_DRAF);
  const draf = komentarDraf && pisahkanDraf(komentarDraf.body.slice(TANDA_DRAF.length).split('<!-- pustaka:akhir -->')[0].trim());
  const slug = buatSlug(repo.full_name);
  katalog.simpanEntri({
    slug, id: repo.id, repo: repo.full_name, judul: repo.name,
    deskripsi: rapikanDeskripsi(perintah.teks || draf?.deskripsi || form.deskripsi || repo.description || 'Belum ada deskripsi.'),
    kategori: kategori.id, ditambahkan: hariIni, pengirim: issue.user.login,
  });
  const panduan = draf?.panduan || form.panduan;
  if (panduan) katalog.simpanPanduan(slug, panduan);
  return { aksi: 'terbit', slug };
}

export async function tutupSetelahTerbit({ kejadian, gh, slug, situs }) {
  const jalur = `/repos/${kejadian.repository.full_name}/issues/${kejadian.issue.number}`;
  await gh('POST', `${jalur}/comments`, { body: `Sudah masuk pustaka. Beberapa menit lagi tampil di ${situs}repo/${slug}/` });
  await gh('PATCH', jalur, { state: 'closed', state_reason: 'completed' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const kejadian = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const gh = buatGitHub({ token: process.env.GITHUB_TOKEN });
  if (process.argv[2] === 'gagal') {
    await gh('POST', `/repos/${kejadian.repository.full_name}/issues/${kejadian.issue.number}/comments`, { body: `Proses ini gagal, dan kiriman belum berubah. Pengelola bisa mengulangi perintahnya. [Lihat catatan](${process.env.CATATAN})` });
  } else if (process.argv[2] === 'selesai') {
    const { default: situs } = await import('../src/situs.mjs');
    await tutupSetelahTerbit({ kejadian, gh, slug: process.env.SLUG, situs: situs.alamat });
  } else {
    const hasil = await tangani({ kejadian, gh, dir: fileURLToPath(new URL('../data', import.meta.url)), kunciGemini: process.env.GEMINI_API_KEY, modelGemini: process.env.GEMINI_MODEL });
    console.log(hasil);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `terbit=${hasil.aksi === 'terbit'}\nslug=${hasil.slug ?? ''}\n`);
  }
}
