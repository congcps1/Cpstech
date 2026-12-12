import { NextResponse } from 'next/server';

const PRIMARY = 'cpstech.vn';
const RESERVED = new Set(['api', 'tim-kiem', 'lien-he', 'video', 'quan-tri', '_next']);

// Đường dẫn rác (web WordPress cũ bị chèn trang cờ bạc: /wp-shbet/…, /wp-app/kèo nhà cái…):
// trả 410 Gone để Google gỡ khỏi chỉ mục nhanh hơn 404. Giống bộ lọc của idmart.com.vn.
const KEEP = [/^\/wp-content\/uploads\//, /^\/wp-admin(\/|$)/, /^\/wp-login\.php$/, /^\/wp-sitemap\.xml$/];
const JUNK = [
  /^\/wp-[^/]*(\/|$)/i,
  /(bet|slot|casino|xoso|nha-cai|ca-cuoc)/i,
  /-\d{2}-\d{2}-2025(\.html|\/)?$/,
  /-\d{8}-\d{6}(\.html|\/)?$/,
];
const SAFE = [/chot-bet/i];

export function isJunkPath(path) {
  let p = path;
  try {
    p = decodeURIComponent(path);
  } catch {}
  if (KEEP.some((r) => r.test(p))) return false;
  if (SAFE.some((r) => r.test(p))) return false;
  return JUNK.some((r) => r.test(p));
}

const GONE_HTML = '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>410 – Trang không còn tồn tại</title><p>Trang này không còn tồn tại. <a href="/">Về trang chủ CPSTECH</a></p>';

// Bot rác không mang khách (anh Công duyệt 13/12/2026): trả 403 ngay ở edge, không tốn function/ISR.
// Không chặn Google, Bing, Cốc Cốc, Facebook, Zalo, Ahrefs, Semrush.
const BAD_BOTS = /(baiduspider|dataforseobot|petalbot|mj12bot|dotbot)/i;

export function middleware(req) {
  const host = (req.headers.get('host') || '').toLowerCase().split(':')[0];
  if (BAD_BOTS.test(req.headers.get('user-agent') || '')) {
    return new NextResponse('Forbidden', { status: 403, headers: { 'cache-control': 'public, max-age=86400' } });
  }

  // www.cpstech.vn → cpstech.vn (same as the old site's canonical)
  if (host === `www.${PRIMARY}`) {
    const url = req.nextUrl.clone();
    url.host = PRIMARY;
    url.port = '';
    url.protocol = 'https';
    return NextResponse.redirect(url, 301);
  }

  if (isJunkPath(req.nextUrl.pathname)) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'cache-control': 'public, max-age=3600' },
    });
  }

  // WordPress query permalinks (?p=123, ?page_id=45) and search (?s=) → home / shop
  const sp = req.nextUrl.searchParams;
  if (sp.has('p') || sp.has('page_id') || sp.has('post_type')) {
    return NextResponse.redirect(new URL('/', req.url), 301);
  }

  // Tham số rác của WooCommerce cũ (?add-to-cart=, ?removed_item=...) và ?trang=1 → 301 về đúng đường dẫn sạch,
  // để Google gộp tín hiệu nhanh thay vì giữ hàng trăm bản "trang thay thế có canonical".
  const JUNK = ['add-to-cart', 'added-to-cart', 'removed_item', 'undo_item', 'orderby', 'product-page'];
  if (JUNK.some((k) => sp.has(k)) || sp.get('trang') === '1') {
    const url = req.nextUrl.clone();
    for (const k of JUNK) url.searchParams.delete(k);
    if (url.searchParams.get('trang') === '1') url.searchParams.delete('trang');
    return NextResponse.redirect(url, 301);
  }

  // ?trang= / ?hang= / ?loai= → đường dẫn ẩn để trang danh mục/tin tức được cache (ISR).
  const m = req.nextUrl.pathname.match(/^\/([^/]+)\/$/);
  if (m && !RESERVED.has(m[1]) && (sp.has('trang') || sp.has('hang') || sp.has('loai'))) {
    const seg = (k) => encodeURIComponent((sp.get(k) || '-').slice(0, 60)) || '-';
    const url = req.nextUrl.clone();
    url.pathname = `/${m[1]}/_/${seg('trang')}/${seg('hang')}/${seg('loai')}/`;
    url.search = '';
    const res = NextResponse.rewrite(url);
    if (host !== PRIMARY) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  const res = NextResponse.next();
  // Only the real domain may be indexed; *.vercel.app previews stay out of Google.
  if (host !== PRIMARY) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = {
  // Bỏ qua file tĩnh, ảnh, font, API, sitemap, robots, feed: middleware chỉ chạy cho trang HTML.
  matcher: ['/((?!_next/static|_next/image|_next/data|api/|favicon.ico|icon|apple-icon|og-default|robots.txt|sitemap.xml|merchant-feed.xml|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|woff2?|ttf|txt|xml|json|mp4|pdf)$).*)'],
};
