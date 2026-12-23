import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import kamus from '../src/scripts/kamus-en.js';
import { pahami } from '../src/scripts/sinonim.js';

const baca = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const isian = (s) => s.split('{}').length;

test('setiap teks tampilan punya terjemahan Inggris', () => {
  const potongan = [' cocok', 'Cari juga di', 'Muat'];
  const teks = readdirSync(new URL('../src/scripts/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'bahasa.js').flatMap((f) => [...baca(`../src/scripts/${f}`).matchAll(/\bt\((?:[^'()]*\? )?'((?:[^'\\]|\\.)+)'(?: : '((?:[^'\\]|\\.)+)')?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean));
  const koleksi = JSON.parse(baca('../data/koleksi.json')).flatMap((k) => [k.judul, k.deskripsi, ...k.isi.map((i) => i.alasan)]);
  assert.ok(teks.length > 20);
  assert.deepEqual([...teks, ...koleksi].filter((k) => k !== '{}' && !potongan.includes(k) && !kamus[k]), []);
});
test('jumlah isian pada terjemahan sama', () => {
  assert.deepEqual(Object.entries(kamus).filter(([k, v]) => isian(k) < isian(v)).map(([k]) => k), []);
});
test('kebutuhan berbahasa Inggris dipahami', () => {
  for (const [kalimat, harapan] of [['I need a tool to cut videos', ['potong', 'video']], ['remove a photo background', ['hapus', 'foto', 'latar']], ['skill to polish my writing', ['rapi', 'tulis']], ['notes app for my phone', ['catat', 'hp']]]) assert.deepEqual(pahami(kalimat).konsep.map((k) => k.dasar), harapan, kalimat);
});
