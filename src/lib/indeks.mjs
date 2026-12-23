import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const berkas = join(process.cwd(), 'public/indeks/meta.json');
/** Ringkasan indeks otomatis. null bila belum diunduh, misalnya saat menjalankan di komputer sendiri. */
export const indeks = existsSync(berkas) ? JSON.parse(readFileSync(berkas, 'utf8')) : null;
export const bulanKe = (t) => { const d = new Date(t); return (d.getUTCFullYear() - 2008) * 12 + d.getUTCMonth(); };
