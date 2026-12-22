import { createHash } from 'node:crypto';

const KOLOM = [['link', 'Link repo'], ['kategori', 'Kategori'], ['deskripsi', 'Deskripsi bahasa Indonesia'], ['panduan', 'Panduan'], ['persetujuan', 'Persetujuan']];
const KOSONG = /^_No response_$/i;

/** Mengurai isi issue dari formulir. Judul "###" di dalam panduan tidak dianggap kolom baru. */
export function bacaFormulir(isi) {
  const teks = String(isi ?? '').replace(/\r\n/g, '\n');
  if (!/^### Link repo\s*$/m.test(teks)) return null;
  const posisi = [];
  let mulai = 0;
  for (const [kunci, label] of KOLOM) {
    const cari = new RegExp(`^### ${label}[ \\t]*$`, 'gm');
    cari.lastIndex = mulai;
    let cocok = cari.exec(teks);
    if (kunci === 'persetujuan') for (let lanjut = cocok; lanjut; lanjut = cari.exec(teks)) cocok = lanjut;
    if (!cocok) continue;
    posisi.push({ kunci, awal: cocok.index, isi: cocok.index + cocok[0].length });
    mulai = cocok.index + cocok[0].length;
  }
  const hasil = { link: '', kategori: '', deskripsi: '', panduan: '', persetujuan: '' };
  posisi.forEach((p, i) => {
    const nilai = teks.slice(p.isi, posisi[i + 1]?.awal).trim();
    hasil[p.kunci] = KOSONG.test(nilai) ? '' : nilai;
  });
  return {
    link: hasil.link.split('\n')[0].trim(),
    kategori: hasil.kategori,
    deskripsi: rapikanDeskripsi(hasil.deskripsi),
    panduan: hasil.panduan.slice(0, 20000),
    setuju: /- \[x\]/i.test(hasil.persetujuan),
  };
}

export function rapikanDeskripsi(teks) {
  const satuBaris = String(teks ?? '').replace(/\s+/g, ' ').trim();
  return satuBaris.length > 300 ? `${satuBaris.slice(0, 297).trimEnd()}...` : satuBaris;
}

export const sidikJari = (isi) => createHash('sha256').update(String(isi ?? '').replace(/\r\n/g, '\n').trim()).digest('hex').slice(0, 16);
