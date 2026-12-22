const $ = (id) => document.getElementById(id);
const kelompok = [...document.querySelectorAll('.kelompok-skill')];
const angka = new Intl.NumberFormat('id-ID');

function saring() {
  const kata = $('cari-skill').value.toLowerCase().split(/\s+/).filter(Boolean);
  const sumber = $('sumber-skill').value;
  let jumlah = 0;
  for (const k of kelompok) {
    let ada = 0;
    for (const s of k.querySelectorAll('.daftar-skill > li')) {
      s.hidden = !((!sumber || k.dataset.sumber === sumber) && kata.every((x) => s.dataset.cari.includes(x)));
      ada += Number(!s.hidden);
    }
    k.hidden = !ada;
    jumlah += ada;
  }
  $('hasil-skill').textContent = `${angka.format(jumlah)} skill`;
  $('kosong-skill').hidden = jumlah > 0;
}
$('cari-skill').addEventListener('input', saring);
$('sumber-skill').addEventListener('change', saring);
$('form-skill').addEventListener('submit', (e) => { e.preventDefault(); $('cari-skill').blur(); });
saring();
