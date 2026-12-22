import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';

const dir = new URL('../.github/workflows/', import.meta.url);
test('semua perintah di alur GitHub utuh dan bisa dibaca bash', () => {
  for (const berkas of readdirSync(dir)) {
    const teks = readFileSync(new URL(berkas, dir), 'utf8');
    assert.doesNotMatch(teks, /^\s*(- )?run: [^|>'"\n][^\n]* #/m, `${berkas}: tanda # memotong perintah`);
    for (const kerja of Object.values(parse(teks).jobs)) for (const langkah of kerja.steps ?? []) {
      if (!langkah.run) continue;
      const hasil = spawnSync('bash', ['-n'], { input: langkah.run, encoding: 'utf8' });
      assert.equal(hasil.status, 0, `${berkas}: ${langkah.run}\n${hasil.stderr}`);
      assert.doesNotMatch(langkah.run, /\$\{\{/, `${berkas}: nilai dari luar harus lewat env`);
    }
  }
});
