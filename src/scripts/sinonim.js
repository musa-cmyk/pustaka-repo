/** Kata dasar Indonesia dan padanan Inggrisnya, karena deskripsi asli repo umumnya berbahasa Inggris. */
const PADANAN = `
potong:cut,trim,crop|gabung:merge,combine,join|pisah:split,separate|gambar:image,picture,draw,illustration|lukis:paint,draw|foto:photo,image|suara:audio,voice,sound,speech|musik:music|lagu:music,song|lirik:lyric|bicara:speech,voice|ucap:speech,voice
ubah:convert,transform,change|konversi:convert|unduh:download|unggah:upload|terjemah:translat|bahasa:language|inggris:english|arab:arabic|jepang:japanese|indonesia:indonesia|jawa:javanese
ajar:learn,tutorial,course,teach|latih:exercise,practice,training|kursus:course|guru:teacher,education|siswa:student|murid:student|sekolah:school,education|kelas:classroom,course|kuliah:lecture,college,university|soal:quiz,question,exam$|kuis:quiz|uji:test|ujian:exam$,quiz|nilai:grade,score|rapor:grade,report|skripsi:thesis|tesis:thesis|makalah:paper|jurnal:journal,paper|teliti:research|riset:research|kutip:citation|pustaka:library,reference
buku:book|komik:comic,manga|novel:novel,fiction|cerita:story,storytell|dongeng:story|puisi:poem,poetry|dokumen:document|tabel:table,spreadsheet|catat:note|pencatat:tracker,note,catat|tugas:task,todo|jadwal:schedul,calendar|kalender:calendar|ingat:reminder,memory|rapat:meeting|rencana:plan|proyek:project
uang:money,finance|keuangan:finance,budget,accounting|anggaran:budget|akuntansi:accounting|pajak:tax|nota:invoice,receipt|tagih:invoice,billing|kasir:point of sale,cashier|stok:inventory,stock|gudang:warehouse,inventory|toko:shop,store,commerce|jual:commerce,sales|beli:shopping,purchase|harga:price,pricing|iklan:ads,advertis|promosi:marketing,promotion|pasar:marketing,market|pelanggan:customer,crm|bisnis:business|usaha:business|saham:stock,trading|kripto:crypto
desain:design|tampil:interface,design|warna:color,palette|huruf:font,typography|ikon:icon|logo:logo,brand|poster:poster|spanduk:banner|brosur:brochure|animasi:animation,animat|kartun:cartoon,anime|sketsa:sketch|denah:floor plan,layout|bangun:building,architecture|video:video|film:movie,film|rekam:record|layar:screen|subtitel:subtitle,caption|sunting:edit|edit:edit|siar:stream,broadcast|tonton:watch,player|putar:player,playback|dengar:listen,player|kamera:camera|wajah:face|latar:background|buram:blur,upscale,restor|jernih:upscale,enhanc,denoise|jelas:enhanc,explain|besar:upscale,enlarge|kecil:compress,resize|kompres:compress
teks:text|tulis:writ,text|rapi:tidy,clean,format,polish,proofread,humaniz|ringkas:summar|rangkum:summar|perbaiki:fix,improv,correct,repair|koreksi:correct,proofread,grammar|ejaan:spell,grammar|bahas:discuss,explain|jelaskan:explain|artikel:article,blog|berita:news|naskah:script,manuscript|surat:letter,email|lamar:resume,cover letter,job application|cv:resume,curriculum vitae|kerja:job,work|wawancara:interview|email:email|surel:email|obrol:chat|pesan:messag,chat|kirim:send,transfer,share|bagi:share|presentasi:presentation,slide,pptx|salindia:slide,presentation|word:word,docx|excel:excel,spreadsheet,xlsx|pdf:pdf
kunci:lock,encrypt|sandi:password|aman:secur,protect|privasi:privacy|virus:malware,antivirus|blokir:block|jaring:network|wifi:wifi,wireless|internet:internet,network|cepat:fast,speed,performance|berkas:file|folder:folder,director|cadang:backup|pulih:recover,restore|hapus:remove,delete,erase|bersih:clean,cleanup|duplikat:duplicate,dedup|ganda:duplicate,dedup,duplikat|simpan:storage,save|sinkron:sync|cari:search|temu:find,search|pindah:transfer,migrat|pasang:install,setup|atur:manag,organiz,config|kelola:manag|pantau:monitor|awas:monitor|kendali:control,remote|jauh:remote|jarak:remote|otomatis:automat|robot:bot,robot|jawab:answer,reply|tanya:question,ask,chat
peta:map|cuaca:weather|lokasi:location,map|jalan:navigation,route|main:game,play|permainan:game|gim:game|catur:chess|hp:android,mobile,phone|android:android|iphone:ios,iphone|komputer:desktop,computer|laptop:laptop,desktop,computer|windows:windows|mac:macos|linux:linux
grafik:chart,graph|diagram:diagram,flowchart|data:data|lapor:report|analisis:analy|hitung:calculat,count|kalkulator:calculator|matematika:math|ilmu:science|sains:science|fisika:physics|kimia:chemistry|biologi:biology|sejarah:history|kode:code,coding|koding:code,coding|program:programming,code|pemrograman:programming|situs:website,web|website:website,web|web:web|halaman:page,website|blog:blog|browser:browser|peramban:browser|basisdata:database
sehat:health,fitness|olahraga:fitness,workout,sport|makan:food,meal,diet|resep:recipe|masak:recipe,cook|obat:medicine,medical|dokter:medical,doctor|tidur:sleep|rumah:home,house|keluarga:family|bayi:baby|anak:kids,children|tanam:plant,garden|kebun:garden|hewan:animal,pet|kendaraan:vehicle,car|motor:motorcycle,vehicle|mobil:car,vehicle|wisata:travel,trip|liburan:travel,trip|undang:invitation,wedding|pernikahan:wedding
cetak:print|tandatangan:signature,sign|pindai:scan|baca:read|gratis:free|hukum:legal,law|kontrak:contract|islam:islam,quran,muslim|quran:quran|alquran:quran|hadis:hadith|salat:prayer,muslim,islam|doa:prayer|medsos:social media,instagram,tiktok|konten:content,social media|instagram:instagram|tiktok:tiktok|youtube:youtube|whatsapp:whatsapp|telegram:telegram|ide:idea,brainstorm|3d:3d|sd:elementary,kids|tk:kindergarten,kids`;
const PETA = new Map(PADANAN.trim().split(/[|\n]/).map((b) => { const [k, v] = b.split(':'); return [k, v.split(',')]; }));

/** Ejaan sehari-hari dan singkatan. */
const EJAAN = new Map(Object.entries({
  file: 'berkas', files: 'berkas', vidio: 'video', poto: 'foto', photo: 'foto', gambarin: 'gambar', donlot: 'unduh', donlod: 'unduh', download: 'unduh', upload: 'unggah', translate: 'terjemah', convert: 'ubah', hape: 'hp', handphone: 'hp', ponsel: 'hp', smartphone: 'hp', apk: 'android', pc: 'komputer', ppt: 'presentasi', powerpoint: 'presentasi', slide: 'presentasi', docx: 'word', xlsx: 'excel', spreadsheet: 'excel',
  sholat: 'salat', shalat: 'salat', solat: 'salat', gambarnya: 'gambar', background: 'latar', bekgron: 'latar', backsound: 'musik', game: 'gim', games: 'gim', ngoding: 'koding', coding: 'koding', wa: 'whatsapp', ig: 'instagram', yt: 'youtube', invoice: 'nota', faktur: 'nota', kuitansi: 'nota', budget: 'anggaran', resume: 'cv', subtitle: 'subtitel', caption: 'subtitel', editor: 'edit', note: 'catat', notes: 'catat', memo: 'catat', backup: 'cadang', scan: 'pindai', password: 'sandi', chat: 'obrol', chatting: 'obrol', design: 'desain', font: 'huruf', pelajaran: 'ajar', pembelajaran: 'ajar', belajar: 'ajar', mengajar: 'ajar', penelitian: 'teliti', permainan: 'gim', tampilan: 'tampil', pekerjaan: 'kerja', dagang: 'jual', dagangan: 'jual', jualan: 'jual', olshop: 'toko', ngirim: 'kirim', nyimpen: 'simpan', nyatet: 'catat', meringkas: 'ringkas', meringkaskan: 'ringkas', nerjemahin: 'terjemah', dengerin: 'dengar', nonton: 'tonton', ngerapiin: 'rapi', rapihin: 'rapi', rapih: 'rapi', benerin: 'perbaiki', betulkan: 'perbaiki', memperbaiki: 'perbaiki', memperjelas: 'jernih', menjernihkan: 'jernih', memperbesar: 'besar', memperkecil: 'kecil', menjelaskan: 'jelaskan', masakan: 'masak', bangunan: 'bangun', undangan: 'undang', nikah: 'pernikahan', nikahan: 'pernikahan', menikah: 'pernikahan', kawinan: 'pernikahan', kesehatan: 'sehat',
}));
const FRASA = [[/tanda tangan/g, 'tandatangan'], [/basis data/g, 'basisdata'], [/latar belakang|background/g, 'latar'], [/kata sandi/g, 'sandi'], [/media sosial|sosial media|sosmed/g, 'medsos'], [/al[- ]?qur'?an/g, 'quran'], [/jarak jauh/g, 'jauh'], [/surat lamaran/g, 'lamar'], [/daftar riwayat hidup/g, 'cv'], [/tiga dimensi/g, '3d']];

/** Kata pengantar yang tidak menggambarkan kebutuhan. */
const ABAIKAN = new Set(`aku saya kami kita gue gw ane kamu anda dia mereka ini itu tersebut sini situ yang yg dan atau serta tapi tetapi karena kalau kalo jika bila maka agar supaya biar untuk utk buat bikin membuat membuatkan bikinin guna dengan dgn tanpa di ke dari dr pada dalam dlm oleh sebagai seperti kayak kaya tentang adalah ialah
pakai pake memakai menggunakan gunakan butuh membutuhkan perlu memerlukan mau ingin pengen pengin kepengen pingin cariin carikan nyari tolong mohon bantu bantuin membantu minta coba kasih beri rekomendasi rekomendasikan sarankan saran bisa dapat dpt bs mampu ada adakah apa apakah apaan gimana bagaimana gmn cara caranya mana kah dong deh sih nih ya yah kak min bang gan
alat alatnya tool tools aplikasi aplikasinya app apps software perangkat lunak skill skills repo sesuatu hal yaitu yakni punya milik sebuah suatu satu para semua banyak lebih paling sangat banget sekali saja aja juga lagi masih sudah udah telah akan sedang belum tidak tdk gak ga nggak enggak bukan jangan mudah gampang bagus terbaik baik keren simpel sederhana sendiri secara langsung hasil hasilnya jadi menjadi menjadikan dijadikan the a an to for of in i need want app that can my with and or me make makes making want looking find something anything please how do does is are be get getting use using from into on it this turn write create creating help helps tool's program between any some best good simple easy free
kemampuan fitur orang pemula awam online offline`.split(/\s+/));

/** Memperjelas kebutuhan, tetapi hasil tanpa kata ini tetap berguna. */
const PELENGKAP = new Set(['hp', 'android', 'iphone', 'komputer', 'laptop', 'windows', 'mac', 'linux', 'anak', 'sd', 'tk', 'keluarga', 'berkas', 'cepat', 'gratis', 'ubah', 'cari', 'temu', 'atur', 'internet', 'indonesia', 'kerja', 'web', 'aman']);

/** Kata Inggris ikut dipahami lewat padanannya: "cut" menunjuk ke potong. */
const BALIK = new Map();
for (const [k, daftar] of PETA) for (const p of daftar) { const kunci = p.replace('$', ''); if (!BALIK.has(kunci)) BALIK.set(kunci, k); }
const dariInggris = (kata) => [kata, kata.replace(/s$/, ''), kata.replace(/(ing|ed|er|es)$/, ''), kata.replace(/(ing|ed|er)$/, 'e'), kata.replace(/(.)\1(ing|ed|er)$/, '$1')].map((k) => BALIK.get(k)).find(Boolean);

const imbuhan = [[/^meny|^peny|^ny/, 's'], [/^menge|^penge|^nge/, ''], [/^meng|^peng|^ng/, ''], [/^meng|^peng|^ng/, 'k'], [/^mem|^pem|^m(?=[aiueo])/, 'p'], [/^mem|^pem/, ''], [/^men|^pen|^n(?=[aiueo])/, 't'], [/^men|^pen/, ''], [/^(me|pe|di|ber|be|ter|per|ke|se)/, '']];
/** Kemungkinan kata dasar: "merapikan" menjadi rapi, "memotong" menjadi potong. */
function kataDasar(kata) {
  const akhir = new Set([kata]);
  for (const pola of [/(nya|ku|mu|lah|kah)$/, /(kan|in|i|an)$/]) for (const k of [...akhir]) akhir.add(k.replace(pola, ''));
  const hasil = new Set(akhir);
  for (const k of akhir) for (const [pola, ganti] of imbuhan) if (pola.test(k)) hasil.add(k.replace(pola, ganti));
  for (const k of [...hasil]) if (/^(di|ber|ter)/.test(k)) hasil.add(k.replace(/^(di|ber|ter)/, ''));
  return [...hasil].filter((k) => k.length > 1);
}
function salahSatuHuruf(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
function akar(kata) {
  if (EJAAN.has(kata)) return EJAAN.get(kata);
  if (PETA.has(kata)) return kata;
  const calon = kataDasar(kata);
  return calon.map((k) => EJAAN.get(k) ?? k).find((k) => PETA.has(k)) ?? dariInggris(kata) ?? null;
}

/**
 * Memahami kebutuhan yang ditulis dengan kalimat biasa.
 * "aku butuh skill merapikan tulisan" menjadi { skill: true, konsep: [{ kata: 'merapikan', dasar: 'rapi', cari: [...], padanan: [...] }, ...] }.
 */
export function pahami(kalimat) {
  let teks = ` ${kalimat.toLowerCase().normalize('NFKC')} `;
  const skill = /\bskills?\b/.test(teks);
  const alat = /\b(alat|aplikasi|app|software|repo|program)\b/.test(teks);
  for (const [pola, ganti] of FRASA) teks = teks.replace(pola, ganti);
  const semua = teks.match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*/gu)?.map((k) => k.replace(/\.+$/, '')) ?? [];
  const isi = semua.filter((k) => !ABAIKAN.has(k));
  const konsep = [];
  for (const kata of isi) {
    let dasar = akar(kata);
    if (!dasar && kata.length >= 5) dasar = [...PETA.keys()].find((k) => k.length >= 5 && (kata.startsWith(k) || salahSatuHuruf(kata, k))) ?? null;
    const cari = [...new Set([kata, dasar ?? kata])], padanan = dasar ? PETA.get(dasar) : [];
    if (!konsep.some((k) => (dasar && k.dasar === dasar) || k.kata === kata)) konsep.push({ kata, dasar, cari, padanan });
  }
  const inti = konsep.filter((k) => !PELENGKAP.has(k.dasar));
  for (const k of konsep) k.pelengkap = inti.length > 0 && !inti.includes(k);
  return { skill, alat, kalimat: semua.length > isi.length || isi.length > 2, konsep };
}
