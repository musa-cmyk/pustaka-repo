import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import situs from '../situs.mjs';

const akar = process.cwd();
const huruf = (tebal) => ({ name: 'Red Hat', weight: tebal, style: 'normal', data: readFileSync(join(akar, `node_modules/@fontsource/red-hat-display/files/red-hat-display-latin-${tebal}-normal.woff`)) });
const fonts = [huruf(500), huruf(800)];
const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const lambang = uri(readFileSync(join(akar, 'public/ikon/ikon.svg'), 'utf8').replace('fill="#0B1B36"', 'fill="#1B3158"'));
const ikon = (nama) => uri(readFileSync(join(akar, 'node_modules/lucide-static/icons', `${nama}.svg`), 'utf8').replace('currentColor', '#0B1B36'));
const kotak = (style, ...children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const gambar = (src, ukuran) => ({ type: 'img', props: { src, width: ukuran, height: ukuran } });
const potong = (teks, batas) => (teks.length > batas ? `${teks.slice(0, batas - 1).trimEnd()}…` : teks);

/** Gambar pratinjau 1200x630 yang muncul saat tautan dibagikan. */
export async function gambarBagikan({ judul, deskripsi, label, namaIkon }) {
  const svg = await satori(kotak({ width: '100%', height: '100%', boxSizing: 'border-box', padding: 72, flexDirection: 'column', justifyContent: 'space-between', background: '#0B1B36', color: '#fff', fontFamily: 'Red Hat' },
    kotak({ alignItems: 'center', gap: 22, fontSize: 34, fontWeight: 800 }, gambar(lambang, 68), kotak({}, situs.nama)),
    kotak({ flexDirection: 'column', gap: 24 },
      kotak({ fontSize: judul.length > 22 ? 72 : 104, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }, potong(judul, 60)),
      kotak({ fontSize: 38, lineHeight: 1.35, color: '#D5DFF2' }, potong(deskripsi, 130))),
    kotak({ alignSelf: 'flex-start', alignItems: 'center', gap: 14, padding: '14px 26px 14px 22px', borderRadius: 14, background: '#C8F23C', color: '#0B1B36', fontSize: 30, fontWeight: 800 }, gambar(ikon(namaIkon), 34), kotak({}, label)),
  ), { width: 1200, height: 630, fonts });
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}
