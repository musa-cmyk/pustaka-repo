/** Satu-satunya tempat identitas situs. Ubah di sini saja. */
const situs = {
  nama: 'Pustaka Repo',
  slogan: 'Rak repo GitHub, dipilih dan dijelaskan dalam bahasa Indonesia.',
  repo: 'musa-cmyk/pustaka-repo',
  asal: 'https://musa-cmyk.github.io',
  dasar: '/pustaka-repo/',
  pembuat: 'musa-cmyk',
  brand: 'Ruang Digital',
  web: 'https://ruangdigital-id.vercel.app/',
  saweria: 'https://saweria.co/pixeldev',
  ajakanSetelah: 10,
};
situs.alamat = situs.asal + situs.dasar;
situs.github = `https://github.com/${situs.repo}`;
situs.atribusi = `Dibuat oleh ${situs.pembuat} · ${situs.brand}`;
situs.tambah = `${situs.github}/issues/new?template=1-tambah-repo.yml`;
situs.lapor = `${situs.github}/issues/new?template=2-lapor-repo.yml`;
export default situs;
