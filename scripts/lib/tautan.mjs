const PEMILIK = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const NAMA = /^[\w.-]{1,100}$/;
const BUKAN_PEMILIK = new Set(['orgs', 'topics', 'search', 'settings', 'marketplace', 'sponsors', 'features', 'explore', 'collections', 'users', 'apps', 'login', 'about', 'notifications', 'stars']);

/** Membaca link repo GitHub dalam berbagai bentuk penulisan. */
export function bacaTautan(teks) {
  const mentah = String(teks ?? '').trim().replace(/^<|>$/g, '');
  if (!mentah || /\s/.test(mentah)) return null;
  const ssh = mentah.match(/^git@github\.com:(.+)$/i);
  let url;
  try { url = new URL(ssh ? `https://github.com/${ssh[1]}` : /^[a-z]+:\/\//i.test(mentah) ? mentah : `https://${mentah}`); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || !['github.com', 'www.github.com'].includes(url.hostname) || url.username || url.port) return null;
  const [owner, nama] = url.pathname.split('/').filter(Boolean);
  const repo = nama?.replace(/\.git$/i, '');
  if (!owner || !repo || !PEMILIK.test(owner) || !NAMA.test(repo) || /^\.+$/.test(repo) || BUKAN_PEMILIK.has(owner.toLowerCase())) return null;
  return { owner, repo };
}

export const buatSlug = (namaLengkap) => namaLengkap.toLowerCase().replace('/', '__');
