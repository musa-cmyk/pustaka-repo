import { daftar, koleksi } from '../../lib/data.mjs';
import { gambarBagikan } from '../../lib/gambar.mjs';
import situs from '../../situs.mjs';

export const getStaticPaths = () => [
  { params: { slug: 'beranda' }, props: { judul: 'Cari repo yang tepat.', deskripsi: situs.slogan, label: 'Diisi bersama', namaIkon: 'library-big' } },
  { params: { slug: 'daftar-skill' }, props: { judul: 'Daftar skill AI', deskripsi: 'Skill untuk Claude dan asisten AI lain, dengan penjelasan bahasa Indonesia.', label: 'Skill AI', namaIkon: 'wand-sparkles' } },
  { params: { slug: 'jelajah' }, props: { judul: 'Jelajah GitHub', deskripsi: 'Cari repo dan skill AI berbintang 1.000 ke atas, lengkap dengan filter.', label: 'Indeks otomatis', namaIkon: 'compass' } },
  ...koleksi.map((k) => ({ params: { slug: `koleksi-${k.id}` }, props: { judul: k.judul, deskripsi: k.deskripsi, label: `${k.isi.length} repo pilihan`, namaIkon: k.ikon } })),
  ...daftar.map((r) => ({ params: { slug: r.slug }, props: { judul: r.judul, deskripsi: r.deskripsi, label: r.kat.nama, namaIkon: r.kat.ikon } })),
];
export const GET = async ({ props }) => new Response(await gambarBagikan(props), { headers: { 'Content-Type': 'image/png' } });
