import assert from 'node:assert/strict';
import test from 'node:test';
import { peringkat, ratakan } from '../src/scripts/peringkat.js';
import { pahami } from '../src/scripts/sinonim.js';

const dasar = (kalimat) => pahami(kalimat).konsep.map((k) => k.dasar ?? k.kata);
const entri = (judul, deskripsi, bintang = 1000) => ({ judul, bintang, kunci: ratakan(judul), arti: ratakan(deskripsi), cari: ' ' });
const cari = (kalimat, daftar) => { const p = pahami(kalimat); const h = peringkat(daftar, p.konsep, { awam: p.kalimat }); return { ...h, judul: h.hasil.sort((a, b) => b.cocok - a.cocok).map((r) => r.judul) }; };

test('kalimat sehari-hari dipahami', () => {
  for (const [kalimat, harapan] of [
    ['Aku butuh skill merapikan tulisan', ['rapi', 'tulis']], ['aku butuh alat untuk memotong video.', ['potong', 'video']], ['pengen donlot vidio youtube di hape', ['unduh', 'video', 'youtube', 'hp']],
    ['ngerapiin file ganda', ['rapi', 'berkas', 'ganda']], ['menerjemahkan komik', ['terjemah', 'komik']], ['menulis surat lamaran', ['tulis', 'lamar']], ['mengubah pdf jadi word', ['ubah', 'pdf', 'word']], ['tolong carikan aplikasi dong', []], ['terjemahkn komik', ['terjemah', 'komik']], ['next.js', ['next.js']],
  ]) assert.deepEqual(dasar(kalimat), harapan, kalimat);
  assert.equal(pahami('aku butuh skill presentasi').skill, true);
  assert.equal(pahami('alat presentasi').skill, false);
});
test('alat jadi didahulukan dan kata pendek tidak salah cocok', () => {
  const daftar = [entri('Video Crop Kit', 'React Native library to cut video', 3000), entri('Pemotong', 'Potong video dengan mudah', 1500), entri('Podcast', 'Rekam suara'), entri('Build', 'example guild')];
  assert.deepEqual(cari('aku butuh alat memotong video', daftar).judul, ['Pemotong', 'Video Crop Kit']);
  assert.deepEqual(cari('soal ujian', daftar).judul, []);
});
test('kata yang tidak dikenal tidak menghabiskan hasil', () => {
  const h = cari('memotong video zzyzx', [entri('Pemotong', 'Potong video')]);
  assert.deepEqual([h.judul, h.asing, h.penuh], [['Pemotong'], ['zzyzx'], 1]);
});
