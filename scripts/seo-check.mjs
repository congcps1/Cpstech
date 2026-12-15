// So sánh SEO bản preview với web chính cpstech.vn. CHỈ ĐỌC: chỉ gửi GET, không ghi dữ liệu, không chạy trong build Vercel.
// Chạy: PREVIEW_URL=https://cpstech-git-<nhanh>-cps-edc7.vercel.app node scripts/seo-check.mjs
// Preview có khóa đăng nhập Vercel: đặt VERCEL_BYPASS (Protection Bypass for Automation) hoặc VERCEL_SHARE (mã _vercel_share, dùng khi chạy tay).
// Kết quả: in bảng chênh lệch; có GITHUB_STEP_SUMMARY thì ghi thêm vào đó; có lệch thì thoát mã 1 (chỉ báo đỏ, không chặn deploy).
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';

const cfg = JSON.parse(readFileSync(new URL('../seo/check-pages.json', import.meta.url)));
const LIVE = (process.env.LIVE_URL || cfg.live).replace(/\/$/, '');
const PREVIEW = (process.env.PREVIEW_URL || '').replace(/\/$/, '');
if (!PREVIEW) { console.error('Thiếu PREVIEW_URL'); process.exit(2); }
const UA = 'Mozilla/5.0 (compatible; cpstech-seo-check/1.0)';
let cookie = '';

async function get(base, path) {
  const h = { 'user-agent': UA, 'cache-control': 'no-cache' };
  if (base === PREVIEW) {
    if (process.env.VERCEL_BYPASS) h['x-vercel-protection-bypass'] = process.env.VERCEL_BYPASS;
    if (cookie) h.cookie = cookie;
  }
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(base + path, { headers: h, redirect: 'manual', signal: AbortSignal.timeout(30000) });
      return { status: r.status, location: r.headers.get('location') || '', body: await r.text() };
    } catch (e) { if (i === 2) return { status: 'LỖI ' + (e.cause?.code || e.name), location: '', body: '' }; await new Promise((s) => setTimeout(s, 2000)); }
  }
}

const ent = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')); return m ? ent(m[2] ?? m[3]) : null; };
const metaBy = (html, key, val) => {
  for (const t of html.match(/<meta\b[^>]*>/gi) || []) if ((attr(t, key) || '').toLowerCase() === val) return attr(t, 'content');
  return '';
};
const host = (v, base) => (v || '').split(base).join(LIVE); // đổi tên miền preview → cpstech.vn để so được

function extract(res, base) {
  const html = res.body;
  const canon = (html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i) || [''])[0];
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return {
    'Mã trạng thái': String(res.status),
    'Chuyển hướng tới': host(res.location, base).replace(LIVE, '') || '',
    Title: ent((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1]),
    'Meta description': metaBy(html, 'name', 'description'),
    Canonical: host(attr(canon, 'href') || '', base),
    'Meta robots': metaBy(html, 'name', 'robots') || '(không có = index)',
    H1: h1 ? ent(h1[1].replace(/<[^>]+>/g, ' ')) : '(không có)',
    'JSON-LD': /<script\b[^>]*type=["']application\/ld\+json["']/i.test(html) ? 'có' : 'không',
  };
}

async function main() {
  if (process.env.VERCEL_SHARE) {
    const r = await fetch(`${PREVIEW}/?_vercel_share=${process.env.VERCEL_SHARE}`, { redirect: 'manual', headers: { 'user-agent': UA } });
    cookie = (r.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  }
  const diffs = [];
  const pages = cfg.pages;
  for (let i = 0; i < pages.length; i += 3) { // 3 trang một lượt để không dồn tải lên Supabase
    await Promise.all(pages.slice(i, i + 3).map(async (p) => {
      const [a, b] = await Promise.all([get(LIVE, p), get(PREVIEW, p)]);
      const A = extract(a, LIVE), B = extract(b, PREVIEW);
      for (const k of Object.keys(A)) if (A[k] !== B[k]) diffs.push({ trang: p, muc: k, cu: A[k], moi: B[k] });
    }));
  }
  // robots.txt
  const [ra, rb] = await Promise.all([get(LIVE, '/robots.txt'), get(PREVIEW, '/robots.txt')]);
  const norm = (t, base) => host(t, base).trim().replace(/\r/g, '');
  if (String(ra.status) !== String(rb.status) || norm(ra.body, LIVE) !== norm(rb.body, PREVIEW)) diffs.push({ trang: '/robots.txt', muc: 'Nội dung', cu: `${ra.status} · ${ra.body.length} ký tự`, moi: `${rb.status} · ${rb.body.length} ký tự` });
  // sitemap.xml
  const [sa, sb] = await Promise.all([get(LIVE, '/sitemap.xml'), get(PREVIEW, '/sitemap.xml')]);
  const n = (t) => (t.match(/<url>/g) || []).length;
  const na = n(sa.body), nb = n(sb.body);
  if (String(sa.status) !== String(sb.status) || na !== nb) diffs.push({ trang: '/sitemap.xml', muc: 'Số URL', cu: `${sa.status} · ${na} URL`, moi: `${sb.status} · ${nb} URL` });

  const cell = (s) => String(s || '').replace(/\|/g, '\\|').slice(0, 160) || '(trống)';
  let md = `## Kiểm tra SEO preview so với cpstech.vn\n\nPreview: ${PREVIEW}\nĐã so ${pages.length} trang + robots.txt + sitemap.xml (sitemap: web chính ${na} URL, preview ${nb} URL).\n\n`;
  md += diffs.length
    ? `**Có ${diffs.length} chỗ lệch.** Nếu là thay đổi đã được duyệt thì bỏ qua; nếu không, KHÔNG merge.\n\n| Trang | Mục | Web chính (cũ) | Preview (mới) |\n|---|---|---|---|\n` + diffs.sort((x, y) => x.trang.localeCompare(y.trang)).map((d) => `| ${d.trang} | ${d.muc} | ${cell(d.cu)} | ${cell(d.moi)} |`).join('\n') + '\n'
    : '**Không có chỗ lệch.** Mã trạng thái, title, description, canonical, robots, H1, JSON-LD, robots.txt và số URL sitemap giống web chính.\n';
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  if (process.env.SEO_REPORT_FILE) writeFileSync(process.env.SEO_REPORT_FILE, md);
  process.exit(diffs.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
