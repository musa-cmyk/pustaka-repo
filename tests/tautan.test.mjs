import assert from 'node:assert/strict';
import test from 'node:test';
import { bacaTautan, buatSlug } from '../scripts/lib/tautan.mjs';

test('berbagai penulisan link dikenali', () => {
  for (const t of ['https://github.com/Budi/Alat', 'http://www.github.com/Budi/Alat/', 'github.com/Budi/Alat.git', 'https://github.com/Budi/Alat/tree/main/src?tab=readme#x', ' https://GitHub.com/Budi/Alat ', '<https://github.com/Budi/Alat>', 'git@github.com:Budi/Alat.git'])
    assert.deepEqual(bacaTautan(t), { owner: 'Budi', repo: 'Alat' }, t);
});
test('link yang bukan repo ditolak', () => {
  for (const t of ['', 'halo', 'https://github.com/Budi', 'https://gitlab.com/a/b', 'https://github.com.jahat.id/a/b', 'https://github.com@jahat.id/a/b', 'javascript://github.com/a/b', 'https://github.com/topics/video', 'https://github.com/a/..', 'https://github.com/a/b c', 'https://github.com/a/$(rm)'])
    assert.equal(bacaTautan(t), null, t);
});
test('slug seragam', () => assert.equal(buatSlug('Budi/Alat.JS'), 'budi__alat.js'));
