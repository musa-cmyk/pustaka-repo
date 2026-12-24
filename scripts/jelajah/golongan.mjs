/** Aturan memasukkan repo ke kategori di data/kategori.json. Aturan diperiksa berurutan; yang pertama cocok dipakai. */
export const GOLONGAN = [
  ['skill', /\bskills?\b(?=.*(agent|claude|codex|cursor|\bai\b|llm))|(agent|claude|codex).*\bskills?\b|claude-code|agentic|ai-agents?\b|\bmcp\b|model context protocol/],
  ['ai', /\bllms?\b|\bgpt\b|chatgpt|openai|gemini|deep[- ]?learning|machine[- ]?learning|neural|diffusion|transformers?\b|artificial[- ]intelligence|\bai\b|\brag\b|pytorch|tensorflow|computer[- ]vision|\bnlp\b|\bocr\b/],
  ['video', /\bvideos?\b|ffmpeg|youtube|(video|live|media|game)[- ]stream|subtitle|\bmovies?\b|media[- ]player|screen[- ]record|\bgif\b/],
  ['audio', /\baudio\b|\bmusic\b|\bsound\b|speech|\btts\b|\bmidi\b|podcast|spotify|synthesizer/],
  ['game', /\bgames?\b|gamedev|game[- ]engine|minecraft|\bunity\b|unreal|godot|(game|console|playstation|nintendo|gameboy|psp|arcade|3ds|wii|xbox|retro)\w*[- ](\d+ )?emulator|nintendo|playstation/],
  ['android', /\bandroid\b|\bios\b|kotlin|swiftui|react[- ]native|flutter|jetpack|mobile[- ]app|\biphone\b/],
  ['pendidikan', /\btutorials?\b|\bcourses?\b|\blearn(ing)?\b|education|\bbooks?\b|roadmap|interview|awesome|cheat[- ]?sheet|curriculum|\bexamples?\b|leetcode|beginners?/],
  ['keamanan', /security|pentest|\bctf\b|vulnerab|encrypt|crypto(graphy)?\b|password|\bvpn\b|firewall|privacy|malware|forensic|osint|authenticat/],
  ['gambar-desain', /\bimages?\b|\bphotos?\b|\bicons?\b|\bfonts?\b|\bdesign\b|\bsvg\b|\bdraw(ing)?\b|figma|\b3d\b|graphics|animations?\b|diagram|whiteboard|screenshot/],
  ['otomasi', /automat|workflow|scraper|scraping|crawler|\bbots?\b|\bcron\b|home[- ]assistant|\brpa\b|\biot\b|raspberry|arduino/],
  ['data', /database|\bsql\b|postgres|mysql|sqlite|redis|mongodb|\bdata\b|analytics|spreadsheet|\betl\b|visuali[sz]ation|elasticsearch|\bcharts?\b/],
  ['server', /docker|kubernetes|\bk8s\b|devops|self[- ]?hosted|\bcloud\b|\baws\b|monitoring|\bserver\b|proxy|\bdns\b|network|terraform|deploy|\bnas\b|observability/],
  ['web', /\breact\b|\bvue\b|angular|svelte|next\.?js|\bcss\b|\bhtml\b|frontend|front-end|\bweb\b|website|\bcms\b|wordpress|tailwind|\bbrowser\b|\bblog\b|express|django|laravel|\brest\b|graphql/],
  ['desktop', /\bwindows\b|\bmacos\b|\blinux\b|desktop|electron|\btauri\b|\bgui\b|window[- ]manager|\bterminal\b|file[- ]manager/],
  ['pemrograman', /librar(y|ies)|framework|\bsdk\b|\bapi\b|compiler|programming|\bcli\b|parser|testing|\bgit\b|editor|\bvim\b|plugin|typescript|javascript|\brust\b|golang|python|\bjava\b|\bc\+\+|\.net|\bphp\b|ruby/],
  ['lainnya', /(?:)/],
];

const UMUM = new Set(['pemrograman', 'lainnya']);
// Topik seperti linux dan windows menempel di segala jenis repo, jadi tidak ikut bersuara.
const TANPA_SUARA = new Set([...UMUM, 'desktop']);
const nomorGolongan = (id) => GOLONGAN.findIndex(([x]) => x === id);
// "letsencrypt" hanya urusan sertifikat situs, bukan tanda repo keamanan.
const rapikan = (t) => t.toLowerCase().replace(/lets-?encrypt/g, ' ');

/** Nama, deskripsi, dan empat topik pertama yang menentukan. Topik selebihnya baru dipakai bila raknya masih umum, dan minimal dua topik harus sepakat. */
export function golongkan({ nama, deskripsi, topik = [], bahasa }) {
  const awal = topik.slice(0, 4).join(' ');
  const teks = rapikan([nama.replace('/', ' ').replace(/[-_]/g, ' '), deskripsi ?? '', awal, awal.replace(/-/g, ' ')].join(' '));
  const i = GOLONGAN.findIndex(([, pola]) => pola.test(teks));
  if (!UMUM.has(GOLONGAN[i][0])) return i;
  const suara = GOLONGAN.map(([id, pola]) => (TANPA_SUARA.has(id) ? 0 : topik.filter((t) => pola.test(rapikan(`${t} ${t.replace(/-/g, ' ')}`))).length));
  const terbanyak = Math.max(...suara);
  if (terbanyak >= 2) return suara.indexOf(terbanyak);
  return GOLONGAN[i][0] === 'lainnya' && bahasa ? nomorGolongan('pemrograman') : i;
}

const TERLARANG = /porn|\bnsfw\b|hentai|\bxxx\b|\bsex(ual|y)?\b|onlyfans|escort|casino|gambling|\bslots?\b.*\bbet|\bbetting\b|judi online|warez|\bkeygen|cracked?\b.*(software|license|version|activ)|(windows|office|kms|license).*\bactivat(or|ion script)|activation[- ]scripts?|\bkms\b|aimbot|wall-?hack|game[- ]cheats?|\bcheats?\b.*(engine|menu|game|csgo|cs2|valorant)|stealer|\bbotnet|ransomware|\bddos\b|phishing[- ](tool|kit|page)|\bspyware\b|carding|deepfake|face[- ]?swap|\bnudify|undress/i;

/** Konten dewasa, judi, pembajakan, curang, dan alat serangan tidak dimasukkan. */
export const layak = (...teks) => !TERLARANG.test(teks.join(' ').replace(/[_-]/g, ' '));
