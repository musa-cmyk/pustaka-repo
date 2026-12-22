/** Kategori indeks otomatis. Aturan diperiksa berurutan; yang pertama cocok dipakai. */
export const GOLONGAN = [
  ['skill', 'Skill & Agen AI', 'wand-sparkles', /\bskills?\b(?=.*(agent|claude|codex|cursor|\bai\b|llm))|(agent|claude|codex).*\bskills?\b|claude-code|agentic|ai-agents?\b|\bmcp\b|model context protocol/],
  ['ai', 'AI', 'sparkles', /\bllms?\b|\bgpt\b|chatgpt|openai|gemini|deep[- ]?learning|machine[- ]?learning|neural|diffusion|transformers?\b|artificial[- ]intelligence|\bai\b|\brag\b|pytorch|tensorflow|computer[- ]vision|\bnlp\b|\bocr\b/],
  ['video', 'Video', 'clapperboard', /\bvideos?\b|ffmpeg|youtube|streaming|subtitle|\bmovies?\b|media[- ]player|screen[- ]record|\bgif\b/],
  ['audio', 'Audio', 'audio-lines', /\baudio\b|\bmusic\b|\bsound\b|speech|\btts\b|\bmidi\b|podcast|spotify|synthesizer/],
  ['game', 'Game', 'gamepad-2', /\bgames?\b|gamedev|game[- ]engine|minecraft|\bunity\b|unreal|godot|emulator|nintendo|playstation/],
  ['android', 'Aplikasi HP', 'smartphone', /\bandroid\b|\bios\b|kotlin|swiftui|react[- ]native|flutter|jetpack|mobile[- ]app|\biphone\b/],
  ['pendidikan', 'Belajar', 'graduation-cap', /\btutorials?\b|\bcourses?\b|\blearn(ing)?\b|education|\bbooks?\b|roadmap|interview|awesome|cheat[- ]?sheet|curriculum|\bexamples?\b|leetcode|beginners?/],
  ['keamanan', 'Keamanan', 'shield-check', /security|pentest|\bctf\b|vulnerab|encrypt|crypto(graphy)?\b|password|\bvpn\b|firewall|privacy|malware|forensic|osint|authenticat/],
  ['gambar-desain', 'Gambar & Desain', 'palette', /\bimages?\b|\bphotos?\b|\bicons?\b|\bfonts?\b|\bdesign\b|\bsvg\b|\bdraw(ing)?\b|figma|\b3d\b|graphics|animations?\b|diagram|whiteboard|screenshot/],
  ['otomasi', 'Otomasi', 'workflow', /automat|workflow|scraper|scraping|crawler|\bbots?\b|\bcron\b|home[- ]assistant|\brpa\b|\biot\b|raspberry|arduino/],
  ['data', 'Data & Database', 'database', /database|\bsql\b|postgres|mysql|sqlite|redis|mongodb|\bdata\b|analytics|spreadsheet|\betl\b|visuali[sz]ation|elasticsearch|\bcharts?\b/],
  ['server', 'Server & Jaringan', 'server', /docker|kubernetes|\bk8s\b|devops|self[- ]?hosted|\bcloud\b|\baws\b|monitoring|\bserver\b|proxy|\bdns\b|network|terraform|deploy|\bnas\b|observability/],
  ['web', 'Web', 'globe', /\breact\b|\bvue\b|angular|svelte|next\.?js|\bcss\b|\bhtml\b|frontend|front-end|\bweb\b|website|\bcms\b|wordpress|tailwind|\bbrowser\b|\bblog\b|express|django|laravel|\brest\b|graphql/],
  ['desktop', 'Aplikasi Desktop', 'monitor', /\bwindows\b|\bmacos\b|\blinux\b|desktop|electron|\btauri\b|\bgui\b|window[- ]manager|\bterminal\b|file[- ]manager/],
  ['pemrograman', 'Pemrograman', 'code', /librar(y|ies)|framework|\bsdk\b|\bapi\b|compiler|programming|\bcli\b|parser|testing|\bgit\b|editor|\bvim\b|plugin|typescript|javascript|\brust\b|golang|python|\bjava\b|\bc\+\+|\.net|\bphp\b|ruby/],
  ['lainnya', 'Lainnya', 'shapes', /(?:)/],
];

export function golongkan({ nama, deskripsi, topik = [], bahasa }) {
  const teks = [nama.replace('/', ' ').replace(/[-_]/g, ' '), deskripsi ?? '', topik.join(' '), topik.join(' ').replace(/-/g, ' ')].join(' ').toLowerCase();
  const i = GOLONGAN.findIndex(([, , , pola]) => pola.test(teks));
  return GOLONGAN[i][0] === 'lainnya' && bahasa ? GOLONGAN.findIndex(([id]) => id === 'pemrograman') : i;
}

const TERLARANG = /porn|\bnsfw\b|hentai|\bxxx\b|\bsex(ual|y)?\b|onlyfans|escort|casino|gambling|\bslots?\b.*\bbet|\bbetting\b|judi online|warez|\bkeygen|cracked?\b.*(software|license|version|activ)|(windows|office|kms|license).*\bactivat(or|ion script)|activation[- ]scripts?|\bkms\b|aimbot|wall-?hack|game[- ]cheats?|\bcheats?\b.*(engine|menu|game|csgo|cs2|valorant)|stealer|\bbotnet|ransomware|\bddos\b|phishing[- ](tool|kit|page)|\bspyware\b|carding|deepfake|face[- ]?swap|\bnudify|undress/i;

/** Konten dewasa, judi, pembajakan, curang, dan alat serangan tidak dimasukkan. */
export const layak = (...teks) => !TERLARANG.test(teks.join(' ').replace(/[_-]/g, ' '));
