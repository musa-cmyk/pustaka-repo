import { daftar } from '../../lib/data.mjs';
import { gambarBagikan } from '../../lib/gambar.mjs';
import situs from '../../situs.mjs';

export const getStaticPaths = () => [
  { params: { slug: 'beranda' }, props: { judul: 'Cari repo yang tepat.', deskripsi: situs.slogan, label: 'Diisi bersama', namaIkon: 'library-big' } },
  ...daftar.map((r) => ({ params: { slug: r.slug }, props: { judul: r.judul, deskripsi: r.deskripsi, label: r.kat.nama, namaIkon: r.kat.ikon } })),
];
export const GET = async ({ props }) => new Response(await gambarBagikan(props), { headers: { 'Content-Type': 'image/png' } });
