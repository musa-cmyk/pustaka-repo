const KHUSUS = { ai: 'AI', api: 'API', ui: 'UI', ux: 'UX', pdf: 'PDF', sql: 'SQL', css: 'CSS', html: 'HTML', cli: 'CLI', sdk: 'SDK', llm: 'LLM', llms: 'LLMs', mcp: 'MCP', seo: 'SEO', ios: 'iOS', macos: 'macOS', js: 'JS', ts: 'TS', ml: 'ML', gpt: 'GPT', chatgpt: 'ChatGPT', openai: 'OpenAI', ocr: 'OCR', tts: 'TTS', rag: 'RAG', aws: 'AWS', gcp: 'GCP', db: 'DB', tui: 'TUI', gui: 'GUI', http: 'HTTP', json: 'JSON', xml: 'XML', yaml: 'YAML', csv: 'CSV', vpn: 'VPN', dns: 'DNS', usb: 'USB', ssh: 'SSH', iot: 'IoT', os: 'OS', vscode: 'VS Code', github: 'GitHub', gitlab: 'GitLab', youtube: 'YouTube', tiktok: 'TikTok', javascript: 'JavaScript', typescript: 'TypeScript', graphql: 'GraphQL', postgresql: 'PostgreSQL', mysql: 'MySQL', mongodb: 'MongoDB', nodejs: 'Node.js', php: 'PHP', qr: 'QR', id: 'ID', url: 'URL', pr: 'PR', ci: 'CI', cd: 'CD', docx: 'DOCX', pptx: 'PPTX', xlsx: 'XLSX', svg: 'SVG', gif: 'GIF', '3d': '3D', '2d': '2D', rss: 'RSS', cms: 'CMS', crm: 'CRM', erp: 'ERP', oauth: 'OAuth', jwt: 'JWT', gpu: 'GPU', cpu: 'CPU', nlp: 'NLP', cv: 'CV', ffmpeg: 'FFmpeg' };
const UMUM = new Set(['skills', 'skill', 'docs', 'core', 'server', 'client', 'app', 'apps', 'cli', 'ui', 'web', 'website', 'desktop', 'android', 'ios', 'api', 'sdk', 'main', 'tools', 'framework', 'agent', 'agents', 'plugins', 'examples', 'awesome', 'book', 'blog', 'dotfiles', 'components', 'platform', 'engine', 'mobile', 'frontend', 'backend', 'agent-skills', 'claude-skills', 'python', 'js', 'go', 'rust', 'java']);

const kata = (k, i) => KHUSUS[k.toLowerCase()] ?? (/[A-Z]/.test(k) ? k : i > 0 && /^(and|or|of|for|the|to|in|with|a|an|by|from|on)$/.test(k) ? k : k[0].toUpperCase() + k.slice(1));
export const rapikanNama = (nama) => nama.replace(/[-_]+/g, ' ').trim().split(/\s+/).filter(Boolean).map(kata).join(' ') || nama;

/** "mifi/lossless-cut" menjadi "Lossless Cut". Nama yang terlalu umum diberi nama pemiliknya. */
export function judulRepo(alamat, dari = 'dari') {
  const [pemilik, nama] = alamat.split('/');
  return UMUM.has(nama.toLowerCase()) ? `${rapikanNama(nama)} ${dari} ${pemilik}` : rapikanNama(nama);
}
