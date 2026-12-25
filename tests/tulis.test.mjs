import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

/** Aturan penolakan di tulis.py, diuji lewat Python yang selalu tersedia di mesin robot. */
const python = spawnSync('python3', ['-V']).status === 0;
const jalankan = (kode) => JSON.parse(spawnSync('python3', ['-c', `import sys, json\nsys.path.insert(0, "scripts/jelajah")\nfrom tulis import *\nprint(json.dumps(${kode}))`], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }).stdout);

test('tulisan mesin yang mengarang atau rusak ditolak', { skip: !python }, () => {
  const lolos = (d, f, bahan = 'Repo: a/kit\nDeskripsi asli: Fast UI kit for React, 20 widgets') => jalankan(`lolos(${JSON.stringify(bahan)}, ${JSON.stringify(d)}, ${JSON.stringify(f)}, "", False, False)`);
  const f = 'Untuk membuat tampilan aplikasi.';
  assert.equal(lolos('UI kit cepat untuk React, berisi 20 widget.', f), '');
  assert.match(lolos('UI kit cepat untuk React, berisi 50 widget.', f), /karangan: 50/);
  assert.match(lolos('UI kit cepat untuk React dan SwiftUI.', f), /karangan: swiftui/);
  assert.equal(lolos('UI kit cepat untuk', f), 'bentuk');
  assert.equal(lolos('UI kit 快速 untuk React.', f), 'bentuk');
  assert.equal(lolos('UI kit cepat untuk React…', f), 'bentuk');
  assert.equal(lolos('UI kit cepat untuk React.', 'Membuat tampilan.'), 'fungsi');
});
test('teks mesin dirapikan', { skip: !python }, () => {
  assert.equal(jalankan('rapi("Ini adalah *library* untuk Anda.")'), 'Library untuk kamu.');
  assert.equal(jalankan('rapi("Repositori ini berisi kumpulan soal .")'), 'Kumpulan soal.');
  assert.equal(jalankan('rapi("Klien sumber terbuka untuk agent AI.")'), 'Client open source untuk AI agent.');
  assert.equal(jalankan('rapi("yt-dlp adalah pengunduh video.")'), 'yt-dlp adalah pengunduh video.');
});

test('istilah yang lebih dikenal dalam bahasa Inggris dikembalikan', async () => {
  const { istilah } = await import('../scripts/jelajah/susun.mjs');
  assert.equal(istilah('Kerangka kerja untuk menguji titik akhir (endpoints).'), 'Framework untuk menguji endpoints.');
  assert.equal(istilah('Sistem Dokumen Sumber Terbuka dan pustaka jaringan.'), 'Sistem Dokumen open source dan library jaringan.');
  assert.equal(istilah('Untuk membuat daftar pustaka.'), 'Untuk membuat daftar pustaka.');
  assert.equal(istilah('Untuk mengelola perpustakaan foto.'), 'Untuk mengelola perpustakaan foto.');
});
