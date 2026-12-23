/** Bidang skill, diperiksa berurutan. Yang terakhir menampung sisanya. */
export const BIDANG = [
  ['dokumen', 'Dokumen & Tulisan', 'file-text', /\bpdf\b|docx|word doc|pptx|\bslides?\b|presentation|spreadsheet|xlsx|\bexcel\b|copywrit|proofread|\bblog|\barticles?\b|essay|translat|\bresume\b|documentation|\bwrit(ing|er)\b/],
  ['desain', 'Desain & Media', 'palette', /\bdesign (system|token|review)|\bui\b|\bux\b|\bimages?\b|\bvideos?\b|\baudio\b|\bmusic\b|animation|figma|\blogo\b|\bbrand|\bcss\b|tailwind|remotion|podcast|\b3d\b|wireframe|typography/],
  ['pemasaran', 'Pemasaran & Bisnis', 'megaphone', /marketing|\bseo\b|\bsales\b|\bads?\b|campaign|social media|instagram|tiktok|linkedin|\bcustomers?\b|pricing|invoice|financ|accounting|\blegal\b|contract review|recruit|product manag|startup|\bcrm\b|ecommerce|shopify/],
  ['riset', 'Riset & Belajar', 'graduation-cap', /research|\bpapers?\b|academic|citation|literature|scien(ce|tific)|biolog|genom|chemi|\bteach|\btutor|education|statistic|\bmath|physics|medical|clinical|student/],
  ['keamanan', 'Keamanan', 'shield-check', /security|vulnerab|pentest|exploit|threat|owasp|\bcve\b|forensic|malware|compliance/],
  ['data', 'Data & AI', 'database', /\bsql\b|database|postgres|analytics|machine learning|\btrain(ing)? (a )?model|fine-?tun|\brag\b|embedding|\bllms?\b|huggingface|dashboard|dataset|\bdata (analysis|science|engineer|pipeline|visuali)/],
  ['server', 'Server & Otomasi', 'server', /deploy|docker|kubernetes|\baws\b|azure|\bgcp\b|terraform|ci\/cd|devops|monitoring|automat|\bbrowser\b|scrap(e|ing)|webhook|\bslack\b|\bnotion\b|\bn8n\b/],
  ['kode', 'Pemrograman', 'code', /(?:)/],
];

const KODE = /\b(cod(e|ing)|tdd|test(s|ing|er)?|debug\w*|refactor\w*|commits?|git|pull request|pr|lint\w*|compiler|api|sdk|cli|cpp|c\+\+|csharp|c#|dotnet|\.net|golang|rust|python|java|kotlin|swift|swiftui|php|laravel|django|fastapi|flask|rails|ruby|typescript|javascript|nodejs|react|vue|svelte|angular|nextjs|nestjs|spring\w*|flutter|dart|elixir|perl|android|ios|programming)\b/;

/** Nama skill lebih menentukan daripada deskripsinya, yang sering menyebut banyak hal sekaligus. */
export function bidangSkill({ nama, deskripsi }) {
  const judul = nama.replace(/[-_:]/g, ' ').toLowerCase();
  const dariNama = BIDANG.findIndex(([id, , , pola]) => (id === 'kode' ? KODE : pola).test(judul));
  if (dariNama >= 0) return dariNama;
  const isi = deskripsi.toLowerCase().replace(/\bwrit(ing|er)\b|\bdocumentation\b/g, ' ');
  return BIDANG.findIndex(([, , , pola]) => pola.test(isi));
}
