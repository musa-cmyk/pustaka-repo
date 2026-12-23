import assert from 'node:assert/strict';
import test from 'node:test';
import { judulRepo, rapikanNama } from '../src/scripts/judul.js';

test('judul repo dan skill enak dibaca', () => {
  for (const [a, b] of [['mifi/lossless-cut', 'Lossless Cut'], ['anthropics/skills', 'Skills dari anthropics'], ['a/pdf_to_docx', 'PDF to DOCX'], ['a/PowerToys', 'PowerToys'], ['a/next.js', 'Next.js'], ['a/awesome-ios-ui', 'Awesome iOS UI'], ['a/___', '___']]) assert.equal(judulRepo(a), b);
  assert.equal(rapikanNama('mcp-server-for-github'), 'MCP Server for GitHub');
});
