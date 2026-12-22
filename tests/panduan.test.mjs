import assert from 'node:assert/strict';
import test from 'node:test';
import { peringatan } from '../src/lib/data.mjs';
import { jadikanHtml } from '../src/lib/panduan.mjs';

test('isi berbahaya dibuang', () => {
  const html = jadikanHtml('<script>alert(1)</script>\n\n[a](javascript:alert(1)) <img src=x onerror=alert(1)> <a href="data:text/html,x" onclick="x">b</a>\n\n<iframe src="https://x"></iframe>');
  assert.doesNotMatch(html, /script|onerror|onclick|<img|iframe|data:/i);
});
test('markdown biasa tetap utuh', () => assert.match(jadikanHtml('### Judul\n\n1. satu\n\n```\nnpm i <x>\n```\n\n[l](https://a.id)'), /<h3>Judul<\/h3>[\s\S]*<ol>[\s\S]*npm i &lt;x&gt;[\s\S]*href="https:\/\/a\.id"/));
test('tanda peringatan', () => {
  const kini = Date.parse('2026-12-23');
  const nama = (r) => peringatan(r, kini).map((p) => p.teks);
  assert.deepEqual(nama({ diperbarui: '2026-12-01', lisensi: 'MIT' }), []);
  assert.deepEqual(nama({ diperbarui: '2025-01-01', lisensi: null }), ['Lama tidak diperbarui', 'Lisensi tidak terdeteksi']);
  assert.deepEqual(nama({ diperbarui: '2020-01-01', lisensi: 'MIT', arsip: true }), ['Diarsipkan']);
  assert.deepEqual(nama({}), []);
});
