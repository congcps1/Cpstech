// Tách FAQ từ nội dung HTML (bài viết, sản phẩm) để sinh JSON-LD FAQPage.
// Khối FAQ: từ thẻ H2 có chữ "Câu hỏi thường gặp" đến thẻ H2 kế tiếp.
// Câu hỏi dạng <h3>Q</h3><p>A</p>, <p><strong>Q</strong> A</p> hoặc <li><strong>Q</strong><br>A</li>.
const ENT = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
export const plain = (h = '') =>
  String(h)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();

function faqSection(html) {
  const re = /<h2\b[^>]*>([\s\S]*?)<\/h2>/gi;
  let m;
  while ((m = re.exec(html))) {
    if (/câu hỏi thường gặp/i.test(plain(m[1]))) {
      const start = m.index + m[0].length;
      const next = html.slice(start).search(/<h2\b/i);
      return next === -1 ? html.slice(start) : html.slice(start, start + next);
    }
  }
  return '';
}

const ok = (q, a) => q.length >= 5 && a.length >= 2;
const cleanQ = (q) => q.replace(/^\s*(\d+[.)]|[-–•]|Q\s*[:.]|Hỏi\s*[:.])\s*/i, '').trim();

export function extractFaq(html) {
  if (!html || /FAQPage/.test(html)) return []; // nội dung đã tự khai FAQPage thì không sinh trùng
  const sec = faqSection(html);
  if (!sec) return [];
  const out = [];
  // 1) <h3>Q</h3> + khối kế tiếp (p/ul/ol/div)
  const h3 = /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*(<(p|ul|ol|div)\b[^>]*>[\s\S]*?<\/\3>)/gi;
  for (let m; (m = h3.exec(sec)); ) out.push({ q: cleanQ(plain(m[1])), a: plain(m[2]) });
  // 2) <p><strong>Q</strong> A</p> hoặc <li><strong>Q</strong> A</li> (A có thể nằm ở <p> kế tiếp)
  if (!out.length) {
    const st = /<(p|li)\b[^>]*>\s*<(strong|b)\b[^>]*>([\s\S]*?)<\/\2>([\s\S]*?)<\/\1>(\s*<p\b[^>]*>([\s\S]*?)<\/p>)?/gi;
    for (let m; (m = st.exec(sec)); ) {
      const q = cleanQ(plain(m[3]));
      let a = plain(m[4]).replace(/^[:–-]\s*/, '');
      if (!a && m[6] && !/<(strong|b)\b/i.test(m[6].slice(0, 40))) a = plain(m[6]);
      out.push({ q, a });
    }
  }
  const seen = new Set();
  return out.filter((f) => ok(f.q, f.a) && !seen.has(f.q) && seen.add(f.q));
}
