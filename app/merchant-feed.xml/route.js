// Nguồn cấp sản phẩm cho Google Merchant Center (hiển thị sản phẩm miễn phí trên Google Mua sắm / Google Tìm kiếm).
// Chỉ đọc dữ liệu cps_products đang đăng, có giá và có ảnh — đúng các sản phẩm đã khai báo Product schema trên trang.
// Không ảnh hưởng trang nào trên web; Google chỉ đọc khi anh thêm đường dẫn này vào Merchant Center.
import { SITE, href, absUrl } from '@/lib/site';
import { shipFee, SHIP_DAYS } from '@/lib/schema';

export const revalidate = 86400;

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const esc = (s = '') =>
  String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const strip = (h = '') =>
  String(h)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(nbsp|quot|apos|lt|gt|ndash|mdash|hellip|rsquo|lsquo|rdquo|ldquo);/g, (_, n) =>
      ({ nbsp: ' ', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' })[n])
    .replace(/\s+/g, ' ')
    .trim();
const abs = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : absUrl(u.startsWith('/') ? u : '/' + u));

async function loadProducts() {
  if (!URL_ || !KEY) return [];
  const cols = 'id,slug,name,brand,price,sale_price,image_url,images,summary,content,seo_description';
  const out = [];
  for (let offset = 0; offset < 5000; offset += 1000) {
    const res = await fetch(
      `${URL_}/rest/v1/cps_products?is_published=eq.true&discontinued=is.false&select=${cols}&order=id.asc&limit=1000&offset=${offset}`,
      { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` }, next: { revalidate: 86400, tags: ['feed'] } }
    );
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    const rows = await res.json();
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

function item(p) {
  const regular = Number(p.price) || 0;
  const sale = Number(p.sale_price) || 0;
  const price = regular || sale;
  if (!price) return '';
  const imgs = [...new Set([p.image_url, ...(p.images || [])].filter(Boolean).map(abs))];
  if (!imgs.length) return '';
  const desc = (strip(p.content) || p.summary || p.seo_description || p.name).slice(0, 4900);
  const lines = [
    `<g:id>cps-${p.id}</g:id>`,
    `<g:title>${esc(String(p.name).slice(0, 150))}</g:title>`,
    `<g:description>${esc(desc)}</g:description>`,
    `<g:link>${esc(absUrl(href(p.slug)))}</g:link>`,
    `<g:image_link>${esc(imgs[0])}</g:image_link>`,
    ...imgs.slice(1, 11).map((u) => `<g:additional_image_link>${esc(u)}</g:additional_image_link>`),
    `<g:availability>in_stock</g:availability>`,
    `<g:condition>new</g:condition>`,
    `<g:price>${regular || sale} VND</g:price>`,
    ...(regular && sale && sale < regular ? [`<g:sale_price>${sale} VND</g:sale_price>`] : []),
    ...(p.brand ? [`<g:brand>${esc(p.brand)}</g:brand>`] : []),
    `<g:identifier_exists>no</g:identifier_exists>`,
    // Phí giao theo từng SP (ghi đè cài đặt vận chuyển trong Merchant Center) — khớp JSON-LD trên trang.
    `<g:shipping><g:country>VN</g:country><g:price>${shipFee(sale && sale < regular ? sale : price)} VND</g:price>` +
      `<g:min_handling_time>${SHIP_DAYS.handlingMin}</g:min_handling_time><g:max_handling_time>${SHIP_DAYS.handlingMax}</g:max_handling_time>` +
      `<g:min_transit_time>${SHIP_DAYS.transitMin}</g:min_transit_time><g:max_transit_time>${SHIP_DAYS.transitMax}</g:max_transit_time></g:shipping>`,
  ];
  return `<item>\n${lines.join('\n')}\n</item>`;
}

export async function GET() {
  let products = [];
  try {
    products = await loadProducts();
  } catch (e) {
    console.error('merchant-feed', e);
    return new Response('Feed tạm thời lỗi', { status: 503, headers: { 'retry-after': '600' } });
  }
  const items = products.map(item).filter(Boolean);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${esc(SITE.name)} – sản phẩm</title>
<link>${esc(absUrl('/'))}</link>
<description>Danh sách sản phẩm ${esc(SITE.name)} cho Google Merchant Center</description>
${items.join('\n')}
</channel>
</rss>`;
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'x-robots-tag': 'noindex',
      'cache-control': 'public, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
