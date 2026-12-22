import { marked } from 'marked';
import bersihkan from 'sanitize-html';

/** Markdown kiriman menjadi HTML aman: tanpa skrip, gambar, gaya, atau link selain http(s). */
export function jadikanHtml(markdown) {
  return bersihkan(marked.parse(String(markdown ?? ''), { async: false, gfm: true }), {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'code', 'pre', 'blockquote', 'a', 'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href', 'rel', 'target'], ol: ['start'] },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
    transformTags: { h1: 'h2', a: (tag, attribs) => ({ tagName: 'a', attribs: { href: attribs.href ?? '', rel: 'nofollow ugc noopener', target: '_blank' } }) },
  });
}
