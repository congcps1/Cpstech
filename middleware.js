import { NextResponse } from 'next/server';

const PRIMARY = 'cpstech.vn';
const RESERVED = new Set(['api', 'tim-kiem', 'lien-he', 'video', 'quan-tri', '_next']);

export function middleware(req) {
  const host = (req.headers.get('host') || '').toLowerCase().split(':')[0];

  // www.cpstech.vn → cpstech.vn (same as the old site's canonical)
  if (host === `www.${PRIMARY}`) {
    const url = req.nextUrl.clone();
    url.host = PRIMARY;
    url.port = '';
    url.protocol = 'https';
    return NextResponse.redirect(url, 301);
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
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|og-default.png|robots.txt|sitemap.xml).*)'],
};
